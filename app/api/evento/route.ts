import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';

const valido = (s: unknown, max: number) => typeof s === 'string' && s.length > 0 && s.length <= max;

// Cada tela do quiz chama esta rota ao abrir. Guarda as respostas e a tela vista.
export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  if (!b || !valido(b.sessaoId, 64) || !valido(b.tela, 40) || !/^[a-zA-Z0-9-]+$/.test(b.sessaoId)) {
    return Response.json({ ok: false }, { status: 400 });
  }
  try {
    await db.query(
      `insert into quiz_sessoes (id, respostas, trilha, utm)
       values ($1, $2, $3, $4)
       on conflict (id) do update set
         respostas = quiz_sessoes.respostas || excluded.respostas,
         trilha = coalesce(excluded.trilha, quiz_sessoes.trilha),
         utm = case when quiz_sessoes.utm = '{}'::jsonb then excluded.utm else quiz_sessoes.utm end,
         atualizado_em = now()`,
      [b.sessaoId, JSON.stringify(b.respostas ?? {}), b.trilha ?? null, JSON.stringify(b.utm ?? {})],
    );
    await db.query('insert into eventos (sessao_id, tela, dados) values ($1, $2, $3)', [
      b.sessaoId,
      b.tela,
      JSON.stringify(b.dados ?? {}),
    ]);
    return Response.json({ ok: true });
  } catch (e) {
    console.error('[evento]', e);
    return Response.json({ ok: false }, { status: 500 });
  }
}
