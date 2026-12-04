/* =====================================================
   Tipos de Licenciamento e Transações
   Alinhado 100% ao backend atual
   ===================================================== */

export interface SimulacaoLicenciamentoDTO {
  itemAcervoId: string
  atletaId: string
  tipoUso: string
  prazoMeses: number
}

export interface ResultadoSimulacaoDTO {
  itemTitulo: string
  valorTotal: number
  repasseAtleta: number
  comissaoPlataforma: number
  chavePixAtleta: string
}

export interface TransacaoLicenciamentoDTO {
  id: string
  itemAcervoId: string
  /** Título do item (vem da API; ausente se o item foi removido) */
  itemTitulo?: string | null
  atletaId: string
  valorTotal: number
  valorRepasseAtleta: number
  dataTransacao: string
  /** PENDENTE_GATEWAY | LIQUIDADA | CANCELADA_GATEWAY | ERRO_GATEWAY */
  status: string
  tipoLicenca: string
  linkPagamento?: string
}

export interface ExtratoLicenciamentoDTO {
  nomeAtleta: string
  saldoTotal: number
  transacoes: TransacaoLicenciamentoDTO[]
}
