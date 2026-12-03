import { useState } from "react";
import { useResponderDuvida } from "../../hooks/useAdmin";
import { getErrorMessage } from "../../services/apiError";

const LIMITE = 2000;

interface Props {
  duvidaId: number;
  respostaAtual: string | null;
  onSalvo?: () => void;
}

// Responder ou editar a resposta de uma dúvida
export default function RespostaDuvidaForm({ duvidaId, respostaAtual, onSalvo }: Props) {
  const responder = useResponderDuvida();
  const [editando, setEditando] = useState(respostaAtual === null);
  const [texto, setTexto] = useState(respostaAtual ?? "");
  const idCampo = `resposta-${duvidaId}`;

  if (!editando && respostaAtual) {
    return (
      <div className="resposta">
        <h3>Sua resposta</h3>
        <p className="texto-longo">{respostaAtual}</p>
        <button type="button" className="btn" onClick={() => setEditando(true)}>
          Editar resposta
        </button>
      </div>
    );
  }

  function salvar() {
    if (!texto.trim()) return;
    responder.mutate(
      { id: duvidaId, resposta: texto.trim() },
      {
        onSuccess: () => {
          setEditando(false);
          onSalvo?.();
        },
      },
    );
  }

  return (
    <div className="formulario">
      <div className="campo">
        <label htmlFor={idCampo}>Resposta do enfermeiro</label>
        <textarea id={idCampo} rows={4} maxLength={LIMITE} value={texto} onChange={(e) => setTexto(e.target.value)} />
      </div>
      {responder.isError && (
        <p className="erro" role="alert">
          {getErrorMessage(responder.error)}
        </p>
      )}
      <div className="acoes">
        <button type="button" className="btn primario" onClick={salvar} disabled={responder.isPending || !texto.trim()}>
          {responder.isPending ? "Enviando..." : respostaAtual ? "Salvar resposta" : "Responder"}
        </button>
        {respostaAtual && (
          <button type="button" className="btn" onClick={() => setEditando(false)} disabled={responder.isPending}>
            Cancelar
          </button>
        )}
      </div>
    </div>
  );
}
