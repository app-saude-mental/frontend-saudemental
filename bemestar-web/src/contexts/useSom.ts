import { useContext } from "react";
import { SomContext, TempoContext } from "./somContext";

export function useSom() {
  const contexto = useContext(SomContext);
  if (!contexto) {
    throw new Error("useSom deve ser usado dentro de <SomProvider>");
  }
  return contexto;
}

// Tempo restante do som, em ms. Use só no componente que mostra o relógio.
export function useTempoRestante() {
  return useContext(TempoContext);
}
