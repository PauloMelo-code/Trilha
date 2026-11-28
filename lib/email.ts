import nodemailer, { type Transporter } from 'nodemailer';

// E-mail próprio da Trilha Contratado (SMTP da Hostinger).
// Sem SMTP_HOST, SMTP_USUARIO e SMTP_SENHA o envio é pulado sem erro.
let transporte: Transporter | null = null;

function smtp() {
  const host = process.env.SMTP_HOST;
  const usuario = process.env.SMTP_USUARIO;
  const senha = process.env.SMTP_SENHA;
  if (!host || !usuario || !senha) return null;
  if (!transporte) {
    const porta = Number(process.env.SMTP_PORTA || 465);
    transporte = nodemailer.createTransport({
      host,
      port: porta,
      secure: porta === 465, // 465 = SSL direto; 587 = STARTTLS
      auth: { user: usuario, pass: senha },
    });
  }
  return { transporte, remetente: process.env.SMTP_REMETENTE || `Trilha Contratado <${usuario}>` };
}

export const emailConfigurado = () => smtp() !== null;

export async function enviarEmail(para: string, assunto: string, corpo: { texto: string; html: string }) {
  const s = smtp();
  if (!s) throw new Error('SMTP não configurado');
  await s.transporte.sendMail({
    from: s.remetente,
    to: para,
    replyTo: process.env.EMAIL_SUPORTE || undefined,
    subject: assunto,
    text: corpo.texto,
    html: corpo.html,
  });
}

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Modelo simples, que funciona no Gmail e no app de e-mail do celular.
export function modeloEmail(o: {
  titulo: string;
  paragrafos: string[];
  botao?: { texto: string; link: string };
  rodape?: string;
}) {
  const p = o.paragrafos
    .map((t) => `<p style="margin:0 0 14px;font-size:16px;line-height:1.5;color:#2F3B35">${t}</p>`)
    .join('');
  const botao = o.botao
    ? `<p style="margin:22px 0"><a href="${esc(o.botao.link)}" style="display:inline-block;background:#1FD07A;color:#0E1512;font-weight:700;font-size:16px;text-decoration:none;padding:14px 22px;border-radius:12px">${esc(o.botao.texto)}</a></p>`
    : '';
  return `<!doctype html><html lang="pt-BR"><body style="margin:0;background:#F3F5F2;font-family:Arial,Helvetica,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F3F5F2;padding:24px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#FFFFFF;border-radius:16px;padding:28px 24px">
<tr><td>
<p style="margin:0 0 20px;font-weight:700;font-size:17px;color:#0E1512">Trilha Contratado</p>
<h1 style="margin:0 0 16px;font-size:24px;line-height:1.2;color:#0E1512">${esc(o.titulo)}</h1>
${p}${botao}
<p style="margin:24px 0 0;font-size:12.5px;line-height:1.5;color:#4A5650">${o.rodape ?? ''}</p>
</td></tr></table></td></tr></table></body></html>`;
}

export { esc };
