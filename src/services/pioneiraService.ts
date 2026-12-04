/* =====================================================
   SERVIÇO: PIONEIRAS
   Alinhado com MarcoPioneiroController (/pioneiras)
   ===================================================== */

import api from "@/services/api"
import { MarcoPioneiro, MarcoPioneiroFormDTO } from "@/types/pioneira"

export const pioneiraService = {
  /* ======================
     PÚBLICO
     ====================== */

  /** Linha do tempo: marcos publicados em ordem cronológica */
  async listar(filtros?: { modalidadeId?: string; atletaId?: string }): Promise<MarcoPioneiro[]> {
    const response = await api.get<MarcoPioneiro[]>("/pioneiras", { params: filtros })
    return response.data
  },

  async obter(id: string): Promise<MarcoPioneiro> {
    const response = await api.get<MarcoPioneiro>(`/pioneiras/${id}`)
    return response.data
  },

  /* ======================
     ADMIN
     ====================== */

  async listarAdmin(): Promise<MarcoPioneiro[]> {
    const response = await api.get<MarcoPioneiro[]>("/pioneiras/admin")
    return response.data
  },

  async obterAdmin(id: string): Promise<MarcoPioneiro> {
    const response = await api.get<MarcoPioneiro>(`/pioneiras/admin/${id}`)
    return response.data
  },

  async criar(payload: MarcoPioneiroFormDTO): Promise<MarcoPioneiro> {
    const response = await api.post<MarcoPioneiro>("/pioneiras/admin", payload)
    return response.data
  },

  async atualizar(id: string, payload: MarcoPioneiroFormDTO): Promise<MarcoPioneiro> {
    const response = await api.put<MarcoPioneiro>(`/pioneiras/admin/${id}`, payload)
    return response.data
  },

  async remover(id: string): Promise<void> {
    await api.delete(`/pioneiras/admin/${id}`)
  },

  async enviarImagem(id: string, file: File): Promise<MarcoPioneiro> {
    const formData = new FormData()
    formData.append("file", file)
    const response = await api.post<MarcoPioneiro>(`/pioneiras/admin/${id}/imagem`, formData)
    return response.data
  },
}
