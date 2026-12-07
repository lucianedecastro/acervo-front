/* =====================================================
   Tipos relacionados ao ITEM DE ACERVO
   Alinhado com Swagger (/acervo)
   ===================================================== */

/* ==========================
   DTO de Foto (INLINE)
   ========================== */
export interface FotoDTO {
  id?: string

  /**
   * Public ID do asset no Cloudinary
   * Ex: acervo/itens/avrjzqviihimejvz5yya
   */
  publicId: string

  /**
   * Versão do asset no Cloudinary (obrigatória para delivery)
   * Ex: v1770640528
   */
  version?: string

  legenda?: string
  ehDestaque?: boolean

  /**
   * URL original persistida no backend (fallback de segurança)
   * Não contém marca d'água
   */
  url: string

  /**
   * URL de visualização opcional (legado / compatibilidade)
   * ⚠️ Evitar uso direto no frontend
   */
  urlVisualizacao?: string

  filename: string
  /** Crédito da imagem (autoria e/ou acervo de origem) */
  autorNomePublico?: string
  licenciamentoPermitido?: boolean
}

/* ==========================
   Status do item
   ========================== */
export type StatusItem =
  | "RASCUNHO"
  | "EM_ANALISE_JURIDICA"
  | "PUBLICADO"
  | "DISPONIVEL_LICENCIAMENTO"
  | "MEMORIAL"
  | "ARQUIVADO"

/* ==========================
   Tipo do item
   ========================== */
export type TipoItemAcervo =
  | "FOTO"
  | "VIDEO"
  | "AUDIO"
  | "DOCUMENTO_OFICIAL"
  | "CREDENCIAL"
  | "RECORTE_IMPRENSA"
  | "OBJETO_FISICO"

/** Rótulos dos tipos (mesmos valores do enum TipoItemAcervo do backend) */
export const TIPO_ITEM_LABEL: Record<TipoItemAcervo, string> = {
  FOTO: "Foto",
  VIDEO: "Vídeo",
  AUDIO: "Áudio",
  DOCUMENTO_OFICIAL: "Documento oficial",
  CREDENCIAL: "Credencial",
  RECORTE_IMPRENSA: "Recorte de imprensa",
  OBJETO_FISICO: "Objeto / item físico",
}

/** Rótulos dos status (mesmos valores do enum StatusItemAcervo do backend) */
export const STATUS_ITEM_LABEL: Record<StatusItem, string> = {
  RASCUNHO: "Rascunho",
  EM_ANALISE_JURIDICA: "Aguardando análise",
  PUBLICADO: "Publicado",
  DISPONIVEL_LICENCIAMENTO: "Licenciável",
  MEMORIAL: "Memorial",
  ARQUIVADO: "Arquivado",
}

/* ==========================
   Selo institucional (blockchain)
   ========================== */
export type StatusBlockchain =
  | "NAO_REGISTRADO"
  | "PENDENTE"
  | "REGISTRADO"
  | "FALHA_REGISTRO"

export const STATUS_SELO_LABEL: Record<StatusBlockchain, string> = {
  NAO_REGISTRADO: "Sem selo",
  PENDENTE: "Aguardando confirmação da rede",
  REGISTRADO: "Selo registrado",
  FALHA_REGISTRO: "Falha no último registro",
}

export interface StatusSeloServidor {
  configurado: boolean
  rede: string
}

/* ==========================
   DTO de criação / edição
   ========================== */
export interface ItemAcervoCreateDTO {
  /* ======================
     Conteúdo editorial
     ====================== */
  titulo: string
  descricao: string
  local?: string
  dataOriginal?: string
  procedencia?: string
  fotografoDoador?: string

  /* ======================
     Tipificação
     ====================== */
  tipo: TipoItemAcervo
  status: StatusItem

  /* ======================
     Licenciamento
     ====================== */
  precoBaseLicenciamento?: number
  disponivelParaLicenciamento: boolean
  itemHistorico: boolean
  restricoesUso?: string

  /* ======================
     Relacionamentos
     ====================== */
  modalidadeId: string
  atletasIds: string[]

  /* ======================
     Mídia
     ====================== */
  fotos?: FotoDTO[]

  /* ======================
     Curadoria
     ====================== */
  curadorResponsavel?: string
}

/* ==========================
   DTO do item enviado pela atleta ("Meu acervo")
   Status, titular, preço e curadoria são definidos pela API/curadoria.
   ========================== */
export interface MeuItemAcervoDTO {
  titulo: string
  descricao: string
  local?: string
  dataOriginal?: string
  procedencia?: string
  fotografoDoador?: string
  tipo: TipoItemAcervo
  modalidadeId: string
  restricoesUso?: string
  /** A atleta indica que quer oferecer para licenciamento (exige contrato validado) */
  disponivelParaLicenciamento: boolean
}

/** Como a atleta vê a situação do próprio item */
export const STATUS_MEU_ITEM_LABEL: Record<StatusItem, string> = {
  RASCUNHO: "Rascunho",
  EM_ANALISE_JURIDICA: "Com a curadoria",
  PUBLICADO: "Publicado",
  DISPONIVEL_LICENCIAMENTO: "Publicado e licenciável",
  MEMORIAL: "Publicado (memória)",
  ARQUIVADO: "Arquivado",
}

/* ==========================
   DTO de resposta
   ========================== */
export interface ItemAcervoResponseDTO {
  id: string
  titulo: string
  descricao: string
  local?: string
  dataOriginal?: string
  procedencia?: string
  tipo: TipoItemAcervo
  status: StatusItem
  precoBaseLicenciamento?: number
  disponivelParaLicenciamento?: boolean
  itemHistorico?: boolean
  modalidadeId: string
  atletasIds: string[]
  fotos?: FotoDTO[]
  creditoAutoral?: string
  fontePesquisa?: string
  linkFontePesquisa?: string
  dominioPublico?: boolean

  /* Selo institucional (blockchain) */
  blockchainTxId?: string
  dataRegistroBlockchain?: string
  statusBlockchain?: StatusBlockchain
  /** SHA-256 do arquivo da foto selada */
  blockchainContentHash?: string
  /** Hash gravado na transação (fórmula pública) */
  blockchainHashRegistrado?: string
  blockchainFotoPublicId?: string
  blockchainRede?: string
  blockchainExplorerUrl?: string

  criadoEm: string
  atualizadoEm: string
}
