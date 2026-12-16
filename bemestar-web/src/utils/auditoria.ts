import { TODOS_OS_SONS } from "../data/sonsNatureza";
import type { AuditoriaEvento } from "../types/auditoria";
import type { TipoPlano } from "../types/auth";

const TELAS: Record<string, string> = {
  inicio: "Início",
  diario: "Diário",
  habitos: "Hábitos",
  meditacao: "Meditar",
  enfermeiro: "Enfermeiro",
  perfil: "Perfil",
  planos: "Planos",
  instalar: "Instalar",
};

const HABITOS: Record<string, string> = {
  HOBBY: "hobby",
  MEDITACAO: "meditação",
  TERAPIA: "terapia",
  CONVERSA: "conversa",
  ESPORTE: "esporte",
  ALIMENTACAO: "alimentação",
  GRATIDAO: "gratidão",
};

const ACOES_ADMIN: [RegExp, string][] = [
  [/plano\/(ativar|liberar)/, "Liberou um plano"],
  [/plano\/suspender/, "Suspendeu um plano"],
  [/plano\/reativar/, "Reativou um plano"],
  [/plano\/cancelar/, "Cancelou um plano"],
  [/duvidas/, "Respondeu ou alterou uma dúvida"],
  [/solicitacoes.*atender/, "Atendeu uma solicitação"],
  [/solicitacoes.*recusar/, "Recusou uma solicitação"],
  [/dicas/, "Alterou uma orientação"],
  [/^DELETE \/admin\/usuarios$/, "Excluiu uma conta"],
];

export function nomeDoSom(id: string) {
  return TODOS_OS_SONS.find((s) => s.id === id)?.rotulo ?? id;
}

export function nomeDoTipoDePlano(tipo: TipoPlano) {
  return tipo === "PACIENTE" ? "Premium Paciente" : tipo === "ASSINANTE" ? "Premium Assinante" : "Gratuito";
}

function duracao(segundos: number) {
  return segundos < 60 ? `${segundos} s` : `${Math.round(segundos / 60)} min`;
}

export function descrever(e: AuditoriaEvento) {
  const d = e.detalhe ?? "";
  switch (e.tipo) {
    case "APP_ABERTO":
      return "Abriu o app";
    case "TELA":
      return `Abriu a tela ${TELAS[d] ?? d}`;
    case "SOM":
      return `Ouviu ${nomeDoSom(d)}${e.segundos ? ` por ${duracao(e.segundos)}` : ""}`;
    case "PODCAST":
      return "Abriu o podcast";
    case "HABITO":
      return `Marcou o hábito ${HABITOS[d] ?? d}`;
    case "MEDICAMENTO":
      return "Cadastrou um medicamento";
    case "DUVIDA":
      return "Enviou uma dúvida";
    case "LOGOUT":
      return "Saiu da conta";
    case "ADMIN_CONSULTA":
      return "Consultou a atividade";
    case "ADMIN_ACAO":
      return ACOES_ADMIN.find(([padrao]) => padrao.test(d))?.[1] ?? `Alterou dados (${d})`;
  }
}

export function dataHora(iso: string) {
  return new Date(iso).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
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
