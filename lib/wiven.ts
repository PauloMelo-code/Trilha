// Único arquivo que conhece o formato do aviso (webhook) da Wiven.
// Formato oficial: https://app.wiven.com.br/docs/v1/webhooks/payment
import { OFERTAS } from './trilhas';

export type EventoWiven = {
  tipo: 'aprovado' | 'reembolso' | 'chargeback';
  wivenId: string;
  ofertaCodigo: string;
  nome: string;
  email: string;
  whatsapp?: string;
  sessaoId?: string;
};

const TIPOS: Record<string, EventoWiven['tipo']> = {
  TRANSACTION_PAID: 'aprovado',
  TRANSACTION_REFUNDED: 'reembolso',
  TRANSACTION_CHARGED_BACK: 'chargeback',
};

// O order bump não tem offerCode próprio no aviso: chega como mais um item do pedido.
// Produto do order bump na Wiven -> código da oferta dele.
const BUMPS: Record<string, string> = {
  cmwzl5nwr07bl01oh8n1x4xu9: OFERTAS.curriculo, // Currículo Pronto
};

export function lerEventosWiven(p: any): EventoWiven[] {
  const tipo = TIPOS[String(p?.event ?? '')];
  if (!tipo) return []; // transação criada e carrinho abandonado: recuperação, não liberação

  const t = p.transaction ?? {};
  const c = p.client ?? {};
  const email = String(c.email ?? '').trim().toLowerCase();
  const wivenId = String(t.id ?? '');
  if (!email || !wivenId || !p.offerCode) throw new Error('aviso da Wiven sem e-mail, transação ou oferta');

  let sessaoId: string | undefined;
  try {
    sessaoId = new URL(p.checkoutUrl).searchParams.get('sid') ?? undefined;
  } catch {
    /* sem link de checkout */
  }

  const base = {
    tipo,
    wivenId,
    email,
    sessaoId,
    nome: String(c.name ?? ''),
    whatsapp: c.phone ? String(c.phone).replace(/\D/g, '') : undefined,
  };

  const codigos = [String(p.offerCode)];
  for (const item of t.orderItems ?? []) {
    const bump = BUMPS[item?.product?.id];
    if (bump && !codigos.includes(bump)) codigos.push(bump);
  }
  return codigos.map((ofertaCodigo) => ({ ...base, ofertaCodigo }));
}

// Eventos de recuperação (carrinho abandonado, Pix gerado). Guardados para o n8n ou para uma rotina futura.
export function lerRecuperacao(p: any) {
  const evento = String(p?.event ?? '');
  if (evento !== 'SESSION_ABANDONED' && evento !== 'TRANSACTION_CREATED') return null;
  const c = p.client ?? p.session?.client ?? {};
  return {
    evento,
    email: c.email ? String(c.email).toLowerCase() : null,
    whatsapp: c.phone ? String(c.phone).replace(/\D/g, '') : null,
    nome: c.name ? String(c.name) : null,
    ofertaCodigo: p.offerCode ? String(p.offerCode) : null,
  };
}
