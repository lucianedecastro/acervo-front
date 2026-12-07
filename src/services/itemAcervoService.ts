/* =====================================================
   SERVIÇO: ITENS DE ACERVO
   Alinhado com ItemAcervoController (Swagger)
   ===================================================== */

import api from "@/services/api"
import {
  ItemAcervoResponseDTO,
  ItemAcervoCreateDTO,
  MeuItemAcervoDTO,
  StatusSeloServidor,
  FotoDTO
} from "@/types/itemAcervo"
import type { LegendaCreditoDTO } from "@/types/atleta"

export const itemAcervoService = {

  /* ======================
     CONSULTAS
     ====================== */

  /**
   * Lista itens públicos do acervo
   * - Utilizado em galerias públicas
   * - Cada item pode conter fotos com publicId e version (Cloudinary)
   */
  async listarPublicados(): Promise<ItemAcervoResponseDTO[]> {
    const response = await api.get("/acervo")
    return response.data
  },

  /**
   * Lista itens para contexto administrativo
   */
  async listarAdmin(): Promise<ItemAcervoResponseDTO[]> {
    const response = await api.get("/acervo/admin")
    return response.data
  },

  /**
   * Lista itens do acervo vinculados a uma atleta específica
   * - Utilizado na visualização de acervo por atleta
   */
  async listarPorAtleta(atletaId: string): Promise<ItemAcervoResponseDTO[]> {
    const response = await api.get(`/acervo/atleta/${atletaId}`)
    return response.data
  },

  /**
   * Itens de uma atleta em QUALQUER status (rascunho, arquivado…)
   * - Use no painel de curadoria; listarPorAtleta só traz os públicos
   */
  async listarPorAtletaAdmin(atletaId: string): Promise<ItemAcervoResponseDTO[]> {
    const response = await api.get(`/acervo/admin/atleta/${atletaId}`)
    return response.data
  },

  /**
   * Itens públicos de uma modalidade
   */
  async listarPorModalidade(modalidadeId: string): Promise<ItemAcervoResponseDTO[]> {
    const response = await api.get(`/acervo/modalidade/${modalidadeId}`)
    return response.data
  },

  /**
   * Busca um item específico pelo ID para exibição detalhada
   * - Necessário para o componente ItemAcervoDetail
   * - O backend deve retornar, nas fotos:
   *   - publicId (Cloudinary)
   *   - version (Cloudinary)
   *   - url (fallback original)
   */
  async obterPorId(id: string): Promise<ItemAcervoResponseDTO> {
    const response = await api.get(`/acervo/${id}`)
    return response.data
  },

  /**
   * Busca um item pelo ID para contexto administrativo (curadoria)
   * - Sem filtro de status — funciona também para RASCUNHO/ARQUIVADO
   * - Use esta, não obterPorId, dentro de telas de edição do admin
   */
  async obterPorIdAdmin(id: string): Promise<ItemAcervoResponseDTO> {
    const response = await api.get(`/acervo/admin/${id}`)
    return response.data
  },

  /* ======================
     CRIAÇÃO
     ====================== */

  /**
   * Cria um novo item de acervo
   * - Não realiza upload de mídia
   * - As fotos são adicionadas em etapa posterior
   */
  async criar(payload: ItemAcervoCreateDTO): Promise<ItemAcervoResponseDTO> {
    const response = await api.post("/acervo", payload)
    return response.data
  },

  /**
   * Atualiza os dados editoriais de um item já existente
   * - Não altera fotos nem o registro de blockchain
   */
  async atualizar(id: string, payload: ItemAcervoCreateDTO): Promise<ItemAcervoResponseDTO> {
    const response = await api.put(`/acervo/${id}`, payload)
    return response.data
  },

  /* ======================
     PUBLICAÇÃO
     ====================== */

  /**
   * Publica um item do acervo
   * - Torna o item visível em contextos públicos
   */
  async publicar(itemId: string): Promise<void> {
    await api.post(`/acervo/${itemId}/publicar`)
  },

  /* ======================
     SELO INSTITUCIONAL (BLOCKCHAIN)
     ====================== */

  /**
   * Registra o selo do item na blockchain (ADMIN)
   * - Se o selo estiver PENDENTE, só consulta a confirmação (não paga de novo)
   * - Pode levar até ~1 minuto esperando a rede confirmar
   */
  async registrarSelo(itemId: string): Promise<ItemAcervoResponseDTO> {
    const response = await api.post(`/acervo/${itemId}/registrar-blockchain`, null, {
      timeout: 120000,
    })
    return response.data
  },

  /**
   * Calcula a impressão digital (hash) da foto que o item já tem (ADMIN)
   * - Para itens com foto enviada antes do cálculo de hash no upload
   */
  async gerarHashFotoAtual(itemId: string): Promise<ItemAcervoResponseDTO> {
    const response = await api.post(`/acervo/${itemId}/gerar-hash`, null, {
      timeout: 90000,
    })
    return response.data
  },

  /**
   * Informa se a conexão com a blockchain está configurada no servidor (ADMIN)
   */
  async statusSelo(): Promise<StatusSeloServidor> {
    const response = await api.get("/acervo/admin/selo/status")
    return response.data
  },

  /* ======================
     REMOÇÃO
     ====================== */

  /**
   * Remove um item do acervo
   * - Uso restrito a contexto administrativo
   */
  async remover(id: string): Promise<void> {
    await api.delete(`/acervo/${id}`)
  },

  /* ======================
     UPLOAD DE IMAGEM
     ====================== */

  /**
   * Adiciona uma foto a um item do acervo
   * - Upload via multipart/form-data
   * - O backend é responsável por:
   *   - Enviar ao Cloudinary
   *   - Persistir publicId, version e url retornados
   *
   * IMPORTANTE:
   * - metadata DEVE ser enviado como application/json (Blob)
   * - Caso contrário, o Spring não desserializa @RequestPart
   */
  async adicionarFoto(
    itemId: string,
    file: File,
    metadata: any
  ): Promise<void> {

    const formData = new FormData()

    // Arquivo binário
    formData.append("file", file)

    // ⚠️ METADATA COMO JSON REAL (Blob)
    formData.append(
      "metadata",
      new Blob([JSON.stringify(metadata)], {
        type: "application/json",
      })
    )

    await api.post(`/acervo/${itemId}/fotos`, formData)
  },

  /** Curadoria: legenda e crédito de uma foto do item (não mexe no selo) */
  async atualizarLegendaFoto(itemId: string, dados: LegendaCreditoDTO): Promise<FotoDTO> {
    const response = await api.patch<FotoDTO>(`/acervo/${itemId}/fotos/legenda`, dados)
    return response.data
  },

  /* ======================
     MEU ACERVO (ATLETA LOGADA)
     ====================== */

  /** Itens da atleta logada, em qualquer status */
  async meusItens(): Promise<ItemAcervoResponseDTO[]> {
    const response = await api.get("/atletas/me/acervo")
    return response.data
  },

  /** Cria um item como rascunho (a API força status e titular) */
  async criarMeu(payload: MeuItemAcervoDTO): Promise<ItemAcervoResponseDTO> {
    const response = await api.post("/atletas/me/acervo", payload)
    return response.data
  },

  /** Edita um rascunho próprio */
  async atualizarMeu(id: string, payload: MeuItemAcervoDTO): Promise<ItemAcervoResponseDTO> {
    const response = await api.put(`/atletas/me/acervo/${id}`, payload)
    return response.data
  },

  /** Adiciona imagem a um rascunho próprio */
  async adicionarMinhaFoto(
    itemId: string,
    file: File,
    metadata: { legenda?: string; autorNomePublico?: string; ehDestaque?: boolean }
  ): Promise<void> {
    const formData = new FormData()
    formData.append("file", file)
    formData.append("metadata", new Blob([JSON.stringify(metadata)], { type: "application/json" }))
    await api.post(`/atletas/me/acervo/${itemId}/fotos`, formData, { timeout: 120000 })
  },

  /** Legenda e crédito de uma foto de um rascunho próprio */
  async atualizarMinhaLegendaFoto(itemId: string, dados: LegendaCreditoDTO): Promise<FotoDTO> {
    const response = await api.patch<FotoDTO>(`/atletas/me/acervo/${itemId}/fotos/legenda`, dados)
    return response.data
  },

  /** Envia o rascunho para a curadoria */
  async enviarMeuParaCuradoria(id: string): Promise<ItemAcervoResponseDTO> {
    const response = await api.post(`/atletas/me/acervo/${id}/enviar`)
    return response.data
  },

  /** Apaga um rascunho próprio */
  async removerMeu(id: string): Promise<void> {
    await api.delete(`/atletas/me/acervo/${id}`)
  },
}
