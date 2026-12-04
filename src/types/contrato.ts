import { CategoriaAtleta } from "@/types/atleta"

export type StatusContrato = "NAO_ENVIADO" | "AGUARDANDO_VALIDACAO" | "VALIDADO" | "RECUSADO"
export type TipoAssinaturaContrato = "GOV_BR" | "E_CPF" | "E_CNPJ"
export type SignatarioContrato = "TITULAR" | "REPRESENTANTE_LEGAL" | "ESPOLIO"
export type StatusBlockchain = "NAO_REGISTRADO" | "PENDENTE" | "REGISTRADO" | "FALHA_REGISTRO"

export interface AssinaturaEncontrada {
  signatario: string | null
  emissor: string | null
  assinadaEm: string | null
  tipoProvavel: TipoAssinaturaContrato | null
  integra: boolean
  cobreDocumentoInteiro: boolean
}

export interface ConferenciaAssinatura {
  pdfValido: boolean
  assinaturas: AssinaturaEncontrada[]
  observacao: string | null
  conferidoEm: string | null
}

export interface ContratoAtleta {
  atletaId: string
  nome: string
  categoria: CategoriaAtleta | null
  status: StatusContrato
  temArquivo: boolean
  enviadoEm: string | null
  enviadoPor: string | null
  hashArquivo: string | null
  conferencia: ConferenciaAssinatura | null
  tipoAssinatura: TipoAssinaturaContrato | null
  signatario: SignatarioContrato | null
  nomeSignatario: string | null
  vinculoSignatario: string | null
  validadoPor: string | null
  validadoEm: string | null
  motivoRecusa: string | null
  statusBlockchain: StatusBlockchain
  blockchainTxId: string | null
  blockchainExplorerUrl: string | null
  blockchainRegistradoEm: string | null
  nomeRepresentanteCadastrado: string | null
  vinculoRepresentanteCadastrado: string | null
  nomeHerdeiroCadastrado: string | null
  parentescoHerdeiroCadastrado: string | null
}

export interface ValidacaoContratoDTO {
  decisao: "VALIDADO" | "RECUSADO"
  tipoAssinatura?: TipoAssinaturaContrato
  signatario?: SignatarioContrato
  nomeSignatario?: string
  vinculoSignatario?: string
  motivo?: string
}

export interface ConfiguracaoJuridica {
  exigirContratoParaExibicao: boolean
  atualizadoEm: string | null
  atualizadoPor: string | null
}
