import type { CSSProperties } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Pause, Play, Square, TriangleAlert } from "lucide-react";
import HabitosHoje from "../components/HabitosHoje";
import { useAuth } from "../contexts/useAuth";
import { useSom } from "../contexts/useSom";
import { fraseDeHoje } from "../data/frases";
import { HUMORES } from "../data/humores";
import { infoDoSom } from "../data/sonsNatureza";
import Secao from "../ui/Secao";
import TituloPagina from "../ui/TituloPagina";

function saudacaoDoDia(hora: number) {
  if (hora < 5) return "Boa noite";
  if (hora < 12) return "Bom dia";
  if (hora < 18) return "Boa tarde";
  return "Boa noite";
}

// Tela inicial: check-in, hábitos de hoje e o som. Tudo a um toque, sem repetir o menu.
export default function InicioPage() {
  const navigate = useNavigate();
  const { usuario } = useAuth();
  const som = useSom();
  const agora = new Date();
  const primeiroNome = usuario?.nome.trim().split(" ")[0] ?? "";
  const plano = usuario?.planoEfetivo;

  const tocando = som.estado === "tocando";
  const ativo = tocando || som.estado === "pausado";
  const nomeSom = infoDoSom(som.somId).nome;

  return (
    <div className="tela inicio">
      <TituloPagina
        titulo={`${saudacaoDoDia(agora.getHours())}${primeiroNome ? `, ${primeiroNome}` : ""}`}
        sub={<span className="frase-do-dia">{fraseDeHoje(agora)}</span>}
      />

      {(plano?.status === "SUSPENSO" || plano?.status === "VENCIDO") && (
        <Link to="/planos" className="aviso atencao">
          <TriangleAlert size={18} aria-hidden="true" />
          <span>
            {plano.status === "SUSPENSO"
              ? `Seu plano ${plano.nomeContratado ?? ""} está suspenso. Ver plano`
              : "Seu plano venceu. Renovar"}
          </span>
        </Link>
      )}

      <div className="inicio-grade">
        <Secao titulo="Como você está agora?" className="inicio-checkin">
          <div className="humores-atalho">
            {HUMORES.map((h) => (
              <button
                key={h.valor}
                type="button"
                className="humor-atalho"
                style={{ "--cor-humor": h.cor } as CSSProperties}
                onClick={() => navigate(`/diario?humor=${h.valor}`)}
              >
                <span className="humor-ponto" aria-hidden="true" />
                {h.rotulo}
              </button>
            ))}
          </div>
        </Secao>

        <HabitosHoje
          titulo="Hábitos de hoje"
          acao={
            <Link to="/habitos" className="link">
              Evolução
            </Link>
          }
        />

        <section className="som-linha" aria-label="Momento de paz">
          <button
            type="button"
            className="som-botao"
            onClick={() => void som.alternar()}
            disabled={!som.suportado || som.iniciando}
            aria-label={tocando ? `Pausar ${nomeSom}` : `Tocar ${nomeSom}`}
          >
            {tocando ? <Pause size={20} aria-hidden="true" /> : <Play size={20} aria-hidden="true" />}
          </button>
          <span className="som-texto">
            <strong>{nomeSom}</strong>
            <span>{tocando ? "Tocando agora" : ativo ? "Pausado" : "Toque para respirar"}</span>
          </span>
          {ativo && (
            <button type="button" className="botao-icone" onClick={som.parar} aria-label={`Parar ${nomeSom}`}>
              <Square size={18} aria-hidden="true" />
            </button>
          )}
          <Link to="/meditacao" className="link">
            Outros sons
          </Link>
        </section>
      </div>
      {som.erro && (
        <p className="erro" role="alert">
          {som.erro}
        </p>
      )}
    </div>
  );
}
