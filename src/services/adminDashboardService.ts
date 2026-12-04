/* =====================================================
   SERVIÇO: ADMIN DASHBOARD
   Funcionalidade: Consolidação de KPIs para o Gestor
   ===================================================== */

import api from "@/services/api";

// Exportação explícita do Tipo conforme sua imagem
export interface AdminDashboardStatsDTO {
  totalAtletas: number;
  totalItensAcervo: number;
  totalModalidades: number;
  itensAguardandoPublicacao: number;
  faturamentoTotalBruto: number;
  totalComissoesPlataforma: number;
  /** Tarifas do Asaas nas vendas pagas (saem da parte da plataforma). */
  totalTaxasGateway?: number;
  /** Comissões menos tarifas. */
  totalLiquidoPlataforma?: number;
}

export const adminDashboardService = {
  /**
   * Busca os indicadores globais para o painel administrativo
   * GET /admin/dashboard/resumo
   */
  async obterResumo(): Promise<AdminDashboardStatsDTO> {
    const response = await api.get<AdminDashboardStatsDTO>("/dashboard/admin");
    return response.data;
  }
};