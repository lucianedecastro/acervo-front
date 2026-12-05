/* =====================================================
   PROTEÇÃO ANTICÓPIA DAS IMAGENS DO ACERVO
   Bloqueia o menu de contexto (botão direito), o arrastar
   da imagem e, com a classe .img-protegida (index.css), o
   "salvar imagem" do toque longo no iPhone.
   Não impede captura de tela: por isso a marca d'água e o
   selo em blockchain completam a proteção.
   ===================================================== */

import type { SyntheticEvent } from "react"

const bloquear = (e: SyntheticEvent) => e.preventDefault()

export const protecaoAnticopia = {
  onContextMenu: bloquear,
  onDragStart: bloquear,
  draggable: false,
} as const
