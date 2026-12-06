import { useEffect, useState, createContext, useContext } from "react"
import { mensagemErroPerfil } from "@/utils/erroApi"
import { useNavigate } from "react-router-dom"
import { atletaService } from "@/services/atletaService"
import { modalidadeService } from "@/services/modalidadeService"
import { ModalidadePublicaDTO } from "@/types/modalidade"
import { Atleta, LocalAtleta, TipoChavePix } from "@/types/atleta"
import RichTextEditor from "@/components/RichTextEditor"
import SeletorCidadeNatal from "@/components/SeletorCidadeNatal"
import {
  CreditCard,
  Trophy,
  Users,
  FileText,
  Save,
  ChevronDown,
  ChevronUp
} from "lucide-react"

/* =====================================================
   SEÇÃO RECOLHÍVEL
   Fica FORA do formulário: se fosse definida dentro, o React a recriaria
   a cada tecla digitada e o campo perderia o foco.
   ===================================================== */
const SecaoContext = createContext<{ secaoAberta: string; setSecaoAberta: (id: string) => void }>({
  secaoAberta: "",
  setSecaoAberta: () => {},
})

function SecaoCollapsible({
  id,
  titulo,
  icone,
  children,
}: {
  id: string
  titulo: string
  icone: React.ReactNode
  children: React.ReactNode
}) {
  const { secaoAberta, setSecaoAberta } = useContext(SecaoContext)
  const isAberta = secaoAberta === id

  return (
    <div className="bg-white border border-acl-line rounded overflow-hidden">
      <h2 className="text-lg sm:text-xl font-medium">
        <button
          type="button"
          id={`secao-${id}-botao`}
          aria-expanded={isAberta}
          aria-controls={`secao-${id}`}
          onClick={() => setSecaoAberta(isAberta ? "" : id)}
          className="w-full flex items-center justify-between p-4 sm:p-6 bg-acl-cream hover:bg-white transition-colors border-b border-acl-line text-left"
        >
          <span className="flex items-center gap-3">
            {icone}
            {titulo}
          </span>
          {isAberta
            ? <ChevronUp size={24} aria-hidden="true" />
            : <ChevronDown size={24} aria-hidden="true" />}
        </button>
      </h2>

      {isAberta && (
        <div id={`secao-${id}`} role="region" aria-labelledby={`secao-${id}-botao`} className="p-4 sm:p-6 space-y-4">
          {children}
        </div>
      )}
    </div>
  )
}

/* =====================================================
   MEU PERFIL (ATLETA LOGADA)
   Edita só o que a própria atleta pode mudar (PUT /atletas/me).
   Nome civil, CPF, e-mail, categoria, status e contrato ficam com a curadoria.
   ===================================================== */

const inputClass =
  "w-full px-4 py-3 border border-acl-line rounded-sm font-medium text-sm focus:outline-none focus:border-acl-gold-deep"
const labelClass = "block text-xs font-medium mb-2 text-acl-ink-soft"

const categoriaLabel: Record<string, string> = {
  ATIVA: "Ativa",
  HISTORICA: "Histórica",
  ESPOLIO: "Espólio",
}

export default function AtletaCadastroForm() {
  const navigate = useNavigate()

  const [atleta, setAtleta] = useState<Atleta | null>(null)

  /* ======================= PERFIL ======================= */
  const [nomeSocial, setNomeSocial] = useState("")
  const [biografia, setBiografia] = useState("")
  const [modalidades, setModalidades] = useState<ModalidadePublicaDTO[]>([])
  const [modalidadesSelecionadas, setModalidadesSelecionadas] = useState<string[]>([])
  const [naturalidade, setNaturalidade] = useState<LocalAtleta | null>(null)

  /* ======================= REPRESENTAÇÃO (ESPÓLIO) ======================= */
  const [nomeRepresentante, setNomeRepresentante] = useState("")
  const [cpfRepresentante, setCpfRepresentante] = useState("")
  const [vinculoRepresentante, setVinculoRepresentante] = useState("")

  /* ======================= CONTATO ======================= */
  const [dadosContato, setDadosContato] = useState("")

  /* ======================= RECEBIMENTO ======================= */
  const [tipoChavePix, setTipoChavePix] = useState<TipoChavePix>("NENHUM")
  const [chavePix, setChavePix] = useState("")
  const [banco, setBanco] = useState("")
  const [agencia, setAgencia] = useState("")
  const [conta, setConta] = useState("")
  const [tipoConta, setTipoConta] = useState("")

  /* ======================= UI ======================= */
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const [secaoAberta, setSecaoAberta] = useState<string>("perfil")

  useEffect(() => {
    Promise.all([atletaService.buscarMeuPerfil(), modalidadeService.listarPublico()])
      .then(([eu, mods]) => {
        setAtleta(eu)
        setModalidades(mods)
        setNomeSocial(eu.nomeSocial || "")
        setBiografia(eu.biografia || "")
        setModalidadesSelecionadas(eu.modalidadesIds || [])
        setNaturalidade(eu.naturalidade ?? null)
        setNomeRepresentante(eu.nomeRepresentante || "")
        setCpfRepresentante(eu.cpfRepresentante || "")
        setVinculoRepresentante(eu.vinculoRepresentante || "")
        setDadosContato(eu.dadosContato || "")
        setTipoChavePix(eu.tipoChavePix || "NENHUM")
        setChavePix(eu.chavePix || "")
        setBanco(eu.banco || "")
        setAgencia(eu.agencia || "")
        setConta(eu.conta || "")
        setTipoConta(eu.tipoConta || "")
      })
      .catch(() => setErro("Não foi possível carregar seu perfil. Tente novamente em instantes."))
      .finally(() => setLoading(false))
  }, [])

  function toggleModalidade(id: string) {
    setModalidadesSelecionadas(prev =>
      prev.includes(id) ? prev.filter(m => m !== id) : [...prev, id]
    )
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setErro(null)

    try {
      await atletaService.atualizarMeuPerfil({
        nomeSocial,
        biografia,
        modalidades: modalidadesSelecionadas,
        // Objeto vazio apaga a cidade natal
        naturalidade: naturalidade ?? { uf: "", cidade: "" },
        nomeRepresentante,
        cpfRepresentante,
        vinculoRepresentante,
        dadosContato,
        tipoChavePix,
        chavePix: tipoChavePix === "NENHUM" ? "" : chavePix,
        banco,
        agencia,
        conta,
        tipoConta,
      })
      alert("Perfil atualizado.")
      navigate("/dashboard/perfil")
    } catch (err) {
      setErro(mensagemErroPerfil(err))
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <p className="text-sm text-acl-muted">Carregando seu perfil…</p>
      </div>
    )
  }

  if (!atleta) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <p className="text-acl-wine text-sm">{erro}</p>
      </div>
    )
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Header */}
      <div>
        <h1 className="font-serif text-3xl sm:text-4xl text-acl-ink mb-2">
          Meu perfil
        </h1>
        <p className="text-acl-ink-soft text-sm sm:text-base">
          {atleta.nome} · {categoriaLabel[atleta.categoria] ?? atleta.categoria}
        </p>
        <p className="text-acl-muted text-xs mt-2">
          Nome civil, CPF, e-mail e categoria são cuidados pela curadoria. Para alterar, fale com a equipe do acervo.
        </p>
      </div>

      {erro && (
        <div className="bg-acl-wine/10 border border-acl-wine rounded-sm p-3" role="alert">
          <p className="text-acl-wine text-sm">{erro}</p>
        </div>
      )}

      <SecaoContext.Provider value={{ secaoAberta, setSecaoAberta }}>
      <form onSubmit={handleSubmit} className="space-y-6">

        <SecaoCollapsible id="perfil" titulo="Perfil e trajetória" icone={<Trophy size={22} strokeWidth={1.5} />}>
          <div>
            <label htmlFor="meu-nome-social" className={labelClass}>Nome social</label>
            <input id="meu-nome-social" type="text" value={nomeSocial}
              onChange={e => setNomeSocial(e.target.value)} className={inputClass} />
          </div>

          <div>
            <span className={labelClass}>Biografia</span>
            <RichTextEditor value={biografia} onChange={setBiografia}
              placeholder="Conte sua trajetória no esporte" />
          </div>

          <div>
            <span className={labelClass}>Modalidades</span>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
              {modalidades.map(mod => (
                <button
                  key={mod.id}
                  type="button"
                  aria-pressed={modalidadesSelecionadas.includes(mod.id)}
                  onClick={() => toggleModalidade(mod.id)}
                  className={`px-3 py-2 border border-acl-line rounded-sm text-xs transition-all ${
                    modalidadesSelecionadas.includes(mod.id)
                      ? "bg-acl-gold text-acl-ink"
                      : "bg-white text-acl-ink-soft"
                  }`}
                >
                  {mod.nome}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className={labelClass}>Cidade natal</span>
            <SeletorCidadeNatal value={naturalidade} onChange={setNaturalidade} idPrefixo="meu-natal" />
            <p className="mt-2 text-xs text-acl-muted">Aparece no seu perfil público e no Mapa das atletas.</p>
          </div>
        </SecaoCollapsible>

        {atleta.categoria === "ESPOLIO" && (
          <SecaoCollapsible id="representacao" titulo="Representação legal" icone={<Users size={22} strokeWidth={1.5} />}>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label htmlFor="meu-rep-nome" className={labelClass}>Nome do representante</label>
                <input id="meu-rep-nome" type="text" value={nomeRepresentante}
                  onChange={e => setNomeRepresentante(e.target.value)} className={inputClass} />
              </div>
              <div>
                <label htmlFor="meu-rep-cpf" className={labelClass}>CPF do representante</label>
                <input id="meu-rep-cpf" type="text" value={cpfRepresentante} maxLength={14}
                  onChange={e => setCpfRepresentante(e.target.value)} className={inputClass} />
              </div>
              <div>
                <label htmlFor="meu-rep-vinculo" className={labelClass}>Vínculo</label>
                <input id="meu-rep-vinculo" type="text" value={vinculoRepresentante}
                  onChange={e => setVinculoRepresentante(e.target.value)} className={inputClass} />
              </div>
            </div>
          </SecaoCollapsible>
        )}

        <SecaoCollapsible id="contato" titulo="Contato" icone={<FileText size={22} strokeWidth={1.5} />}>
          <div>
            <label htmlFor="meu-contato" className={labelClass}>Telefone, redes ou outra forma de contato</label>
            <textarea id="meu-contato" value={dadosContato} rows={3}
              onChange={e => setDadosContato(e.target.value)} className={inputClass} />
          </div>
        </SecaoCollapsible>

        <SecaoCollapsible id="recebimento" titulo="Dados de recebimento" icone={<CreditCard size={22} strokeWidth={1.5} />}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="meu-tipo-pix" className={labelClass}>Tipo de chave PIX</label>
              <select id="meu-tipo-pix" value={tipoChavePix}
                onChange={e => setTipoChavePix(e.target.value as TipoChavePix)} className={inputClass}>
                <option value="NENHUM">Não informar</option>
                <option value="CPF">CPF</option>
                <option value="EMAIL">E-mail</option>
                <option value="TELEFONE">Telefone</option>
                <option value="ALEATORIA">Chave aleatória</option>
              </select>
            </div>
            {tipoChavePix !== "NENHUM" && (
              <div>
                <label htmlFor="meu-pix" className={labelClass}>Chave PIX</label>
                <input id="meu-pix" type="text" value={chavePix}
                  onChange={e => setChavePix(e.target.value)} className={inputClass} />
              </div>
            )}
            <div>
              <label htmlFor="meu-banco" className={labelClass}>Banco</label>
              <input id="meu-banco" type="text" value={banco}
                onChange={e => setBanco(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label htmlFor="meu-agencia" className={labelClass}>Agência</label>
              <input id="meu-agencia" type="text" value={agencia}
                onChange={e => setAgencia(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label htmlFor="meu-conta" className={labelClass}>Conta</label>
              <input id="meu-conta" type="text" value={conta}
                onChange={e => setConta(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label htmlFor="meu-tipo-conta" className={labelClass}>Tipo de conta</label>
              <input id="meu-tipo-conta" type="text" value={tipoConta} placeholder="Corrente ou poupança"
                onChange={e => setTipoConta(e.target.value)} className={inputClass} />
            </div>
          </div>
        </SecaoCollapsible>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="btn-primary flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Save size={16} />
            {saving ? "Salvando…" : "Salvar perfil"}
          </button>
        </div>
      </form>
      </SecaoContext.Provider>
    </div>
  )
}
