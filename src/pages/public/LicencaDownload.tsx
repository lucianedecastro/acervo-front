import { useEffect, useState } from "react"
import { Link, useParams } from "react-router-dom"
import { Download, ShieldCheck, AlertCircle, ExternalLink } from "lucide-react"
import { licenciamentoService } from "@/services/licenciamentoService"
import { DownloadLicenca, TIPO_USO_LABEL, TipoUsoPedido } from "@/types/licenciamento"
import { mensagemDeErro } from "@/utils/erroApi"

const data = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("pt-BR") : null)

/**
 * Página do link enviado por e-mail depois do pagamento confirmado.
 * Os links dos arquivos valem 1 hora; o link desta página vale 30 dias.
 */
export default function LicencaDownload() {
  const { token } = useParams<{ token: string }>()
  const [licenca, setLicenca] = useState<DownloadLicenca | null>(null)
  const [erro, setErro] = useState<string | null>(null)
  const [carregando, setCarregando] = useState(true)

  useEffect(() => {
    document.title = "Download da licença | Acervo Carmen Brandão"
    // Página privada: não deve aparecer em buscadores.
    const meta = document.createElement("meta")
    meta.name = "robots"
    meta.content = "noindex, nofollow"
    document.head.appendChild(meta)
    return () => meta.remove()
  }, [])

  useEffect(() => {
    if (!token) return
    licenciamentoService
      .obterDownload(token)
      .then(setLicenca)
      .catch((e) => setErro(mensagemDeErro(e, "Não foi possível abrir este link de download.")))
      .finally(() => setCarregando(false))
  }, [token])

  return (
    <div className="max-w-2xl mx-auto px-6 py-12 space-y-6">
      <h1 className="font-serif text-3xl text-acl-ink">Seu arquivo licenciado</h1>

      {carregando && (
        <p className="text-sm text-acl-muted animate-fade-pulse">
          Preparando o download... Se a página demorar, é o servidor acordando; pode levar até 1 minuto.
        </p>
      )}

      {erro && (
        <div role="alert" className="flex items-start gap-3 bg-white border border-acl-line p-5 text-sm text-acl-ink-soft">
          <AlertCircle size={18} className="shrink-0 text-acl-wine mt-0.5" aria-hidden="true" />
          <div className="space-y-2">
            <p>{erro}</p>
            <p className="text-xs text-acl-muted">
              Escreva para a curadoria (e-mail no rodapé) informando o título da imagem. Enviamos um link novo.
            </p>
          </div>
        </div>
      )}

      {licenca && (
        <>
          <div className="bg-white border border-acl-line p-6 space-y-3">
            <h2 className="font-serif text-xl text-acl-ink">{licenca.itemTitulo}</h2>
            <dl className="grid grid-cols-[auto,1fr] gap-x-4 gap-y-1 text-sm">
              <dt className="text-acl-muted">Licenciado para</dt>
              <dd className="text-acl-ink">{licenca.nomeLicenciado}</dd>
              <dt className="text-acl-muted">Uso</dt>
              <dd className="text-acl-ink">
                {TIPO_USO_LABEL[licenca.tipoUso as TipoUsoPedido] ?? licenca.tipoUso}
              </dd>
              {licenca.validoAte && (
                <>
                  <dt className="text-acl-muted">Licença válida até</dt>
                  <dd className="text-acl-ink">{data(licenca.validoAte)}</dd>
                </>
              )}
              <dt className="text-acl-muted">Este link vale até</dt>
              <dd className="text-acl-ink">{data(licenca.downloadExpiraEm)}</dd>
            </dl>
          </div>

          <div className="space-y-2">
            {licenca.arquivos.length === 0 && (
              <p className="text-sm text-acl-muted">
                Este item ainda não tem arquivo original disponível. A curadoria foi avisada e vai enviar por e-mail.
              </p>
            )}
            {licenca.arquivos.map((a) => (
              <a
                key={a.url}
                href={a.url}
                className="flex items-center justify-between gap-3 bg-acl-ink text-acl-cream px-5 py-3.5 text-sm hover:bg-acl-gold-deep hover:text-acl-ink transition-colors"
              >
                <span className="truncate">{a.nome}</span>
                <Download size={16} aria-hidden="true" className="shrink-0" />
              </a>
            ))}
            <p className="text-xs text-acl-muted">
              Os botões de download valem por 1 hora. Depois disso, é só abrir de novo o link do e-mail.
            </p>
          </div>

          <div className="flex items-start gap-3 text-sm text-acl-ink-soft border-l-2 border-acl-gold-deep pl-4">
            <ShieldCheck size={18} className="shrink-0 text-acl-gold-text mt-0.5" aria-hidden="true" />
            <div className="space-y-1">
              <p>
                Ao publicar, credite: <strong>Acervo Carmen Brandão</strong>. Use a imagem só na finalidade informada no
                pedido. Parte do valor pago foi repassada à atleta.
              </p>
              {licenca.blockchainTxId && (
                <a
                  href={`https://amoy.polygonscan.com/tx/${licenca.blockchainTxId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-acl-gold-text underline"
                >
                  Selo de integridade da licença na blockchain <ExternalLink size={12} aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        </>
      )}

      <Link to="/" className="inline-block text-sm text-acl-ink-soft hover:text-acl-gold-text">
        Voltar ao Acervo
      </Link>
    </div>
  )
}
