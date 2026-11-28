import { TRILHAS, horasDaTrilha, type Trilha, type TrilhaId } from './trilhas';

export type Opcao = { valor: string; titulo: string; sub?: string; icone?: string };

export type Respostas = {
  objetivo?: string;
  local?: string;
  curriculo?: string;
  incomodo?: string;
  sonho?: string;
  tempo?: string;
  compromisso?: string;
};

export const OBJETIVOS: Opcao[] = [
  { valor: 'primeiro-emprego', titulo: 'Primeiro emprego', sub: 'Entrar no mercado com currículo forte', icone: 'briefcase-ink' },
  { valor: 'mudar-de-area', titulo: 'Mudar de área', sub: 'Me qualificar para outra função', icone: 'arrows-left-right-ink' },
  { valor: 'horas', titulo: 'Horas complementares', sub: 'Fechar as horas da faculdade', icone: 'graduation-cap-ink' },
  { valor: 'seletivo', titulo: 'Pontuar em seletivo', sub: 'Somar pontos com certificados', icone: 'medal-ink' },
  { valor: 'renda-extra', titulo: 'Renda extra', sub: 'Aprender um serviço para vender', icone: 'coins-ink' },
  { valor: 'enem', titulo: 'Passar no ENEM', sub: 'Revisar as matérias da prova', icone: 'exam-ink' },
];

export const LOCAIS: Opcao[] = [
  { valor: 'loja', titulo: 'Loja ou mercado', icone: 'storefront-ink' },
  { valor: 'escritorio', titulo: 'Escritório', icone: 'briefcase-ink' },
  { valor: 'saude', titulo: 'Farmácia ou saúde', icone: 'first-aid-kit-ink' },
  { valor: 'logistica', titulo: 'Depósito ou logística', icone: 'package-ink' },
  { valor: 'escola', titulo: 'Escola', icone: 'graduation-cap-ink' },
  { valor: 'conta-propria', titulo: 'Por conta própria', icone: 'house-line-ink' },
];

// Para quem escolheu "Renda extra", a pergunta 2 vira o tipo de serviço.
export const SERVICOS: Opcao[] = [
  { valor: 'beleza', titulo: 'Beleza: maquiagem, cílios e massagem', icone: 'house-line-ink' },
  { valor: 'assistencia', titulo: 'Conserto de celular e computador', icone: 'lightning-ink' },
];

export const CURRICULO: Opcao[] = [
  { valor: 'sem-curriculo', titulo: 'Ainda não tenho currículo' },
  { valor: 'sem-cursos', titulo: 'Tenho, mas sem nenhum curso' },
  { valor: 'outra-area', titulo: 'Tenho cursos, mas de outra área' },
  { valor: 'ja-tem', titulo: 'Já tenho cursos da área' },
];

export const INCOMODOS: Opcao[] = [
  { valor: 'ninguem-chama', titulo: 'Mando currículo e ninguém me chama' },
  { valor: 'nao-sei-pedem', titulo: 'Não sei o que as empresas pedem' },
  { valor: 'entrevista', titulo: 'Fico inseguro na hora da entrevista' },
  { valor: 'caro', titulo: 'Curso bom costuma ser caro' },
  { valor: 'comecar', titulo: 'Não sei por onde começar' },
];

// Variações para quem escolheu "Passar no ENEM"
export const CURRICULO_ENEM: Opcao[] = [
  { valor: 'sem-curriculo', titulo: 'Ainda não comecei a estudar' },
  { valor: 'sem-cursos', titulo: 'Estudo sozinho, sem plano' },
  { valor: 'outra-area', titulo: 'Já fiz cursinho, mas parei' },
  { valor: 'ja-tem', titulo: 'Estudo com frequência' },
];

export const INCOMODOS_ENEM: Opcao[] = [
  { valor: 'comecar', titulo: 'Não sei por onde começar' },
  { valor: 'caro', titulo: 'Cursinho é caro' },
  { valor: 'nao-sei-pedem', titulo: 'Não sei o que mais cai na prova' },
  { valor: 'entrevista', titulo: 'Fico nervoso no dia da prova' },
];

export const SONHOS: Opcao[] = [
  { valor: 'dinheiro', titulo: 'Ter o meu próprio dinheiro' },
  { valor: 'casa', titulo: 'Ajudar nas contas de casa' },
  { valor: 'estudos', titulo: 'Pagar os meus estudos' },
  { valor: 'sair', titulo: 'Sair de onde estou hoje' },
];

export const TEMPOS: Opcao[] = [
  { valor: '0.5', titulo: '30 minutos por dia', sub: 'Dá para encaixar no intervalo' },
  { valor: '1', titulo: '1 hora por dia', sub: 'O ritmo mais escolhido' },
  { valor: '2', titulo: '2 horas por dia', sub: 'Termina na metade do tempo' },
  { valor: '3', titulo: '3 horas ou mais', sub: 'Para quem tem pressa' },
];

export const COMPROMISSOS: Opcao[] = [
  { valor: 'sim', titulo: 'Sim, quero começar esta semana' },
  { valor: 'ver-antes', titulo: 'Sim, mas quero ver o plano antes' },
  { valor: 'pesquisando', titulo: 'Por enquanto estou só pesquisando' },
];

export const rotulo = (lista: Opcao[], valor?: string) =>
  lista.find((o) => o.valor === valor)?.titulo ?? '';

// O objetivo e o lugar (ou o serviço) decidem a trilha.
export function escolherTrilha(r: Respostas): Trilha {
  if (r.objetivo === 'enem') return TRILHAS.enem;
  if (r.objetivo === 'renda-extra') {
    return r.local === 'assistencia' ? TRILHAS.assistencia : TRILHAS.beleza;
  }
  const mapa: Record<string, TrilhaId> = {
    loja: 'comercio',
    escritorio: 'escritorio',
    saude: 'saude',
    logistica: 'logistica',
    escola: 'educacao',
    'conta-propria': 'assistencia',
  };
  return TRILHAS[mapa[r.local ?? ''] ?? 'comercio'];
}

export type EtapaPlano = { quando: string; curso: string; detalhe: string };

// O tempo por dia decide o plano. Começa pelo curso mais curto para o 1º certificado sair rápido.
export function montarPlano(trilha: Trilha, horasPorDia: number) {
  const cursos = [...trilha.cursos].sort((a, b) => a.horas - b.horas);
  let acumulado = 0;
  const etapas: EtapaPlano[] = cursos.map((c, i) => {
    acumulado += c.horas;
    const dias = Math.ceil(acumulado / horasPorDia);
    const quando = dias <= 7 ? `Dia ${dias}` : `Semana ${Math.ceil(dias / 7)}`;
    const ultimo = i === cursos.length - 1;
    const detalhe = i === 0
      ? `${c.horas} h · seu 1º certificado`
      : `${c.horas} h · ${c.aulas} aulas${ultimo ? ` · trilha completa, ${horasDaTrilha(trilha)} h` : ''}`;
    return { quando, curso: c.nome, detalhe };
  });
  const total = horasDaTrilha(trilha);
  const diasPrimeiro = Math.ceil(cursos[0].horas / horasPorDia);
  const semanasTotal = Math.ceil(Math.ceil(total / horasPorDia) / 7);
  const semanasCom2h = Math.ceil(Math.ceil(total / 2) / 7);
  return { etapas, diasPrimeiro, semanasTotal, semanasCom2h, total };
}

export function textoTempo(h: number) {
  if (h < 1) return '30 minutos por dia';
  if (h === 1) return '1 hora por dia';
  return `${h} horas por dia`;
}

// Frase do espelho: devolve à pessoa o que ela disse, com um dado concreto.
export function espelho(r: Respostas, trilha: Trilha) {
  if (trilha.id === 'enem') {
    return {
      citacao: rotulo(INCOMODOS_ENEM, r.incomodo) || 'Não sei por onde começar',
      explicacao: 'A prova cobra as mesmas áreas todo ano. Quem revisa com um plano, matéria por matéria, chega mais seguro no dia.',
    };
  }
  const citacao = rotulo(INCOMODOS, r.incomodo) || 'Não sei por onde começar';
  const textos: Record<string, string> = {
    'ninguem-chama': `Quem lê um currículo para ${trilha.local} procura sinais de que você já conhece a função. Hoje o seu mostra pouco disso.`,
    'nao-sei-pedem': `Para ${trilha.local}, as vagas costumam pedir noções da função e de atendimento. A trilha cobre esses pontos, um curso por vez.`,
    entrevista: 'Saber o básico da função dá assunto para a entrevista. Cada curso concluído vira algo concreto para você contar.',
    caro: 'A trilha inteira custa R$ 19,90, com o certificado de cada curso já incluído no preço.',
    comecar: 'O plano já vem em ordem: começa pelo curso mais curto e termina no maior, no ritmo que você escolher.',
  };
  return { citacao, explicacao: textos[r.incomodo ?? 'comecar'] ?? textos.comecar };
}
