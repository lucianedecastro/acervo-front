import DOMPurify from "dompurify"

/**
 * Vídeos incorporados: só o player do YouTube (formato /embed/) é aceito.
 * Qualquer outro <iframe> é removido.
 */
const VIDEO_PERMITIDO = /^https:\/\/(www\.)?youtube(-nocookie)?\.com\/embed\/[\w-]+(\?[^"'<>\s]*)?$/

DOMPurify.addHook("uponSanitizeElement", (node, data) => {
  if (data.tagName !== "iframe") return
  const el = node as Element
  const src = el.getAttribute("src") || ""
  if (!VIDEO_PERMITIDO.test(src)) {
    el.parentNode?.removeChild(el)
    return
  }
  el.setAttribute("title", el.getAttribute("title") || "Vídeo do YouTube")
  el.setAttribute("loading", "lazy")
  el.setAttribute("referrerpolicy", "strict-origin-when-cross-origin")
  el.setAttribute("allow", "accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen")
})

/**
 * Limpa HTML vindo da API antes de usar em dangerouslySetInnerHTML.
 * Biografias e histórias são escritas no editor de texto (admin e atleta);
 * isso garante que nenhum script ou atributo perigoso chegue à página pública.
 * Vídeos do YouTube colados no editor são mantidos (ver VIDEO_PERMITIDO).
 */
export function htmlSeguro(html: string | null | undefined): string {
  if (!html) return ""
  return DOMPurify.sanitize(html, {
    USE_PROFILES: { html: true },
    ADD_TAGS: ["iframe"],
    ADD_ATTR: ["allow", "allowfullscreen", "frameborder", "loading", "referrerpolicy", "title"],
  })
}
