import { Upsell } from '@/components/PosCompra';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Trilha Contratado · Oferta para quem acabou de entrar', robots: { index: false } };

type Props = { searchParams: Promise<Record<string, string | undefined>> };

// A Wiven manda para cá depois da compra. ?funil=passaporte identifica o funil do Passaporte Total.
export default async function Pagina({ searchParams }: Props) {
  const p = await searchParams;
  return <Upsell funil={p.funil === 'passaporte' ? 'passaporte' : 'trilha'} />;
}
