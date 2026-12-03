import { useSyncExternalStore } from "react";

// Mesma chave lida pelo script do index.html (aplica o tema antes do primeiro desenho)
const CHAVE = "bemestar-tema";
const COR_BARRA = { claro: "#f7f8f5", escuro: "#0e1311" } as const;
const EVENTO = "respire-tema";

export type Tema = "claro" | "escuro";

function temaAtual(): Tema {
  return document.documentElement.dataset.tema === "escuro" ? "escuro" : "claro";
}

function definir(tema: Tema) {
  document.documentElement.dataset.tema = tema;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", COR_BARRA[tema]);
  try {
    localStorage.setItem(CHAVE, tema);
  } catch {
    // sem localStorage (modo privado): o tema vale só nesta visita
  }
  window.dispatchEvent(new Event(EVENTO));
}

function assinar(avisar: () => void) {
  window.addEventListener(EVENTO, avisar);
  return () => window.removeEventListener(EVENTO, avisar);
}

// um só estado para todos os lugares que mostram o tema
export function useTema() {
  const tema = useSyncExternalStore(assinar, temaAtual);
  return { tema, definir, alternar: () => definir(tema === "escuro" ? "claro" : "escuro") };
}
