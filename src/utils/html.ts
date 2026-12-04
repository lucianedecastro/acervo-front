import DOMPurify from "dompurify"

/**
 * Limpa HTML vindo da API antes de usar em dangerouslySetInnerHTML.
 * Biografias e histórias são escritas no editor de texto (admin e atleta);
 * isso garante que nenhum script ou atributo perigoso chegue à página pública.
 */
export function htmlSeguro(html: string | null | undefined): string {
  if (!html) return ""
  return DOMPurify.sanitize(html, { USE_PROFILES: { html: true } })
}
