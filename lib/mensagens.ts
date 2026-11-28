import type { EventoWiven } from './wiven';
import { lms, type Aluno } from './lms';
import { config } from './config';
import { CURRICULO_PASTA } from './curriculo';
import { emailConfigurado, enviarEmail, esc, modeloEmail } from './email';

// Uazapi: POST /send/text, token da instância no cabeçalho "token".
// Número só com dígitos, com o 55 na frente: 5511999999999.
// Conta pelo tamanho, e não por "começar com 55", porque o DDD 55 existe (RS).
export async function enviarWhatsApp(numero: string, texto: string) {
  const digitos = numero.replace(/\D/g, '');
  if (digitos.length < 10) throw new Error('número de WhatsApp inválido');
  const comDDI = digitos.length <= 11 ? `55${digitos}` : digitos;
  const url = process.env.UAZAPI_URL;
  const token = process.env.UAZAPI_TOKEN;
  if (!url || !token) throw new Error('UAZAPI_URL ou UAZAPI_TOKEN não configurados');
  const r = await fetch(`${url}/send/text`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', token },
    body: JSON.stringify({ number: comDDI, text: texto }),
  });
  if (!r.ok) throw new Error(`Uazapi respondeu ${r.status}`);
}

function textoDeAcesso(ev: EventoWiven, aluno: Aluno, primeiroCurso?: string) {
  const primeiroNome = ev.nome.split(' ')[0] || 'Olá';
  return [
    `${primeiroNome}, seu acesso à Trilha Contratado está liberado.`,
    ``,
    aluno.linkDeAcesso ? `Entre por aqui: ${aluno.linkDeAcesso}` : '',
    `Login: ${aluno.login}`,
    aluno.senha ? `Senha: ${aluno.senha}` : `Sua senha foi enviada para o seu e-mail.`,
    ``,
    primeiroCurso
      ? `Comece por ${primeiroCurso}: é o curso mais curto, e você já baixa o primeiro certificado.`
      : `Comece pelo curso mais curto: o primeiro certificado sai rápido.`,
    `Dúvida sobre o acesso? Responda esta mensagem.`,
  ]
    .filter((linha, i, todas) => linha !== '' || todas[i - 1] !== '')
    .join('\n');
}

function rodapeEmail() {
  const c = config();
  return `${esc(c.empresaNome)} · CNPJ ${esc(c.empresaCnpj)}<br>Você recebeu este e-mail porque fez uma compra na Trilha Contratado.`;
}

function emailDeAcesso(ev: EventoWiven, aluno: Aluno, primeiroCurso?: string) {
  const primeiroNome = ev.nome.split(' ')[0] || 'Olá';
  const linhas = [
    `${esc(primeiroNome)}, o seu pagamento foi confirmado e os seus cursos já estão liberados.`,
    `<b>Login:</b> ${esc(aluno.login)}<br><b>Senha:</b> ${
      aluno.senha ? esc(aluno.senha) : 'enviada em outro e-mail, da 4FUN Escola de Tecnologia (veja também o spam)'
    }`,
    primeiroCurso
      ? `Comece por <b>${esc(primeiroCurso)}</b>: é o curso mais curto, e você já baixa o primeiro certificado.`
      : 'Comece pelo curso mais curto: o primeiro certificado sai rápido.',
    'Alguma dúvida sobre o acesso? É só responder este e-mail.',
  ];
  const texto = [
    `${primeiroNome}, o seu pagamento foi confirmado e os seus cursos já estão liberados.`,
    aluno.linkDeAcesso ? `Entre por aqui: ${aluno.linkDeAcesso}` : '',
    `Login: ${aluno.login}`,
    aluno.senha ? `Senha: ${aluno.senha}` : 'Senha: enviada em outro e-mail, da 4FUN Escola de Tecnologia.',
  ].filter(Boolean).join('\n');
  return {
    texto,
    html: modeloEmail({
      titulo: 'Seu acesso está liberado',
      paragrafos: linhas,
      botao: aluno.linkDeAcesso ? { texto: 'Entrar na área do aluno', link: aluno.linkDeAcesso } : undefined,
      rodape: rodapeEmail(),
    }),
  };
}

// O acesso vai por até três caminhos ao mesmo tempo: e-mail da 4funead, e-mail próprio (SMTP)
// e WhatsApp (Uazapi). Se um falhar, os outros chegam. Só dá erro se todos falharem.
export async function enviarAcesso(ev: EventoWiven, aluno: Aluno, primeiroCurso?: string) {
  const envios: Promise<unknown>[] = [lms.enviarEmailDeAcesso(aluno.id)];
  if (ev.whatsapp) envios.push(enviarWhatsApp(ev.whatsapp, textoDeAcesso(ev, aluno, primeiroCurso)));
  if (emailConfigurado() && ev.email) {
    envios.push(enviarEmail(ev.email, 'Seu acesso à Trilha Contratado está liberado', emailDeAcesso(ev, aluno, primeiroCurso)));
  }
  const resultados = await Promise.allSettled(envios);
  if (resultados.every((r) => r.status === 'rejected')) {
    const motivos = resultados.map((r) => (r as PromiseRejectedResult).reason).join(' | ');
    throw new Error(`nenhum canal entregou o acesso: ${motivos}`);
  }
}

// Currículo Pronto: link da página de entrega por WhatsApp e por e-mail.
// Só dá erro (e a Wiven tenta de novo) se havia canal e nenhum entregou.
export async function enviarLinkCurriculo(ev: EventoWiven) {
  // Por padrão, a página de entrega do próprio site. CURRICULO_PRONTO_URL só troca o endereço.
  const link = process.env.CURRICULO_PRONTO_URL || `${config().siteUrl}${CURRICULO_PASTA}`;
  const primeiroNome = ev.nome.split(' ')[0] || 'Olá';
  const envios: Promise<unknown>[] = [];
  if (ev.whatsapp) {
    envios.push(enviarWhatsApp(
      ev.whatsapp,
      `${primeiroNome}, aqui está o seu Currículo Pronto: ${link}\n\nLá você baixa os 8 modelos de currículo (um por área) e o Guia de Entrevista com as perguntas mais comuns e exemplos de resposta.`,
    ));
  }
  if (emailConfigurado() && ev.email) {
    envios.push(enviarEmail(ev.email, 'Seu Currículo Pronto chegou', {
      texto: `${primeiroNome}, aqui está o seu Currículo Pronto: ${link}\nLá você baixa os 8 modelos de currículo e o Guia de Entrevista.`,
      html: modeloEmail({
        titulo: 'Seu Currículo Pronto chegou',
        paragrafos: [
          `${esc(primeiroNome)}, obrigado por adicionar o Currículo Pronto.`,
          'No botão abaixo você baixa os <b>8 modelos de currículo</b>, um para cada área, prontos para editar no Word ou no Google Docs, e o <b>Guia de Entrevista</b>, com as perguntas mais comuns e exemplos de resposta.',
        ],
        botao: { texto: 'Baixar o Currículo Pronto', link },
        rodape: rodapeEmail(),
      }),
    }));
  }
  if (!envios.length) return;
  const resultados = await Promise.allSettled(envios);
  if (resultados.every((r) => r.status === 'rejected')) {
    const motivos = resultados.map((r) => (r as PromiseRejectedResult).reason).join(' | ');
    throw new Error(`nenhum canal entregou o Currículo Pronto: ${motivos}`);
  }
}
