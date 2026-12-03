import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import type { PlanoPremium } from "../types/auth";

interface CampoTexto {
  rotulo: string;
  obrigatorio: boolean;
  max?: number;
}

interface Props {
  titulo: string;
  descricao?: string;
  rotuloConfirmar: string;
  rotuloCarregando?: string;
  perigo?: boolean;
  pedirPlano?: boolean;
  planoInicial?: PlanoPremium;
  texto?: CampoTexto;
  carregando?: boolean;
  erro?: string | null;
  confirmarDesabilitado?: boolean;
  children?: ReactNode;
  onConfirmar: (dados: { plano?: PlanoPremium; texto: string }) => void;
  onCancelar: () => void;
}

// Confirmação única do app (excluir, cancelar, recusar, plano...). Monte só quando for abrir:
// o formulário começa limpo.
export default function Confirmacao({
  titulo,
  descricao,
  rotuloConfirmar,
  rotuloCarregando = "Aguarde...",
  perigo = false,
  pedirPlano = false,
  planoInicial = "ASSINANTE",
  texto,
  carregando = false,
  erro,
  confirmarDesabilitado = false,
  children,
  onConfirmar,
  onCancelar,
}: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const anterior = useRef<HTMLElement | null>(null);
  const id = useId();
  const [plano, setPlano] = useState<PlanoPremium>(planoInicial);
  const [valor, setValor] = useState("");
  const faltaTexto = !!texto?.obrigatorio && valor.trim().length === 0;

  useEffect(() => {
    anterior.current ??= document.activeElement as HTMLElement | null;
    if (!ref.current?.open) ref.current?.showModal();
    return () => anterior.current?.focus();
  }, []);

  return (
    <dialog
      ref={ref}
      className="confirmacao"
      aria-labelledby={`${id}-titulo`}
      onCancel={(e) => {
        e.stopPropagation();
        if (carregando) e.preventDefault();
      }}
      onClose={(e) => {
        e.stopPropagation();
        onCancelar();
      }}
      onClick={(e) => {
        e.stopPropagation();
        if (e.target === e.currentTarget && !carregando) onCancelar();
      }}
    >
      <div className="confirmacao-corpo">
        <h2 id={`${id}-titulo`}>{titulo}</h2>
        {descricao && <p>{descricao}</p>}
        {children}

        {pedirPlano && (
          <fieldset className="opcoes">
            <legend>Plano</legend>
            {(["ASSINANTE", "PACIENTE"] as PlanoPremium[]).map((p) => (
              <label key={p} className="marcar">
                <input type="radio" name={`${id}-plano`} checked={plano === p} onChange={() => setPlano(p)} />
                {p === "ASSINANTE" ? "Premium Assinante" : "Premium Paciente"}
              </label>
            ))}
          </fieldset>
        )}

        {texto && (
          <label className="campo">
            <span>
              {texto.rotulo}
              {texto.obrigatorio && " *"}
            </span>
            <textarea
              rows={3}
              maxLength={texto.max ?? 500}
              value={valor}
              onChange={(e) => setValor(e.target.value)}
              aria-required={texto.obrigatorio}
            />
          </label>
        )}

        {erro && (
          <p className="erro" role="alert">
            {erro}
          </p>
        )}

        <div className="acoes fim">
          <button type="button" className="btn" onClick={onCancelar} disabled={carregando}>
            Voltar
          </button>
          <button
            type="button"
            className={`btn ${perigo ? "perigo-cheio" : "primario"}`}
            onClick={() => onConfirmar({ plano: pedirPlano ? plano : undefined, texto: valor.trim() })}
            disabled={carregando || faltaTexto || confirmarDesabilitado}
          >
            {carregando ? rotuloCarregando : rotuloConfirmar}
          </button>
        </div>
      </div>
    </dialog>
  );
}
