import { useEffect, useMemo, useState } from "react"
import { Link, useSearchParams } from "react-router-dom"
import { autorizacaoImagemService } from "@/services/autorizacaoImagemService"
import { atletaService } from "@/services/atletaService"
import { AutorizacaoImagemItem } from "@/types/autorizacaoImagem"
import CartaoAutorizacaoImagem, { OpcaoAtletaSimples } from "@/components/CartaoAutorizacaoImagem"
import { mensagemDeErro } from "@/utils/erroApi"
import { URL_MODELO_ANUENCIA } from "@/utils/autorizacaoImagem"
import { Download, Search, X } from "lucide-react"

type Filtro = "CONFERIR" | "FALTA" | "OUTRAS" | "TODOS"

const FILTROS: { valor: Filtro; rotulo: string }[] = [
  { valor: "CONFERIR", rotulo: "Termos para conferir" },
  { valor: "FALTA", rotulo: "Falta informar" },
  { valor: "OUTRAS", rotulo: "Com outras pessoas" },
  { valor: "TODOS", rotulo: "Todos" },
]

const temOutras = (i: AutorizacaoImagemItem) => i.presencaImagem !== null && i.presencaImagem !== "SO_TITULAR"

const semAcento = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()

export default function AdminAutorizacoesImagem() {
  const [itens, setItens] = useState<AutorizacaoImagemItem[]>([])
  const [atletas, setAtletas] = useState<OpcaoAtletaSimples[]>([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState<string | null>(null)
  const [filtro, setFiltro] = useState<Filtro>("TODOS")
  const [busca, setBusca] = useState("")
  // ?item=<id>: vem do botão "Quem aparece na imagem" em Admin > Acervo
  const [params, setParams] = useSearchParams()
  const itemFoco = params.get("item")

  useEffect(() => {
    Promise.all([
      autorizacaoImagemService.admin.listar(),
      atletaService.listarTodasAdmin().catch(() => []),
    ])
      .then(([lista, todas]) => {
        setItens(lista)
        setAtletas(todas.map(a => ({ id: a.id, nome: a.nome })).sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR")))
        if (!itemFoco && lista.some(i => i.aguardandoValidacao > 0)) setFiltro("CONFERIR")
      })
      .catch(err => setErro(mensagemDeErro(err, "Não foi possível carregar as autorizações.")))
      .finally(() => setCarregando(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const nomes = useMemo(() => Object.fromEntries(atletas.map(a => [a.id, a.nome])), [atletas])
  const contagem = {
    CONFERIR: itens.filter(i => i.aguardandoValidacao > 0).length,
    FALTA: itens.filter(i => i.presencaImagem === null).length,
    OUTRAS: itens.filter(temOutras).length,
    TODOS: itens.length,
  }

  const itemFocado = itemFoco ? itens.find(i => i.itemId === itemFoco) : undefined

  const visiveis = itemFoco ? itens.filter(i => i.itemId === itemFoco) : itens.filter(i =>
    (filtro === "TODOS"
      || (filtro === "CONFERIR" && i.aguardandoValidacao > 0)
      || (filtro === "FALTA" && i.presencaImagem === null)
      || (filtro === "OUTRAS" && temOutras(i)))
    && (!busca.trim() || semAcento([i.titulo, ...i.atletasIds.map(id => nomes[id] ?? "")].join(" ")).includes(semAcento(busca.trim()))))

  // Sugestões da busca: itens (abrem só aquele item) e atletas (filtram por ela)
  const termo = semAcento(busca.trim())
  const sugestoesItens = termo
    ? itens.filter(i => semAcento(i.titulo).includes(termo)).slice(0, 6)
    : []
  const sugestoesAtletas = termo
    ? atletas.filter(a => semAcento(a.nome).includes(termo) && itens.some(i => i.atletasIds.includes(a.id))).slice(0, 4)
    : []
  const [mostrarSugestoes, setMostrarSugestoes] = useState(false)
  const escolherItem = (id: string) => { setMostrarSugestoes(false); setBusca(""); setParams({ item: id }) }
  const escolherAtleta = (nome: string) => { setMostrarSugestoes(false); setBusca(nome); setFiltro("TODOS") }

  const atualizar = (novo: AutorizacaoImagemItem) =>
    setItens(lista => lista.map(i => (i.itemId === novo.itemId ? novo : i)))

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl text-acl-ink mb-1">Autorizações de imagem</h1>
        <p className="text-sm text-acl-muted max-w-3xl">
          As outras pessoas que aparecem nos itens do acervo, memorial inclusive. A imagem é delas também: cada uma
          pode autorizar só pesquisa e memória, até uso editorial ou todos os usos, e pode pedir para entrar no rateio.
          Nada aqui tira um item do ar. Para licenciar para uso comercial, todas precisam autorizar todos os usos.
        </p>
        <ol className="text-xs text-acl-ink-soft mt-2 flex flex-wrap gap-x-4 gap-y-1">
          <li><strong className="text-acl-ink">1.</strong> Diga se há outras pessoas (aqui ou no próprio item)</li>
          <li><strong className="text-acl-ink">2.</strong> Envie o termo assinado de cada pessoa</li>
          <li><strong className="text-acl-ink">3.</strong> Confira o termo e marque até onde ela autorizou</li>
        </ol>
        <a href={URL_MODELO_ANUENCIA} download className="inline-flex items-center gap-1.5 text-sm text-acl-gold-text hover:underline mt-2">
          <Download size={14} aria-hidden="true" /> Modelo do termo de anuência
        </a>
      </div>

      {itemFoco ? (
        <div className="card-editorial p-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-acl-ink-soft">
            Mostrando só o item <strong className="text-acl-ink">{itemFocado?.titulo ?? "escolhido"}</strong>
          </p>
          <div className="flex gap-2">
            <Link to={`/admin/acervo/editar/${itemFoco}`}
              className="px-3 py-1.5 text-xs rounded-sm border border-acl-line text-acl-ink-soft hover:border-acl-gold-deep">
              Abrir o item
            </Link>
            <button type="button" onClick={() => setParams({})}
              className="px-3 py-1.5 text-xs rounded-sm border border-acl-line text-acl-ink-soft hover:border-acl-gold-deep inline-flex items-center gap-1">
              <X size={12} aria-hidden="true" /> Ver todos
            </button>
          </div>
        </div>
      ) : (
      <div className="card-editorial p-4 flex flex-col lg:flex-row gap-3 lg:items-center">
        <div className="flex flex-wrap gap-2">
          {FILTROS.map(f => (
            <button key={f.valor} type="button" onClick={() => setFiltro(f.valor)} aria-pressed={filtro === f.valor}
              className={`px-3 py-1.5 text-xs rounded-sm border ${filtro === f.valor
                ? "bg-acl-ink text-acl-cream border-acl-ink" : "border-acl-line text-acl-ink-soft hover:border-acl-gold-deep"}`}>
              {f.rotulo} ({contagem[f.valor]})
            </button>
          ))}
        </div>
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-acl-muted" aria-hidden="true" />
          <input value={busca} onChange={e => { setBusca(e.target.value); setMostrarSugestoes(true) }}
            onFocus={() => setMostrarSugestoes(true)}
            onBlur={() => setTimeout(() => setMostrarSugestoes(false), 150)}
            onKeyDown={e => { if (e.key === "Escape") setMostrarSugestoes(false) }}
            placeholder="Digite parte do nome do item ou da atleta"
            aria-label="Buscar por item ou atleta" aria-autocomplete="list" aria-expanded={mostrarSugestoes}
            className="w-full pl-9 pr-3 py-2 border border-acl-line rounded-sm text-sm focus:outline-none focus:border-acl-gold-deep" />
          {mostrarSugestoes && (sugestoesItens.length > 0 || sugestoesAtletas.length > 0) && (
            <ul role="listbox" className="absolute z-20 left-0 right-0 mt-1 bg-white border border-acl-line rounded-sm shadow-sm max-h-80 overflow-auto text-sm">
              {sugestoesItens.map(i => (
                <li key={i.itemId}>
                  <button type="button" role="option" aria-selected="false" onMouseDown={e => e.preventDefault()} onClick={() => escolherItem(i.itemId)}
                    className="w-full text-left px-3 py-2 hover:bg-acl-gold/10">
                    <span className="text-acl-ink">{i.titulo}</span>
                    <span className="block text-xs text-acl-muted">
                      Item · {i.atletasIds.map(id => nomes[id] ?? "").filter(Boolean).join(", ") || "sem titular"}
                    </span>
                  </button>
                </li>
              ))}
              {sugestoesAtletas.map(a => (
                <li key={a.id}>
                  <button type="button" role="option" aria-selected="false" onMouseDown={e => e.preventDefault()} onClick={() => escolherAtleta(a.nome)}
                    className="w-full text-left px-3 py-2 hover:bg-acl-gold/10">
                    <span className="text-acl-ink">{a.nome}</span>
                    <span className="block text-xs text-acl-muted">Atleta · ver todos os itens dela</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      )}

      {carregando ? (
        <p className="text-sm text-acl-muted" role="status">Carregando...</p>
      ) : erro ? (
        <p role="alert" className="text-sm text-acl-wine">{erro}</p>
      ) : visiveis.length === 0 ? (
        <p className="card-editorial p-8 text-center text-sm text-acl-muted">
          {itemFoco
            ? "Este item não foi encontrado (pode estar arquivado)."
            : "Nenhum item neste filtro."}
        </p>
      ) : (
        <div className="space-y-4">
          {visiveis.map(item => (
            <div key={item.itemId} className="space-y-1">
              <p className="text-xs text-acl-muted flex flex-wrap gap-x-3">
                <span>Titular: {item.atletasIds.length ? item.atletasIds.map(id => nomes[id] ?? id).join(", ") : "—"}</span>
                <span>{item.licenciavel ? "Licenciável" : "Memória e pesquisa"}</span>
                {!itemFoco && (
                  <Link to={`/admin/acervo/editar/${item.itemId}`} className="text-acl-gold-text hover:underline">Abrir o item</Link>
                )}
              </p>
              <CartaoAutorizacaoImagem item={item} atletas={atletas} modo="admin" onAtualizado={atualizar} />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
