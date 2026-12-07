/* =====================================================
   TIPOS PARA ATLETA
   Sincronizado com DTOs reais do backend
   ===================================================== */

/* =====================
   ENUMS
   ===================== */

export type CategoriaAtleta = "HISTORICA" | "ATIVA" | "ESPOLIO"

export type StatusVerificacao =
  | "PENDENTE"
  | "VERIFICADO"
  | "REJEITADO"
  | "MEMORIAL_PUBLICO"

export type StatusAtleta = "ATIVO" | "INATIVO" | "SUSPENSO"

export type TipoChavePix =
  | "CPF"
  | "EMAIL"
  | "TELEFONE"
  | "ALEATORIA"
  | "NENHUM"

/* =====================
   DTO – FOTO DE PERFIL (PÚBLICA)
   ===================== */

export interface FotoPerfilPublicaDTO {
  publicId: string
  url: string
  legenda?: string | null
  /** Autoria e/ou acervo de origem da imagem */
  credito?: string | null
}

/** Legenda e crédito de uma imagem (PATCH .../legenda). Vazio apaga. */
export interface LegendaCreditoDTO {
  /** Só para fotos de itens do acervo: qual foto do item */
  publicId?: string
  legenda?: string
  credito?: string
}

/* =====================
   MODELO PRINCIPAL
   ===================== */

/* =====================
   CIDADE NATAL (MAPA)
   ===================== */

export interface LocalAtleta {
  /** Sigla do estado, ex.: "SC" */
  uf: string
  /** Nome do município */
  cidade: string
  codigoIbge?: number | null
  latitude?: number | null
  longitude?: number | null
}

/** Atleta como vem de GET /atletas/mapa */
export interface AtletaMapaDTO {
  id: string
  nome: string
  nomeSocial?: string | null
  slug: string
  modalidadesIds: string[]
  fotoUrl?: string | null
  pioneira: boolean
  naturalidade: LocalAtleta
}

export interface Atleta {
  id: string
  nome: string
  nomeSocial?: string
  slug: string
  cpf: string
  email: string
  role: string

  modalidadesIds?: string[] | null
  biografia: string
  categoria: CategoriaAtleta

  contratoAssinado: boolean
  linkContratoDigital?: string
  dataAssinaturaContrato?: string

  statusVerificacao: StatusVerificacao
  observacoesAdmin?: string
  dataVerificacao?: string

  nomeRepresentante?: string
  cpfRepresentante?: string
  vinculoRepresentante?: string

  dadosContato?: string
  tipoChavePix: TipoChavePix
  chavePix: string
  banco: string
  agencia: string
  conta: string
  tipoConta: string

  percentualRepasse: number
  comissaoPlataformaDiferenciada: number

  /**
   * LEGADO — mantido por compatibilidade
   * Pode apontar para hero antigo ou fallback
   */
  fotoDestaqueUrl?: string
  fotoDestaqueId?: string

  /**
   * NOVO — foto de destaque completa (com legenda)
   * Substitui fotoDestaqueUrl quando disponível
   */
  fotoDestaque?: FotoPerfilPublicaDTO | null

  /**
   * NOVO — foto de perfil pública (avatar)
   * Usada como fallback visual no frontend
   */
  fotoPerfil?: FotoPerfilPublicaDTO | null

  statusAtleta: StatusAtleta
  /** Marcada pela curadoria como pioneira (seção Pioneiras) */
  pioneira?: boolean
  /** Cidade natal (mapa) */
  naturalidade?: LocalAtleta | null
  criadoEm: string
  atualizadoEm: string
}

/* =====================
   DTO – REGISTRO INICIAL
   (AtletaRegistroDTO)
   ===================== */

export interface AtletaRegistroDTO {
  nome: string
  email: string
  senha: string
  cpf: string
  slug?: string
  categoria: CategoriaAtleta
}

/* =====================
   DTO – CADASTRO / UPDATE
   (AtletaFormDTO)
   ===================== */

export interface AtletaFormDTO {
  nome: string
  nomeSocial?: string
  cpf: string
  email: string
  senha?: string

  modalidades: string[]
  biografia: string
  categoria: CategoriaAtleta

  nomeRepresentante?: string
  cpfRepresentante?: string
  vinculoRepresentante?: string

  contratoAssinado?: boolean
  linkContratoDigital?: string
  dadosContato?: string

  tipoChavePix: TipoChavePix
  chavePix?: string
  banco?: string
  agencia?: string
  conta?: string
  tipoConta?: string

  comissaoPlataformaDiferenciada?: number

  /**
   * LEGADO — não usado no novo fluxo de imagens
   */
  fotoDestaqueId?: string

  statusAtleta?: StatusAtleta
  pioneira?: boolean
  /** Cidade natal. Sem estado ou cidade apaga. */
  naturalidade?: LocalAtleta | null
}

/* =====================
   DTO – AUTOATUALIZAÇÃO (PUT /atletas/me)
   Só o que a própria atleta pode alterar
   ===================== */

export interface AtletaAutoAtualizacaoDTO {
  nomeSocial?: string
  biografia?: string
  modalidades?: string[]
  nomeRepresentante?: string
  cpfRepresentante?: string
  vinculoRepresentante?: string
  dadosContato?: string
  tipoChavePix?: TipoChavePix
  chavePix?: string
  banco?: string
  agencia?: string
  conta?: string
  tipoConta?: string
  /** Cidade natal. Sem estado ou cidade apaga. */
  naturalidade?: LocalAtleta | null
}

/* =====================
   DASHBOARD
   ===================== */

export interface DashboardAtletaDTO {
  totalMeusItens: number
  itensPublicados: number
  itensEmRascunho: number
  itensNoMemorial: number
  totalLicenciamentosVendidos: number
  saldoTotalAtleta: number
}
