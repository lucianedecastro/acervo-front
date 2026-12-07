/* =====================================================
   LEGENDA E CRÉDITO DE IMAGEM
   Todas as imagens do acervo levam legenda (o que se vê)
   e crédito (autoria e/ou acervo de origem). Este bloco
   padroniza como os dois aparecem abaixo da imagem.
   ===================================================== */

import { ReactNode } from "react"

interface Props {
  legenda?: ReactNode
  credito?: ReactNode
  /** Fundo escuro (página da Carmen Brandão, capas) */
  escura?: boolean
  /** "figcaption" quando estiver dentro de um <figure> */
  como?: "figcaption" | "div"
  className?: string
  /** Conteúdo extra no fim (ex.: link para a página original) */
  children?: ReactNode
}

function temConteudo(v: ReactNode) {
  return v !== undefined && v !== null && v !== false && !(typeof v === "string" && v.trim() === "")
}

export default function LegendaImagem({
  legenda,
  credito,
  escura,
  como = "figcaption",
  className = "",
  children,
}: Props) {
  const temLegenda = temConteudo(legenda)
  const temCredito = temConteudo(credito)
  if (!temLegenda && !temCredito && !children) return null

  const Tag = como
  return (
    <Tag
      className={`text-[0.8rem] leading-relaxed ${escura ? "text-acl-cream/70" : "text-acl-muted"} ${className}`}
    >
      {temLegenda && <span className="block">{legenda}</span>}
      {temCredito && (
        <span
          className={`block text-[0.72rem] mt-0.5 ${escura ? "text-acl-cream/55" : "text-acl-muted/90"}`}
        >
          <span className="sr-only">Crédito da imagem: </span>
          <span aria-hidden="true">Crédito: </span>
          {credito}
        </span>
      )}
      {children}
    </Tag>
  )
}
