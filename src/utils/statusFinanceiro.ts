/* =====================================================
   Status financeiro das transações (espelha o backend:
   model/StatusFinanceiro.java). Só LIQUIDADA é dinheiro recebido.
   ===================================================== */

export const STATUS_FINANCEIRO = {
  PENDENTE_GATEWAY: "PENDENTE_GATEWAY",
  LIQUIDADA: "LIQUIDADA",
  VENCIDA_GATEWAY: "VENCIDA_GATEWAY",
  CANCELADA_GATEWAY: "CANCELADA_GATEWAY",
  ERRO_GATEWAY: "ERRO_GATEWAY",
} as const

/**
 * Nomes usados por versões antigas do sistema (dados de teste de jan/2026)
 * que significam venda paga. Mantém em sincronia com o backend.
 */
const ALIASES_PAGA = ["CONCLUIDA", "APROVADO"]

export const statusFinanceiroLabel: Record<string, string> = {
  PENDENTE_GATEWAY: "Aguardando pagamento",
  LIQUIDADA: "Pago",
  CONCLUIDA: "Pago",
  APROVADO: "Pago",
  VENCIDA_GATEWAY: "Vencido",
  CANCELADA_GATEWAY: "Cancelado",
  ERRO_GATEWAY: "Erro na cobrança",
}

export const statusFinanceiroClasse: Record<string, string> = {
  PENDENTE_GATEWAY: "bg-acl-gold/15 text-acl-gold-text",
  LIQUIDADA: "bg-green-50 text-green-700",
  CONCLUIDA: "bg-green-50 text-green-700",
  APROVADO: "bg-green-50 text-green-700",
  VENCIDA_GATEWAY: "bg-amber-50 text-amber-800",
  CANCELADA_GATEWAY: "bg-acl-line/60 text-acl-muted",
  ERRO_GATEWAY: "bg-acl-wine/10 text-acl-wine",
}

export const rotuloStatusFinanceiro = (status: string) =>
  statusFinanceiroLabel[status] ?? status

export const classeStatusFinanceiro = (status: string) =>
  statusFinanceiroClasse[status] ?? "bg-acl-gold/15 text-acl-gold-text"

export const estaPaga = (status: string) =>
  status === STATUS_FINANCEIRO.LIQUIDADA || ALIASES_PAGA.includes(status)
export const estaPendente = (status: string) =>
  status === STATUS_FINANCEIRO.PENDENTE_GATEWAY || status === STATUS_FINANCEIRO.VENCIDA_GATEWAY

export const moeda = (valor: number | null | undefined) =>
  (valor ?? 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
