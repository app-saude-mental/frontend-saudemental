import { useState, type FormEvent } from "react";
import { useSalvarOrientacao } from "../../hooks/useAdmin";
import { getErrorMessage } from "../../services/apiError";
import type { Dica } from "../../types/dica";

interface Props {
  usuarioId: number;
  editando: Dica | null;
  onConcluir: () => void;
}

// Criar/editar orientação do enfermeiro. Use key={editando?.id ?? "nova"} para reiniciar o formulário.
export default function OrientacaoForm({ usuarioId, editando, onConcluir }: Props) {
  const salvar = useSalvarOrientacao(usuarioId);
  const [titulo, setTitulo] = useState(editando?.titulo ?? "");
  const [texto, setTexto] = useState(editando?.texto ?? "");
  const valido = titulo.trim().length > 0 && texto.trim().length > 0;

  function enviar(e: FormEvent) {
    e.preventDefault();
    if (!valido) return;
    salvar.mutate(
      { dados: { titulo: titulo.trim(), texto: texto.trim() }, dicaId: editando?.id },
      {
        onSuccess: () => {
          setTitulo("");
          setTexto("");
          onConcluir();
        },
      },
    );
  }

  return (
    <form className="formulario" onSubmit={enviar}>
      <label className="campo">
        <span>Título</span>
        <input value={titulo} maxLength={100} onChange={(e) => setTitulo(e.target.value)} required />
      </label>
      <label className="campo">
        <span>Orientação</span>
        <textarea rows={6} value={texto} maxLength={1000} onChange={(e) => setTexto(e.target.value)} required />
      </label>
      {salvar.isError && (
        <p className="erro" role="alert">
          {getErrorMessage(salvar.error)}
        </p>
      )}
      <div className="acoes">
        <button type="submit" className="btn primario" disabled={!valido || salvar.isPending}>
          {salvar.isPending ? "Salvando..." : editando ? "Salvar orientação" : "Adicionar orientação"}
        </button>
        <button type="button" className="btn" onClick={onConcluir} disabled={salvar.isPending}>
          Cancelar
        </button>
      </div>
    </form>
  );
}
