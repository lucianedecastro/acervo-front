import { PresencaImagem, StatusAutorizacaoImagem } from "@/types/autorizacaoImagem"

/** Modelo de termo para a apresentação, até a advogada escrever o definitivo. */
export const URL_MODELO_ANUENCIA = "/modelos/termo-anuencia-imagem-modelo.pdf"

export const ROTULO_PRESENCA: Record<PresencaImagem, string> = {
  SO_TITULAR: "Só eu (a titular)",
  OUTRAS_IDENTIFICADAS: "Outras atletas ou pessoas que sei quem são",
  NAO_IDENTIFICADAS: "Pessoas que ninguém conseguiu identificar",
  COLETIVA: "Equipe ou grupo",
}

export const ROTULO_PRESENCA_ADMIN: Record<PresencaImagem, string> = {
  ...ROTULO_PRESENCA,
  SO_TITULAR: "Só a titular",
  OUTRAS_IDENTIFICADAS: "Outras pessoas identificadas",
}

export const ROTULO_AUTORIZACAO: Record<StatusAutorizacaoImagem, string> = {
  PENDENTE: "Falta o termo",
  AGUARDANDO_VALIDACAO: "Termo em conferência",
  AUTORIZADA: "Autorizou",
  RECUSADA: "Termo recusado",
  REVOGADA: "Revogou",
}

export const CLASSE_AUTORIZACAO: Record<StatusAutorizacaoImagem, string> = {
  PENDENTE: "bg-acl-cream text-acl-ink-soft",
  AGUARDANDO_VALIDACAO: "bg-amber-50 text-amber-800",
  AUTORIZADA: "bg-green-50 text-green-700",
  RECUSADA: "bg-acl-wine/10 text-acl-wine",
  REVOGADA: "bg-acl-line/60 text-acl-muted",
}

/** Finalidades de licença; só COMERCIAL depende das autorizações de todas as pessoas. */
export const FINALIDADES_USO = [
  { valor: "USO_EDITORIAL", rotulo: "Editorial (jornal, revista, livro)" },
  { valor: "EDUCACAO", rotulo: "Educativo" },
  { valor: "PESQUISA_ACADEMICA", rotulo: "Pesquisa acadêmica" },
  { valor: "EXPOSICAO_CULTURAL", rotulo: "Exposição cultural" },
  { valor: "USO_INSTITUCIONAL", rotulo: "Institucional" },
  { valor: "USO_COMERCIAL", rotulo: "Comercial (publicidade, produto)" },
] as const

export const ehUsoComercial = (tipoUso: string) =>
  /COMERC|PUBLICID|PUBLICIT|PROPAGAND/.test(tipoUso.normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase())
