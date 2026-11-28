import { Obrigado } from '@/components/PosCompra';
import { config } from '@/lib/config';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Trilha Contratado · Compra confirmada', robots: { index: false } };

type Props = { searchParams: Promise<Record<string, string | undefined>> };

export default async function Pagina({ searchParams }: Props) {
  const p = await searchParams;
  return <Obrigado funil={p.funil === 'passaporte' ? 'passaporte' : 'trilha'} config={config()} />;
}
