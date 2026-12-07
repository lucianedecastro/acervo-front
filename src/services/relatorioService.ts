/* =====================================================
   RELATÓRIOS DO ADMIN (PDF e Excel)
   Rotas /admin/relatorios/** — exclusivas da curadoria
   ===================================================== */

import api from "@/services/api"

export type RelatorioTipo = "panorama" | "linha-do-tempo"
export type RelatorioFormato = "pdf" | "xlsx"

/** Lê o nome do arquivo do cabeçalho Content-Disposition, se houver. */
function nomeDoArquivo(disposicao: string | undefined, padrao: string): string {
  if (!disposicao) return padrao
  const utf8 = /filename\*=UTF-8''([^;]+)/i.exec(disposicao)
  if (utf8) return decodeURIComponent(utf8[1])
  const simples = /filename="?([^";]+)"?/i.exec(disposicao)
  return simples ? simples[1] : padrao
}

export const relatorioService = {
  /** Gera o relatório no servidor e dispara o download no navegador. */
  async baixar(tipo: RelatorioTipo, formato: RelatorioFormato, opcoes?: { incluirRascunhos?: boolean }) {
    const params = tipo === "linha-do-tempo" && opcoes?.incluirRascunhos ? { incluirRascunhos: true } : undefined
    const resposta = await api.get<Blob>(`/admin/relatorios/${tipo}.${formato}`, {
      params,
      responseType: "blob",
      // O PDF da linha do tempo baixa as fotos dos marcos; o servidor pode estar acordando
      timeout: 120000,
    })
    const hoje = new Date().toLocaleDateString("sv-SE") // AAAA-MM-DD
    const nome = nomeDoArquivo(
      resposta.headers["content-disposition"] as string | undefined,
      `${tipo === "panorama" ? "panorama-acervo-carmen-brandao" : "linha-do-tempo-mulher-brasileira-no-esporte"}-${hoje}.${formato}`
    )
    const url = URL.createObjectURL(resposta.data)
    const link = document.createElement("a")
    link.href = url
    link.download = nome
    document.body.appendChild(link)
    link.click()
    link.remove()
    setTimeout(() => URL.revokeObjectURL(url), 10000)
  },
}
