import { useEffect } from "react";
import { api } from "../services/api";

const INTERVALO_MS = 60_000; // o back considera "online" quem deu sinal nos últimos 2 min

// Sinal de "app aberto": serve para online, último acesso e tempo de uso. Não envia
// nada sobre o que a pessoa faz. Falhas são ignoradas: nunca podem atrapalhar o app.
export function useRegistroAtividade(ativo: boolean) {
  useEffect(() => {
    if (!ativo) return;
    const enviar = () => {
      api.post("/atividade").catch(() => undefined);
    };
    enviar();
    const id = window.setInterval(() => {
      if (document.visibilityState === "visible") enviar();
    }, INTERVALO_MS);
    document.addEventListener("visibilitychange", enviar); // conta o trecho até sair da aba
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", enviar);
    };
  }, [ativo]);
}
