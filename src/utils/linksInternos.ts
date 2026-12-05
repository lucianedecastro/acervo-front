import type { MouseEvent } from "react"
import type { NavigateFunction } from "react-router-dom"

/**
 * Links escritos no editor (ex.: /atleta/marta) viram <a> comuns dentro do HTML.
 * Este handler faz a navegação pelo React Router, sem recarregar a página.
 * Links externos, novas abas e cliques com Ctrl/Cmd seguem o comportamento normal.
 */
export function navegarLinksInternos(navigate: NavigateFunction) {
  return (e: MouseEvent<HTMLElement>) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    const a = (e.target as HTMLElement).closest("a")
    if (!a || a.target === "_blank") return
    const href = a.getAttribute("href") || ""
    let url: URL
    try {
      url = new URL(href, window.location.href)
    } catch {
      return
    }
    if (url.origin !== window.location.origin) return
    e.preventDefault()
    navigate(url.pathname + url.search + url.hash)
  }
}
