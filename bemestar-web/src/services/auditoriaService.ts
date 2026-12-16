import type { AuditoriaPessoa } from "../types/auditoria";
import { api } from "./api";

export async function buscarRanking(dias: number) {
  const { data } = await api.get<AuditoriaPessoa[]>("/admin/auditoria", { params: { dias } });
  return data;
}
