import type { Pagina } from "./diario";
import type { TipoPlano } from "./auth";

export interface AuditoriaPessoa {
  id: number;
  nome: string;
  plano: TipoPlano;
  online: boolean;
  ultimoAcessoEm: string | null;
  alerta: string | null;
}

export interface AuditoriaEvento {
  id: number;
  tipo:
    | "APP_ABERTO"
    | "TELA"
    | "SOM"
    | "PODCAST"
    | "HABITO"
    | "MEDICAMENTO"
    | "DUVIDA"
    | "LOGOUT"
    | "ADMIN_CONSULTA"
    | "ADMIN_ACAO";
  detalhe: string | null;
  segundos: number | null;
  criadoEm: string;
  sobre: string | null;
}

export interface AuditoriaDetalhe {
  pessoa: AuditoriaPessoa;
  completo: boolean;
  diasAtivos: number;
  minutosSom: number;
  sons: { som: string; minutos: number }[];
  eventos: Pagina<AuditoriaEvento>;
}
