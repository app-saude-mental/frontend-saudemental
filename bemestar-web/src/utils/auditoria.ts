import type { TipoPlano } from "../types/auth";

export function nomeDoTipoDePlano(tipo: TipoPlano) {
  return tipo === "PACIENTE" ? "Premium Paciente" : tipo === "ASSINANTE" ? "Premium Assinante" : "Gratuito";
}

export function haQuanto(iso: string | null) {
  if (!iso) return "sem registro";
  const minutos = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 60_000));
  if (minutos < 60) return minutos < 2 ? "agora há pouco" : `há ${minutos} min`;
  const horas = Math.floor(minutos / 60);
  if (horas < 24) return `há ${horas} h`;
  const dias = Math.floor(horas / 24);
  return `há ${dias} ${dias === 1 ? "dia" : "dias"}`;
}

export function tempoDeUso(minutos: number) {
  if (minutos < 60) return `${minutos} min`;
  return `${Math.floor(minutos / 60)} h ${minutos % 60} min`;
}

export function plural(n: number, um: string, varios: string) {
  return `${n} ${n === 1 ? um : varios}`;
}
