'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Icone, Marca } from './Marca';
import { Resultado } from './Resultado';
import {
  COMPROMISSOS, CURRICULO, CURRICULO_ENEM, INCOMODOS, INCOMODOS_ENEM, LOCAIS, OBJETIVOS, SERVICOS, SONHOS, TEMPOS,
  escolherTrilha, espelho, montarPlano, rotulo, textoTempo, type Opcao, type Respostas,
} from '@/lib/quiz';
import { horasDaTrilha } from '@/lib/trilhas';
import { pixel, registrar, reiniciarSessao, salvarRespostas, sessaoAtual } from '@/lib/cliente';
import type { Config } from '@/lib/config';

type Etapa =
  | 'objetivo' | 'local' | 'curriculo' | 'incomodo' | 'espelho'
  | 'sonho' | 'tempo' | 'compromisso' | 'analise' | 'resultado';

// Número da pergunta mostrado no topo ("3 de 7"). O espelho e a análise não contam.
const NUMERO: Partial<Record<Etapa, number>> = {
  objetivo: 1, local: 2, curriculo: 3, incomodo: 4, espelho: 4, sonho: 5, tempo: 6, compromisso: 7,
};

export function Quiz({ config, objetivoInicial }: { config: Config; objetivoInicial?: string }) {
  const [r, setR] = useState<Respostas>({});
  const [etapa, setEtapa] = useState<Etapa>('objetivo');
  const [historico, setHistorico] = useState<Etapa[]>([]);
  const iniciou = useRef(false);

  // Começo: nova sessão a cada diagnóstico. Anúncio por objetivo (?objetivo=enem) pula a pergunta 1.
  useEffect(() => {
    if (iniciou.current) return;
    iniciou.current = true;
    // Um novo diagnóstico começa uma nova sessão.
    if (sessaoAtual().respostas.objetivo) reiniciarSessao();
    if (objetivoInicial && OBJETIVOS.some((o) => o.valor === objetivoInicial)) {
      const novo = { objetivo: objetivoInicial };
      setR(novo);
      salvarRespostas(novo);
      setEtapa(objetivoInicial === 'enem' ? 'curriculo' : 'local');
    }
    registrar('quiz_inicio', { objetivoInicial: objetivoInicial ?? null });
    pixel('QuizInicio', {}, true);
  }, [objetivoInicial]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
    if (etapa !== 'objetivo') registrar(etapa);
  }, [etapa]);

  const trilha = useMemo(() => escolherTrilha(r), [r]);

  const ir = (proxima: Etapa) => {
    setHistorico((h) => [...h, etapa]);
    setEtapa(proxima);
  };
  const voltar = () => {
    setHistorico((h) => {
      const anterior = h[h.length - 1];
      if (anterior) setEtapa(anterior);
      return h.slice(0, -1);
    });
  };

  const responder = (campo: keyof Respostas, valor: string) => {
    const novo = { ...r, [campo]: valor };
    setR(novo);
    salvarRespostas(novo, escolherTrilha(novo).id);
  };

  const proximaDe = (e: Etapa): Etapa => {
    switch (e) {
      case 'objetivo': return r.objetivo === 'enem' ? 'curriculo' : 'local';
      case 'local': return 'curriculo';
      case 'curriculo': return 'incomodo';
      case 'incomodo': return 'espelho';
      case 'espelho': return 'sonho';
      case 'sonho': return 'tempo';
      case 'tempo': return 'compromisso';
      case 'compromisso': return 'analise';
      default: return 'resultado';
    }
  };

  if (etapa === 'resultado') return <Resultado respostas={r} config={config} />;
  if (etapa === 'analise') return <Analise r={r} aoTerminar={() => ir('resultado')} />;

  const numero = NUMERO[etapa] ?? 7;
  const podeVoltar = historico.length > 0;

  return (
    <main className="tela">
      <Topo numero={numero} aoVoltar={podeVoltar ? voltar : undefined} />
      <div className="corpo">
        {etapa === 'objetivo' && (
          <Pergunta
            sobrelinha="Diagnóstico gratuito · 1 minuto"
            titulo="O que você quer conquistar agora?"
            opcoes={OBJETIVOS}
            valor={r.objetivo}
            aoEscolher={(v) => responder('objetivo', v)}
            rotuloGrupo="Objetivo"
          />
        )}

        {etapa === 'local' && (
          <>
            <FaixaObjetivo r={r} aoAlterar={() => { setHistorico([]); setEtapa('objetivo'); }} />
            {r.objetivo === 'renda-extra' ? (
              <Pergunta
                titulo="Que tipo de serviço você quer oferecer?"
                subtitulo="Cada serviço pede cursos diferentes."
                opcoes={SERVICOS}
                valor={r.local}
                aoEscolher={(v) => responder('local', v)}
                rotuloGrupo="Serviço"
              />
            ) : (
              <Pergunta
                titulo="Onde você se imagina trabalhando?"
                subtitulo="Cada lugar pede cursos diferentes no currículo."
                opcoes={LOCAIS}
                valor={r.local}
                aoEscolher={(v) => responder('local', v)}
                rotuloGrupo="Local de trabalho"
                grade
              />
            )}
          </>
        )}

        {etapa === 'curriculo' && (
          <Pergunta
            titulo={r.objetivo === 'enem' ? 'Como estão os seus estudos hoje?' : 'Como está o seu currículo hoje?'}
            subtitulo="Pode ser sincero. O plano parte de onde você está."
            opcoes={r.objetivo === 'enem' ? CURRICULO_ENEM : CURRICULO}
            valor={r.curriculo}
            aoEscolher={(v) => responder('curriculo', v)}
            rotuloGrupo="Situação atual"
          />
        )}

        {etapa === 'incomodo' && (
          <Pergunta
            titulo={r.objetivo === 'enem' ? 'O que mais te preocupa sobre a prova?' : 'O que mais te incomoda nessa busca?'}
            subtitulo="Escolha o que mais pesa hoje."
            opcoes={r.objetivo === 'enem' ? INCOMODOS_ENEM : INCOMODOS}
            valor={r.incomodo}
            aoEscolher={(v) => responder('incomodo', v)}
            rotuloGrupo="O que incomoda"
          />
        )}

        {etapa === 'espelho' && <Espelho r={r} />}

        {etapa === 'sonho' && (
          <Pergunta
            titulo={r.objetivo === 'enem' ? 'O que muda na sua vida quando você passar?' : 'O que muda na sua vida quando essa vaga sair?'}
            subtitulo="É para chegar aqui que o plano existe."
            opcoes={SONHOS}
            valor={r.sonho}
            aoEscolher={(v) => responder('sonho', v)}
            rotuloGrupo="O que muda"
          />
        )}

        {etapa === 'tempo' && (
          <Pergunta
            titulo="Quanto tempo por dia você consegue estudar?"
            subtitulo={`A trilha ${trilha.nome} tem ${horasDaTrilha(trilha)} h. O plano se ajusta ao seu tempo.`}
            opcoes={TEMPOS}
            valor={r.tempo}
            aoEscolher={(v) => responder('tempo', v)}
            rotuloGrupo="Tempo por dia"
          />
        )}

        {etapa === 'compromisso' && (
          <Pergunta
            sobrelinha="Última pergunta"
            titulo={`Se o plano couber em ${textoTempo(Number(r.tempo ?? '1')).replace(' por dia', '')} por dia, você começa esta semana?`}
            subtitulo="Não tem resposta errada. Ela só ajusta o ritmo do plano."
            opcoes={COMPROMISSOS}
            valor={r.compromisso}
            aoEscolher={(v) => responder('compromisso', v)}
            rotuloGrupo="Quando começar"
          />
        )}

        <div className="rodape-acao">
          <button
            className="btn"
            disabled={!podeAvancar(etapa, r)}
            onClick={() => ir(proximaDe(etapa))}
          >
            {etapa === 'compromisso' ? 'Montar meu plano' : 'Continuar'}
            <Icone nome="arrow-right-ink" tamanho={18} />
          </button>
          {etapa === 'objetivo' && (
            <p className="nota">São 7 perguntas rápidas. No fim, seu plano aparece na hora, sem cadastro.</p>
          )}
          {etapa === 'compromisso' && <p className="nota">Sem cadastro. Você vê tudo antes de decidir.</p>}
        </div>
      </div>
    </main>
  );
}

function podeAvancar(e: Etapa, r: Respostas) {
  const campo: Partial<Record<Etapa, keyof Respostas>> = {
    objetivo: 'objetivo', local: 'local', curriculo: 'curriculo', incomodo: 'incomodo',
    sonho: 'sonho', tempo: 'tempo', compromisso: 'compromisso',
  };
  const c = campo[e];
  return c ? Boolean(r[c]) : true;
}

export function Topo({ numero, aoVoltar }: { numero?: number; aoVoltar?: () => void }) {
  return (
    <>
      <header className={`topo ${aoVoltar ? 'com-voltar' : ''}`}>
        <div className="marca">
          {aoVoltar && (
            <button className="voltar" onClick={aoVoltar} aria-label="Voltar">
              <Icone nome="caret-left-ink" tamanho={20} />
            </button>
          )}
          <Marca />
        </div>
        {numero ? <span className="passo">{numero} de 7</span> : null}
      </header>
      {numero ? (
        <div className="progresso" style={{ gridTemplateColumns: 'repeat(7, minmax(0, 1fr))' }} role="img" aria-label={`Pergunta ${numero} de 7`}>
          {Array.from({ length: 7 }, (_, i) => (
            <span key={i} className={i < numero ? 'feito' : ''} />
          ))}
        </div>
      ) : null}
    </>
  );
}

function Pergunta(props: {
  sobrelinha?: string;
  titulo: string;
  subtitulo?: string;
  opcoes: Opcao[];
  valor?: string;
  aoEscolher: (v: string) => void;
  rotuloGrupo: string;
  grade?: boolean;
}) {
  const { opcoes, valor, aoEscolher, grade } = props;
  return (
    <>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {props.sobrelinha && <span className="sobrelinha">{props.sobrelinha}</span>}
        <h1 className="titulo">{props.titulo}</h1>
        {props.subtitulo && <p className="subtitulo">{props.subtitulo}</p>}
      </div>
      <div role="radiogroup" aria-label={props.rotuloGrupo} className={grade ? 'grade' : 'opcoes'}>
        {opcoes.map((o) =>
          grade ? (
            <button key={o.valor} role="radio" aria-checked={valor === o.valor} className="cartao-opcao" onClick={() => aoEscolher(o.valor)}>
              <span className="radio" />
              {o.icone && <Icone nome={o.icone} tamanho={34} />}
              <span className="opcao-titulo">{o.titulo}</span>
            </button>
          ) : (
            <button key={o.valor} role="radio" aria-checked={valor === o.valor} className="opcao" onClick={() => aoEscolher(o.valor)}>
              {o.icone && <Icone nome={o.icone} tamanho={28} />}
              <span className="opcao-textos">
                <span className="opcao-titulo">{o.titulo}</span>
                {o.sub && <span className="opcao-sub">{o.sub}</span>}
              </span>
              <span className="radio" />
            </button>
          ),
        )}
      </div>
    </>
  );
}

function FaixaObjetivo({ r, aoAlterar }: { r: Respostas; aoAlterar: () => void }) {
  return (
    <div className="faixa">
      <span>
        <Icone nome="check-circle-green" tamanho={18} />
        Objetivo: {rotulo(OBJETIVOS, r.objetivo).toLowerCase()}
      </span>
      <button onClick={aoAlterar}>Alterar</button>
    </div>
  );
}

function Espelho({ r }: { r: Respostas }) {
  const trilha = escolherTrilha(r);
  const { citacao, explicacao } = espelho(r, trilha);
  const hoje = r.curriculo === 'ja-tem' ? 'Alguns' : '0';
  return (
    <>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <span className="sobrelinha">Você disse</span>
        <p className="citacao">“{citacao}.”</p>
        <p className="subtitulo" style={{ color: 'var(--ink)', fontSize: 16 }}>{explicacao}</p>
      </div>
      <div className="comparativo" aria-label="Comparativo do currículo">
        <div className="comparativo-linha"><span>{trilha.id === 'enem' ? 'Na sua preparação' : 'No seu currículo'}</span><span>Hoje</span><span>Com o plano</span></div>
        <div className="comparativo-linha">
          <span>{trilha.id === 'enem' ? 'Matérias revisadas' : 'Cursos da área'}</span>
          <strong>{hoje}</strong>
          <strong className="bom">{trilha.cursos.length}</strong>
        </div>
        <div className="comparativo-linha">
          <span>Horas de certificado</span>
          <strong>0</strong>
          <strong className="bom">{horasDaTrilha(trilha)} h</strong>
        </div>
      </div>
      <p className="subtitulo">Dá para mudar isso sem curso caro. Faltam 3 perguntas para fechar o seu plano.</p>
    </>
  );
}

function Analise({ r, aoTerminar }: { r: Respostas; aoTerminar: () => void }) {
  const [pct, setPct] = useState(8);
  const trilha = escolherTrilha(r);
  const horas = Number(r.tempo ?? '1') || 1;
  const plano = montarPlano(trilha, horas);

  useEffect(() => {
    const t = setInterval(() => setPct((p) => Math.min(100, p + 6)), 160);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    if (pct >= 100) {
      const t = setTimeout(aoTerminar, 500);
      return () => clearTimeout(t);
    }
  }, [pct, aoTerminar]);

  const itens = [
    { rotulo: 'Objetivo', valor: rotulo(OBJETIVOS, r.objetivo).toLowerCase() },
    trilha.id === 'enem'
      ? { rotulo: 'Estudos hoje', valor: rotulo(CURRICULO_ENEM, r.curriculo).toLowerCase() }
      : { rotulo: 'Currículo hoje', valor: rotulo(CURRICULO, r.curriculo).toLowerCase() },
    { rotulo: 'Tempo', valor: textoTempo(horas) },
  ];

  return (
    <main className="tela">
      <Topo numero={7} />
      <div className="corpo" style={{ gap: 24, paddingTop: 32 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <h1 className="titulo">Montando seu plano</h1>
            <span className="titulo" style={{ color: 'var(--green)' }} aria-live="polite">{pct}%</span>
          </div>
          <div className="barra" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
            <div style={{ width: `${pct}%` }} />
          </div>
        </div>
        <ul className="lista-check">
          {itens.map((i) => (
            <li key={i.rotulo}>
              <Icone nome="check-circle-green" tamanho={24} />
              <span><span style={{ color: 'var(--muted)' }}>{i.rotulo}:</span> <strong>{i.valor}</strong></span>
            </li>
          ))}
          <li>
            {pct < 100 ? <span className="girando" aria-hidden="true" /> : <Icone nome="check-circle-green" tamanho={24} />}
            <strong>Escolhendo {trilha.cursos.length} cursos entre 71…</strong>
          </li>
        </ul>
        <div className="previa">
          <span className="rotulo">Prévia do seu resultado</span>
          <span className="titulo" style={{ fontSize: 24 }}>Trilha {trilha.nome}</span>
          <div className="numeros">
            <div><strong>{trilha.cursos.length}</strong><span>cursos</span></div>
            <div><strong>{plano.total} h</strong><span>de certificado</span></div>
            <div><strong>{plano.diasPrimeiro} {plano.diasPrimeiro === 1 ? 'dia' : 'dias'}</strong><span>até o 1º certificado</span></div>
          </div>
        </div>
        <div className="rodape-acao">
          <button className="btn" onClick={aoTerminar}>
            Ver meu plano completo <Icone nome="arrow-right-ink" tamanho={18} />
          </button>
          <p className="nota">Sem cadastro. Você vê tudo antes de decidir.</p>
        </div>
      </div>
    </main>
  );
}
