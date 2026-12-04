import { useEffect, useState } from "react"
import { licenciamentoService } from "@/services/licenciamentoService"
import { atletaService } from "@/services/atletaService"
import { itemAcervoService } from "@/services/itemAcervoService"
import SeletorAtleta, { OpcaoAtleta } from "@/components/SeletorAtleta"
import ProntidaoPagamentos from "@/components/ProntidaoPagamentos"
import { mensagemDeErro } from "@/utils/erroApi"
import { ProntidaoPagamentos as Prontidao, TransacaoLicenciamentoDTO } from "@/types/licenciamento"
import { DollarSign, Search, Calendar, CheckCircle, X, ExternalLink, RefreshCw, FlaskConical } from "lucide-react"
import {
  STATUS_FINANCEIRO,
  classeStatusFinanceiro,
  estaPaga,
  estaPendente,
  moeda,
  rotuloStatusFinanceiro,
} from "@/utils/statusFinanceiro"

/** A venda tem cobrança no Asaas (dá para atualizar ou simular). */
const temCobranca = (v: TransacaoLicenciamentoDTO) => Boolean(v.statusGateway || v.linkPagamento)



export default function AdminVendas() {
  const [vendas, setVendas] = useState<TransacaoLicenciamentoDTO[]>([])
  const [vendasFiltradas, setVendasFiltradas] = useState<TransacaoLicenciamentoDTO[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [atletas, setAtletas] = useState<OpcaoAtleta[]>([])
  const [nomesAtletas, setNomesAtletas] = useState<Record<string, string>>({})
  const [titulosItens, setTitulosItens] = useState<Record<string, string>>({})
  const [prontidao, setProntidao] = useState<Prontidao | null>(null)
  const [emAcao, setEmAcao] = useState<string | null>(null)
  const [avisoAcao, setAvisoAcao] = useState<string | null>(null)

  // Filtros
  const [atletaId, setAtletaId] = useState("")
  const [statusFiltro, setStatusFiltro] = useState<string>("TODOS")
  const [dataInicio, setDataInicio] = useState("")
  const [dataFim, setDataFim] = useState("")

  useEffect(() => {
    Promise.all([
      licenciamentoService.listarTodasTransacoes(),
      // Nomes e títulos são só para exibição: se falharem, mostra o ID.
      atletaService.listarTodasAdmin().catch(() => []),
      itemAcervoService.listarAdmin().catch(() => []),
    ])
      .then(([data, listaAtletas, itens]) => {
        setVendas(data)
        setVendasFiltradas(data)
        setAtletas(listaAtletas.map(a => ({ id: a.id, nome: a.nome })))
        setNomesAtletas(Object.fromEntries(listaAtletas.map(a => [a.id, a.nome])))
        setTitulosItens(Object.fromEntries(itens.map(i => [i.id, i.titulo])))
      })
      .catch((err) => {
        console.error("Erro ao carregar vendas:", err)
        setError("Erro ao carregar licenciamentos.")
      })
      .finally(() => setLoading(false))
  }, [])

  function aplicarFiltros() {
    let resultado = [...vendas]

    if (atletaId) {
      resultado = resultado.filter(v => v.atletaId === atletaId)
    }

    if (statusFiltro !== "TODOS") {
      resultado = resultado.filter(v =>
        statusFiltro === STATUS_FINANCEIRO.LIQUIDADA ? estaPaga(v.status) : v.status === statusFiltro
      )
    }

    if (dataInicio) {
      resultado = resultado.filter(v =>
        new Date(v.dataTransacao) >= new Date(dataInicio)
      )
    }

    if (dataFim) {
      resultado = resultado.filter(v =>
        new Date(v.dataTransacao) <= new Date(`${dataFim}T23:59:59`)
      )
    }

    setVendasFiltradas(resultado)
  }

  /** Atualiza a venda no Asaas (ou simula o pagamento no sandbox) e troca a linha na lista. */
  async function acaoVenda(id: string, acao: (id: string) => Promise<TransacaoLicenciamentoDTO>) {
    setEmAcao(id)
    setAvisoAcao(null)
    try {
      const nova = await acao(id)
      const troca = (lista: TransacaoLicenciamentoDTO[]) => lista.map(v => (v.id === id ? nova : v))
      setVendas(troca)
      setVendasFiltradas(troca)
    } catch (err) {
      setAvisoAcao(mensagemDeErro(err, "Não foi possível falar com o Asaas agora."))
    } finally {
      setEmAcao(null)
    }
  }

  function limparFiltros() {
    setAtletaId("")
    setStatusFiltro("TODOS")
    setDataInicio("")
    setDataFim("")
    setVendasFiltradas(vendas)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="w-10 h-10 bg-acl-gold rounded-sm mx-auto mb-4 animate-fade-pulse" />
          <p className="text-sm text-acl-muted">Carregando vendas...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <p className="text-acl-wine text-sm">{error}</p>
      </div>
    )
  }

  // Faturado = só o que foi pago; pendentes, canceladas e com erro não são receita.
  const pagas = vendasFiltradas.filter(v => estaPaga(v.status))
  const soma = (f: (v: TransacaoLicenciamentoDTO) => number | null | undefined) =>
    pagas.reduce((acc, v) => acc + (f(v) ?? 0), 0)
  const totalVendas = soma(v => v.valorTotal)
  const totalRepasse = soma(v => v.valorRepasseAtleta)
  const totalTarifas = soma(v => v.taxaGateway)
  // Venda antiga sem tarifa registrada: o líquido é a própria comissão.
  const totalLiquido = soma(v => v.valorLiquidoPlataforma ?? v.valorTotal - v.valorRepasseAtleta)
  const sandbox = prontidao?.ambiente === "SANDBOX"

  const acoes = (v: TransacaoLicenciamentoDTO) => (
    <div className="flex items-center justify-end gap-1">
      {v.linkPagamento && (
        <a href={v.linkPagamento} target="_blank" rel="noreferrer" title="Abrir fatura"
          className="p-1.5 text-acl-ink-soft hover:text-acl-gold-text">
          <ExternalLink size={14} aria-label="Abrir fatura" />
        </a>
      )}
      {temCobranca(v) && (
        <button type="button" title="Atualizar status no Asaas" disabled={emAcao === v.id}
          onClick={() => acaoVenda(v.id, licenciamentoService.sincronizar)}
          className="p-1.5 text-acl-ink-soft hover:text-acl-gold-text disabled:opacity-40">
          <RefreshCw size={14} className={emAcao === v.id ? "animate-spin" : ""} aria-label="Atualizar status" />
        </button>
      )}
      {sandbox && temCobranca(v) && estaPendente(v.status) && (
        <button type="button" title="Simular pagamento (teste)" disabled={emAcao === v.id}
          onClick={() => acaoVenda(v.id, licenciamentoService.simularPagamento)}
          className="p-1.5 text-sky-700 hover:text-sky-900 disabled:opacity-40">
          <FlaskConical size={14} aria-label="Simular pagamento" />
        </button>
      )}
    </div>
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl text-acl-ink mb-1">
          Licenciamentos e transações
        </h1>
        <p className="text-acl-muted text-sm">
          Consulta consolidada de vendas e repasses por atleta.
        </p>
      </div>

      <ProntidaoPagamentos onCarregar={setProntidao} />

      {avisoAcao && (
        <p role="alert" className="text-sm text-acl-wine bg-acl-wine/10 rounded-sm px-3 py-2">{avisoAcao}</p>
      )}

      {/* Card de Busca */}
      <div className="card-editorial p-5 space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <SeletorAtleta
            atletas={atletas}
            value={atletaId}
            onChange={setAtletaId}
            rotuloVazio="Todas as atletas"
          />
          <button
            onClick={aplicarFiltros}
            className="btn-primary flex items-center justify-center gap-2"
          >
            <Search size={15} />
            Buscar
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <select
            value={statusFiltro}
            aria-label="Filtrar por status"
            onChange={e => setStatusFiltro(e.target.value)}
            className="px-3 py-2 border border-acl-line rounded-sm text-sm bg-white focus:outline-none focus:border-acl-gold-deep"
          >
            <option value="TODOS">Todos os status</option>
            <option value={STATUS_FINANCEIRO.LIQUIDADA}>Pago</option>
            <option value={STATUS_FINANCEIRO.PENDENTE_GATEWAY}>Aguardando pagamento</option>
            <option value={STATUS_FINANCEIRO.VENCIDA_GATEWAY}>Vencido</option>
            <option value={STATUS_FINANCEIRO.CANCELADA_GATEWAY}>Cancelado</option>
            <option value={STATUS_FINANCEIRO.ERRO_GATEWAY}>Erro na cobrança</option>
          </select>

          <input
            type="date"
            value={dataInicio}
            aria-label="Data inicial"
            onChange={e => setDataInicio(e.target.value)}
            className="px-3 py-2 border border-acl-line rounded-sm text-sm focus:outline-none focus:border-acl-gold-deep"
          />

          <input
            type="date"
            value={dataFim}
            aria-label="Data final"
            onChange={e => setDataFim(e.target.value)}
            className="px-3 py-2 border border-acl-line rounded-sm text-sm focus:outline-none focus:border-acl-gold-deep"
          />
        </div>

        <div className="flex justify-end">
          <button
            onClick={limparFiltros}
            className="px-4 py-2 text-xs text-acl-ink-soft hover:text-acl-gold-text transition-colors flex items-center gap-2"
          >
            <X size={14} />
            Limpar
          </button>
        </div>
      </div>

      {/* Card Resumo */}
      <div className="bg-acl-ink rounded p-6">
        <div className="flex items-center gap-2 mb-2">
          <DollarSign size={20} className="text-acl-gold" />
          <span className="text-xs text-acl-cream/60">Total faturado</span>
        </div>
        <p className="text-3xl sm:text-4xl font-serif text-acl-gold">
          {totalVendas.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
        </p>
        <p className="text-xs text-acl-cream/50 mt-2">
          Só vendas pagas · {pagas.length} paga(s) de {vendasFiltradas.length} na lista
        </p>
        <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-5 pt-4 border-t border-acl-cream/10">
          <div>
            <dt className="text-xs text-acl-cream/60">Repasse às atletas</dt>
            <dd className="text-lg font-serif text-acl-cream">{moeda(totalRepasse)}</dd>
          </div>
          <div>
            <dt className="text-xs text-acl-cream/60">Tarifas do Asaas</dt>
            <dd className="text-lg font-serif text-acl-cream">{moeda(totalTarifas)}</dd>
          </div>
          <div>
            <dt className="text-xs text-acl-cream/60">Fica com a plataforma</dt>
            <dd className="text-lg font-serif text-acl-gold">{moeda(totalLiquido)}</dd>
          </div>
        </dl>
        <p className="text-[11px] text-acl-cream/40 mt-3">
          Faturado = repasse + tarifa + plataforma. A tarifa do Asaas sai da parte da plataforma; a atleta recebe o valor cheio.
        </p>
      </div>

      {/* Tabela */}
      <div className="card-editorial overflow-hidden">
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-acl-line">
                <th className="text-left p-4 text-xs text-acl-muted">Data</th>
                <th className="text-left p-4 text-xs text-acl-muted">Atleta</th>
                <th className="text-left p-4 text-xs text-acl-muted">Item</th>
                <th className="text-right p-4 text-xs text-acl-muted">Valor</th>
                <th className="text-right p-4 text-xs text-acl-muted">Atleta recebe</th>
                <th className="text-right p-4 text-xs text-acl-muted">Tarifa</th>
                <th className="text-right p-4 text-xs text-acl-muted">Plataforma</th>
                <th className="text-center p-4 text-xs text-acl-muted">Status</th>
                <th className="p-4"><span className="sr-only">Ações</span></th>
              </tr>
            </thead>
            <tbody>
              {vendasFiltradas.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-12 text-center">
                    <p className="text-sm text-acl-muted">Nenhuma venda encontrada.</p>
                  </td>
                </tr>
              ) : (
                vendasFiltradas.map((v) => (
                  <tr key={v.id} className="border-b border-acl-line">
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <Calendar size={14} className="text-acl-muted" />
                        <span className="text-sm text-acl-ink-soft">
                          {new Date(v.dataTransacao).toLocaleDateString("pt-BR")}
                        </span>
                      </div>
                    </td>
                    <td className="p-4 text-sm text-acl-ink">
                      {nomesAtletas[v.atletaId] ?? <code className="text-xs text-acl-muted">{v.atletaId}</code>}
                    </td>
                    <td className="p-4 text-sm text-acl-ink-soft">
                      {v.itemTitulo ?? titulosItens[v.itemAcervoId] ?? <code className="text-xs text-acl-muted">{v.itemAcervoId}</code>}
                    </td>
                    <td className="p-4 text-right">
                      <span className="text-sm text-acl-ink">
                        {v.valorTotal.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                      </span>
                    </td>
                    <td className="p-4 text-right text-sm text-acl-ink-soft">{moeda(v.valorRepasseAtleta)}</td>
                    <td className="p-4 text-right text-sm text-acl-muted">
                      {v.taxaGateway != null ? moeda(v.taxaGateway) : "—"}
                    </td>
                    <td className="p-4 text-right text-sm text-acl-ink">
                      {v.valorLiquidoPlataforma != null
                        ? moeda(v.valorLiquidoPlataforma)
                        : <span className="text-acl-muted">{moeda(v.valorTotal - v.valorRepasseAtleta)}</span>}
                    </td>
                    <td className="p-4 text-center">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm text-xs ${
                        classeStatusFinanceiro(v.status)
                      }`}>
                        {estaPaga(v.status) && <CheckCircle size={12} aria-hidden="true" />}
                        {rotuloStatusFinanceiro(v.status)}
                      </span>
                      {v.erroGateway && (
                        <p className="text-[11px] text-acl-wine mt-1 max-w-[180px] mx-auto">{v.erroGateway}</p>
                      )}
                    </td>
                    <td className="p-4">{acoes(v)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="md:hidden">
          {vendasFiltradas.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-sm text-acl-muted">Nenhuma venda encontrada.</p>
            </div>
          ) : (
            <div className="divide-y divide-acl-line">
              {vendasFiltradas.map((v) => (
                <div key={v.id} className="p-4 space-y-3">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-2">
                      <Calendar size={13} className="text-acl-muted" />
                      <span className="text-xs text-acl-muted">
                        {new Date(v.dataTransacao).toLocaleDateString("pt-BR")}
                      </span>
                    </div>
                    <span className={`px-2 py-1 rounded-sm text-[11px] ${
                      classeStatusFinanceiro(v.status)
                    }`}>
                      {rotuloStatusFinanceiro(v.status)}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <p className="text-xs text-acl-muted">
                      Atleta: {nomesAtletas[v.atletaId] ?? <code>{v.atletaId}</code>}
                    </p>
                    <p className="text-xs text-acl-muted">
                      Item: {v.itemTitulo ?? titulosItens[v.itemAcervoId] ?? <code>{v.itemAcervoId}</code>}
                    </p>
                  </div>

                  {v.erroGateway && <p className="text-xs text-acl-wine">{v.erroGateway}</p>}

                  <div className="pt-2 border-t border-acl-line flex items-end justify-between gap-3">
                    <div>
                      <p className="text-xs text-acl-muted mb-1">Valor total</p>
                      <p className="text-lg font-serif text-acl-gold-text">{moeda(v.valorTotal)}</p>
                      <p className="text-[11px] text-acl-muted">
                        Atleta {moeda(v.valorRepasseAtleta)}
                        {v.taxaGateway != null && <> · tarifa {moeda(v.taxaGateway)}</>}
                        {v.valorLiquidoPlataforma != null && <> · plataforma {moeda(v.valorLiquidoPlataforma)}</>}
                      </p>
                    </div>
                    {acoes(v)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}