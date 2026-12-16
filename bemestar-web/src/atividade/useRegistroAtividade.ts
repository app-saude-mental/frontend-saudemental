import { useEffect } from "react";
import { enviar, ligarRegistro, registrar } from "./registro";

const INTERVALO_MS = 60_000; // o back considera "online" quem deu sinal nos últimos 2 min

// Liga o registro enquanto a pessoa usa o app: sinal ao abrir, a cada minuto e ao sair da aba.
export function useRegistroAtividade(ativo: boolean, caminho: string) {
  useEffect(() => {
    if (!ativo) return;
    ligarRegistro(true);
    registrar("APP_ABERTO");
    enviar();
    const sinal = () => {
      if (document.visibilityState === "visible") enviar();
    };
    const id = window.setInterval(sinal, INTERVALO_MS);
    document.addEventListener("visibilitychange", enviar);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", enviar);
      ligarRegistro(false);
    };
  }, [ativo]);

  useEffect(() => {
    if (ativo) registrar("TELA", caminho.split("/")[1]);
  }, [ativo, caminho]);
}
