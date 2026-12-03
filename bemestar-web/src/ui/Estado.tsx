import type { ReactNode } from "react";
import { getErrorMessage } from "../services/apiError";

// Carregando e erro de uma consulta, no mesmo formato em todas as telas.
export default function Estado({
  carregando,
  erro,
  aoTentar,
  texto = "Carregando...",
}: {
  carregando: boolean;
  erro: unknown;
  aoTentar: () => void;
  texto?: string;
}) {
  if (carregando) {
    return (
      <p className="estado" role="status">
        {texto}
      </p>
    );
  }
  if (!erro) return null;
  return (
    <div className="estado" role="alert">
      <p>{getErrorMessage(erro)}</p>
      <button type="button" className="btn" onClick={aoTentar}>
        Tentar de novo
      </button>
    </div>
  );
}

export function EstadoVazio({ titulo, texto, children }: { titulo: string; texto?: string; children?: ReactNode }) {
  return (
    <div className="vazio">
      <strong>{titulo}</strong>
      {texto && <p>{texto}</p>}
      {children}
    </div>
  );
}
