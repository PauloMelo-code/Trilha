'use client';
// Funções que rodam no navegador: sessão do quiz, eventos e pixel.
import type { Respostas } from './quiz';

const CHAVE = 'trilha-sessao';

export type SessaoLocal = { id: string; respostas: Respostas; trilha?: string; utm: Record<string, string> };

function ler(): SessaoLocal | null {
  try {
    const bruto = localStorage.getItem(CHAVE);
    return bruto ? (JSON.parse(bruto) as SessaoLocal) : null;
  } catch {
    return null;
  }
}

function gravar(s: SessaoLocal) {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(s));
  } catch {
    /* navegador sem armazenamento: segue só em memória */
  }
}

function novoId() {
  try {
    return crypto.randomUUID();
  } catch {
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  }
}

const UTMS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid'];

export function sessaoAtual(): SessaoLocal {
  const existente = ler();
  if (existente) return existente;
  const utm: Record<string, string> = {};
  try {
    const p = new URLSearchParams(window.location.search);
    for (const k of UTMS) {
      const v = p.get(k);
      if (v) utm[k] = v.slice(0, 120);
    }
  } catch {
    /* sem URL */
  }
  const s: SessaoLocal = { id: novoId(), respostas: {}, utm };
  gravar(s);
  return s;
}

export function salvarRespostas(respostas: Respostas, trilha?: string) {
  const s = sessaoAtual();
  const nova = { ...s, respostas: { ...s.respostas, ...respostas }, trilha: trilha ?? s.trilha };
  gravar(nova);
  return nova;
}

export function reiniciarSessao() {
  try {
    localStorage.removeItem(CHAVE);
  } catch {
    /* nada */
  }
  return sessaoAtual();
}

export function registrar(tela: string, dados: Record<string, unknown> = {}) {
  const s = sessaoAtual();
  const corpo = JSON.stringify({ sessaoId: s.id, tela, dados, respostas: s.respostas, trilha: s.trilha, utm: s.utm });
  try {
    if (navigator.sendBeacon) {
      navigator.sendBeacon('/api/evento', new Blob([corpo], { type: 'application/json' }));
      return;
    }
  } catch {
    /* cai no fetch */
  }
  fetch('/api/evento', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: corpo, keepalive: true }).catch(
    () => {},
  );
}

type Fbq = (...args: unknown[]) => void;

export function pixel(evento: string, params?: Record<string, unknown>, custom = false) {
  const fbq = (window as unknown as { fbq?: Fbq }).fbq;
  if (!fbq) return;
  fbq(custom ? 'trackCustom' : 'track', evento, params ?? {});
}
