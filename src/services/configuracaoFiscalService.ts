import api from "@/services/api";
import {
  ConfiguracaoFiscal,
  ConfiguracaoFiscalDTO,
  RepasseAtleta,
} from "@/types/configuracaoFiscal";

export const configuracaoFiscalService = {
  /**
   * Busca as taxas fiscais atuais
   * GET /configuracoes/fiscal (Imagem 13)
   */
  async buscar(): Promise<ConfiguracaoFiscal> {
    const response = await api.get<ConfiguracaoFiscal>(
      "/configuracoes/fiscal"
    );
    return response.data;
  },

  /**
   * Atualiza as regras de taxas globais
   * PUT /configuracoes/fiscal (Imagem 14)
   */
  async atualizar(
    data: ConfiguracaoFiscalDTO
  ): Promise<ConfiguracaoFiscal> {
    const response = await api.put<ConfiguracaoFiscal>(
      "/configuracoes/fiscal",
      data
    );
    return response.data;
  },

  /** Atletas com divisão própria (exceções à regra global). */
  async listarExcecoes(): Promise<RepasseAtleta[]> {
    const response = await api.get<RepasseAtleta[]>("/configuracoes/fiscal/excecoes");
    return response.data;
  },

  /** percentualRepasseAtleta é fração de 0 a 1 (0.9 = 90%). */
  async definirExcecao(atletaId: string, percentualRepasseAtleta: number): Promise<RepasseAtleta> {
    const response = await api.put<RepasseAtleta>(
      `/configuracoes/fiscal/excecoes/${atletaId}`,
      { percentualRepasseAtleta }
    );
    return response.data;
  },

  async removerExcecao(atletaId: string): Promise<void> {
    await api.delete(`/configuracoes/fiscal/excecoes/${atletaId}`);
  },
};
