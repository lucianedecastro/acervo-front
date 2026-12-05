import { useEffect } from "react"
import { Seo, seoPadrao } from "@/seo/metadados"

function definirMeta(atr: "name" | "property", chave: string, valor: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${atr}="${chave}"]`)
  if (!el) {
    el = document.createElement("meta")
    el.setAttribute(atr, chave)
    document.head.appendChild(el)
  }
  el.content = valor
}

function aplicar(seo: Seo, comExtras: boolean) {
  document.title = seo.titulo
  definirMeta("name", "description", seo.descricao)
  definirMeta("property", "og:type", seo.tipo)
  definirMeta("property", "og:url", seo.url)
  definirMeta("property", "og:title", seo.titulo)
  definirMeta("property", "og:description", seo.descricao)
  definirMeta("property", "og:image", seo.imagem)
  definirMeta("property", "og:image:alt", seo.imagemAlt)
  definirMeta("name", "twitter:title", seo.titulo)
  definirMeta("name", "twitter:description", seo.descricao)
  definirMeta("name", "twitter:image", seo.imagem)

  let canonico = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]#seo-canonico')
  let jsonLd = document.getElementById("seo-jsonld")
  if (!comExtras) {
    canonico?.remove()
    jsonLd?.remove()
    return
  }
  if (!canonico) {
    canonico = document.createElement("link")
    canonico.rel = "canonical"
    canonico.id = "seo-canonico"
    document.head.appendChild(canonico)
  }
  canonico.href = seo.url
  if (seo.jsonLd) {
    if (!jsonLd) {
      jsonLd = document.createElement("script")
      jsonLd.id = "seo-jsonld"
      jsonLd.setAttribute("type", "application/ld+json")
      document.head.appendChild(jsonLd)
    }
    jsonLd.textContent = JSON.stringify(seo.jsonLd)
  } else {
    jsonLd?.remove()
  }
}

/**
 * Título, descrição, prévia de compartilhamento e ficha estruturada (JSON-LD)
 * da página atual. Ao sair da página, volta aos valores gerais do acervo.
 * Passe null enquanto os dados carregam.
 */
export function useSeo(seo: Seo | null) {
  const chave = seo ? JSON.stringify(seo) : ""
  useEffect(() => {
    if (!seo) return
    aplicar(seo, true)
    return () => aplicar(seoPadrao(), false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chave])
}
