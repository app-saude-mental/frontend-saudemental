/**
 * TODOS os textos das regras comerciais dos planos ficam aqui, para revisão fácil.
 *
 * Direito de arrependimento: art. 49 do Código de Defesa do Consumidor — 7 dias para
 * desistir de compra feita fora do estabelecimento (como pela internet), com devolução
 * do valor pago. O prazo é controlado pelo back (app.plano.arrependimento-dias).
 * Recomenda-se revisão jurídica antes de publicar.
 */

export const REGRAS_PLANO = {
  titulo: "Como funciona o plano Premium",
  itens: [
    "O plano é mensal: vale por 30 dias a partir da liberação pelo enfermeiro.",
    "Premium Assinante: R$ 20 por mês. Premium Paciente: valor combinado na consulta particular com o enfermeiro.",
    "O pagamento é feito por PIX, na chave mostrada no app. Depois, avise o enfermeiro pelo app ou pelo WhatsApp.",
    "O enfermeiro confere se o PIX caiu e libera o seu plano. A liberação não é imediata.",
    "Não pedimos dados bancários nem comprovante.",
    "A renovação também é manual: faça um novo PIX e avise; o enfermeiro libera mais 30 dias.",
    "Sem renovação, ao fim dos 30 dias sua conta volta automaticamente ao plano Gratuito. Seus registros continuam guardados.",
    "Direito de arrependimento: você pode desistir em até 7 dias depois da liberação (ou da renovação) e receber de volta o valor pago (art. 49 do Código de Defesa do Consumidor).",
    "Depois desse prazo, o plano segue até o vencimento, sem reembolso proporcional, e não renova sozinho.",
  ],
  paciente:
    "O Premium Paciente é para quem fez a consulta particular com o enfermeiro e inclui o acompanhamento dele dentro do app. O valor é combinado na consulta; depois é só pagar pelo PIX e avisar.",
  confirmacao: "Li e entendi como funciona o plano, inclusive o direito de arrependimento.",
} as const;

export const TEXTOS_ASSINATURA = {
  aguardando:
    "Recebemos seu aviso. O enfermeiro vai conferir o PIX e liberar o seu plano. Use \"Atualizar status\" para ver a liberação.",
} as const;

export const TEXTOS_ARREPENDIMENTO = {
  titulo: "Direito de arrependimento",
  explicacao: (ate: string) =>
    `Você pode desistir deste plano até ${ate} e receber de volta o valor pago. O enfermeiro devolve o PIX e encerra o plano.`,
  botao: "Desistir do plano",
  confirmarTitulo: "Desistir do plano?",
  confirmarDescricao:
    "Seu pedido vai para o enfermeiro. Ele devolve o valor pelo mesmo PIX e o plano volta ao Gratuito. Seus registros continuam guardados.",
  enviado: "Pedido de desistência enviado. O enfermeiro vai devolver o PIX e encerrar o plano.",
  pendente: "Seu pedido de desistência está com o enfermeiro.",
} as const;

/**
 * Explicação de cada plano (cartões da tela Planos). Nos premium, o primeiro item
 * ("Tudo o que...") vira o título da lista na tela.
 * Atenção ao texto do Paciente: o enfermeiro vê hábitos, medicamentos e dúvidas,
 * mas NUNCA o diário (regra de LGPD garantida no back por teste).
 */
export const DETALHES_PLANO = {
  gratuito: {
    titulo: "Plano Gratuito",
    resumo:
      "O plano de quem cria a conta. Reúne o essencial para cuidar de você no dia a dia, sem custo e sem prazo para acabar.",
    itens: [
      "Diário de emoções e humor, só seu: nem o enfermeiro tem acesso.",
      "Hábitos do dia, com a evolução dos últimos 7 dias.",
      "10 sons para acalmar, dormir e focar (2 de cada tipo), que continuam tocando enquanto você usa o app, por até 20 minutos.",
      "Dicas de saúde mental e o podcast do enfermeiro.",
      "Botão \"Ajuda agora\" com CVV (188) e SAMU (192) sempre à mão.",
    ],
    rodape: "Sem custo e sem prazo para acabar.",
  },
  assinante: {
    titulo: "Premium Assinante",
    resumo:
      "Para quem quer ir além e ainda não fez a consulta com o enfermeiro: mais recursos para a sua rotina de cuidado.",
    itens: [
      "Tudo o que o plano Gratuito oferece.",
      "Todos os 25 sons: natureza, meditação, sono, concentração e ruído sensorial.",
      "Temporizador de 30 e 60 minutos ou sem limite, ótimo para dormir.",
      "Evolução dos hábitos em 30 dias, para ver o seu progresso no mês.",
      "Medicamentos organizados por horário do dia.",
    ],
    rodape: "R$ 20 por mês, pago por PIX e liberado pelo enfermeiro.",
  },
  paciente: {
    titulo: "Premium Paciente",
    resumo:
      "Para quem fez a consulta particular com o enfermeiro. É o plano mais completo: tudo do app e o acompanhamento dele dentro do aplicativo.",
    itens: [
      "Tudo o que o Premium Assinante oferece.",
      "Dúvidas direto com o enfermeiro, com a resposta dele no app. Você pode anexar foto ou PDF, como exames e receitas.",
      "Orientações personalizadas, escritas pelo enfermeiro só para você.",
      "Acompanhamento: o enfermeiro vê seus hábitos, medicamentos, dúvidas e a atividade no app para orientar você melhor. O seu diário continua só seu.",
    ],
    rodape:
      "O valor é combinado na consulta. Seu diário emocional continua visível só para você.",
  },
} as const;

export type ChavePlano = keyof typeof DETALHES_PLANO;
