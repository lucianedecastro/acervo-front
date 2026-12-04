import { useEffect, useState } from "react"
import { licenciamentoService } from "@/services/licenciamentoService"
import { atletaService } from "@/services/atletaService"
import { itemAcervoService } from "@/services/itemAcervoService"
import SeletorAtleta, { OpcaoAtleta } from "@/components/SeletorAtleta"
import { TransacaoLicenciamentoDTO } from "@/types/licenciamento"
import { DollarSign, Search, Calendar, CheckCircle, X } from "lucide-react"
import {
  STATUS_FINANCEIRO,
  classeStatusFinanceiro,
  estaPaga,
  rotuloStatusFinanceiro,
} from "@/utils/statusFinanceiro"


export default function AdminVendas() {
  const [vendas, setVendas] = useState<TransacaoLicenciamentoDTO[]>([])
  const [vendasFiltradas, setVendasFiltradas] = useState<TransacaoLicenciamentoDTO[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [atletas, setAtletas] = useState<OpcaoAtleta[]>([])
  const [nomesAtletas, setNomesAtletas] = useState<Record<string, string>>({})
  const [titulosItens, setTitulosItens] = useState<Record<string, string>>({})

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
  const totalVendas = vendasFiltradas
    .filter(v => estaPaga(v.status))
    .reduce((acc, v) => acc + v.valorTotal, 0)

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
          Só vendas pagas · {vendasFiltradas.length} transação(ões) na lista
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
                <th className="text-center p-4 text-xs text-acl-muted">Status</th>
              </tr>
            </thead>
            <tbody>
              {vendasFiltradas.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-12 text-center">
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
                    <td className="p-4 text-center">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm text-xs ${
                        classeStatusFinanceiro(v.status)
                      }`}>
                        {estaPaga(v.status) && <CheckCircle size={12} aria-hidden="true" />}
                        {rotuloStatusFinanceiro(v.status)}
                      </span>
                    </td>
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

                  <div className="pt-2 border-t border-acl-line">
                    <p className="text-xs text-acl-muted mb-1">Valor total</p>
                    <p className="text-lg font-serif text-acl-gold-text">
                      {v.valorTotal.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                    </p>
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