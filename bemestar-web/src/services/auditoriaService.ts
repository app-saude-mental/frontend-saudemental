import type { AuditoriaDetalhe, AuditoriaEvento, AuditoriaPessoa } from "../types/auditoria";
import type { Pagina } from "../types/diario";
import { api } from "./api";

export async function buscarPessoas() {
  const { data } = await api.get<AuditoriaPessoa[]>("/admin/auditoria");
  return data;
}

export async function buscarAuditoriaDe(id: number, pagina: number) {
  const { data } = await api.get<AuditoriaDetalhe>(`/admin/auditoria/usuarios/${id}`, { params: { pagina } });
  return data;
}

export async function buscarRegistroEnfermeiro(pagina: number) {
  const { data } = await api.get<Pagina<AuditoriaEvento>>("/admin/auditoria/enfermeiro", { params: { pagina } });
  return data;
}
