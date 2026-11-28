import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { marked } from 'marked';
import { Marca } from './Marca';
import { Rodape } from './Resultado';
import { config } from '@/lib/config';

// Data da versão publicada dos textos. Atualize quando mudar o conteúdo.
const DATA = '27/11/2026';

export function TextoLegal({ arquivo }: { arquivo: 'termos' | 'privacidade' }) {
  const c = config();
  const bruto = readFileSync(join(process.cwd(), 'content', `${arquivo}.md`), 'utf8');
  const texto = bruto
    .replaceAll('{{DATA}}', DATA)
    .replaceAll('{{EMPRESA_NOME}}', c.empresaNome)
    .replaceAll('{{EMPRESA_CNPJ}}', c.empresaCnpj)
    .replaceAll('{{EMPRESA_ENDERECO}}', c.empresaEndereco)
    .replaceAll('{{EMAIL_SUPORTE}}', c.emailSuporte || '[E-MAIL DE ATENDIMENTO]')
    .replaceAll('{{FORO}}', c.foro);
  const html = marked.parse(texto, { async: false }) as string;
  return (
    <main className="tela" style={{ minHeight: 'auto' }}>
      <header className="topo"><a href="/" style={{ textDecoration: 'none', color: 'inherit' }}><Marca /></a></header>
      <article className="legal" dangerouslySetInnerHTML={{ __html: html }} />
      <Rodape config={c} />
    </main>
  );
}
