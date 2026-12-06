import api from "@/services/api"
import {
  AutorizacaoImagemItem,
  DecisaoAutorizacaoDTO,
  DeclaracaoPresencaDTO,
} from "@/types/autorizacaoImagem"

const ME = "/atletas/me/autorizacoes-imagem"
const ADMIN = "/acervo/admin/autorizacoes-imagem"

function formArquivo(arquivo: File) {
  const form = new FormData()
  form.append("file", arquivo)
  return form
}

const multipart = { headers: { "Content-Type": "multipart/form-data" } }

/** As mesmas ações existem para a titular (ME) e para a curadoria (ADMIN). */
function acoes(base: string) {
  return {
    async listar(): Promise<AutorizacaoImagemItem[]> {
      return (await api.get<AutorizacaoImagemItem[]>(base)).data
    },
    async buscar(itemId: string): Promise<AutorizacaoImagemItem> {
      return (await api.get<AutorizacaoImagemItem>(`${base}/itens/${itemId}`)).data
    },
    async declarar(itemId: string, dto: DeclaracaoPresencaDTO): Promise<AutorizacaoImagemItem> {
      return (await api.put<AutorizacaoImagemItem>(`${base}/itens/${itemId}`, dto)).data
    },
    async enviarTermo(itemId: string, pessoaId: string, arquivo: File): Promise<AutorizacaoImagemItem> {
      return (await api.post<AutorizacaoImagemItem>(
        `${base}/itens/${itemId}/pessoas/${pessoaId}/termo`, formArquivo(arquivo), multipart)).data
    },
    async linkTermo(itemId: string, pessoaId: string): Promise<string> {
      return (await api.get<{ url: string }>(`${base}/itens/${itemId}/pessoas/${pessoaId}/termo`)).data.url
    },
  }
}

export type AcoesAutorizacao = ReturnType<typeof acoes>

export const autorizacaoImagemService = {
  atleta: acoes(ME),
  admin: {
    ...acoes(ADMIN),
    async decidir(itemId: string, pessoaId: string, dto: DecisaoAutorizacaoDTO): Promise<AutorizacaoImagemItem> {
      return (await api.post<AutorizacaoImagemItem>(`${ADMIN}/itens/${itemId}/pessoas/${pessoaId}/decisao`, dto)).data
    },
  },
}
