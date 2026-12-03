import { useState } from "react";
import { useAuth } from "../contexts/useAuth";
import { useTransicao } from "../contexts/useTransicao";
import { useExcluirConta } from "../hooks/usePerfil";
import { getErrorMessage } from "../services/apiError";
import type { Usuario } from "../types/auth";
import Confirmacao from "../ui/Confirmacao";
import Secao from "../ui/Secao";

export default function ExcluirConta({ usuario }: { usuario: Usuario }) {
  const excluir = useExcluirConta();
  const { sair } = useAuth();
  const { comTransicao } = useTransicao();
  const [aberto, setAberto] = useState(false);
  const [confirmacao, setConfirmacao] = useState("");
  const [erro, setErro] = useState<string | null>(null);

  const ehAdmin = usuario.perfil === "ADMIN";
  const confirmado = confirmacao.trim().toUpperCase() === "EXCLUIR";

  function abrir() {
    setConfirmacao("");
    setErro(null);
    setAberto(true);
  }

  async function confirmar() {
    setErro(null);
    try {
      await excluir.mutateAsync();
      setAberto(false);
      await comTransicao("Encerrando sua conta…", sair, "Sua conta foi excluída. Cuide-se.");
    } catch (error) {
      setErro(getErrorMessage(error));
    }
  }

  return (
    <Secao titulo="Excluir conta">
      {ehAdmin ? (
        <p className="nota">Contas de administrador não podem ser excluídas por aqui.</p>
      ) : (
        <>
          <p className="nota">Apaga seus dados e todo o seu diário de forma permanente.</p>
          <button type="button" className="btn perigo" onClick={abrir}>
            Excluir minha conta
          </button>
        </>
      )}

      {aberto && (
        <Confirmacao
          titulo="Excluir sua conta?"
          descricao="Esta ação apaga sua conta e todo o seu diário para sempre."
          rotuloConfirmar="Excluir minha conta"
          rotuloCarregando="Excluindo..."
          perigo
          carregando={excluir.isPending}
          erro={erro}
          confirmarDesabilitado={!confirmado}
          onConfirmar={() => void confirmar()}
          onCancelar={() => setAberto(false)}
        >
          <label className="campo">
            <span>
              Para confirmar, digite <strong>EXCLUIR</strong>
            </span>
            <input value={confirmacao} onChange={(e) => setConfirmacao(e.target.value)} autoComplete="off" />
          </label>
        </Confirmacao>
      )}
    </Secao>
  );
}
