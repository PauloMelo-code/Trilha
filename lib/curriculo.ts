// Arquivos do Currículo Pronto (order bump). Ficam em public/curriculo-pronto/.
// Para trocar um modelo, substitua o arquivo .docx mantendo o mesmo nome.

export const CURRICULO_PASTA = '/curriculo-pronto';
export const GUIA_ENTREVISTA = `${CURRICULO_PASTA}/guia-de-entrevista.pdf`;

export const MODELOS_CURRICULO = [
  { slug: 'comercio-atendimento', area: 'Comércio e Atendimento', cargos: 'Caixa, atendente, vendedor(a)' },
  { slug: 'escritorio-administracao', area: 'Escritório e Administração', cargos: 'Auxiliar administrativo, DP, recepção' },
  { slug: 'saude-cuidado', area: 'Saúde e Cuidado', cargos: 'Farmácia, cuidador(a) de idosos, clínica' },
  { slug: 'logistica-estoque', area: 'Logística e Estoque', cargos: 'Estoquista, almoxarife, conferente' },
  { slug: 'educacao', area: 'Educação', cargos: 'Auxiliar de classe, monitor(a), secretaria' },
  { slug: 'beleza', area: 'Beleza', cargos: 'Maquiagem, sobrancelhas e cílios, massagem' },
  { slug: 'assistencia-tecnica', area: 'Assistência Técnica', cargos: 'Celulares e computadores' },
  { slug: 'primeiro-emprego', area: 'Primeiro Emprego', cargos: 'Jovem aprendiz, estágio' },
] as const;

export const arquivoModelo = (slug: string) => `${CURRICULO_PASTA}/curriculo-${slug}.docx`;
