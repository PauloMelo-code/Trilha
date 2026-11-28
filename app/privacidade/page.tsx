import { TextoLegal } from '@/components/TextoLegal';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Política de Privacidade · Trilha Contratado' };

export default function Pagina() {
  return <TextoLegal arquivo="privacidade" />;
}
