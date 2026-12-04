import { useEffect, useMemo, useState } from "react"
import { licenciamentoService } from "@/services/licenciamentoService"
import { atletaService } from "@/services/atletaService"
import { itemAcervoService } from "@/services/itemAcervoService"
import { ExtratoLicenciamentoDTO } from "@/types/licenciamento"
import SeletorAtleta, { OpcaoAtleta } from "@/components/SeletorAtleta"
import { mensagemDeErro } from "@/utils/erroApi"
import { FileText } from "lucide-react"

const moeda = (valor: number) =>
  valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })

export default function AdminExtratoAtleta() {
  const [atletas, setAtletas] = useState<OpcaoAtleta[]>([])
  const [titulosItens, setTitulosItens] = useState<Record<string, string>>({})
  const [atletaId, setAtletaId] = useState("")
  const [extrato, setExtrato] = useState<ExtratoLicenciamentoDTO | null>(null)
  const [carregandoLista, setCarregandoLista] = useState(true)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    Promise.all([
      atletaService.listarTodasAdmin(),
      // Títulos dos itens são só para exibição: se falhar, mostra o ID.
      itemAcervoService.listarAdmin().catch(() => []),
    ])
      .then(([listaAtletas, itens]) => {
        setAtletas(listaAtletas.map(a => ({ id: a.id, nome: a.nome })))
        setTitulosItens(Object.fromEntries(itens.map(i => [i.id, i.titulo])))
      })
      .catch(err => {
        console.error("Erro ao carregar atletas:", err)
        setError("Não foi possível carregar a lista de atletas.")
      })
      .finally(() => setCarregandoLista(false))
  }, [])

  useEffect(() => {
    if (!atletaId) {
      setExtrato(null)
      return
    }
    let cancelado = false
    setLoading(true)
    setError(null)
    licenciamentoService
      .buscarExtratoConsolidado(atletaId)
      .then(data => { if (!cancelado) setExtrato(data) })
      .catch(err => {
        if (cancelado) return
        console.error("Erro ao buscar extrato administrativo:", err)
        setError(mensagemDeErro(err, "Não foi possível carregar o extrato desta atleta."))
        setExtrato(null)
      })
      .finally(() => { if (!cancelado) setLoading(false) })
    return () => { cancelado = true }
  }, [atletaId])

  const volumeBruto = useMemo(
    () => extrato?.transacoes.reduce((acc, t) => acc + t.valorTotal, 0) ?? 0,
    [extrato]
  )

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl text-acl-ink flex items-center gap-3 mb-1">
          <FileText size={24} className="text-acl-gold-text" />
          Auditoria de extratos
        </h1>
        <p className="text-acl-muted text-sm">
          Repasses já pagos a cada atleta.
        </p>
      </div>

      {/* Escolha da atleta */}
      <div className="card-editorial p-5">
        {carregandoLista ? (
          <p className="text-sm text-acl-muted">Carregando atletas...</p>
        ) : (
          <SeletorAtleta atletas={atletas} value={atletaId} onChange={setAtletaId} />
        )}
      </div>

      {error && (
        <div className="bg-acl-wine/10 border border-acl-wine rounded-sm p-3" role="alert">
          <p className="text-acl-wine text-sm">{error}</p>
        </div>
      )}

      {loading && <p className="text-sm text-acl-muted" role="status">Consultando extrato...</p>}

      {extrato && !loading && (
        <div className="card-editorial p-6 space-y-6">
          <h2 className="font-serif text-xl text-acl-ink pb-4 border-b border-acl-line">
            {extrato.nomeAtleta}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-acl-cream rounded-sm p-5">
              <p className="text-xs text-acl-muted mb-2">Repasse recebido (vendas pagas)</p>
              <p className="text-2xl font-serif text-acl-gold-text">{moeda(extrato.saldoTotal)}</p>
            </div>

            <div className="bg-acl-cream rounded-sm p-5">
              <p className="text-xs text-acl-muted mb-2">Volume bruto pago</p>
              <p className="text-2xl font-serif text-acl-ink">{moeda(volumeBruto)}</p>
            </div>
          </div>

          {extrato.transacoes.length === 0 ? (
            <p className="text-sm text-acl-muted">Nenhum licenciamento pago para esta atleta ainda.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <caption className="sr-only">Licenciamentos pagos da atleta</caption>
                <thead>
                  <tr className="border-b border-acl-line">
                    <th scope="col" className="text-left p-3 text-xs text-acl-muted">Data</th>
                    <th scope="col" className="text-left p-3 text-xs text-acl-muted">Item</th>
                    <th scope="col" className="text-left p-3 text-xs text-acl-muted">Licença</th>
                    <th scope="col" className="text-right p-3 text-xs text-acl-muted">Valor</th>
                    <th scope="col" className="text-right p-3 text-xs text-acl-muted">Repasse</th>
                  </tr>
                </thead>
                <tbody>
                  {extrato.transacoes.map(t => (
                    <tr key={t.id} className="border-b border-acl-line">
                      <td className="p-3 text-sm text-acl-ink-soft">
                        {new Date(t.dataTransacao).toLocaleDateString("pt-BR")}
                      </td>
                      <td className="p-3 text-sm text-acl-ink">
                        {t.itemTitulo ?? titulosItens[t.itemAcervoId] ?? <code className="text-xs text-acl-muted">{t.itemAcervoId}</code>}
                      </td>
                      <td className="p-3 text-sm text-acl-ink-soft">{t.tipoLicenca || "—"}</td>
                      <td className="p-3 text-right text-sm text-acl-ink">{moeda(t.valorTotal)}</td>
                      <td className="p-3 text-right text-sm text-green-700">{moeda(t.valorRepasseAtleta)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
