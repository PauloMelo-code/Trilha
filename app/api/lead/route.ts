import { db } from '@/lib/db';
import { enviarWhatsApp } from '@/lib/mensagens';
import { escolherTrilha, montarPlano, textoTempo, type Respostas } from '@/lib/quiz';

export const dynamic = 'force-dynamic';

// "Quer guardar seu plano?" na tela de resultado. Envia uma cópia do plano no WhatsApp, uma única vez por sessão.
export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  const digitos = String(b?.whatsapp ?? '').replace(/\D/g, '');
  if (!b?.sessaoId || typeof b.sessaoId !== 'string' || digitos.length < 10 || digitos.length > 13) {
    return Response.json({ ok: false, erro: 'Confira o número com DDD.' }, { status: 400 });
  }

  const { rows } = await db.query('select respostas, whatsapp from quiz_sessoes where id = $1', [b.sessaoId]);
  if (!rows[0]) return Response.json({ ok: false, erro: 'Sessão não encontrada.' }, { status: 404 });
  if (rows[0].whatsapp) return Response.json({ ok: true, jaEnviado: true });

  const r = rows[0].respostas as Respostas;
  const trilha = escolherTrilha(r);
  const horas = Number(r.tempo ?? '1') || 1;
  const plano = montarPlano(trilha, horas);
  const site = process.env.SITE_URL ?? '';

  const texto = [
    `Seu plano da Trilha ${trilha.nome}, com ${textoTempo(horas)}:`,
    ``,
    ...plano.etapas.map((e) => `• ${e.quando}: ${e.curso} (${e.detalhe})`),
    ``,
    `São ${trilha.cursos.length} cursos e ${plano.total} h de certificado.`,
    site ? `Para começar: ${site}` : '',
    ``,
    `Para não receber mais mensagens, responda SAIR.`,
  ]
    .filter((l, i, t) => l !== '' || t[i - 1] !== '')
    .join('\n');

  try {
    await enviarWhatsApp(digitos, texto);
    await db.query('update quiz_sessoes set whatsapp = $2, atualizado_em = now() where id = $1', [b.sessaoId, digitos]);
    await db.query('insert into eventos (sessao_id, tela, dados) values ($1, $2, $3)', [b.sessaoId, 'lead_whatsapp', '{}']);
    return Response.json({ ok: true });
  } catch (e) {
    console.error('[lead]', e);
    return Response.json({ ok: false, erro: 'Não conseguimos enviar agora. Tente de novo em instantes.' }, { status: 502 });
  }
}
