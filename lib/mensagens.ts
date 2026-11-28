import type { EventoWiven } from './wiven';
import { lms, type Aluno } from './lms';
import { config } from './config';
import { CURRICULO_PASTA } from './curriculo';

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

// O acesso vai por dois caminhos ao mesmo tempo: e-mail pela 4funead e WhatsApp pela Uazapi.
// Se um falhar, o outro chega. Só dá erro se os dois falharem.
export async function enviarAcesso(ev: EventoWiven, aluno: Aluno, primeiroCurso?: string) {
  const envios: Promise<unknown>[] = [lms.enviarEmailDeAcesso(aluno.id)];
  if (ev.whatsapp) envios.push(enviarWhatsApp(ev.whatsapp, textoDeAcesso(ev, aluno, primeiroCurso)));
  const resultados = await Promise.allSettled(envios);
  if (resultados.every((r) => r.status === 'rejected')) {
    const motivos = resultados.map((r) => (r as PromiseRejectedResult).reason).join(' | ');
    throw new Error(`nenhum canal entregou o acesso: ${motivos}`);
  }
}

export async function enviarLinkCurriculo(ev: EventoWiven) {
  // Por padrão, a página de entrega do próprio site. CURRICULO_PRONTO_URL só troca o endereço.
  const link = process.env.CURRICULO_PRONTO_URL || `${config().siteUrl}${CURRICULO_PASTA}`;
  if (!ev.whatsapp) return;
  const primeiroNome = ev.nome.split(' ')[0] || 'Olá';
  await enviarWhatsApp(
    ev.whatsapp,
    `${primeiroNome}, aqui está o seu Currículo Pronto: ${link}\n\nLá você baixa os 8 modelos de currículo (um por área) e o Guia de Entrevista com as perguntas mais comuns e exemplos de resposta.`,
  );
}
