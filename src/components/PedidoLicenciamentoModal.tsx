import { FormEvent, useEffect, useRef, useState } from "react"
import { X, CheckCircle, Send } from "lucide-react"
import { licenciamentoService } from "@/services/licenciamentoService"
import { TIPO_USO_LABEL, TipoUsoPedido } from "@/types/licenciamento"
import { mensagemErroCadastro } from "@/utils/erroApi"

interface Props {
  itemId: string
  itemTitulo: string
  onFechar: () => void
}

const TIPOS = Object.keys(TIPO_USO_LABEL) as TipoUsoPedido[]
const campo =
  "w-full px-3 py-2 border border-acl-line bg-white rounded-sm text-sm text-acl-ink focus:outline-none focus:border-acl-gold-deep"

/**
 * Pedido do original em alta resolução.
 * Fluxo: pedido → análise da curadoria → link de pagamento por e-mail →
 * pagamento confirmado → link de download do original por e-mail.
 */
export default function PedidoLicenciamentoModal({ itemId, itemTitulo, onFechar }: Props) {
  const [nome, setNome] = useState("")
  const [documento, setDocumento] = useState("")
  const [email, setEmail] = useState("")
  const [telefone, setTelefone] = useState("")
  const [tipoUso, setTipoUso] = useState<TipoUsoPedido>("EDITORIAL")
  const [descricaoUso, setDescricaoUso] = useState("")
  const [aceite, setAceite] = useState(false)
  const [site, setSite] = useState("") // campo-isca, invisível para pessoas
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const [enviado, setEnviado] = useState<string | null>(null)
  const primeiroCampo = useRef<HTMLInputElement>(null)
  const fechar = useRef(onFechar)
  fechar.current = onFechar

  useEffect(() => {
    primeiroCampo.current?.focus()
    const esc = (e: KeyboardEvent) => e.key === "Escape" && fechar.current()
    document.addEventListener("keydown", esc)
    const overflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.removeEventListener("keydown", esc)
      document.body.style.overflow = overflow
    }
  }, [])

  const digitos = documento.replace(/\D/g, "")
  const documentoOk = digitos.length === 11 || digitos.length === 14

  async function enviar(e: FormEvent) {
    e.preventDefault()
    if (!documentoOk) {
      setErro("Informe um CPF (11 dígitos) ou CNPJ (14 dígitos).")
      return
    }
    setEnviando(true)
    setErro(null)
    try {
      const r = await licenciamentoService.enviarPedido({
        itemAcervoId: itemId,
        nome: nome.trim(),
        documento: digitos,
        email: email.trim(),
        telefone: telefone.trim() || undefined,
        tipoUso,
        descricaoUso: descricaoUso.trim(),
        aceiteTermos: aceite,
        site,
      })
      setEnviado(r.mensagem)
    } catch (err) {
      setErro(mensagemErroCadastro(err).replace("concluir o cadastro", "enviar o pedido"))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-[1000] bg-acl-ink/60 flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onFechar}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-pedido"
        className="bg-acl-cream w-full sm:max-w-xl max-h-[92vh] overflow-y-auto border border-acl-line shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 p-5 border-b border-acl-line bg-white">
          <div>
            <h2 id="titulo-pedido" className="font-serif text-xl text-acl-ink">
              Solicitar licenciamento
            </h2>
            <p className="text-xs text-acl-muted mt-1">{itemTitulo}</p>
          </div>
          <button onClick={onFechar} aria-label="Fechar" className="text-acl-muted hover:text-acl-ink">
            <X size={20} />
          </button>
        </div>

        {enviado ? (
          <div className="p-6 space-y-4 text-sm text-acl-ink-soft">
            <p className="flex items-center gap-2 text-acl-ink">
              <CheckCircle size={18} className="text-green-700" aria-hidden="true" />
              {enviado}
            </p>
            <p>
              Mandamos uma confirmação para <strong>{email.trim()}</strong>. Se a curadoria aprovar, você recebe por
              e-mail o valor e o link de pagamento. Assim que o pagamento for confirmado, o arquivo original chega
              automaticamente no mesmo e-mail.
            </p>
            <button
              onClick={onFechar}
              className="bg-acl-ink text-acl-cream text-sm px-5 py-2.5 hover:bg-acl-gold-deep hover:text-acl-ink transition-colors"
            >
              Fechar
            </button>
          </div>
        ) : (
          <form onSubmit={enviar} className="p-5 space-y-4">
            <ol className="text-xs text-acl-muted space-y-1 list-decimal pl-4">
              <li>Você conta como pretende usar a imagem.</li>
              <li>A curadoria analisa e responde por e-mail com o valor e o link de pagamento.</li>
              <li>Pago, o original em alta resolução chega no seu e-mail, com os termos da licença.</li>
            </ol>

            <div className="grid sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label htmlFor="ped-nome" className="block text-xs text-acl-ink mb-1">Nome ou razão social *</label>
                <input id="ped-nome" ref={primeiroCampo} required maxLength={160} value={nome}
                  onChange={(e) => setNome(e.target.value)} className={campo} autoComplete="name" />
              </div>
              <div>
                <label htmlFor="ped-doc" className="block text-xs text-acl-ink mb-1">CPF ou CNPJ *</label>
                <input id="ped-doc" required maxLength={20} inputMode="numeric" value={documento}
                  onChange={(e) => setDocumento(e.target.value)} className={campo} />
              </div>
              <div>
                <label htmlFor="ped-tel" className="block text-xs text-acl-ink mb-1">Telefone (opcional)</label>
                <input id="ped-tel" maxLength={30} inputMode="tel" value={telefone}
                  onChange={(e) => setTelefone(e.target.value)} className={campo} autoComplete="tel" />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="ped-email" className="block text-xs text-acl-ink mb-1">E-mail *</label>
                <input id="ped-email" type="email" required value={email}
                  onChange={(e) => setEmail(e.target.value)} className={campo} autoComplete="email" />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="ped-tipo" className="block text-xs text-acl-ink mb-1">Tipo de uso *</label>
                <select id="ped-tipo" value={tipoUso} onChange={(e) => setTipoUso(e.target.value as TipoUsoPedido)}
                  className={campo}>
                  {TIPOS.map((t) => <option key={t} value={t}>{TIPO_USO_LABEL[t]}</option>)}
                </select>
                {tipoUso === "COMERCIAL" && (
                  <p className="text-xs text-acl-muted mt-1">
                    Uso comercial só é possível quando todas as pessoas que aparecem na imagem autorizaram.
                    Se ainda faltar alguma autorização, avisamos aqui mesmo.
                  </p>
                )}
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="ped-desc" className="block text-xs text-acl-ink mb-1">
                  Onde e como a imagem será usada? *
                </label>
                <textarea id="ped-desc" required maxLength={1500} rows={4} value={descricaoUso}
                  onChange={(e) => setDescricaoUso(e.target.value)} className={campo}
                  placeholder="Ex.: capa de um livro sobre a história do futebol feminino, tiragem de 2 mil exemplares." />
              </div>
            </div>

            {/* Campo-isca: pessoas não veem; robôs costumam preencher. */}
            <div aria-hidden="true" className="absolute -left-[9999px] w-px h-px overflow-hidden">
              <label htmlFor="ped-site">Site</label>
              <input id="ped-site" tabIndex={-1} autoComplete="off" value={site} onChange={(e) => setSite(e.target.value)} />
            </div>

            <label className="flex items-start gap-2 text-xs text-acl-ink-soft">
              <input type="checkbox" required checked={aceite} onChange={(e) => setAceite(e.target.checked)}
                className="mt-0.5" />
              <span>
                Declaro que as informações são verdadeiras e que vou usar a imagem só na finalidade descrita,
                creditando o Acervo Carmen Brandão. Parte do valor pago vai para a atleta.
              </span>
            </label>

            {erro && <p role="alert" className="text-sm text-acl-wine">{erro}</p>}

            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2">
              <button type="button" onClick={onFechar}
                className="text-sm px-5 py-2.5 border border-acl-line text-acl-ink-soft hover:border-acl-ink">
                Cancelar
              </button>
              <button type="submit" disabled={enviando || !aceite}
                className="inline-flex items-center justify-center gap-2 bg-acl-ink text-acl-cream text-sm px-5 py-2.5 hover:bg-acl-gold-deep hover:text-acl-ink transition-colors disabled:opacity-50">
                <Send size={15} aria-hidden="true" />
                {enviando ? "Enviando... (pode levar até 1 minuto)" : "Enviar pedido"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
