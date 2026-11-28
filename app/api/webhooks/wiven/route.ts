import { timingSafeEqual } from 'node:crypto';
import { db } from '@/lib/db';
import { lerEventosWiven, lerRecuperacao, type EventoWiven } from '@/lib/wiven';
import { lms } from '@/lib/lms';
import { enviarAcesso, enviarLinkCurriculo } from '@/lib/mensagens';
import { OFERTAS } from '@/lib/trilhas';

export const dynamic = 'force-dynamic';

// A Wiven manda no corpo de todo aviso o token do webhook
// (o mesmo que aparece na coluna Token da lista de Webhooks do painel).
function tokenValido(recebido: unknown) {
  const esperado = process.env.WIVEN_WEBHOOK_TOKEN ?? '';
  if (typeof recebido !== 'string' || !esperado || recebido.length !== esperado.length) return false;
  return timingSafeEqual(Buffer.from(recebido), Buffer.from(esperado));
}

export async function POST(req: Request) {
  const payload = await req.json().catch(() => null);
  if (!tokenValido(payload?.token)) return new Response('nao autorizado', { status: 401 });

  // Carrinho abandonado e Pix gerado: só guarda, para as mensagens de recuperação.
  const rec = lerRecuperacao(payload);
  if (rec) {
    await db.query(
      `insert into recuperacao (evento, email, whatsapp, nome, oferta_codigo, payload)
       values ($1, $2, $3, $4, $5, $6)`,
      [rec.evento, rec.email, rec.whatsapp, rec.nome, rec.ofertaCodigo, JSON.stringify(payload)],
    );
    return Response.json({ ok: true, guardado: rec.evento });
  }

  let eventos: EventoWiven[];
  try {
    eventos = lerEventosWiven(payload); // uma entrada por oferta: a principal e o order bump
  } catch (e) {
    console.error('[wiven] aviso inválido', e);
    return Response.json({ ok: false, erro: String(e) }, { status: 400 });
  }
  if (eventos.length === 0) return Response.json({ ok: true, ignorado: true });

  // Só processa ofertas cadastradas (db/seed.sql). Um aviso de teste da Wiven ou de
  // outro produto da conta não pode criar aluno nem mandar mensagem.
  const { rows: conhecidas } = await db.query('select codigo from ofertas where codigo = any($1)', [
    eventos.map((e) => e.ofertaCodigo),
  ]);
  const nossas = new Set(conhecidas.map((r) => r.codigo as string));
  const ignoradas = eventos.filter((e) => !nossas.has(e.ofertaCodigo)).map((e) => e.ofertaCodigo);
  eventos = eventos.filter((e) => nossas.has(e.ofertaCodigo));
  if (eventos.length === 0) return Response.json({ ok: true, ignorado: true, ofertaDesconhecida: ignoradas });

  for (const ev of eventos) {
    try {
      if (ev.tipo === 'aprovado') await liberar(ev, payload);
      else await revogar(ev);
    } catch (e) {
      console.error('[wiven]', ev.wivenId, ev.ofertaCodigo, e);
      await db
        .query('update pedidos set erro = $3 where wiven_id = $1 and oferta_codigo = $2', [
          ev.wivenId,
          ev.ofertaCodigo,
          String(e),
        ])
        .catch(() => {});
      return new Response('falha ao processar', { status: 500 }); // a Wiven tenta de novo
    }
  }
  return Response.json({ ok: true });
}

async function cursosDaOferta(ofertaCodigo: string) {
  const { rows } = await db.query(
    `select c.nome, c.horas, c.lms_id from oferta_cursos oc
       join cursos c on c.nome = oc.curso_nome
      where oc.oferta_codigo = $1
      order by c.horas`,
    [ofertaCodigo],
  );
  const semId = rows.filter((r) => !r.lms_id).map((r) => r.nome);
  if (semId.length) throw new Error(`cursos sem ID da 4funead: ${semId.join(', ')} (rode npm run cursos:sincronizar)`);
  return rows as { nome: string; horas: number; lms_id: string }[];
}

async function liberar(ev: EventoWiven, payload: unknown) {
  // 1. Grava o pedido. Se o mesmo aviso chegar de novo, não cria outra linha.
  await db.query(
    `insert into pedidos (wiven_id, oferta_codigo, sessao_id, nome, email, whatsapp, status, payload)
     values ($1, $2, $3, $4, $5, $6, 'aprovado', $7)
     on conflict (wiven_id, oferta_codigo) do nothing`,
    [ev.wivenId, ev.ofertaCodigo, ev.sessaoId ?? null, ev.nome, ev.email, ev.whatsapp ?? null, JSON.stringify(payload)],
  );
  const { rows } = await db.query('select liberado_em from pedidos where wiven_id = $1 and oferta_codigo = $2', [
    ev.wivenId,
    ev.ofertaCodigo,
  ]);
  if (rows[0]?.liberado_em) return; // já foi liberado antes

  if (ev.ofertaCodigo === OFERTAS.curriculo) {
    // Currículo Pronto não é curso: vai por link no WhatsApp.
    await enviarLinkCurriculo(ev);
  } else {
    // 2. Cursos da oferta.  3. Cria o aluno (ou encontra) e libera cada curso.
    const cursos = await cursosDaOferta(ev.ofertaCodigo);
    const aluno = await lms.criarOuBuscarAluno({ nome: ev.nome, email: ev.email, whatsapp: ev.whatsapp });
    for (const c of cursos) await lms.liberarCurso(aluno.id, c.lms_id);
    // 4. Envia o acesso e só então marca como liberado. Se falhar, a Wiven tenta de novo.
    await enviarAcesso(ev, aluno, cursos[0]?.nome);
  }

  await db.query(
    'update pedidos set liberado_em = now(), erro = null where wiven_id = $1 and oferta_codigo = $2',
    [ev.wivenId, ev.ofertaCodigo],
  );
}

async function revogar(ev: EventoWiven) {
  const status = ev.tipo === 'chargeback' ? 'chargeback' : 'reembolsado';
  const { rows } = await db.query(
    `update pedidos set status = $3
      where wiven_id = $1 and oferta_codigo = $2
      returning email, nome, revogado_em`,
    [ev.wivenId, ev.ofertaCodigo, status],
  );
  if (!rows[0] || rows[0].revogado_em) return; // pedido desconhecido ou já revogado

  if (ev.ofertaCodigo !== OFERTAS.curriculo) {
    // Cursos desta oferta que a pessoa NÃO tem por outro pedido ainda aprovado.
    const { rows: cursos } = await db.query(
      `select c.lms_id from oferta_cursos oc
         join cursos c on c.nome = oc.curso_nome
        where oc.oferta_codigo = $1 and c.lms_id is not null
          and not exists (
            select 1 from pedidos p
              join oferta_cursos o2 on o2.oferta_codigo = p.oferta_codigo
             where p.email = $2 and p.status = 'aprovado' and o2.curso_nome = oc.curso_nome)`,
      [ev.ofertaCodigo, rows[0].email],
    );
    const aluno = cursos.length ? await lms.buscarAluno(rows[0].email) : null;
    if (aluno) {
      for (const c of cursos) await lms.revogarCurso(aluno.id, c.lms_id);
    }
  }

  await db.query('update pedidos set revogado_em = now() where wiven_id = $1 and oferta_codigo = $2', [
    ev.wivenId,
    ev.ofertaCodigo,
  ]);
}
