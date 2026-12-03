import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";

interface Props {
  to?: string; // com "to" vira link; senão, botão
  onClick?: () => void;
  inicio?: ReactNode; // ícone, hora, bolinha
  titulo: ReactNode;
  sub?: ReactNode;
  fim?: ReactNode; // selos
  className?: string;
}

// Linha clicável de lista: um toque abre o detalhe. Ações destrutivas ficam no detalhe.
export default function LinhaLista({ to, onClick, inicio, titulo, sub, fim, className = "" }: Props) {
  const conteudo = (
    <>
      {inicio && <span className="linha-inicio">{inicio}</span>}
      <span className="linha-texto">
        <span className="linha-titulo">{titulo}</span>
        {sub && <span className="linha-sub">{sub}</span>}
      </span>
      {fim && <span className="linha-fim">{fim}</span>}
      <ChevronRight size={18} className="linha-seta" aria-hidden="true" />
    </>
  );
  return (
    <li>
      {to ? (
        <Link to={to} className={`linha ${className}`} onClick={onClick}>
          {conteudo}
        </Link>
      ) : (
        <button type="button" className={`linha ${className}`} onClick={onClick}>
          {conteudo}
        </button>
      )}
    </li>
  );
}
