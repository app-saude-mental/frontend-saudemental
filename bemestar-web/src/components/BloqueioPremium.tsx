import { useState } from "react";
import { Link } from "react-router-dom";
import { Lock, RefreshCw } from "lucide-react";
import { useAuth } from "../contexts/useAuth";
import { PLANO_DO_RECURSO } from "../utils/plano";
import type { Recurso } from "../types/auth";

// "Já assinei": relê o plano no back
export function AtualizarStatus() {
  const { atualizarStatus } = useAuth();
  const [atualizando, setAtualizando] = useState(false);
  const [mensagem, setMensagem] = useState<string | null>(null);

  async function aoAtualizar() {
    setAtualizando(true);
    setMensagem(null);
    try {
      await atualizarStatus();
      setMensagem("Status atualizado.");
    } catch {
      setMensagem("Não foi possível atualizar agora. Tente novamente.");
    } finally {
      setAtualizando(false);
    }
  }

  return (
    <div className="atualizar">
      <button type="button" className="btn discreto" onClick={aoAtualizar} disabled={atualizando}>
        <RefreshCw size={16} aria-hidden="true" />
        {atualizando ? "Atualizando…" : "Já assinei: atualizar status"}
      </button>
      {mensagem && (
        <p className="nota" role="status">
          {mensagem}
        </p>
      )}
    </div>
  );
}

// Mostrado quando o plano não inclui o recurso. Esconder no front não é segurança:
// o back também recusa com 403.
export default function BloqueioPremium({ recurso }: { recurso: Recurso }) {
  const plano = PLANO_DO_RECURSO[recurso] ?? "Premium";
  return (
    <div className="bloqueio">
      <Lock size={18} aria-hidden="true" />
      <span>Disponível no {plano}. A liberação é feita pelo seu enfermeiro.</span>
      <Link to="/planos" className="link">
        Ver planos
      </Link>
    </div>
  );
}
