export function Logo({ tamanho = 26 }: { tamanho?: number }) {
  return (
    <svg width={tamanho} height={tamanho} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="#0E1512" />
      <path d="M8 22.5c3.5 0 4.5-4.5 8-4.5s4.5-6 8-6" fill="none" stroke="#1FD07A" strokeWidth="3" strokeLinecap="round" />
      <circle cx="24" cy="12" r="2.6" fill="#1FD07A" />
    </svg>
  );
}

export function Marca() {
  return (
    <div className="marca">
      <Logo />
      <span className="marca-nome">Trilha Contratado</span>
    </div>
  );
}

export function Icone({ nome, tamanho = 24, alt = '' }: { nome: string; tamanho?: number; alt?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/icons/${nome}.svg`} width={tamanho} height={tamanho} alt={alt} />;
}
