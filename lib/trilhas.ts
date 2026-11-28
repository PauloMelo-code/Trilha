// Catálogo das 8 trilhas, dos códigos de oferta da Wiven e dos links de checkout.
// Horas e número de aulas conferidos com https://4funead.log.br/lista_cursos.php

export type Curso = { nome: string; horas: number; aulas: number };

export type TrilhaId =
  | 'comercio'
  | 'escritorio'
  | 'saude'
  | 'logistica'
  | 'educacao'
  | 'beleza'
  | 'assistencia'
  | 'enem';

export type Trilha = {
  id: TrilhaId;
  nome: string;          // "Comércio e Atendimento"
  curto: string;         // "Comércio"
  ofertaCodigo: string;  // código da oferta na Wiven
  local: string;         // como aparece nas frases ("loja ou mercado")
  cursos: Curso[];
};

export const TRILHAS: Record<TrilhaId, Trilha> = {
  comercio: {
    id: 'comercio', nome: 'Comércio e Atendimento', curto: 'Comércio', ofertaCodigo: '0UC440Q',
    local: 'loja ou mercado',
    cursos: [
      { nome: 'Operador de Caixa', horas: 30, aulas: 21 },
      { nome: 'Técnicas de Vendas', horas: 20, aulas: 39 },
      { nome: 'Telemarketing', horas: 18, aulas: 25 },
      { nome: 'Fiscal de Loja', horas: 10, aulas: 10 },
      { nome: 'Elaboração de Currículo', horas: 3, aulas: 39 },
    ],
  },
  escritorio: {
    id: 'escritorio', nome: 'Escritório e Administração', curto: 'Escritório', ofertaCodigo: 'DYTCSPW',
    local: 'escritório',
    cursos: [
      { nome: 'Excel Básico e Avançado', horas: 26, aulas: 38 },
      { nome: 'Departamento Pessoal', horas: 20, aulas: 39 },
      { nome: 'Power Point', horas: 20, aulas: 25 },
      { nome: 'Windows 11', horas: 20, aulas: 20 },
      { nome: 'Microsoft Word', horas: 18, aulas: 40 },
      { nome: 'Digitação Interativa', horas: 15, aulas: 17 },
      { nome: 'Elaboração de Currículo', horas: 3, aulas: 39 },
    ],
  },
  saude: {
    id: 'saude', nome: 'Saúde e Cuidado', curto: 'Saúde', ofertaCodigo: 'GEK4EM8',
    local: 'farmácia ou área da saúde',
    cursos: [
      { nome: 'Socorrista APH', horas: 24, aulas: 21 },
      { nome: 'Atendente de Farmácia', horas: 20, aulas: 39 },
      { nome: 'Cuidador de Idoso', horas: 20, aulas: 30 },
      { nome: 'Elaboração de Currículo', horas: 3, aulas: 39 },
    ],
  },
  logistica: {
    id: 'logistica', nome: 'Logística e Estoque', curto: 'Logística', ofertaCodigo: '7MIZI0L',
    local: 'depósito ou logística',
    cursos: [
      { nome: 'Logística 4.0', horas: 50, aulas: 39 },
      { nome: 'Excel Básico e Avançado', horas: 26, aulas: 38 },
      { nome: 'Almoxarifado', horas: 20, aulas: 30 },
      { nome: 'Elaboração de Currículo', horas: 3, aulas: 39 },
    ],
  },
  educacao: {
    id: 'educacao', nome: 'Educação', curto: 'Educação', ofertaCodigo: 'JC8I9MD',
    local: 'escola',
    cursos: [
      { nome: 'Supervisão Pedagógica', horas: 60, aulas: 39 },
      { nome: 'Libras', horas: 50, aulas: 76 },
      { nome: 'Técnicas de Redação', horas: 30, aulas: 39 },
      { nome: 'Power Point', horas: 20, aulas: 25 },
      { nome: 'Microsoft Word', horas: 18, aulas: 40 },
    ],
  },
  beleza: {
    id: 'beleza', nome: 'Beleza e Renda Extra', curto: 'Beleza', ofertaCodigo: 'TWVTJ5V',
    local: 'atendimento de beleza',
    cursos: [
      { nome: 'Massagem Modeladora', horas: 20, aulas: 39 },
      { nome: 'Maquiagem', horas: 15, aulas: 21 },
      { nome: 'Designer de Cílios & Sobrancelha', horas: 15, aulas: 16 },
      { nome: 'Empreendedorismo', horas: 15, aulas: 41 },
      { nome: 'Instagram para Vendas', horas: 4, aulas: 38 },
    ],
  },
  assistencia: {
    id: 'assistencia', nome: 'Assistência Técnica', curto: 'Assistência Técnica', ofertaCodigo: '50NM4BO',
    local: 'assistência técnica',
    cursos: [
      { nome: 'Manutenção de Celular Básico ao Avançado', horas: 50, aulas: 60 },
      { nome: 'Montagem e Manutenção de PC', horas: 19, aulas: 27 },
      { nome: 'Empreendedorismo', horas: 15, aulas: 41 },
      { nome: 'Instagram para Vendas', horas: 4, aulas: 38 },
    ],
  },
  enem: {
    id: 'enem', nome: 'ENEM', curto: 'ENEM', ofertaCodigo: 'LSXX4Q3',
    local: 'ENEM',
    cursos: [
      { nome: 'História', horas: 80, aulas: 61 },
      { nome: 'Geografia', horas: 70, aulas: 60 },
      { nome: 'Química', horas: 55, aulas: 56 },
      { nome: 'Matemática para Enem', horas: 45, aulas: 60 },
      { nome: 'Física', horas: 45, aulas: 42 },
      { nome: 'Biologia', horas: 40, aulas: 35 },
      { nome: 'Português', horas: 40, aulas: 40 },
      { nome: 'Técnicas de Redação', horas: 30, aulas: 39 },
    ],
  },
};

export const ORDEM_TRILHAS: TrilhaId[] = [
  'enem', 'educacao', 'escritorio', 'logistica', 'assistencia', 'comercio', 'beleza', 'saude',
];

export const horasDaTrilha = (t: Trilha) => t.cursos.reduce((s, c) => s + c.horas, 0);

// Ofertas que não são trilha
export const OFERTAS = {
  passaporte: 'KE6J9KL',
  ingles: '8Z0R7DR',
  upgrade: 'OERTCMN',
  curriculo: 'SA72V2W',
} as const;

// Checkout de cada produto na Wiven (o código da oferta vai no parâmetro offer)
const CHECKOUT_TRILHA = 'https://checkout.wiven.com.br/checkout/cmwzky3dl04mg01pwr72ftsqy';
const CHECKOUT_PASSAPORTE = 'https://checkout.wiven.com.br/checkout/cmwzl1yvr01gn01oga5fx6544';

export function linkCheckout(
  tipo: 'trilha' | 'passaporte',
  trilha: Trilha,
  sessaoId: string,
  utms: Record<string, string> = {},
) {
  const base = tipo === 'trilha' ? CHECKOUT_TRILHA : CHECKOUT_PASSAPORTE;
  const p = new URLSearchParams({
    offer: tipo === 'trilha' ? trilha.ofertaCodigo : OFERTAS.passaporte,
    sid: sessaoId,
    trilha: trilha.id,
    ...utms,
  });
  return `${base}?${p.toString()}`;
}

// Funis criados na Wiven (iframe dos botões de 1 clique nas páginas externas)
export const FUNIS = {
  trilha: 'cmwzpqs8w0ak301oh1atzm0zq',
  passaporte: 'cmwzpu4li076701pwj7kj63kt',
} as const;

// Cursos do Passaporte: os 75 do catálogo menos os 4 que exigem prática presencial
// (NR-10, Reciclagem de Empilhadeira, Pá Carregadeira e Retroescavadeira). Ver db/seed.sql.
export const TOTAL_CURSOS_PASSAPORTE = 71;
