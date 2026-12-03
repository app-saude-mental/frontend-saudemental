import type { ReactNode } from "react";

// Título principal da tela (o único em Cormorant), com subtítulo e ação opcionais.
export default function TituloPagina({ titulo, sub, acao }: { titulo: string; sub?: ReactNode; acao?: ReactNode }) {
  return (
    <header className="titulo-pagina">
      <div>
        <h1>{titulo}</h1>
        {sub && <p>{sub}</p>}
      </div>
      {acao}
    </header>
  );
}
