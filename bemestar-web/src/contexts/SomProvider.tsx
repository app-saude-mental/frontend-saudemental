import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { useAuth } from "./useAuth";
import { registrar } from "../atividade/registro";
import { SomContext, TempoContext, type EstadoSom, type SomContextData } from "./somContext";
import {
  DURACAO_GRATUITA_MAX_MIN,
  DURACAO_PADRAO_MINUTOS,
  SOM_INICIAL,
  SONS_GRATUITOS,
  VOLUME_PADRAO,
  type SomId,
} from "../data/sonsNatureza";
import { usePaisagemSonora } from "../hooks/usePaisagemSonora";
import { useTemporizador } from "../hooks/useTemporizador";

const MS_POR_MINUTO = 60_000;

/**
 * Motor de som do app inteiro. Fica acima das rotas (main.tsx), então o som
 * continua tocando quando a pessoa sai da tela Meditar; o MiniPlayer do
 * AppLayout controla de qualquer tela. No logout, tudo para.
 */
export function SomProvider({ children }: { children: ReactNode }) {
  const { usuario, pode } = useAuth();
  const usuarioId = usuario?.id ?? null;

  const audio = usePaisagemSonora(VOLUME_PADRAO);
  const { encerrar, pausar: pausarAudio, tocar, trocar, definirVolume } = audio;

  const [somEscolhido, setSomEscolhido] = useState<SomId>(SOM_INICIAL);
  const [estado, setEstado] = useState<EstadoSom>("parado");
  const [iniciando, setIniciando] = useState(false);
  const [volume, setVolume] = useState(VOLUME_PADRAO);
  const [duracaoEscolhida, setDuracaoEscolhida] = useState<number | null>(DURACAO_PADRAO_MINUTOS);
  const [ciclo, setCiclo] = useState(0);

  // Gratuito: uma amostra por categoria. Limite de interface (os sons são gerados no navegador).
  const todosLiberados = pode("SONS_COMPLETOS");
  const somLiberado = useCallback(
    (id: SomId) => todosLiberados || SONS_GRATUITOS.includes(id),
    [todosLiberados],
  );
  // se o plano mudou e o som escolhido ficou bloqueado, volta ao som inicial
  const somId = somLiberado(somEscolhido) ? somEscolhido : SOM_INICIAL;

  // Gratuito: até 20 min. Mais que isso (30, 60 e sem limite) é Premium.
  const duracaoLiberada = useCallback(
    (minutos: number | null) => todosLiberados || (minutos !== null && minutos <= DURACAO_GRATUITA_MAX_MIN),
    [todosLiberados],
  );
  // se o plano acabou e a duração escolhida ficou bloqueada, volta ao padrão
  const duracaoMin = duracaoLiberada(duracaoEscolhida) ? duracaoEscolhida : DURACAO_PADRAO_MINUTOS;

  // auditoria: quanto tempo cada som tocou (fecha o trecho ao parar, trocar ou sair da aba)
  useEffect(() => {
    if (estado !== "tocando") return;
    let inicio = Date.now();
    const fechar = () => {
      const segundos = Math.round((Date.now() - inicio) / 1000);
      inicio = Date.now();
      if (segundos >= 5) registrar("SOM", somId, segundos);
    };
    const aoEsconder = () => {
      if (document.visibilityState === "hidden") fechar();
    };
    document.addEventListener("visibilitychange", aoEsconder);
    return () => {
      document.removeEventListener("visibilitychange", aoEsconder);
      fechar();
    };
  }, [estado, somId]);

  const aoTerminar = useCallback(() => {
    encerrar();
    setEstado("concluido");
  }, [encerrar]);

  const timer = useTemporizador(DURACAO_PADRAO_MINUTOS * MS_POR_MINUTO, aoTerminar);
  const { iniciar, pausar: pausarTimer, redefinir } = timer;

  // Troca de conta (logout/login): o estado volta ao início, ajustado durante o render
  // (padrão do React para "resetar estado quando uma prop muda", sem effect).
  const [donoAtual, setDonoAtual] = useState(usuarioId);
  if (donoAtual !== usuarioId) {
    setDonoAtual(usuarioId);
    setEstado("parado");
    setSomEscolhido(SOM_INICIAL);
  }

  // ...e o áudio/timer (efeitos colaterais) param aqui
  useEffect(() => {
    encerrar();
    redefinir(DURACAO_PADRAO_MINUTOS * MS_POR_MINUTO);
  }, [usuarioId, encerrar, redefinir]);

  // o som bloqueado deixou de tocar (plano venceu/foi suspenso enquanto tocava)
  const somBloqueado = !somLiberado(somEscolhido);
  useEffect(() => {
    if (somBloqueado) {
      encerrar();
      pausarTimer();
    }
  }, [somBloqueado, encerrar, pausarTimer]);
  if (somBloqueado && estado === "tocando") setEstado("parado");

  const alternar = useCallback(async () => {
    if (iniciando) return;

    if (estado === "tocando") {
      pausarAudio();
      pausarTimer();
      setEstado("pausado");
      return;
    }

    const retomando = estado === "pausado";
    if (!retomando) redefinir((duracaoMin ?? DURACAO_PADRAO_MINUTOS) * MS_POR_MINUTO);

    setIniciando(true);
    const ok = await tocar(somId);
    setIniciando(false);
    if (!ok) return;

    if (duracaoMin !== null) iniciar(); // "sem limite": o timer não corre
    setCiclo((c) => c + 1);
    setEstado("tocando");
  }, [iniciando, estado, pausarAudio, pausarTimer, redefinir, duracaoMin, tocar, somId, iniciar]);

  const parar = useCallback(() => {
    encerrar();
    redefinir((duracaoMin ?? DURACAO_PADRAO_MINUTOS) * MS_POR_MINUTO);
    setEstado("parado");
  }, [encerrar, redefinir, duracaoMin]);

  const escolherDuracao = useCallback(
    (minutos: number | null) => {
      if (estado === "tocando" || !duracaoLiberada(minutos)) return;
      setDuracaoEscolhida(minutos);
      redefinir((minutos ?? DURACAO_PADRAO_MINUTOS) * MS_POR_MINUTO);
      setEstado("parado");
    },
    [estado, redefinir, duracaoLiberada],
  );

  // tocar num som da lista: escolhe e já toca; tocar de novo no som atual pausa/continua
  const tocarSom = useCallback(
    async (id: SomId) => {
      if (!somLiberado(id) || iniciando) return;
      if (id === somId) {
        await alternar();
        return;
      }
      setSomEscolhido(id);
      if (estado === "tocando") {
        trocar(id);
        return;
      }
      encerrar();
      redefinir((duracaoMin ?? DURACAO_PADRAO_MINUTOS) * MS_POR_MINUTO);
      setEstado("parado");
      setIniciando(true);
      const ok = await tocar(id);
      setIniciando(false);
      if (!ok) return;
      if (duracaoMin !== null) iniciar();
      setCiclo((c) => c + 1);
      setEstado("tocando");
    },
    [somLiberado, iniciando, somId, alternar, estado, trocar, encerrar, redefinir, duracaoMin, tocar, iniciar],
  );

  const mudarVolume = useCallback(
    (valor: number) => {
      setVolume(valor);
      definirVolume(valor);
    },
    [definirVolume],
  );

  const valor = useMemo<SomContextData>(
    () => ({
      suportado: audio.suportado,
      erro: audio.erro,
      somId,
      estado,
      iniciando,
      volume,
      duracaoMin,
      duracaoLiberada,
      ciclo,
      somLiberado,
      alternar,
      parar,
      tocarSom,
      escolherDuracao,
      mudarVolume,
    }),
    [
      audio.suportado,
      audio.erro,
      somId,
      estado,
      iniciando,
      volume,
      duracaoMin,
      duracaoLiberada,
      ciclo,
      somLiberado,
      alternar,
      parar,
      tocarSom,
      escolherDuracao,
      mudarVolume,
    ],
  );

  return (
    <SomContext.Provider value={valor}>
      <TempoContext.Provider value={timer.restanteMs}>{children}</TempoContext.Provider>
    </SomContext.Provider>
  );
}
