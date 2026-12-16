import type { TipoPlano } from "./auth";

export interface AuditoriaPessoa {
  id: number;
  nome: string;
  plano: TipoPlano;
  online: boolean;
  ultimoAcessoEm: string | null;
  minutos: number;
  acessos: number;
  diasAtivos: number;
}
