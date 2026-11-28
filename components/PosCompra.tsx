'use client';
import { useEffect, useState } from 'react';
import { Icone, Marca } from './Marca';
import { FUNIS, ORDEM_TRILHAS, TRILHAS, horasDaTrilha, type TrilhaId } from '@/lib/trilhas';
import { registrar, sessaoAtual } from '@/lib/cliente';
import type { Config } from '@/lib/config';

type Funil = keyof typeof FUNIS;

// Botões de compra e recusa de 1 clique da Wiven (iframe + script do funil).
// O script identifica sozinho em que etapa a pessoa está.
function BotoesWiven({ funil, altura = 150 }: { funil: Funil; altura?: number }) {
  const id = FUNIS[funil];
  useEffect(() => {
    const src = 'https://app.wiven.com.br/scripts/product-funnel.js';
    if (document.querySelector(`script[src="${src}"]`)) return;
    const s = document.createElement('script');
    s.src = src;
    s.async = true;
    document.body.appendChild(s);
  }, []);
  return (
    <iframe
      id={`product-funnel-${id}`}
      src={`https://checkout.wiven.com.br/ext/funnel/${id}`}
      className="funil-botoes"
      style={{ height: altura }}
      frameBorder={0}
      allowTransparency
      allow="payment *"
      title="Botões de compra"
    />
  );
}

function useTrilhaDaSessao(): TrilhaId {
  const [t, setT] = useState<TrilhaId>('comercio');
  useEffect(() => {
    const s = sessaoAtual();
    if (s.trilha && s.trilha in TRILHAS) setT(s.trilha as TrilhaId);
  }, []);
  return t;
}

export function Upsell({ funil }: { funil: Funil }) {
  useEffect(() => registrar('upsell', { funil }), [funil]);
  return (
    <main className="tela">
      <header className="topo"><Marca /></header>
      <div className="corpo">
        <div className="aviso-ok"><Icone nome="check-circle-green" tamanho={20} /> Pagamento aprovado. Seu acesso está a caminho.</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <span className="sobrelinha">Só para quem acabou de entrar</span>
          <h1 className="titulo">Quer incluir inglês nos seus certificados?</h1>
          <p className="subtitulo">Inglês do Zero à Fluência entra no mesmo acesso, com plano de 90 dias.</p>
        </div>
        <div className="produto">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Icone nome="translate-ink" tamanho={34} />
            <strong style={{ fontFamily: 'var(--display)', fontSize: 18 }}>Inglês do Zero à Fluência</strong>
          </div>
          <div className="numeros" style={{ color: 'var(--ink)' }}>
            <div><strong>100 h</strong><span style={{ color: 'var(--muted)' }}>de certificado</span></div>
            <div><strong>298</strong><span style={{ color: 'var(--muted)' }}>aulas</span></div>
            <div><strong>90 dias</strong><span style={{ color: 'var(--muted)' }}>de plano</span></div>
          </div>
          <ul className="lista-check" style={{ gap: 10, fontSize: 15 }}>
            <li><Icone nome="check-green" tamanho={18} /> Do zero: pronúncia e primeiras frases</li>
            <li><Icone nome="check-green" tamanho={18} /> Conversas do dia a dia: compras, horários, direções</li>
            <li><Icone nome="check-green" tamanho={18} /> Texto de entrevista de emprego em inglês</li>
          </ul>
          <div className="preco" style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
            <small>R$</small>
            <strong style={{ fontFamily: 'var(--display)', fontSize: 34, fontWeight: 800 }}>27</strong>
            <span className="mini">pagamento único</span>
          </div>
        </div>
        <BotoesWiven funil={funil} />
        <p className="nota">No cartão, entra com 1 clique, sem digitar os dados de novo.</p>
      </div>
    </main>
  );
}

export function Downsell() {
  const trilhaId = useTrilhaDaSessao();
  useEffect(() => registrar('downsell'), []);
  return (
    <main className="tela">
      <header className="topo"><Marca /></header>
      <div className="corpo">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <span className="sobrelinha">Última opção antes do seu acesso</span>
          <h1 className="titulo">Libere as 8 trilhas por mais R$ 9,90</h1>
          <p className="subtitulo">Você levou 1 trilha. Com o upgrade, ganha as outras 7 e os 71 cursos por 12 meses, com todos os certificados.</p>
        </div>
        <ul className="trilhas-lista">
          {ORDEM_TRILHAS.map((id) => {
            const t = TRILHAS[id];
            const sua = id === trilhaId;
            return (
              <li key={id} className={sua ? 'sua' : ''}>
                <strong>{t.nome}{sua ? ' · já é sua' : ''}</strong>
                <span>{t.cursos.length} cursos · {horasDaTrilha(t)} h</span>
              </li>
            );
          })}
        </ul>
        <p className="subtitulo" style={{ color: 'var(--ink)' }}>
          Você pagou R$ 19,90. Com o upgrade, o total fica <strong>R$ 29,80</strong>.
        </p>
        <BotoesWiven funil="trilha" />
      </div>
    </main>
  );
}

export function Obrigado({ funil, config }: { funil: Funil; config: Config }) {
  const trilhaId = useTrilhaDaSessao();
  const t = TRILHAS[trilhaId];
  const primeiro = [...t.cursos].sort((a, b) => a.horas - b.horas)[0];
  useEffect(() => registrar('obrigado', { funil }), [funil]);
  const zap = config.whatsappSuporte
    ? `https://wa.me/${config.whatsappSuporte}?text=${encodeURIComponent('Oi! Não recebi meu acesso à Trilha Contratado.')}`
    : '';
  return (
    <main className="tela">
      <header className="topo"><Marca /></header>
      <div className="corpo">
        <Icone nome="seal-check-green" tamanho={48} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <h1 className="titulo">Compra confirmada</h1>
          <p className="subtitulo">Seu login chega em instantes no WhatsApp e no e-mail informados na compra. Veja como tirar o primeiro certificado rápido.</p>
        </div>
        <ol className="passos">
          <li><span className="num">1</span><span>Abra a mensagem no WhatsApp ou no e-mail e toque no link de acesso</span></li>
          <li><span className="num">2</span><span>Comece por {primeiro.nome}, o curso de {primeiro.horas} horas</span></li>
          <li><span className="num">3</span><span>Terminou? Baixe o certificado na hora</span></li>
          <li><span className="num">4</span><span>Coloque o curso no currículo e siga o plano</span></li>
        </ol>
        {config.portalAluno && (
          <a className="btn" href={config.portalAluno}>Entrar na área do aluno <Icone nome="arrow-right-ink" tamanho={18} /></a>
        )}
        {zap && (
          <a className="btn secundario" href={zap}>
            <Icone nome="whatsapp-logo-green" tamanho={20} /> Não recebeu? Fale com o assistente
          </a>
        )}
        <a className="link-discreto" style={{ alignSelf: 'center' }} href="/curriculo-pronto">
          Adicionou o Currículo Pronto? Baixe os modelos aqui
        </a>
        <p className="nota">A liberação no Pix costuma levar poucos minutos. No cartão, depende da aprovação da operadora.</p>
        {/* Mantém o funil da Wiven ativo também na página final, como pede a documentação. */}
        <div aria-hidden="true" style={{ height: 0, overflow: 'hidden' }}>
          <BotoesWiven funil={funil} altura={1} />
        </div>
        <p className="mini" style={{ textAlign: 'center' }}>{config.empresaNome} · CNPJ {config.empresaCnpj}</p>
      </div>
    </main>
  );
}
