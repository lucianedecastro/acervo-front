/* =====================================================
   FOTO EXIBIDA DA ATLETA
   Regra única para cartões (Home, Atletas) e perfil:
   destaque primeiro, perfil como alternativa. Legenda e
   crédito vêm sempre da MESMA foto que aparece.
   ===================================================== */

import { Atleta } from "@/types/atleta"

export interface FotoExibida {
  url: string | null
  legenda?: string | null
  credito?: string | null
}

export function fotoExibidaDaAtleta(atleta: Atleta): FotoExibida {
  if (atleta.fotoDestaqueUrl) {
    return {
      url: atleta.fotoDestaqueUrl,
      legenda: atleta.fotoDestaque?.legenda,
      credito: atleta.fotoDestaque?.credito,
    }
  }
  if (atleta.fotoPerfil?.url) {
    return { url: atleta.fotoPerfil.url, legenda: atleta.fotoPerfil.legenda, credito: atleta.fotoPerfil.credito }
  }
  return { url: null }
}
