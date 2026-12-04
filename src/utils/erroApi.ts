import { AxiosError } from "axios"

/**
 * Traduz erros da API de cadastro em uma mensagem para o usuário.
 * - 409: e-mail/CPF já cadastrado
 * - 400: primeiro campo inválido informado pela API
 */
export function mensagemErroCadastro(err: unknown): string {
  const resposta = (err as AxiosError<{ error?: string; campos?: Record<string, string> }>)?.response

  if (resposta?.status === 409) {
    return "Já existe um cadastro com este e-mail, CPF ou nome. Tente fazer login."
  }

  if (resposta?.status === 400) {
    const campos = resposta.data?.campos
    const primeiro = campos ? Object.entries(campos)[0] : undefined
    if (primeiro) return `${primeiro[0]}: ${primeiro[1]}`
    if (resposta.data?.error) return resposta.data.error
  }

  return "Não foi possível concluir o cadastro. Tente novamente em instantes."
}

/**
 * Mensagem de regra de negócio vinda da API ({ error } ou { message }),
 * com um texto padrão quando não houver.
 */
export function mensagemDeErro(err: unknown, padrao: string): string {
  const dados = (err as AxiosError<{ error?: string; message?: string }>)?.response?.data
  return dados?.error || dados?.message || padrao
}

const NOMES_CAMPOS: Record<string, string> = {
  nomeSocial: "Nome social",
  biografia: "Biografia",
  nomeRepresentante: "Nome do representante",
  cpfRepresentante: "CPF do representante",
  vinculoRepresentante: "Vínculo do representante",
  dadosContato: "Contato",
  tipoChavePix: "Tipo de chave PIX",
  chavePix: "Chave PIX",
  banco: "Banco",
  agencia: "Agência",
  conta: "Conta",
  tipoConta: "Tipo de conta",
}

/**
 * Erro ao salvar o perfil da atleta: diz qual campo a API recusou,
 * em vez de um "confira os campos" genérico.
 */
export function mensagemErroPerfil(err: unknown): string {
  const resposta = (err as AxiosError<{ error?: string; campos?: Record<string, string> }>)?.response
  const campos = resposta?.data?.campos
  if (campos && Object.keys(campos).length > 0) {
    const lista = Object.entries(campos)
      .map(([campo, msg]) => `${NOMES_CAMPOS[campo] ?? campo}: ${msg}`)
      .join(" · ")
    return `Não foi possível salvar. ${lista}`
  }
  if (resposta?.status === 401 || resposta?.status === 403) {
    return "Sua sessão expirou. Entre de novo e tente salvar."
  }
  if (resposta?.data?.error) return `Não foi possível salvar: ${resposta.data.error}`
  return "Não foi possível salvar agora. Tente novamente em instantes."
}
