import { useId, type ReactNode } from "react";

interface Props {
  id?: string; // âncora: ?secao=<id> rola até aqui
  titulo: string;
  acao?: ReactNode;
  children: ReactNode;
  className?: string;
}

export default function Secao({ id, titulo, acao, children, className = "" }: Props) {
  const gerado = useId();
  const tituloId = `${gerado}-titulo`;
  return (
    <section id={id} className={`secao ${className}`} aria-labelledby={tituloId}>
      <header className="secao-topo">
        <h2 id={tituloId}>{titulo}</h2>
        {acao}
      </header>
      {children}
    </section>
  );
}
