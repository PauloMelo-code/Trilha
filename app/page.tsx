import { Quiz } from '@/components/Quiz';
import { config } from '@/lib/config';

export const dynamic = 'force-dynamic';

type Props = { searchParams: Promise<Record<string, string | undefined>> };

// Anúncio geral abre na pergunta 1. Anúncio por objetivo usa ?objetivo=primeiro-emprego (ou enem, renda-extra...).
export default async function Pagina({ searchParams }: Props) {
  const p = await searchParams;
  return <Quiz config={config()} objetivoInicial={p.objetivo} />;
}
