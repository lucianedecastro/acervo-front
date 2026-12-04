import api from "@/services/api"
import { ConfiguracaoJuridica, ContratoAtleta, ValidacaoContratoDTO } from "@/types/contrato"

function formArquivo(arquivo: File) {
  const form = new FormData()
  form.append("file", arquivo)
  return form
}

export const contratoService = {
  /* ---------- Atleta logada ---------- */

  async meuContrato(): Promise<ContratoAtleta> {
    return (await api.get<ContratoAtleta>("/atletas/me/contrato")).data
  },

  async enviarMeuContrato(arquivo: File): Promise<ContratoAtleta> {
    return (await api.post<ContratoAtleta>("/atletas/me/contrato", formArquivo(arquivo), {
      headers: { "Content-Type": "multipart/form-data" },
    })).data
  },

  async linkMeuArquivo(): Promise<string> {
    return (await api.get<{ url: string }>("/atletas/me/contrato/arquivo")).data.url
  },

  /* ---------- Curadoria ---------- */

  async listar(): Promise<ContratoAtleta[]> {
    return (await api.get<ContratoAtleta[]>("/atletas/admin/contratos")).data
  },

  async enviar(atletaId: string, arquivo: File): Promise<ContratoAtleta> {
    return (await api.post<ContratoAtleta>(`/atletas/${atletaId}/contrato`, formArquivo(arquivo), {
      headers: { "Content-Type": "multipart/form-data" },
    })).data
  },

  async linkArquivo(atletaId: string): Promise<string> {
    return (await api.get<{ url: string }>(`/atletas/${atletaId}/contrato/arquivo`)).data.url
  },

  async validar(atletaId: string, dto: ValidacaoContratoDTO): Promise<ContratoAtleta> {
    return (await api.patch<ContratoAtleta>(`/atletas/${atletaId}/contrato/validacao`, dto)).data
  },

  async selar(atletaId: string): Promise<ContratoAtleta> {
    return (await api.post<ContratoAtleta>(`/atletas/${atletaId}/contrato/selo`)).data
  },

  async configuracao(): Promise<ConfiguracaoJuridica> {
    return (await api.get<ConfiguracaoJuridica>("/configuracoes/juridico")).data
  },

  async definirExigencia(exigirContratoParaExibicao: boolean): Promise<ConfiguracaoJuridica> {
    return (await api.put<ConfiguracaoJuridica>("/configuracoes/juridico", { exigirContratoParaExibicao })).data
  },
}
