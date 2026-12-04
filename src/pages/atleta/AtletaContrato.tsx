import { useEffect, useState } from "react"
import { contratoService } from "@/services/contratoService"
import { ContratoAtleta } from "@/types/contrato"
import ConferenciaContrato from "@/components/ConferenciaContrato"
import { mensagemDeErro } from "@/utils/erroApi"
import {
  CLASSE_STATUS_CONTRATO,
  ROTULO_SIGNATARIO,
  ROTULO_STATUS_CONTRATO,
  ROTULO_TIPO_ASSINATURA,
  URL_ASSINADOR_GOVBR,
  URL_MINUTA_CONTRATO,
  dataHora,
} from "@/utils/contrato"
import { FileSignature, Download, PenLine, Upload, ExternalLink, Link2 } from "lucide-react"

export default function AtletaContrato() {
  const [contrato, setContrato] = useState<ContratoAtleta | null>(null)
  const [loading, setLoading] = useState(true)
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)

  useEffect(() => {
    contratoService.meuContrato()
      .then(setContrato)
      .catch(err => setErro(mensagemDeErro(err, "Não foi possível carregar seu contrato.")))
      .finally(() => setLoading(false))
  }, [])

  async function enviar(arquivo: File | undefined) {
    if (!arquivo) return
    setEnviando(true)
    setErro(null)
    setAviso(null)
    try {
      setContrato(await contratoService.enviarMeuContrato(arquivo))
      setAviso("Recebemos seu contrato. A curadoria vai conferir a assinatura e avisar aqui.")
    } catch (err) {
      setErro(mensagemDeErro(err, "Não foi possível enviar o PDF."))
    } finally {
      setEnviando(false)
    }
  }

  async function abrirMeuArquivo() {
    const aba = window.open("", "_blank")
    try {
      const url = await contratoService.linkMeuArquivo()
      if (aba) aba.location.href = url
      else window.location.href = url
    } catch (err) {
      aba?.close()
      setErro(mensagemDeErro(err, "Não foi possível abrir o arquivo."))
    }
  }

  if (loading) return <p className="text-sm text-acl-muted" role="status">Carregando seu contrato...</p>

  const status = contrato?.status ?? "NAO_ENVIADO"
  const podeEnviar = status !== "VALIDADO"

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl text-acl-ink flex items-center gap-3 mb-1">
          <FileSignature size={24} className="text-acl-gold-text" aria-hidden="true" />
          Meu contrato
        </h1>
        <p className="text-acl-muted text-sm">
          O contrato só é necessário se você quiser <strong>disponibilizar itens para licenciamento</strong>.
          Ele autoriza o acervo a expor, guardar e mediar esse licenciamento. Sua presença no acervo como memória
          e pesquisa não depende dele. Precisa ser assinado digitalmente (gov.br, e-CPF ou e-CNPJ) e validado pela curadoria.
        </p>
      </div>

      {/* Situação */}
      <section className="card-editorial p-5 space-y-3" aria-labelledby="titulo-situacao">
        <div className="flex items-center justify-between gap-3">
          <h2 id="titulo-situacao" className="text-sm text-acl-ink">Situação</h2>
          <span className={`text-xs px-2 py-1 rounded-sm border ${CLASSE_STATUS_CONTRATO[status]}`}>
            {ROTULO_STATUS_CONTRATO[status]}
          </span>
        </div>

        {status === "NAO_ENVIADO" && (
          <p className="text-sm text-acl-ink-soft">
            Você ainda não enviou o contrato. Se quiser licenciar itens do seu acervo, siga os passos abaixo.
          </p>
        )}
        {status === "AGUARDANDO_VALIDACAO" && (
          <p className="text-sm text-acl-ink-soft">
            Recebemos seu PDF em {dataHora(contrato?.enviadoEm)}. A curadoria está conferindo a assinatura.
          </p>
        )}
        {status === "RECUSADO" && (
          <div className="bg-acl-wine/10 border border-acl-wine rounded-sm p-3">
            <p className="text-sm text-acl-wine">O contrato enviado não foi aceito: {contrato?.motivoRecusa}</p>
            <p className="text-xs text-acl-ink-soft mt-1">Corrija e envie um novo PDF assinado.</p>
          </div>
        )}
        {status === "VALIDADO" && contrato && (
          <div className="space-y-1 text-sm text-acl-ink-soft">
            <p className="text-green-800">Contrato validado em {dataHora(contrato.validadoEm)}.</p>
            <p>
              Assinatura {contrato.tipoAssinatura && ROTULO_TIPO_ASSINATURA[contrato.tipoAssinatura]}
              {contrato.signatario && contrato.signatario !== "TITULAR" && (
                <> · {ROTULO_SIGNATARIO[contrato.signatario]}: {contrato.nomeSignatario}</>
              )}
            </p>
            {contrato.statusBlockchain === "REGISTRADO" && contrato.blockchainExplorerUrl && (
              <p className="flex items-center gap-2">
                <Link2 size={14} className="text-acl-gold-text" aria-hidden="true" />
                Registrado na blockchain.{" "}
                <a href={contrato.blockchainExplorerUrl} target="_blank" rel="noopener noreferrer"
                   className="underline text-acl-gold-text">Ver registro</a>
              </p>
            )}
          </div>
        )}

        {contrato?.temArquivo && (
          <button type="button" onClick={abrirMeuArquivo} className="text-sm underline text-acl-ink">
            Ver o PDF que enviei
          </button>
        )}

        {contrato?.temArquivo && status !== "VALIDADO" && contrato.conferencia && (
          <div className="pt-2">
            <p className="text-xs text-acl-muted mb-2">Conferência automática do arquivo</p>
            <ConferenciaContrato conferencia={contrato.conferencia} />
          </div>
        )}
      </section>

      {/* Passos */}
      {podeEnviar && (
        <section className="card-editorial p-5 space-y-5" aria-labelledby="titulo-passos">
          <h2 id="titulo-passos" className="text-sm text-acl-ink">Como enviar</h2>

          <ol className="space-y-5">
            <li className="flex gap-3">
              <span className="w-7 h-7 shrink-0 rounded-full bg-acl-gold text-acl-ink text-sm flex items-center justify-center">1</span>
              <div className="space-y-2">
                <p className="text-sm text-acl-ink">Baixe o contrato</p>
                <a href={URL_MINUTA_CONTRATO} target="_blank" rel="noopener noreferrer" download
                   className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-acl-line rounded-sm text-sm">
                  <Download size={15} aria-hidden="true" /> Baixar PDF do contrato
                </a>
              </div>
            </li>

            <li className="flex gap-3">
              <span className="w-7 h-7 shrink-0 rounded-full bg-acl-gold text-acl-ink text-sm flex items-center justify-center">2</span>
              <div className="space-y-2">
                <p className="text-sm text-acl-ink">Assine digitalmente</p>
                <p className="text-xs text-acl-ink-soft">
                  Pelo assinador gratuito do gov.br (conta prata ou ouro), ou com seu certificado e-CPF / e-CNPJ.
                  Se a atleta é falecida, quem assina é o espólio (herdeira/o ou inventariante) ou a/o representante legal.
                </p>
                <a href={URL_ASSINADOR_GOVBR} target="_blank" rel="noopener noreferrer"
                   className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-acl-line rounded-sm text-sm">
                  <PenLine size={15} aria-hidden="true" /> Abrir assinador gov.br
                  <ExternalLink size={13} aria-hidden="true" />
                </a>
              </div>
            </li>

            <li className="flex gap-3">
              <span className="w-7 h-7 shrink-0 rounded-full bg-acl-gold text-acl-ink text-sm flex items-center justify-center">3</span>
              <div className="space-y-2">
                <p className="text-sm text-acl-ink">Envie o PDF assinado</p>
                <p className="text-xs text-acl-ink-soft">Envie o arquivo exatamente como saiu do assinador, sem editar. Até 10 MB.</p>
                <label className={`btn-primary text-sm inline-flex items-center gap-2 cursor-pointer ${enviando ? "opacity-50" : ""}`}>
                  <Upload size={15} aria-hidden="true" />
                  {enviando ? "Enviando..." : contrato?.temArquivo ? "Enviar novo PDF" : "Enviar PDF assinado"}
                  <input
                    type="file"
                    accept="application/pdf,.pdf"
                    className="sr-only"
                    disabled={enviando}
                    onChange={e => { enviar(e.target.files?.[0]); e.target.value = "" }}
                  />
                </label>
              </div>
            </li>
          </ol>
        </section>
      )}

      {aviso && <p className="text-sm text-green-700" role="status">{aviso}</p>}
      {erro && <p className="text-sm text-acl-wine" role="alert">{erro}</p>}
    </div>
  )
}
