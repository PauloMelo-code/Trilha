// Configuração lida em tempo de execução (variáveis do EasyPanel).
// Mudar um valor aqui só exige reiniciar o app, não um novo build.
export function config() {
  return {
    siteUrl: process.env.SITE_URL ?? 'https://quiz.lideresdeimpacto.com.br',
    pixelId: process.env.META_PIXEL_ID ?? '',
    whatsappSuporte: process.env.WHATSAPP_SUPORTE ?? '',
    emailSuporte: process.env.EMAIL_SUPORTE ?? '',
    empresaNome: process.env.EMPRESA_NOME || '4FUN Escola de Tecnologia',
    empresaCnpj: process.env.EMPRESA_CNPJ || '20.907.216/0001-42',
    empresaEndereco: process.env.EMPRESA_ENDERECO || 'Rua da Consolação, 881, São Paulo – SP',
    foro: process.env.FORO || 'São Paulo – SP',
    portalAluno: process.env.LMS_PORTAL_URL ?? '',
  };
}

export type Config = ReturnType<typeof config>;

// Instituição que ministra os cursos e emite os certificados.
export const ESCOLA = {
  nome: '4FUN Escola de Tecnologia',
  cnpj: '20.907.216/0001-42',
};
