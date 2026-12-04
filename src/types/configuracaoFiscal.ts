/* =====================================================
   Tipos para Gestão Fiscal (Exclusivo Admin)
   Alinhado ao Swagger (Imagens 13 e 14)
   ===================================================== */

export interface ConfiguracaoFiscal {
  id: string;
  percentualRepasseAtleta: number;      // Ex: 0.85 (Imagem 13)
  percentualComissaoPlataforma: number; // Ex: 0.15 (Imagem 13)
  taxaPreservacaoHistorica?: number;
  custoFixoBlockchain?: number;
  observacaoLegal: string;
  atualizadoEm: string | null;          // null = padrão do sistema, nunca salvo
  atualizadoPor: string;
}

export interface ConfiguracaoFiscalDTO {
  percentualRepasseAtleta: number;
  percentualComissaoPlataforma: number;
  taxaPreservacaoHistorica?: number;
  custoFixoBlockchain?: number;
  observacaoLegal: string;
}
/** Divisão própria de uma atleta (exceção à regra global). */
export interface RepasseAtleta {
  atletaId: string;
  nome: string;
  /** Fração de 0 a 1 (0.9 = 90%) */
  percentualRepasseAtleta: number;
}
