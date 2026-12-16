import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowDown, ExternalLink, Headphones, Lock, Pause, Play, Square, Volume2 } from "lucide-react";
import { registrar } from "../atividade/registro";
import { useSom, useTempoRestante } from "../contexts/useSom";
import { DICAS_GERAIS } from "../data/dicasGerais";
import { PODCAST } from "../data/podcast";
import { CATEGORIAS, infoDoSom, type SomId } from "../data/sonsNatureza";
import { MENSAGEM_SEM_SUPORTE } from "../hooks/usePaisagemSonora";
import { useRolarParaSecao } from "../hooks/useRolarParaSecao";
import Secao from "../ui/Secao";
import TituloPagina from "../ui/TituloPagina";

type Respiracao = "inspire" | "expire";

const MS_POR_MINUTO = 60_000;
const MEIO_CICLO_RESPIRACAO_MS = 4000; // ciclo completo de 8 s (igual à animação no CSS)
const DURACOES_PRINCIPAIS: (number | null)[] = [5, 15, 30, null];
const DURACOES_EXTRAS: (number | null)[] = [10, 20, 60];

function formatarTempo(ms: number) {
  const total = Math.ceil(ms / 1000);
  const minutos = Math.floor(total / 60);
  const segundos = total % 60;
  return `${String(minutos).padStart(2, "0")}:${String(segundos).padStart(2, "0")}`;
}

function Relogio() {
  return <>{formatarTempo(useTempoRestante())} restantes</>;
}

// leitor de tela: avisa só quando muda o minuto
function AnuncioMinutos({ ativo }: { ativo: boolean }) {
  const minutos = Math.ceil(useTempoRestante() / MS_POR_MINUTO);
  return (
    <p className="sr-only" aria-live="polite">
      {ativo ? `${minutos} ${minutos === 1 ? "minuto restante" : "minutos restantes"}.` : ""}
    </p>
  );
}

// Meditar: player, sons (tocar no som já toca) e Autocuidado (podcast e dicas).
// O som vive no SomProvider: ao sair desta tela ele continua tocando.
export default function MomentoPazPage() {
  const navigate = useNavigate();
  const som = useSom();
  const { estado, somId, duracaoMin, ciclo } = som;
  const tocando = estado === "tocando";
  const [respiracao, setRespiracao] = useState<Respiracao>("inspire");
  const [anuncio, setAnuncio] = useState("");
  useRolarParaSecao();

  // alterna "Inspire…" / "Expire…" a cada 4 s enquanto toca
  useEffect(() => {
    if (!tocando) return;
    const id = window.setInterval(
      () => setRespiracao((r) => (r === "inspire" ? "expire" : "inspire")),
      MEIO_CICLO_RESPIRACAO_MS,
    );
    return () => window.clearInterval(id);
  }, [tocando, ciclo]);

  const somAtual = infoDoSom(somId);

  async function aoTocarEsfera() {
    const antes = estado;
    if (antes !== "tocando") setRespiracao("inspire");
    await som.alternar();
    setAnuncio(antes === "tocando" ? "Som pausado." : antes === "pausado" ? "Som retomado." : "Som iniciado.");
  }

  async function aoTocarSom(id: SomId) {
    if (!som.somLiberado(id)) {
      navigate("/planos"); // bloqueado no Gratuito
      return;
    }
    const pausando = id === somId && tocando;
    if (!pausando) setRespiracao("inspire");
    await som.tocarSom(id);
    setAnuncio(pausando ? "Som pausado." : `Tocando: ${infoDoSom(id).nome}.`);
  }

  function chipDuracao(minutos: number | null) {
    const rotulo = minutos === null ? "Sem limite" : `${minutos} min`;
    const liberada = som.duracaoLiberada(minutos);
    return (
      <button
        key={minutos ?? "livre"}
        type="button"
        className="chip"
        aria-pressed={liberada ? minutos === duracaoMin : undefined}
        aria-label={liberada ? undefined : `${rotulo} (disponível no Premium)`}
        disabled={liberada && tocando}
        onClick={() => {
          if (!liberada) {
            navigate("/planos");
            return;
          }
          som.escolherDuracao(minutos);
          setAnuncio(minutos === null ? "Duração: sem limite." : `Duração: ${minutos} minutos.`);
        }}
      >
        {!liberada && <Lock size={13} aria-hidden="true" />}
        {rotulo}
      </button>
    );
  }

  const rotuloBotao = tocando ? "Pausar" : estado === "pausado" ? "Continuar" : "Começar";
  return (
    <div className="tela larga meditar">
      <TituloPagina titulo="Meditar" sub="Toque em um som e respire. Ele continua enquanto você usa o app." />

      {!som.suportado && (
        <p className="erro" role="alert">
          {MENSAGEM_SEM_SUPORTE}
        </p>
      )}
      {som.erro && som.suportado && (
        <p className="erro" role="alert">
          {som.erro}
        </p>
      )}

      <div className="colunas">
        <div className="meditar-lado">
          <section className="cartao player" aria-label="Player">
            <div className="player-linha">
              <button
                type="button"
                className="esfera"
                onClick={aoTocarEsfera}
                disabled={!som.suportado || som.iniciando}
                aria-label={`${rotuloBotao}: ${somAtual.nome}`}
              >
                <span key={ciclo} className={`esfera-forma ${tocando ? "respirando" : ""}`} aria-hidden="true" />
                {tocando ? <Pause size={26} aria-hidden="true" /> : <Play size={26} aria-hidden="true" />}
              </button>
              <div className="player-info">
                <strong>{somAtual.nome}</strong>
                <span role="timer">{duracaoMin === null ? "Sem limite de tempo" : <Relogio />}</span>
                {tocando && <span className="player-respira">{respiracao === "inspire" ? "Inspire…" : "Expire…"}</span>}
                {estado === "concluido" && <span className="player-respira">Meditação concluída. Respire…</span>}
                {somAtual.fone && (
                  <span>
                    <Headphones size={14} aria-hidden="true" /> Funciona só com fone
                  </span>
                )}
              </div>
              {(tocando || estado === "pausado") && (
                <button
                  type="button"
                  className="botao-icone"
                  onClick={() => {
                    som.parar();
                    setAnuncio("Som encerrado.");
                  }}
                  aria-label="Parar"
                >
                  <Square size={18} aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="chips duracoes" role="group" aria-label="Duração">
              {DURACOES_PRINCIPAIS.map(chipDuracao)}
            </div>

            <details className="mais">
              <summary>Mais opções</summary>
              <div className="chips" role="group" aria-label="Outras durações">
                {DURACOES_EXTRAS.map(chipDuracao)}
              </div>
              <label className="volume">
                <Volume2 size={18} aria-hidden="true" />
                <span>Volume</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={som.volume}
                  aria-valuetext={`${som.volume}%`}
                  onChange={(e) => som.mudarVolume(Number(e.target.value))}
                />
                <span aria-hidden="true">{som.volume}%</span>
              </label>
            </details>
            {tocando && <p className="nota">Pause para mudar a duração.</p>}
          </section>

          <div className="atalhos">
            <a className="btn" href={PODCAST.url} onClick={() => registrar("PODCAST")} target="_blank" rel="noopener noreferrer">
              <Headphones size={17} aria-hidden="true" /> Podcast
              <ExternalLink size={14} aria-hidden="true" />
              <span className="sr-only"> (abre em outra aba)</span>
            </a>
            <button
              type="button"
              className="btn"
              onClick={() => document.getElementById("autocuidado")?.scrollIntoView({ behavior: "smooth", block: "start" })}
            >
              <ArrowDown size={17} aria-hidden="true" /> Dicas
            </button>
          </div>
        </div>

        <div className="meditar-sons">
          {CATEGORIAS.map((c) => (
            <Secao key={c.id} titulo={c.rotulo}>
              <p className="nota">{c.descricao}</p>
              <div className="sons">
                {c.sons.map((s) => {
                  const liberado = som.somLiberado(s.id);
                  const atual = liberado && s.id === somId;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      className="som-opcao"
                      aria-pressed={liberado ? atual && tocando : undefined}
                      data-atual={atual || undefined}
                      aria-label={liberado ? s.nome : `${s.nome} (disponível no Premium)`}
                      disabled={!som.suportado}
                      onClick={() => void aoTocarSom(s.id)}
                    >
                      {!liberado ? (
                        <Lock size={15} aria-hidden="true" />
                      ) : atual && tocando ? (
                        <Pause size={15} aria-hidden="true" />
                      ) : (
                        <Play size={15} aria-hidden="true" />
                      )}
                      <span>{s.rotulo}</span>
                      {s.fone && <Headphones size={13} aria-label="(com fone)" />}
                    </button>
                  );
                })}
              </div>
            </Secao>
          ))}
        </div>
      </div>

      <Secao id="autocuidado" titulo="Autocuidado">
        <div className="cartao podcast">
          <div>
            <h3>{PODCAST.titulo}</h3>
            <p>{PODCAST.descricao}</p>
          </div>
          <a className="btn primario" href={PODCAST.url} onClick={() => registrar("PODCAST")} target="_blank" rel="noopener noreferrer">
            Ouvir <ExternalLink size={15} aria-hidden="true" />
            <span className="sr-only"> (abre em outra aba)</span>
          </a>
        </div>
        <ul className="dicas">
          {DICAS_GERAIS.map((dica) => (
            <li key={dica.titulo}>
              <details>
                <summary>{dica.titulo}</summary>
                <p>{dica.texto}</p>
              </details>
            </li>
          ))}
        </ul>
      </Secao>

      <p className="sr-only" aria-live="polite">
        {anuncio}
      </p>
      <AnuncioMinutos ativo={tocando && duracaoMin !== null} />
    </div>
  );
}
