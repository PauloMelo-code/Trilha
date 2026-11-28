import { createHash } from 'node:crypto';
import { cookies, headers } from 'next/headers';

export const dynamic = 'force-dynamic';

// API de Conversões da Meta (servidor → Meta). Recebe do navegador o mesmo evento que o Pixel acabou de mandar,
// com o mesmo eventId (a Meta conta uma vez só), e acrescenta o que o navegador perde com bloqueador de anúncio:
// IP, navegador, cookies _fbp/_fbc, um ID da sessão e o WhatsApp do Lead, os dois com hash SHA-256.
// Sem META_CAPI_TOKEN (gerado no Gerenciador de Eventos) a rota não envia nada.
// META_TEST_EVENT_CODE (opcional): manda os eventos para a aba "Eventos de teste" enquanto estiver definido.
const VERSAO = 'v26.0';
const PERMITIDOS = new Set(['PageView', 'QuizInicio', 'ViewContent', 'InitiateCheckout', 'Lead']);
const sha = (s: string) => createHash('sha256').update(s).digest('hex');

function telefone(bruto: unknown) {
  if (typeof bruto !== 'string') return undefined;
  const d = bruto.replace(/\D/g, '');
  if (d.length < 10) return undefined;
  return sha(d.length <= 11 ? `55${d}` : d);
}

export async function POST(req: Request) {
  const pixel = process.env.META_PIXEL_ID;
  const token = process.env.META_CAPI_TOKEN;
  const b = await req.json().catch(() => null);
  if (!b || !PERMITIDOS.has(b.evento) || typeof b.eventId !== 'string' || b.eventId.length > 64) {
    return Response.json({ ok: false }, { status: 400 });
  }
  if (!pixel || !token) return Response.json({ ok: true, enviado: false });

  const h = await headers();
  const c = await cookies();
  const ip = (h.get('x-forwarded-for') ?? '').split(',')[0].trim() || h.get('x-real-ip') || undefined;
  const url = typeof b.url === 'string' && b.url.startsWith('http') ? b.url.slice(0, 1000) : undefined;
  const params = b.params && typeof b.params === 'object' ? b.params : {};
  const custom: Record<string, unknown> = {};
  if (typeof params.value === 'number') custom.value = params.value;
  if (typeof params.currency === 'string') custom.currency = params.currency.slice(0, 3);
  if (typeof params.content_name === 'string') custom.content_name = params.content_name.slice(0, 120);

  const user_data: Record<string, unknown> = {
    client_ip_address: ip,
    client_user_agent: h.get('user-agent') ?? undefined,
    fbp: c.get('_fbp')?.value,
    fbc: c.get('_fbc')?.value,
    external_id: typeof b.sessaoId === 'string' && b.sessaoId ? [sha(b.sessaoId)] : undefined,
    ph: b.evento === 'Lead' ? (telefone(b.ph) ? [telefone(b.ph)] : undefined) : undefined,
    country: [sha('br')],
  };
  const corpo: Record<string, unknown> = {
    data: [{
      event_name: b.evento,
      event_time: Math.floor(Date.now() / 1000),
      event_id: b.eventId,
      action_source: 'website',
      event_source_url: url,
      user_data,
      custom_data: custom,
    }],
  };
  if (process.env.META_TEST_EVENT_CODE) corpo.test_event_code = process.env.META_TEST_EVENT_CODE;

  try {
    const r = await fetch(`https://graph.facebook.com/${VERSAO}/${pixel}/events?access_token=${encodeURIComponent(token)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(corpo),
    });
    if (!r.ok) console.error('[capi]', b.evento, r.status, (await r.text()).slice(0, 300));
    return Response.json({ ok: r.ok, enviado: r.ok });
  } catch (e) {
    console.error('[capi]', e);
    return Response.json({ ok: false }, { status: 502 });
  }
}
