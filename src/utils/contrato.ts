import { SignatarioContrato, StatusContrato, TipoAssinaturaContrato } from "@/types/contrato"

/** Minuta usada na apresentação, até a versão da advogada ficar pronta. */
export const URL_MINUTA_CONTRATO = "/modelos/contrato-cessao-minuta.pdf"
/** Assinador gratuito do gov.br (conta prata ou ouro). */
export const URL_ASSINADOR_GOVBR = "https://assinador.iti.br"
/** Validador oficial do ITI para assinaturas gov.br e ICP-Brasil. */
export const URL_VALIDADOR_ITI = "https://validar.iti.gov.br"

export const ROTULO_STATUS_CONTRATO: Record<StatusContrato, string> = {
  NAO_ENVIADO: "Não enviado",
  AGUARDANDO_VALIDACAO: "Aguardando validação",
  VALIDADO: "Validado",
  RECUSADO: "Recusado",
}

export const CLASSE_STATUS_CONTRATO: Record<StatusContrato, string> = {
  NAO_ENVIADO: "bg-acl-cream text-acl-ink-soft border-acl-line",
  AGUARDANDO_VALIDACAO: "bg-amber-50 text-amber-800 border-amber-300",
  VALIDADO: "bg-green-50 text-green-800 border-green-300",
  RECUSADO: "bg-acl-wine/10 text-acl-wine border-acl-wine",
}

export const ROTULO_TIPO_ASSINATURA: Record<TipoAssinaturaContrato, string> = {
  GOV_BR: "gov.br",
  E_CPF: "e-CPF (ICP-Brasil)",
  E_CNPJ: "e-CNPJ (ICP-Brasil)",
}

export const ROTULO_SIGNATARIO: Record<SignatarioContrato, string> = {
  TITULAR: "A própria atleta",
  REPRESENTANTE_LEGAL: "Representante legal",
  ESPOLIO: "Espólio (herdeira/o ou inventariante)",
}

export const dataHora = (iso: string | null | undefined) =>
  iso ? new Date(iso).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" }) : "—"

/** Mesmo critério do back: arquivo do fluxo antigo sem status conta como aguardando validação. */
export function statusContratoDaAtleta(atleta: {
  statusContrato?: StatusContrato | null
  linkContratoDigital?: string | null
  contratoArquivoId?: string | null
}): StatusContrato {
  if (atleta.statusContrato) return atleta.statusContrato
  return atleta.linkContratoDigital || atleta.contratoArquivoId ? "AGUARDANDO_VALIDACAO" : "NAO_ENVIADO"
}
