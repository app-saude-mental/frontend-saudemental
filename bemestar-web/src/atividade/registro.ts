// Envia presença e atividade para a Auditoria do enfermeiro. Só vai o tipo e um
// identificador conhecido (tela, som, hábito): nunca texto escrito pela pessoa.
// Falhas são ignoradas de propósito: a auditoria nunca pode atrapalhar o app.
import { api } from "../services/api";
import { lerSessao } from "../services/sessao";

export type TipoEvento =
  | "APP_ABERTO"
  | "TELA"
  | "SOM"
  | "PODCAST"
  | "HABITO"
  | "MEDICAMENTO"
  | "DUVIDA"
  | "LOGOUT";

interface Evento {
  tipo: TipoEvento;
  detalhe?: string;
  segundos?: number;
}

let fila: Evento[] = [];
let ligado = false; // só depois do aviso de privacidade, e nunca para o admin

export function enviar() {
  if (!ligado || !lerSessao()) return;
  const eventos = fila.splice(0, 50);
  api.post("/atividade", { eventos }).catch(() => undefined);
}

export function ligarRegistro(valor: boolean) {
  ligado = valor;
  if (!valor) fila = [];
}

export function registrar(tipo: TipoEvento, detalhe?: string, segundos?: number) {
  if (!ligado) return;
  fila.push({ tipo, detalhe, segundos });
  // app indo para o fundo: não dá para esperar o próximo ciclo
  if (document.visibilityState === "hidden") enviar();
}

// Na saída, o token vai junto: a sessão é apagada logo em seguida.
export function registrarSaida() {
  const sessao = lerSessao();
  if (!ligado || !sessao) return;
  const eventos = [...fila, { tipo: "LOGOUT" }].slice(-50);
  ligarRegistro(false);
  fetch(`${api.defaults.baseURL}/atividade`, {
    method: "POST",
    keepalive: true,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${sessao.accessToken}` },
    body: JSON.stringify({ eventos }),
  }).catch(() => undefined);
}
