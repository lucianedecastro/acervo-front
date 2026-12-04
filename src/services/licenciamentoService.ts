/* =====================================================
   SERVIÇO: LICENCIAMENTO / FINANCEIRO
   Contrato fiel ao Swagger e Backend
   ===================================================== */

import api from "@/services/api"
import {
  SimulacaoLicenciamentoDTO,
  ResultadoSimulacaoDTO,
  ExtratoLicenciamentoDTO,
  TransacaoLicenciamentoDTO,
  EfetivarLicenciamentoDTO,
  ProntidaoPagamentos,
  ContaRecebimento,
  SubcontaPagamentoDTO,
} from "@/types/licenciamento"

export const licenciamentoService = {
  /* ======================
     ATLETA
     ====================== */

  // GET /licenciamento/extrato/atleta/{atletaId}
  async buscarExtratoPorAtleta(
    atletaId: string
  ): Promise<TransacaoLicenciamentoDTO[]> {
    const response = await api.get<TransacaoLicenciamentoDTO[]>(
      `/licenciamento/extrato/atleta/${atletaId}`
    )
    return response.data
  },

  /* ======================
     ADMIN
     ====================== */

  // GET /licenciamento/extrato/consolidado/{atletaId}
  async buscarExtratoConsolidado(
    atletaId: string
  ): Promise<ExtratoLicenciamentoDTO> {
    const response = await api.get<ExtratoLicenciamentoDTO>(
      `/licenciamento/extrato/consolidado/${atletaId}`
    )
    return response.data
  },

  /**
   * ⚠️ Esta rota não existe no backend atual (confirmado em
   * 26/06) — o endpoint real para extrato por atleta é
   * /licenciamento/extrato/atleta/{atletaId}, igual a
   * buscarExtratoPorAtleta() acima. Mantida aqui sem uso até
   * decidirmos remover de vez.
   */
  // GET /licenciamento/transacoes/atleta/{atletaId}
  async listarTransacoesPorAtleta(
    atletaId: string
  ): Promise<TransacaoLicenciamentoDTO[]> {
    const response = await api.get<TransacaoLicenciamentoDTO[]>(
      `/licenciamento/transacoes/atleta/${atletaId}`
    )
    return response.data
  },

  /**
   * Lista todas as transações, sem filtro por atleta.
   * Uso exclusivo da visão administrativa geral (AdminVendas).
   */
  // GET /licenciamento/admin/transacoes
  async listarTodasTransacoes(): Promise<TransacaoLicenciamentoDTO[]> {
    const response = await api.get<TransacaoLicenciamentoDTO[]>(
      "/licenciamento/admin/transacoes"
    )
    return response.data
  },

  /* ======================
     SIMULAÇÃO
     ====================== */

  // POST /licenciamento/simular
  async simular(
    payload: SimulacaoLicenciamentoDTO
  ): Promise<ResultadoSimulacaoDTO> {
    const response = await api.post<ResultadoSimulacaoDTO>(
      "/licenciamento/simular",
      payload
    )
    return response.data
  },

  /* ======================
     COBRANÇA (ASAAS)
     ====================== */

  /** Gera a cobrança com split. A venda volta com o link de pagamento (ou erroGateway). */
  async efetivar(payload: EfetivarLicenciamentoDTO): Promise<TransacaoLicenciamentoDTO> {
    return (await api.post<TransacaoLicenciamentoDTO>("/licenciamento/efetivar", payload)).data
  },

  /** Busca a cobrança no Asaas e atualiza status, tarifa e valores líquidos. */
  async sincronizar(transacaoId: string): Promise<TransacaoLicenciamentoDTO> {
    return (await api.post<TransacaoLicenciamentoDTO>(`/licenciamento/admin/transacoes/${transacaoId}/sincronizar`)).data
  },

  /** Só sandbox: marca como paga no Asaas e concilia. */
  async simularPagamento(transacaoId: string): Promise<TransacaoLicenciamentoDTO> {
    return (await api.post<TransacaoLicenciamentoDTO>(`/licenciamento/admin/transacoes/${transacaoId}/simular-pagamento`)).data
  },

  async prontidao(): Promise<ProntidaoPagamentos> {
    return (await api.get<ProntidaoPagamentos>("/licenciamento/admin/prontidao")).data
  },

  /* ======================
     CONTAS DE RECEBIMENTO
     ====================== */

  async listarRecebimentos(): Promise<ContaRecebimento[]> {
    return (await api.get<ContaRecebimento[]>("/atletas/admin/recebimentos")).data
  },

  /** walletId de uma conta Asaas que a atleta já tem. Vazio desvincula. */
  async definirWallet(atletaId: string, walletId: string): Promise<ContaRecebimento> {
    return (await api.put<ContaRecebimento>(`/atletas/${atletaId}/gateway/wallet`, { walletId })).data
  },

  /** Cria subconta no Asaas (exige conta principal com CNPJ). */
  async criarSubconta(atletaId: string, dados: SubcontaPagamentoDTO): Promise<ContaRecebimento> {
    return (await api.post<ContaRecebimento>(`/atletas/${atletaId}/gateway/subconta`, dados)).data
  },
}
