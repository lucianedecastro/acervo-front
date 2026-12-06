import { useEffect, useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"
import { itemAcervoService } from "@/services/itemAcervoService"
import { atletaService } from "@/services/atletaService"
import { ItemAcervoResponseDTO, STATUS_ITEM_LABEL, StatusItem, TIPO_ITEM_LABEL } from "@/types/itemAcervo"
import { capaDoItem } from "@/utils/cloudinary"
import { mensagemDeErro } from "@/utils/erroApi"
import { Archive, CheckCircle, ImageOff, PenLine, Plus, Search, Upload, Users } from "lucide-react"

type Filtro = "TODOS" | StatusItem

const FILTROS: { valor: Filtro; rotulo: string }[] = [
  { valor: "EM_ANALISE_JURIDICA", rotulo: "Aguardando análise" },
  { valor: "RASCUNHO", rotulo: "Rascunhos" },
  { valor: "PUBLICADO", rotulo: "Publicados" },
  { valor: "DISPONIVEL_LICENCIAMENTO", rotulo: "Licenciáveis" },
  { valor: "MEMORIAL", rotulo: "Memorial" },
  { valor: "ARQUIVADO", rotulo: "Arquivados" },
  { valor: "TODOS", rotulo: "Todos" },
]

export default function AdminAcervo() {
  const navigate = useNavigate()
  const [itens, setItens] = useState<ItemAcervoResponseDTO[]>([])
  const [nomes, setNomes] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(true)
  const [erro, setErro] = useState<string | null>(null)
  const [filtro, setFiltro] = useState<Filtro>("TODOS")
  const [busca, setBusca] = useState("")

  async function carregar(primeiraVez = false) {
    try {
      setErro(null)
      const data = await itemAcervoService.listarAdmin()
      data.sort((a, b) => (b.atualizadoEm ?? "").localeCompare(a.atualizadoEm ?? ""))
      setItens(data)
      // Abre na fila de análise quando há itens esperando
      if (primeiraVez && data.some(i => i.status === "EM_ANALISE_JURIDICA")) setFiltro("EM_ANALISE_JURIDICA")
    } catch (err) {
      setErro(mensagemDeErro(err, "Erro ao carregar o acervo."))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    carregar(true)
    atletaService.listarTodasAdmin()
      .then(lista => setNomes(Object.fromEntries(lista.map(a => [a.id, a.nome]))))
      .catch(() => setNomes({}))
  }, [])

  async function publicar(item: ItemAcervoResponseDTO) {
    if (!window.confirm(`Publicar "${item.titulo}" no acervo público?`)) return
    try {
      await itemAcervoService.publicar(item.id)
      carregar()
    } catch (err) {
      setErro(mensagemDeErro(err, "Erro ao publicar o item."))
    }
  }

  const contagem = useMemo(() => {
    const c: Record<string, number> = { TODOS: itens.length }
    itens.forEach(i => { c[i.status] = (c[i.status] ?? 0) + 1 })
    return c
  }, [itens])

  const visiveis = useMemo(() => {
    const termo = busca.trim().toLowerCase()
    return itens.filter(i =>
      (filtro === "TODOS" || i.status === filtro) &&
      (!termo
        || i.titulo?.toLowerCase().includes(termo)
        || (i.atletasIds ?? []).some(id => nomes[id]?.toLowerCase().includes(termo)))
    )
  }, [itens, filtro, busca, nomes])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <p className="text-sm text-acl-muted" role="status">Carregando acervo…</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="flex-1">
          <h1 className="font-serif text-2xl text-acl-ink flex items-center gap-3">
            <Archive size={22} className="text-acl-gold-text" aria-hidden="true" /> Acervo
          </h1>
          <p className="text-sm text-acl-muted">
            Todos os itens, de todas as atletas. Os enviados pelas atletas chegam em "Aguardando análise".
          </p>
        </div>
        <button onClick={() => navigate("/admin/acervo/novo")} className="btn-primary flex items-center gap-2 text-sm self-start sm:self-auto">
          <Plus size={15} aria-hidden="true" /> Novo item
        </button>
      </div>

      {erro && (
        <div className="bg-acl-wine/10 border border-acl-wine rounded-sm p-3" role="alert">
          <p className="text-acl-wine text-sm">{erro}</p>
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-3 lg:items-center">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filtrar por situação">
          {FILTROS.map(f => (
            <button
              key={f.valor}
              role="tab"
              aria-selected={filtro === f.valor}
              onClick={() => setFiltro(f.valor)}
              className={`px-3 py-1.5 text-xs border rounded-sm transition-colors ${
                filtro === f.valor
                  ? "bg-acl-gold/15 border-acl-gold-deep text-acl-gold-text"
                  : "border-acl-line text-acl-ink-soft hover:border-acl-gold-deep"
              }`}
            >
              {f.rotulo} ({contagem[f.valor] ?? 0})
            </button>
          ))}
        </div>
        <label className="relative lg:ml-auto">
          <span className="sr-only">Buscar por título ou atleta</span>
          <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-acl-muted" aria-hidden="true" />
          <input
            value={busca}
            onChange={e => setBusca(e.target.value)}
            placeholder="Buscar por título ou atleta"
            className="w-full lg:w-64 border border-acl-line rounded-sm pl-8 p-2 text-sm focus:outline-none focus:border-acl-gold-deep bg-white"
          />
        </label>
      </div>

      {visiveis.length === 0 ? (
        <div className="card-editorial p-6 text-center text-sm text-acl-muted">Nenhum item nesta lista.</div>
      ) : (
        <ul className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {visiveis.map(item => {
            const capa = capaDoItem(item)
            const atletas = (item.atletasIds ?? []).map(id => nomes[id]).filter(Boolean).join(", ")
            const podePublicar = ["RASCUNHO", "EM_ANALISE_JURIDICA", "ARQUIVADO"].includes(item.status)
            return (
              <li key={item.id} className="card-editorial overflow-hidden flex flex-col">
                <div className="aspect-[16/9] bg-acl-field flex items-center justify-center">
                  {capa
                    ? <img src={capa} alt="" className="w-full h-full object-cover" />
                    : <ImageOff size={26} className="text-acl-muted" aria-hidden="true" />}
                </div>
                <div className="p-4 space-y-3 flex-1 flex flex-col">
                  <div className="flex flex-wrap gap-2">
                    <span className={`px-2.5 py-1 border text-xs ${item.status === "EM_ANALISE_JURIDICA" ? "border-acl-gold-deep text-acl-gold-text bg-acl-gold/10" : "border-acl-line text-acl-ink-soft"}`}>
                      {STATUS_ITEM_LABEL[item.status] ?? item.status}
                    </span>
                    <span className="px-2.5 py-1 border border-acl-line text-xs text-acl-muted">{TIPO_ITEM_LABEL[item.tipo] ?? item.tipo}</span>
                    {item.disponivelParaLicenciamento && (
                      <span className="px-2.5 py-1 border border-acl-line text-xs text-acl-muted">Pedido de licenciamento</span>
                    )}
                  </div>
                  <div>
                    <h2 className="font-serif text-base text-acl-ink">{item.titulo}</h2>
                    <p className="text-xs text-acl-muted">
                      {[atletas, item.dataOriginal, `${item.fotos?.length ?? 0} imagem(ns)`].filter(Boolean).join(" · ")}
                    </p>
                  </div>
                  <div className="flex gap-2 pt-1 mt-auto">
                    <button onClick={() => navigate(`/admin/acervo/editar/${item.id}`)}
                      className="flex-1 px-3 py-2 border border-acl-line rounded-sm text-xs text-acl-ink-soft hover:border-acl-gold-deep transition-colors flex items-center justify-center gap-1.5">
                      <PenLine size={13} aria-hidden="true" /> Revisar
                    </button>
                    {podePublicar && (
                      <button onClick={() => publicar(item)}
                        className="flex-1 px-3 py-2 bg-acl-gold text-acl-ink rounded-sm text-xs flex items-center gap-1.5 justify-center hover:bg-acl-gold-deep transition-colors">
                        <CheckCircle size={13} aria-hidden="true" /> Publicar
                      </button>
                    )}
                    {(item.disponivelParaLicenciamento || item.status === "DISPONIVEL_LICENCIAMENTO") && (
                      <button onClick={() => navigate(`/admin/autorizacoes-imagem?item=${item.id}`)}
                        className="px-3 py-2 border border-acl-line rounded-sm hover:border-acl-gold-deep transition-colors"
                        title="Quem aparece na imagem" aria-label={`Autorizações de imagem de ${item.titulo}`}>
                        <Users size={14} className="text-acl-ink-soft" aria-hidden="true" />
                      </button>
                    )}
                    <button onClick={() => navigate(`/admin/acervo/imagens/${item.id}`)}
                      className="px-3 py-2 border border-acl-line rounded-sm hover:border-acl-gold-deep transition-colors"
                      title="Imagens" aria-label={`Imagens de ${item.titulo}`}>
                      <Upload size={14} className="text-acl-ink-soft" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
