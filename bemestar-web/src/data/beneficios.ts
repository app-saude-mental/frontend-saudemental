// Matriz de recursos por plano (mesma regra do back: PlanoEfetivoService).
// Só recursos que existem no app. true = incluso; false = não incluso; texto = incluso com detalhe.

export type Inclusao = boolean | string;

export interface Beneficio {
  texto: string;
  gratuito: Inclusao;
  assinante: Inclusao;
  paciente: Inclusao;
  enfermeiro?: boolean; // interação direta com o enfermeiro (destacada no plano Paciente)
}

export const BENEFICIOS: Beneficio[] = [
  { texto: "Diário emocional privado", gratuito: true, assinante: true, paciente: true },
  { texto: "Hábitos do dia", gratuito: true, assinante: true, paciente: true },
  { texto: "Evolução dos hábitos", gratuito: "7 dias", assinante: "7 e 30 dias", paciente: "7 e 30 dias" },
  { texto: "Sons para acalmar, dormir e focar", gratuito: "10 sons", assinante: "22 sons", paciente: "22 sons" },
  { texto: "Temporizador do Momento de paz", gratuito: "até 20 min", assinante: "até 60 min ou sem limite", paciente: "até 60 min ou sem limite" },
  { texto: "Dicas, podcast e botão \"Ajuda agora\"", gratuito: true, assinante: true, paciente: true },
  { texto: "Medicamentos organizados por horário", gratuito: false, assinante: true, paciente: true },
  { texto: "Dúvidas respondidas pelo enfermeiro, com foto ou PDF", gratuito: false, assinante: false, paciente: true, enfermeiro: true },
  { texto: "Orientações personalizadas do enfermeiro", gratuito: false, assinante: false, paciente: true, enfermeiro: true },
  { texto: "Acompanhamento do enfermeiro (hábitos, remédios e dúvidas)", gratuito: false, assinante: false, paciente: true, enfermeiro: true },
];

export function itensDoPlano(plano: "gratuito" | "assinante" | "paciente") {
  return BENEFICIOS.map((b) => {
    const valor = b[plano];
    return {
      texto: b.texto,
      incluso: valor !== false,
      detalhe: typeof valor === "string" ? valor : undefined,
      enfermeiro: b.enfermeiro === true && valor !== false,
    };
  });
}
