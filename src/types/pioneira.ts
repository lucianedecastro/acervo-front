/* =====================================================
   PIONEIRAS — marcos ("primeiras vezes") de atletas do acervo
   Alinhado com MarcoPioneiroDTO / MarcoPioneiroFormDTO do backend
   ===================================================== */

import { ItemAcervoResponseDTO } from "@/types/itemAcervo"

export type StatusMarco = "RASCUNHO" | "PUBLICADO"

export interface AtletaResumo {
  id: string
  nome: string
  nomeSocial?: string
  slug: string
  fotoUrl?: string | null
}

export interface MarcoPioneiro {
  id: string
  titulo: string
  descricao?: string
  ano: number
  dataTexto?: string
  modalidadeId?: string
  itensAcervoIds?: string[]
  fontePesquisa?: string
  linkFontePesquisa?: string
  /** Imagem do marco ou, sem ela, a foto da atleta */
  imagemUrl?: string | null
  /** Legenda e crédito da imagem exibida */
  imagemLegenda?: string | null
  imagemCredito?: string | null
  /** Legenda e crédito gravados no marco (valem para a imagem própria) */
  legendaImagem?: string | null
  creditoImagem?: string | null
  status: StatusMarco
  atleta?: AtletaResumo | null
  /** Só no detalhe público: itens do acervo que documentam o marco */
  itens?: ItemAcervoResponseDTO[] | null
  criadoEm?: string
  atualizadoEm?: string
}

export interface MarcoPioneiroFormDTO {
  titulo: string
  descricao?: string
  ano: number
  dataTexto?: string
  atletaId: string
  modalidadeId?: string
  itensAcervoIds?: string[]
  fontePesquisa?: string
  linkFontePesquisa?: string
  legendaImagem?: string
  creditoImagem?: string
  status: StatusMarco
}
