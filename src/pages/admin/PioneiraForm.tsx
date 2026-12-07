import { useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { ArrowLeft, Save, Upload } from "lucide-react"
import { pioneiraService } from "@/services/pioneiraService"
import { atletaService } from "@/services/atletaService"
import { modalidadeService } from "@/services/modalidadeService"
import { itemAcervoService } from "@/services/itemAcervoService"
import { Atleta } from "@/types/atleta"
import { Modalidade } from "@/types/modalidade"
import { ItemAcervoResponseDTO, STATUS_ITEM_LABEL } from "@/types/itemAcervo"
import { MarcoPioneiroFormDTO, StatusMarco } from "@/types/pioneira"
import CamposLegendaCredito from "@/components/CamposLegendaCredito"
import RichTextEditor from "@/components/RichTextEditor"

const inputClass =
  "w-full border border-acl-line rounded-sm p-2.5 text-sm bg-white focus:outline-none focus:border-acl-gold-deep"
const labelClass = "block text-xs text-acl-muted mb-1.5"

export default function PioneiraForm() {
  const { id } = useParams<{ id: string }>()
  const isEdit = Boolean(id)
  const navigate = useNavigate()

  const [atletas, setAtletas] = useState<Atleta[]>([])
  const [modalidades, setModalidades] = useState<Modalidade[]>([])
  const [itensAtleta, setItensAtleta] = useState<ItemAcervoResponseDTO[]>([])

  const [titulo, setTitulo] = useState("")
  const [descricao, setDescricao] = useState("")
  const [ano, setAno] = useState<string>("")
  const [dataTexto, setDataTexto] = useState("")
  const [atletaId, setAtletaId] = useState("")
  const [modalidadeId, setModalidadeId] = useState("")
  const [itensAcervoIds, setItensAcervoIds] = useState<string[]>([])
  const [fontePesquisa, setFontePesquisa] = useState("")
  const [linkFontePesquisa, setLinkFontePesquisa] = useState("")
  const [status, setStatus] = useState<StatusMarco>("RASCUNHO")
  const [imagemUrl, setImagemUrl] = useState<string | null>(null)
  const [legendaImagem, setLegendaImagem] = useState("")
  const [creditoImagem, setCreditoImagem] = useState("")

  const [loading, setLoading] = useState(isEdit)
  const [saving, setSaving] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    atletaService.listarTodasAdmin()
      .then((lista) => setAtletas([...lista].sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"))))
      .catch(() => setError("Erro ao carregar atletas."))
    modalidadeService.listarAdmin().then(setModalidades).catch(() => setModalidades([]))
  }, [])

  useEffect(() => {
    if (!id) return
    pioneiraService.obterAdmin(id)
      .then((m) => {
        setTitulo(m.titulo || "")
        setDescricao(m.descricao || "")
        setAno(String(m.ano ?? ""))
        setDataTexto(m.dataTexto || "")
        setAtletaId(m.atleta?.id || "")
        setModalidadeId(m.modalidadeId || "")
        setItensAcervoIds(m.itensAcervoIds || [])
        setFontePesquisa(m.fontePesquisa || "")
        setLinkFontePesquisa(m.linkFontePesquisa || "")
        setStatus(m.status)
        setImagemUrl(m.imagemUrl || null)
        setLegendaImagem(m.legendaImagem || "")
        setCreditoImagem(m.creditoImagem || "")
      })
      .catch(() => setError("Não foi possível carregar este marco."))
      .finally(() => setLoading(false))
  }, [id])

  // Itens da atleta escolhida, para vincular como documentação do marco
  useEffect(() => {
    if (!atletaId) { setItensAtleta([]); return }
    itemAcervoService.listarPorAtletaAdmin(atletaId)
      .then(setItensAtleta)
      .catch(() => setItensAtleta([]))
  }, [atletaId])

  function toggleItem(itemId: string) {
    setItensAcervoIds((prev) => prev.includes(itemId) ? prev.filter((i) => i !== itemId) : [...prev, itemId])
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const anoNum = Number(ano)
    if (!atletaId) { setError("Selecione a atleta."); return }
    if (!Number.isInteger(anoNum) || anoNum < 1800 || anoNum > 2100) { setError("Informe um ano válido."); return }

    const payload: MarcoPioneiroFormDTO = {
      titulo,
      descricao,
      ano: anoNum,
      dataTexto: dataTexto || undefined,
      atletaId,
      modalidadeId: modalidadeId || undefined,
      // só mantém itens que ainda pertencem à atleta escolhida
      itensAcervoIds: itensAcervoIds.filter((i) => itensAtleta.some((it) => it.id === i)),
      fontePesquisa: fontePesquisa || undefined,
      linkFontePesquisa: linkFontePesquisa || undefined,
      legendaImagem: legendaImagem || undefined,
      creditoImagem: creditoImagem || undefined,
      status,
    }

    try {
      setSaving(true)
      setError(null)
      if (isEdit && id) {
        await pioneiraService.atualizar(id, payload)
        navigate("/admin/pioneiras")
      } else {
        const criado = await pioneiraService.criar(payload)
        // Vai para a edição para permitir enviar a imagem
        navigate(`/admin/pioneiras/editar/${criado.id}`, { replace: true })
      }
    } catch {
      setError("Não foi possível salvar. Confira os campos obrigatórios.")
    } finally {
      setSaving(false)
    }
  }

  async function handleImagem(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file || !id) return
    try {
      setEnviando(true)
      const m = await pioneiraService.enviarImagem(id, file)
      setImagemUrl(m.imagemUrl || null)
    } catch {
      setError("Erro ao enviar a imagem.")
    } finally {
      setEnviando(false)
    }
  }

  if (loading) return <p className="text-sm text-acl-muted">Carregando…</p>

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate("/admin/pioneiras")} aria-label="Voltar"
          className="p-2 border border-acl-line rounded-sm hover:border-acl-gold-deep transition-colors">
          <ArrowLeft size={18} className="text-acl-ink-soft" />
        </button>
        <h1 className="font-serif text-2xl text-acl-ink">{isEdit ? "Editar marco" : "Novo marco pioneiro"}</h1>
      </div>

      {error && (
        <div className="bg-acl-wine/10 border border-acl-wine rounded-sm p-3" role="alert">
          <p className="text-acl-wine text-sm">{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="card-editorial p-6 space-y-5">
        <div>
          <label htmlFor="pio-titulo" className={labelClass}>Marco (a primeira vez) *</label>
          <input id="pio-titulo" required maxLength={200} value={titulo} onChange={(e) => setTitulo(e.target.value)}
            placeholder="Ex.: Primeira brasileira a disputar uma Olimpíada" className={inputClass} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <label htmlFor="pio-atleta" className={labelClass}>Atleta *</label>
            <select id="pio-atleta" required value={atletaId} onChange={(e) => setAtletaId(e.target.value)} className={inputClass}>
              <option value="">Selecione…</option>
              {atletas.map((a) => <option key={a.id} value={a.id}>{a.nome}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="pio-modalidade" className={labelClass}>Modalidade</label>
            <select id="pio-modalidade" value={modalidadeId} onChange={(e) => setModalidadeId(e.target.value)} className={inputClass}>
              <option value="">—</option>
              {modalidades.map((m) => <option key={m.id} value={m.id}>{m.nome}</option>)}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="pio-ano" className={labelClass}>Ano *</label>
            <input id="pio-ano" required type="number" min={1800} max={2100} value={ano}
              onChange={(e) => setAno(e.target.value)} className={inputClass} />
          </div>
          <div className="md:col-span-2">
            <label htmlFor="pio-data" className={labelClass}>Data por extenso</label>
            <input id="pio-data" value={dataTexto} onChange={(e) => setDataTexto(e.target.value)}
              placeholder="Ex.: Julho de 1932" className={inputClass} />
          </div>
        </div>

        <div>
          <span className={labelClass}>Contexto histórico</span>
          <RichTextEditor value={descricao} onChange={setDescricao} placeholder="O que aconteceu e por que é um marco" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="pio-fonte" className={labelClass}>Fonte da pesquisa</label>
            <input id="pio-fonte" value={fontePesquisa} onChange={(e) => setFontePesquisa(e.target.value)}
              placeholder="Ex.: Hemeroteca Digital, Jornal do Brasil" className={inputClass} />
          </div>
          <div>
            <label htmlFor="pio-link" className={labelClass}>Link da fonte</label>
            <input id="pio-link" type="url" value={linkFontePesquisa} onChange={(e) => setLinkFontePesquisa(e.target.value)}
              className={inputClass} />
          </div>
        </div>

        {atletaId && (
          <fieldset>
            <legend className={labelClass}>Itens do acervo que documentam o marco</legend>
            {itensAtleta.length === 0 ? (
              <p className="text-xs text-acl-muted">Esta atleta ainda não tem itens no acervo.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {itensAtleta.map((it) => (
                  <label key={it.id} className="flex items-start gap-2 text-sm p-2 border border-acl-line rounded-sm cursor-pointer">
                    <input type="checkbox" checked={itensAcervoIds.includes(it.id)} onChange={() => toggleItem(it.id)} className="mt-1" />
                    <span>
                      {it.titulo}
                      <span className="block text-xs text-acl-muted">
                        {STATUS_ITEM_LABEL[it.status] ?? it.status}
                        {it.status === "RASCUNHO" || it.status === "ARQUIVADO" || it.status === "EM_ANALISE_JURIDICA"
                          ? " (não aparece no site até ser publicado)" : ""}
                      </span>
                    </span>
                  </label>
                ))}
              </div>
            )}
          </fieldset>
        )}

        <fieldset className="pt-4 border-t border-acl-line space-y-2">
          <legend className={labelClass}>Legenda e crédito da imagem do marco</legend>
          <CamposLegendaCredito
            idBase="pio-imagem"
            rotulo="imagem do marco"
            legenda={legendaImagem}
            credito={creditoImagem}
            onLegenda={setLegendaImagem}
            onCredito={setCreditoImagem}
            exemploLegenda="Ex.: Maria Lenk na piscina olímpica de Los Angeles, 1932"
          />
          <p className="text-[11px] text-acl-muted">
            Valem para a imagem própria do marco. Sem imagem própria, o site mostra a legenda e o crédito da foto da atleta.
          </p>
        </fieldset>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-acl-line">
          <div>
            <label htmlFor="pio-status" className={labelClass}>Status</label>
            <select id="pio-status" value={status} onChange={(e) => setStatus(e.target.value as StatusMarco)} className={inputClass}>
              <option value="RASCUNHO">Rascunho</option>
              <option value="PUBLICADO">Publicado</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2 disabled:opacity-50">
            <Save size={16} /> {saving ? "Salvando…" : isEdit ? "Salvar" : "Criar e seguir para imagem"}
          </button>
        </div>
      </form>

      {isEdit && (
        <div className="card-editorial p-6 space-y-4">
          <h2 className="font-serif text-lg text-acl-ink">Imagem do marco</h2>
          <p className="text-xs text-acl-muted">Opcional. Sem imagem própria, a linha do tempo usa a foto da atleta.</p>
          <div className="flex items-center gap-6">
            <div className="w-28 aspect-[4/5] bg-acl-line/40 overflow-hidden border border-acl-line">
              {imagemUrl && <img src={imagemUrl} alt="" className="w-full h-full object-cover" />}
            </div>
            <label className="px-4 py-2 border border-acl-line rounded-sm text-sm cursor-pointer hover:border-acl-gold-deep flex items-center gap-2">
              <Upload size={14} /> {enviando ? "Enviando…" : "Enviar imagem"}
              <input type="file" accept="image/*" className="sr-only" onChange={handleImagem} disabled={enviando} />
            </label>
          </div>
        </div>
      )}
    </div>
  )
}
