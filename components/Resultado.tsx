'use client';
import { useEffect, useRef, useState } from 'react';
import { Icone, Logo, Marca } from './Marca';
import { OBJETIVOS, LOCAIS, SERVICOS, escolherTrilha, montarPlano, rotulo, textoTempo, type Respostas } from '@/lib/quiz';
import { TOTAL_CURSOS_PASSAPORTE, horasDaTrilha, linkCheckout } from '@/lib/trilhas';
import { pixel, registrar, sessaoAtual } from '@/lib/cliente';
import { ESCOLA, type Config } from '@/lib/config';

const DOR: Record<string, string> = {
  'ninguem-chama': 'manda currículo e ninguém chama',
  'nao-sei-pedem': 'não sabe o que as empresas pedem',
  entrevista: 'fica inseguro na hora da entrevista',
  caro: 'acha que curso bom costuma ser caro',
  comecar: 'não sabe por onde começar',
};

export function Resultado({ respostas: r, config }: { respostas: Respostas; config: Config }) {
  const trilha = escolherTrilha(r);
  const horas = Number(r.tempo ?? '1') || 1;
  const plano = montarPlano(trilha, horas);
  const total = horasDaTrilha(trilha);
  const enem = trilha.id === 'enem';
  const [sessao, setSessao] = useState({ id: '', utm: {} as Record<string, string> });

  const registrado = useRef(false);
  useEffect(() => {
    const s = sessaoAtual();
    setSessao({ id: s.id, utm: s.utm });
    if (registrado.current) return;
    registrado.current = true;
    registrar('resultado', { trilha: trilha.id });
    pixel('ViewContent', { content_name: `Trilha ${trilha.nome}`, value: 19.9, currency: 'BRL' });
  }, [trilha.id, trilha.nome]);

  const linkTrilha = sessao.id ? linkCheckout('trilha', trilha, sessao.id, sessao.utm) : '#planos';
  const linkPassaporte = sessao.id ? linkCheckout('passaporte', trilha, sessao.id, sessao.utm) : '#planos';

  const clicar = (plano: 'trilha' | 'passaporte') => {
    registrar('clique_plano', { plano, trilha: trilha.id });
    pixel('InitiateCheckout', {
      content_name: plano === 'trilha' ? `Trilha ${trilha.nome}` : 'Passaporte Total',
      value: plano === 'trilha' ? 19.9 : 29.9,
      currency: 'BRL',
    });
  };

  const lugar = r.objetivo === 'renda-extra' ? rotulo(SERVICOS, r.local) : rotulo(LOCAIS, r.local);
  const frase = enem
    ? `Você disse que ${DOR[r.incomodo ?? 'comecar'] ?? DOR.comecar}. Este plano organiza as ${trilha.cursos.length} matérias da prova, e a primeira revisão termina em ${plano.diasPrimeiro} ${plano.diasPrimeiro === 1 ? 'dia' : 'dias'}.`
    : `Você disse que ${DOR[r.incomodo ?? 'comecar'] ?? DOR.comecar}. Este plano coloca ${trilha.cursos.length} cursos da área no seu currículo, e o primeiro sai em ${plano.diasPrimeiro} ${plano.diasPrimeiro === 1 ? 'dia' : 'dias'}.`;

  const cursoExemplo = [...trilha.cursos].sort((a, b) => b.horas - a.horas)[0];

  return (
    <main className="tela" style={{ minHeight: 'auto' }}>
      <header className="topo">
        <Marca />
        <span className="selo"><Icone nome="shield-check-green" tamanho={16} /> Ambiente seguro</span>
      </header>

      {/* 1. O plano */}
      <section className="secao" style={{ paddingTop: 16 }}>
        <span className="sobrelinha">Seu plano está pronto</span>
        <h1 className="titulo">Sua trilha: {trilha.nome}</h1>
        <p className="subtitulo" style={{ color: 'var(--ink)', fontSize: 16 }}>{frase}</p>
        <div className="chips">
          <span className="chip">{rotulo(OBJETIVOS, r.objetivo)}</span>
          {lugar && <span className="chip">{lugar}</span>}
          <span className="chip">{textoTempo(horas)}</span>
        </div>
        <div className="previa">
          <div className="numeros">
            <div><strong>{trilha.cursos.length}</strong><span>cursos</span></div>
            <div><strong>{total} h</strong><span>de certificado</span></div>
            <div><strong>{plano.diasPrimeiro} {plano.diasPrimeiro === 1 ? 'dia' : 'dias'}</strong><span>até o 1º certificado</span></div>
          </div>
        </div>
        <a className="btn" href={linkTrilha} onClick={() => clicar('trilha')}>
          Começar por R$ 19,90 <Icone nome="arrow-right-ink" tamanho={18} />
        </a>
        <p className="nota">Pagamento único · Pix ou cartão · garantia de 7 dias</p>
      </section>

      {/* 2. Antes e depois */}
      <section className="secao cinza">
        <h2>{enem ? 'O que muda na sua preparação' : 'O que muda no seu currículo'}</h2>
        <p className="subtitulo">{enem ? 'Cada matéria vira uma etapa com certificado.' : 'A parte de cursos é a que mais muda com a trilha.'}</p>
        <div className="antes-depois">
          <div className="cv">
            <span className="cv-rotulo">HOJE · CURSOS</span>
            <p className="subtitulo" style={{ margin: 0 }}>{r.curriculo === 'ja-tem' ? 'Poucos cursos da área' : enem ? 'Estudo sem plano' : 'Nenhum curso da área'}</p>
          </div>
          <div className="cv depois">
            <span className="cv-rotulo" style={{ color: 'var(--green)' }}>COM A TRILHA · CURSOS</span>
            <ul>
              {trilha.cursos.map((c) => (
                <li key={c.nome}><Icone nome="check-green" tamanho={18} /> {c.nome}, {c.horas} h</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 3. Plano de estudo */}
      <section className="secao">
        <h2>Seu plano, com {textoTempo(horas)}</h2>
        <p className="subtitulo">Começa pelo curso mais curto, para o primeiro certificado sair rápido.</p>
        <ol className="linha-tempo">
          {plano.etapas.map((e) => (
            <li key={e.curso}>
              <span className="quando">{e.quando}</span>
              <span><span className="curso">{e.curso}</span><br /><span className="detalhe">{e.detalhe}</span></span>
            </li>
          ))}
        </ol>
        {horas < 2 && <p className="subtitulo">Com 2 horas por dia, você termina em {plano.semanasCom2h} semanas.</p>}
      </section>

      {/* 4. Certificado */}
      <section className="secao cinza">
        <h2>Um certificado por curso</h2>
        <p className="subtitulo">Digital, com a carga horária, pronto para anexar.</p>
        <div className="certificado" role="img" aria-label={`Modelo de certificado do curso ${cursoExemplo.nome}, ${cursoExemplo.horas} horas`}>
          <span className="cert-titulo">CERTIFICADO DE CONCLUSÃO</span>
          <span>Certificamos que</span>
          <span className="cert-nome">Seu nome aqui</span>
          <span>concluiu o curso livre <strong>{cursoExemplo.nome}</strong>, com carga horária de <strong>{cursoExemplo.horas} horas</strong>.</span>
          <div className="cert-rodape">
            <span>{ESCOLA.nome}<br />CNPJ {ESCOLA.cnpj}</span>
            <Logo tamanho={28} />
          </div>
        </div>
        <p className="mini">Imagem ilustrativa. O certificado é emitido pela {ESCOLA.nome}.</p>
      </section>

      {/* 5. Planos: título, preço e botão alinhados */}
      <section className="secao" id="planos">
        <h2>Escolha como começar</h2>
        <div className="planos">
          <div className="plano">
            <span className="etiqueta">Sua trilha</span>
            <span className="nome-plano">Plano Trilha</span>
            <div>
              <div className="preco"><small>R$</small><strong>19,90</strong></div>
              <div className="preco-sub">pagamento único</div>
            </div>
            <ul>
              <li><Icone nome="check-green" tamanho={16} /> {trilha.cursos.length} cursos da trilha {trilha.curto}</li>
              <li><Icone nome="check-green" tamanho={16} /> {total} h de certificado</li>
              <li><Icone nome="check-green" tamanho={16} /> Plano de estudo do seu jeito</li>
              <li><Icone nome="check-green" tamanho={16} /> Acesso por 12 meses</li>
            </ul>
            <a className="btn secundario" href={linkTrilha} onClick={() => clicar('trilha')}>Escolher</a>
          </div>
          <div className="plano destaque">
            <span className="etiqueta">Mais completo</span>
            <span className="nome-plano">Passaporte Total</span>
            <div>
              <div className="preco"><small>R$</small><strong>29,90</strong></div>
              <div className="preco-sub">pagamento único</div>
            </div>
            <ul>
              <li><Icone nome="check-green" tamanho={16} /> As 8 trilhas, {TOTAL_CURSOS_PASSAPORTE} cursos</li>
              <li><Icone nome="check-green" tamanho={16} /> Todos os certificados</li>
              <li><Icone nome="check-green" tamanho={16} /> Plano de estudo do seu jeito</li>
              <li><Icone nome="check-green" tamanho={16} /> Acesso por 12 meses</li>
            </ul>
            <a className="btn escuro" href={linkPassaporte} onClick={() => clicar('passaporte')}>Escolher</a>
          </div>
        </div>
        <p className="nota"><Icone nome="lock-simple-gray" tamanho={14} /> Pix ou cartão · pagamento processado pela Wiven</p>
        <p className="subtitulo" style={{ textAlign: 'center' }}>Em muitas plataformas, o certificado é cobrado à parte. Aqui, todos já estão no preço.</p>
      </section>

      {/* 6. Incluso e garantia */}
      <section className="secao cinza">
        <h2>O que está incluso</h2>
        <ul className="inclusos">
          <li><span className="ic"><Icone nome="certificate-ink" /></span>Certificado digital de cada curso, com a carga horária</li>
          <li><span className="ic"><Icone nome="whatsapp-logo-ink" /></span>Acesso na hora, por e-mail e WhatsApp</li>
          <li><span className="ic"><Icone nome="calendar-check-ink" /></span>Plano de estudo montado pelo seu tempo</li>
          <li><span className="ic"><Icone nome="read-cv-logo-ink" /></span>Dica do primeiro curso para começar e certificar rápido</li>
        </ul>
        <div className="garantia">
          <Icone nome="seal-check-green" tamanho={32} />
          <div>
            <strong>Garantia de 7 dias</strong>
            <p className="subtitulo" style={{ marginTop: 4 }}>Não gostou? Peça o reembolso em até 7 dias e receba 100% do valor.</p>
          </div>
        </div>
      </section>

      {/* 7. Guardar o plano no WhatsApp (opcional) */}
      <GuardarPlano sessaoId={sessao.id} />

      {/* 8. Objeções */}
      <section className="secao">
        <h2>Antes de decidir</h2>
        <div>
          <details className="faq">
            <summary>Por que custa só R$ 19,90?</summary>
            <p>Porque tudo é automático: não tem vendedor nem atendimento manual. E você tem 7 dias para pedir o dinheiro de volta.</p>
          </details>
          <details className="faq">
            <summary>O certificado vale para quê?</summary>
            <p>É um certificado de curso livre, com a carga horária de cada curso. Serve para o currículo e, conforme a regra da sua faculdade ou do edital, para horas complementares e prova de títulos.</p>
          </details>
          <details className="faq">
            <summary>Tenho pouco tempo. Dá para fazer?</summary>
            <p>Dá. O plano se ajusta ao tempo que você tem, e o primeiro curso é o mais curto. O acesso vale por 12 meses, no celular ou no computador.</p>
          </details>
          <details className="faq">
            <summary>Como recebo o acesso?</summary>
            <p>Logo depois do pagamento, por e-mail e WhatsApp. No Pix, a liberação costuma levar poucos minutos.</p>
          </details>
        </div>
      </section>

      <Rodape config={config} />

      <div className="barra-fixa">
        <div>
          <span className="resumo"><span>Trilha {trilha.nome}</span><strong>R$ 19,90</strong></span>
          <a className="btn" href={linkTrilha} onClick={() => clicar('trilha')}>Quero começar</a>
        </div>
      </div>
    </main>
  );
}

function GuardarPlano({ sessaoId }: { sessaoId: string }) {
  const [numero, setNumero] = useState('');
  const [estado, setEstado] = useState<'livre' | 'enviando' | 'ok' | 'erro'>('livre');
  const [erro, setErro] = useState('');

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    setEstado('enviando');
    try {
      const r = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessaoId, whatsapp: numero }),
      });
      const b = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(b.erro || 'Não foi possível enviar.');
      setEstado('ok');
      pixel('Lead', {}, false, numero);
    } catch (er) {
      setErro((er as Error).message);
      setEstado('erro');
    }
  };

  return (
    <section className="secao">
      <h2>Quer guardar seu plano?</h2>
      <p className="subtitulo">Enviamos uma cópia no seu WhatsApp. É opcional.</p>
      {estado === 'ok' ? (
        <div className="aviso-ok"><Icone nome="check-circle-green" tamanho={20} /> Pronto! Confira o seu WhatsApp.</div>
      ) : (
        <form className="campo" onSubmit={enviar}>
          <label htmlFor="whats" className="sr-only">WhatsApp com DDD</label>
          <input
            id="whats"
            inputMode="tel"
            autoComplete="tel"
            placeholder="WhatsApp com DDD"
            value={numero}
            onChange={(e) => setNumero(e.target.value)}
            required
          />
          <button className="btn escuro" disabled={estado === 'enviando' || !sessaoId}>
            {estado === 'enviando' ? 'Enviando…' : 'Enviar'}
          </button>
        </form>
      )}
      {estado === 'erro' && <p className="mini" style={{ color: '#B3261E' }}>{erro}</p>}
      <p className="mini">
        Ao enviar, você aceita receber mensagens sobre a sua trilha, conforme a <a href="/privacidade">Política de Privacidade</a>. Para sair, responda SAIR.
      </p>
    </section>
  );
}

export function Rodape({ config }: { config: Config }) {
  return (
    <footer className="rodape">
      <Marca />
      <span>{config.empresaNome} · CNPJ {config.empresaCnpj}</span>
      {config.empresaCnpj !== ESCOLA.cnpj && (
        <span>Cursos ministrados e certificados pela {ESCOLA.nome}, CNPJ {ESCOLA.cnpj}.</span>
      )}
      <nav>
        <a href="/termos">Termos de uso</a>
        <a href="/privacidade">Política de privacidade</a>
        {config.emailSuporte && <a href={`mailto:${config.emailSuporte}`}>Contato</a>}
      </nav>
      <span>Cursos livres com certificado de conclusão. Não substituem formação técnica ou superior reconhecida pelo MEC.</span>
    </footer>
  );
}
