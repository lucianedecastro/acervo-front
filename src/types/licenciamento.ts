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
  /** PENDENTE_GATEWAY | LIQUIDADA | VENCIDA_GATEWAY | CANCELADA_GATEWAY | ERRO_GATEWAY */
  status: string
  tipoLicenca: string
  linkPagamento?: string
  /** Comissão da plataforma (bruto - repasse) */
  valorComissaoPlataforma?: number | null
  /** Tarifa do Asaas, conhecida depois do pagamento */
  taxaGateway?: number | null
  /** Comissão - tarifa: o que fica de fato com a plataforma */
  valorLiquidoPlataforma?: number | null
  /** Status bruto no Asaas (PENDING, RECEIVED...) */
  statusGateway?: string | null
  /** Motivo quando a cobrança não pôde ser criada */
  erroGateway?: string | null
}

/** POST /licenciamento/efetivar: gera a cobrança no Asaas com split para a atleta. */
export interface EfetivarLicenciamentoDTO extends SimulacaoLicenciamentoDTO {
  nomeLicenciado: string
  documentoIdentificadorLicenciado: string
}

export interface ProntidaoPagamentos {
  gatewayConfigurado: boolean
  ambiente: "SANDBOX" | "PRODUCAO"
  webhookConfigurado: boolean
  atletasComContaRecebimento: number
}

export interface ContaRecebimento {
  atletaId: string
  nome: string
  walletId: string | null
  identidadeVerificada: boolean
  contratoValidado: boolean
  itensParaLicenciamento: number
  prontaParaReceber: boolean
}

export interface SubcontaPagamentoDTO {
  celular: string
  dataNascimento: string
  cep: string
  endereco: string
  numeroEndereco: string
  bairro: string
  rendaMensal: number
}

export interface ExtratoLicenciamentoDTO {
  nomeAtleta: string
  saldoTotal: number
  transacoes: TransacaoLicenciamentoDTO[]
}

/* =====================================================
   PEDIDO DE LICENCIAMENTO PELO SITE
   ===================================================== */

export type TipoUsoPedido = "EDITORIAL" | "EDUCATIVO" | "PESQUISA" | "INSTITUCIONAL" | "COMERCIAL"

export const TIPO_USO_LABEL: Record<TipoUsoPedido, string> = {
  EDITORIAL: "Editorial (jornal, revista, livro, site de notícias)",
  EDUCATIVO: "Educativo (aula, material didático)",
  PESQUISA: "Pesquisa acadêmica",
  INSTITUCIONAL: "Institucional (exposição, evento, órgão público)",
  COMERCIAL: "Comercial (publicidade, produto, marca)",
}

/** POST /licenciamento/pedidos (público). `site` é o campo-isca contra robôs. */
export interface PedidoLicenciamentoDTO {
  itemAcervoId: string
  nome: string
  documento: string
  email: string
  telefone?: string
  tipoUso: TipoUsoPedido
  descricaoUso: string
  aceiteTermos: boolean
  site?: string
}

export type StatusPedido = "SOLICITADO" | "AGUARDANDO_PAGAMENTO" | "APROVADO" | "NEGADO" | "CANCELADO"

export interface PedidoLicenciamentoAdmin {
  id: string
  status: StatusPedido | string
  origem: string
  itemAcervoId: string | null
  itemTitulo: string | null
  atletaId: string | null
  atletaNome: string | null
  nomeLicenciado: string | null
  documentoLicenciado: string | null
  emailLicenciado: string | null
  telefoneLicenciado: string | null
  tipoUso: string | null
  descricaoUso: string | null
  valor: number | null
  prazoMeses: number | null
  motivoNegativa: string | null
  transacaoId: string | null
  statusFinanceiro: string | null
  linkPagamento: string | null
  erroGateway: string | null
  pagamentoConfirmadoEm: string | null
  linkDownloadEnviadoEm: string | null
  downloadExpiraEm: string | null
  downloadsRealizados: number | null
  blockchainTxId: string | null
  criadoEm: string | null
}

/** GET /licenciamento/download/{token} (público, link do e-mail). */
export interface DownloadLicenca {
  itemTitulo: string
  nomeLicenciado: string
  tipoUso: string
  validoAte: string | null
  downloadExpiraEm: string
  blockchainTxId: string | null
  arquivos: { nome: string; url: string }[]
}
