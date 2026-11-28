import type { Metadata, Viewport } from 'next';
import { Cookies } from '@/components/Cookies';
import { config } from '@/lib/config';
import './globals.css';

export const metadata: Metadata = {
  title: 'Trilha Contratado · Diagnóstico gratuito do seu currículo',
  description: 'Responda 7 perguntas e receba um plano de cursos com certificado para a vaga que você quer.',
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#0E1512' };

export const dynamic = 'force-dynamic';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const { pixelId } = config();
  return (
    <html lang="pt-BR">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;700;800&family=DM+Sans:wght@400;500;600;700&display=swap"
        />
      </head>
      <body>
        {children}
        <Cookies pixelId={pixelId} />
      </body>
    </html>
  );
}
