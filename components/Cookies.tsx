'use client';
import { useEffect, useState } from 'react';

const CHAVE = 'trilha-cookies';

declare global {
  interface Window {
    fbq?: ((...args: unknown[]) => void) & { callMethod?: unknown; queue?: unknown[]; loaded?: boolean; version?: string; push?: unknown };
    _fbq?: unknown;
  }
}

function carregarPixel(id: string) {
  if (!id || window.fbq) return;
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
  window.fbq!('track', 'PageView');
}

// Aviso de cookies: o Pixel da Meta só carrega depois que a pessoa aceita (LGPD).
export function Cookies({ pixelId }: { pixelId: string }) {
  const [mostrar, setMostrar] = useState(false);

  useEffect(() => {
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
