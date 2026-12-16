import { Link, useLocation } from "react-router-dom";
import { Pause, Play, X } from "lucide-react";
import { useSom, useTempoRestante } from "../contexts/useSom";
import { infoDoSom } from "../data/sonsNatureza";

function formatarTempo(ms: number) {
  const total = Math.ceil(ms / 1000);
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

function Relogio() {
  return <>{formatarTempo(useTempoRestante())}</>;
}

// Barra embaixo da tela enquanto um som está tocando ou pausado.
// Some no Início e em Meditar, onde os controles já estão à vista.
export default function MiniPlayer() {
  const { pathname } = useLocation();
  const som = useSom();
  const ativo = som.estado === "tocando" || som.estado === "pausado";
  if (!ativo || pathname === "/meditacao" || pathname === "/inicio") return null;

  const tocando = som.estado === "tocando";
  const nome = infoDoSom(som.somId).nome;

  return (
    <aside className="mini-player" aria-label="Som tocando">
      <Link to="/meditacao" className="mini-player-info">
        <strong>{nome}</strong>
        <span>
          {som.duracaoMin === null ? "Sem limite" : <Relogio />}
          {!tocando && " · pausado"}
        </span>
      </Link>
      <button
        type="button"
        className="botao-icone"
        onClick={() => void som.alternar()}
        disabled={som.iniciando}
        aria-label={tocando ? `Pausar ${nome}` : `Continuar ${nome}`}
      >
        {tocando ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
      </button>
      <button type="button" className="botao-icone" onClick={som.parar} aria-label={`Parar ${nome}`}>
        <X size={18} aria-hidden="true" />
      </button>
    </aside>
  );
}
