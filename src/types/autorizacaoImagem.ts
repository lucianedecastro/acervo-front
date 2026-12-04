import { ConferenciaAssinatura, TipoAssinaturaContrato } from "@/types/contrato"

export type PresencaImagem = "SO_TITULAR" | "OUTRAS_IDENTIFICADAS" | "NAO_IDENTIFICADAS" | "COLETIVA"
export type StatusAutorizacaoImagem = "PENDENTE" | "AGUARDANDO_VALIDACAO" | "AUTORIZADA" | "RECUSADA" | "REVOGADA"

export interface PessoaNaImagem {
  id: string
  nome: string
  atletaId: string | null
  /** Tem cadastro na plataforma */
  atletaCadastrada: boolean
  identificada: boolean
  status: StatusAutorizacaoImagem
  temTermo: boolean
  conferencia: ConferenciaAssinatura | null
  termoEnviadoEm: string | null
  termoEnviadoPor: string | null
  tipoAssinatura: TipoAssinaturaContrato | null
  assinadoPor: string | null
  decididoPor: string | null
  decididoEm: string | null
  motivo: string | null
}

export interface AutorizacaoImagemItem {
  itemId: string
  titulo: string
  fotoUrl: string | null
  atletasIds: string[]
  presencaImagem: PresencaImagem | null
  pessoas: PessoaNaImagem[]
  usoComercialLiberado: boolean
  motivoBloqueio: string | null
  aguardandoValidacao: number
}

export interface PessoaDeclarada {
  id?: string
  nome?: string
  atletaId?: string | null
  identificada: boolean
}

export interface DeclaracaoPresencaDTO {
  presencaImagem: PresencaImagem
  pessoas: PessoaDeclarada[]
}

export interface DecisaoAutorizacaoDTO {
  decisao: "AUTORIZADA" | "RECUSADA" | "REVOGADA"
  tipoAssinatura?: TipoAssinaturaContrato
  assinadoPor?: string
  motivo?: string
}
