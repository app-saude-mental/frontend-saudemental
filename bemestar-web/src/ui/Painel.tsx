import { useEffect, useId, useRef, type ReactNode } from "react";
import { X } from "lucide-react";

interface Props {
  titulo: string;
  onFechar: () => void;
  children: ReactNode;
  ocupado?: boolean; // enquanto salva, Esc e clique fora não fecham
  className?: string;
}

// Painel sobreposto: folha que sobe no celular, lateral no desktop. Usa <dialog> nativo
// (foco preso, Esc fecha). Monte-o só quando estiver aberto: o conteúdo começa sempre limpo.
export default function Painel({ titulo, onFechar, children, ocupado = false, className = "" }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const anterior = useRef<HTMLElement | null>(null);
  const tituloId = useId();

  useEffect(() => {
    anterior.current ??= document.activeElement as HTMLElement | null;
    if (!ref.current?.open) ref.current?.showModal();
    // ao desmontar, o foco volta para quem abriu
    return () => anterior.current?.focus();
  }, []);

  return (
    <dialog
      ref={ref}
      className={`painel ${className}`}
      aria-labelledby={tituloId}
      onCancel={(e) => {
        if (e.target === e.currentTarget && ocupado) e.preventDefault();
      }}
      onClose={(e) => {
        // o "close" de um diálogo de dentro também chega aqui: só reage ao próprio
        if (e.target === e.currentTarget) onFechar();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget && !ocupado) onFechar();
      }}
    >
      <div className="painel-corpo">
        <header className="painel-topo">
          <h2 id={tituloId}>{titulo}</h2>
          <button type="button" className="botao-icone" onClick={onFechar} disabled={ocupado} aria-label="Fechar">
            <X size={20} aria-hidden="true" />
          </button>
        </header>
        <div className="painel-conteudo">{children}</div>
      </div>
    </dialog>
  );
}
