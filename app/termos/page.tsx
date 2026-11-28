import { TextoLegal } from '@/components/TextoLegal';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Termos de Uso · Trilha Contratado' };

export default function Pagina() {
  return <TextoLegal arquivo="termos" />;
}
