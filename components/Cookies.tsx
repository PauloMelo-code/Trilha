'use client';
import { useEffect, useState } from 'react';
import { enviarServidor } from '@/lib/cliente';

const CHAVE = 'trilha-cookies';

declare global {
  interface Window {
    fbq?: ((...args: unknown[]) => void) & { callMethod?: unknown; queue?: unknown[]; loaded?: boolean; version?: string; push?: unknown };
    _fbq?: unknown;
  }
}

// O fbclid (clique no anúncio) chega na URL da 1ª página. O Pixel só carrega depois do "Aceitar", às vezes já em
// outra página: guardamos o clique e, ao carregar, gravamos o cookie _fbc que a Meta usa para ligar a venda ao anúncio.
const FBCLID = 'trilha-fbclid';
function guardarClique() {
  try {
    const v = new URLSearchParams(window.location.search).get('fbclid');
    if (v) localStorage.setItem(FBCLID, JSON.stringify({ v: v.slice(0, 500), ts: Date.now() }));
  } catch {
    /* nada */
  }
}
function gravarFbc() {
  try {
    if (document.cookie.split('; ').some((c) => c.startsWith('_fbc='))) return;
    const g = JSON.parse(localStorage.getItem(FBCLID) || 'null') as { v: string; ts: number } | null;
    if (!g || Date.now() - g.ts > 90 * 864e5) return;
    const dominio = window.location.hostname.split('.').slice(-3).join('.');
    document.cookie = `_fbc=fb.1.${g.ts}.${g.v}; max-age=${90 * 86400}; path=/; domain=.${dominio}; SameSite=Lax`;
  } catch {
    /* nada */
  }
}

function idEvento() {
  try {
    return crypto.randomUUID();
  } catch {
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  }
}

function carregarPixel(id: string) {
  if (!id || window.fbq) return;
  gravarFbc();
  /* eslint-disable */
  (function (f: any, b: Document, e: string, v: string) {
    const n: any = (f.fbq = function () {
      n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
    });
    if (!f._fbq) f._fbq = n;
    n.push = n;
    n.loaded = true;
    n.version = '2.0';
    n.queue = [];
    const t = b.createElement(e) as HTMLScriptElement;
    t.async = true;
    t.src = v;
    const s = b.getElementsByTagName(e)[0];
    s.parentNode!.insertBefore(t, s);
  })(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
  /* eslint-enable */
  window.fbq!('init', id);
  const eventID = idEvento();
  window.fbq!('track', 'PageView', {}, { eventID });
  enviarServidor('PageView', eventID);
}

// Aviso de cookies: o Pixel da Meta só carrega depois que a pessoa aceita (LGPD).
export function Cookies({ pixelId }: { pixelId: string }) {
  const [mostrar, setMostrar] = useState(false);

  useEffect(() => {
    guardarClique();
    let escolha: string | null = null;
    try {
      escolha = localStorage.getItem(CHAVE);
    } catch {
      /* sem armazenamento */
    }
    if (escolha === 'aceito') carregarPixel(pixelId);
    else if (escolha !== 'recusado') setMostrar(true);
  }, [pixelId]);

  if (!mostrar || !pixelId) return null;

  const decidir = (v: 'aceito' | 'recusado') => {
    try {
      localStorage.setItem(CHAVE, v);
    } catch {
      /* nada */
    }
    if (v === 'aceito') carregarPixel(pixelId);
    setMostrar(false);
  };

  return (
    <div className="cookies" role="dialog" aria-label="Aviso de cookies">
      <span>
        Usamos cookies para medir nossos anúncios. Você escolhe. Veja a <a href="/privacidade">Política de Privacidade</a>.
      </span>
      <div>
        <button className="recusar" onClick={() => decidir('recusado')}>Recusar</button>
        <button className="aceitar" onClick={() => decidir('aceito')}>Aceitar</button>
      </div>
    </div>
  );
}
