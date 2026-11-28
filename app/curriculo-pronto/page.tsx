import { Icone, Marca } from '@/components/Marca';
import { config } from '@/lib/config';
import { GUIA_ENTREVISTA, MODELOS_CURRICULO, arquivoModelo } from '@/lib/curriculo';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Trilha Contratado · Currículo Pronto', robots: { index: false, follow: false } };

// Página de entrega do Currículo Pronto. O link vai por WhatsApp para quem comprou
// e também aparece na página de obrigado.
export default function CurriculoPronto() {
  const { whatsappSuporte, empresaNome, empresaCnpj } = config();
  const zap = whatsappSuporte
    ? `https://wa.me/${whatsappSuporte}?text=${encodeURIComponent('Oi! Preciso de ajuda com o Currículo Pronto.')}`
    : '';

  return (
    <main className="tela">
      <header className="topo"><Marca /></header>
      <div className="corpo">
        <Icone nome="read-cv-logo-ink" tamanho={44} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <span className="sobrelinha">Currículo Pronto</span>
          <h1 className="titulo">Seu currículo, pronto para preencher</h1>
          <p className="subtitulo">Baixe o modelo da área da vaga, troque o que está entre colchetes e salve em PDF. O guia mostra como responder às perguntas da entrevista.</p>
        </div>

        <a className="guia" href={GUIA_ENTREVISTA} download>
          <Icone nome="file-pdf-green" tamanho={36} />
          <span className="guia-textos">
            <span className="guia-titulo">Guia de Entrevista</span>
            <span className="guia-sub">15 perguntas com exemplos de resposta · PDF</span>
          </span>
          <span className="baixar claro">Baixar</span>
        </a>

        <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <h2 className="subtitulo-secao">Modelos de currículo</h2>
          <ul className="downloads">
            {MODELOS_CURRICULO.map((m) => (
              <li key={m.slug}>
                <a href={arquivoModelo(m.slug)} download>
                  <Icone nome="file-doc-ink" tamanho={28} />
                  <span className="dl-textos">
                    <span className="dl-titulo">{m.area}</span>
                    <span className="dl-sub">{m.cargos}</span>
                  </span>
                  <span className="baixar"><Icone nome="download-simple-ink" tamanho={18} /> Word</span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h2 className="subtitulo-secao">Como preencher</h2>
          <ol className="passos">
            <li><span className="num">1</span><span>Abra o arquivo no app Microsoft Word ou no Google Docs. Os dois são gratuitos no celular.</span></li>
            <li><span className="num">2</span><span>Troque tudo o que está entre colchetes <span style={{ whiteSpace: 'nowrap' }}>[ ]</span> pelos seus dados. As frases com “Ex.:” são exemplos: escreva as suas.</span></li>
            <li><span className="num">3</span><span>Em Cursos complementares, deixe só os cursos que você já concluiu, com o mês e o ano do certificado.</span></li>
            <li><span className="num">4</span><span>Salve em PDF com o seu nome (Curriculo-Ana-Souza.pdf) e revise antes de enviar.</span></li>
          </ol>
        </section>

        {zap && (
          <a className="btn secundario" href={zap}>
            <Icone nome="whatsapp-logo-green" tamanho={20} /> Dúvidas? Fale conosco
          </a>
        )}
        <p className="mini" style={{ textAlign: 'center' }}>{empresaNome} · CNPJ {empresaCnpj}</p>
      </div>
    </main>
  );
}
