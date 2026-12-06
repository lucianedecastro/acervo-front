import { useEffect, useMemo, useState } from "react"
import { Link } from "react-router-dom"
import { licenciamentoService } from "@/services/licenciamentoService"
import { itemAcervoService } from "@/services/itemAcervoService"
import { atletaService } from "@/services/atletaService"
import {
  ProntidaoPagamentos as Prontidao,
  ResultadoSimulacaoDTO,
  SimulacaoLicenciamentoDTO,
  TransacaoLicenciamentoDTO,
} from "@/types/licenciamento"
import { ItemAcervoResponseDTO } from "@/types/itemAcervo"
import ProntidaoPagamentos from "@/components/ProntidaoPagamentos"
import { Calculator, CheckCircle, Copy, ExternalLink, Receipt, RefreshCw, FlaskConical } from "lucide-react"
import { mensagemDeErro } from "@/utils/erroApi"
import { autorizacaoImagemService } from "@/services/autorizacaoImagemService"
import { AutorizacaoImagemItem } from "@/types/autorizacaoImagem"
import { FINALIDADES_USO, ehUsoComercial } from "@/utils/autorizacaoImagem"
import { classeStatusFinanceiro, estaPaga, moeda, rotuloStatusFinanceiro } from "@/utils/statusFinanceiro"

const soDigitos = (v: string) => v.replace(/\D/g, "")

export default function AdminSimulacaoLicenciamento() {
  const [itens, setItens] = useState<ItemAcervoResponseDTO[]>([])
  const [nomesAtletas, setNomesAtletas] = useState<Record<string, string>>({})
  const [prontidao, setProntidao] = useState<Prontidao | null>(null)
  const [autorizacoes, setAutorizacoes] = useState<Record<string, AutorizacaoImagemItem>>({})
  const [itemAcervoId, setItemAcervoId] = useState("")
  const [atletaId, setAtletaId] = useState("")
  const [tipoUso, setTipoUso] = useState("")
  const [prazoMeses, setPrazoMeses] = useState<number>(12)
  const [resultado, setResultado] = useState<ResultadoSimulacaoDTO | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Cobrança
  const [comprador, setComprador] = useState("")
  const [documento, setDocumento] = useState("")
  const [cobrando, setCobrando] = useState(false)
  const [venda, setVenda] = useState<TransacaoLicenciamentoDTO | null>(null)
  const [erroCobranca, setErroCobranca] = useState<string | null>(null)
  const [copiado, setCopiado] = useState(false)

  useEffect(() => {
    Promise.all([
      itemAcervoService.listarAdmin(),
      atletaService.listarTodasAdmin().catch(() => []),
      autorizacaoImagemService.admin.listar().catch(() => []),
    ])
      .then(([lista, atletas, auts]) => {
        setAutorizacoes(Object.fromEntries(auts.map(a => [a.itemId, a])))
        // Só itens oferecidos para licenciamento (memorial e consulta não se vendem).
        setItens(lista.filter(i => i.disponivelParaLicenciamento && i.status === "DISPONIVEL_LICENCIAMENTO"))
        setNomesAtletas(Object.fromEntries(atletas.map(a => [a.id, a.nome])))
      })
      .catch(() => setError("Não foi possível carregar os itens do acervo."))
  }, [])

  const itemEscolhido = useMemo(() => itens.find(i => i.id === itemAcervoId), [itens, itemAcervoId])
  const autorizacaoItem = autorizacoes[itemAcervoId]
  const bloqueioComercial = itemAcervoId && ehUsoComercial(tipoUso) && autorizacaoItem && !autorizacaoItem.usoComercialLiberado
    ? autorizacaoItem.motivoBloqueio ?? "faltam autorizações"
    : null

  function trocarItem(id: string) {
    setItemAcervoId(id)
    const item = itens.find(i => i.id === id)
    setAtletaId(item?.atletasIds?.[0] ?? "")
    setResultado(null)
    setVenda(null)
  }

  async function simular(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setResultado(null)
    setVenda(null)
    if (!itemAcervoId || !atletaId) {
      setError("Selecione um item com atleta vinculada.")
      return
    }
    const payload: SimulacaoLicenciamentoDTO = { itemAcervoId, atletaId, tipoUso, prazoMeses }
    try {
      setLoading(true)
      setResultado(await licenciamentoService.simular(payload))
    } catch (err) {
      setError(mensagemDeErro(err, "Erro ao realizar a simulação."))
    } finally {
      setLoading(false)
    }
  }

  async function gerarCobranca(e: React.FormEvent) {
    e.preventDefault()
    setErroCobranca(null)
    const doc = soDigitos(documento)
    if (doc.length !== 11 && doc.length !== 14) {
      setErroCobranca("Informe um CPF (11 dígitos) ou CNPJ (14 dígitos).")
      return
    }
    try {
      setCobrando(true)
      const nova = await licenciamentoService.efetivar({
        itemAcervoId, atletaId, tipoUso, prazoMeses,
        nomeLicenciado: comprador.trim(),
        documentoIdentificadorLicenciado: doc,
      })
      setVenda(nova)
      if (nova.erroGateway) setErroCobranca(nova.erroGateway)
    } catch (err) {
      setErroCobranca(mensagemDeErro(err, "Não foi possível gerar a cobrança."))
    } finally {
      setCobrando(false)
    }
  }

  async function acaoVenda(acao: (id: string) => Promise<TransacaoLicenciamentoDTO>) {
    if (!venda) return
    setErroCobranca(null)
    try {
      setCobrando(true)
      setVenda(await acao(venda.id))
    } catch (err) {
      setErroCobranca(mensagemDeErro(err, "Não foi possível falar com o Asaas."))
    } finally {
      setCobrando(false)
    }
  }

  async function copiarLink() {
    if (!venda?.linkPagamento) return
    await navigator.clipboard.writeText(venda.linkPagamento)
    setCopiado(true)
    setTimeout(() => setCopiado(false), 2000)
  }

  const sandbox = prontidao?.ambiente === "SANDBOX"
  const podeCobrar = prontidao?.gatewayConfigurado ?? false

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl text-acl-ink flex items-center gap-3 mb-1">
          <Calculator size={24} className="text-acl-gold-text" aria-hidden="true" />
          Simulação e cobrança
        </h1>
        <p className="text-acl-muted text-sm">
          Calcule a divisão e, se estiver tudo certo, gere a cobrança. O repasse da atleta vai direto para a conta dela pelo Asaas.
        </p>
      </div>

      <ProntidaoPagamentos onCarregar={setProntidao} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Formulário */}
        <form onSubmit={simular} className="card-editorial p-6 space-y-5">
          <div>
            <label htmlFor="sim-item" className="block text-xs text-acl-muted mb-1.5">Item do acervo</label>
            <select
              id="sim-item"
              value={itemAcervoId}
              onChange={e => trocarItem(e.target.value)}
              required
              className="w-full border border-acl-line rounded-sm p-2.5 text-sm bg-white focus:outline-none focus:border-acl-gold-deep"
            >
              <option value="">Selecione...</option>
              {itens.map(item => (
                <option key={item.id} value={item.id}>{item.titulo}</option>
              ))}
            </select>
            {itens.length === 0 && (
              <p className="text-xs text-acl-muted mt-1.5">
                Nenhum item oferecido para licenciamento ainda. Marque o item como "Disponível para licenciamento" no acervo
                (exige contrato validado da atleta).
              </p>
            )}
          </div>

          {itemEscolhido && itemEscolhido.atletasIds.length > 1 && (
            <div>
              <label htmlFor="sim-atleta" className="block text-xs text-acl-muted mb-1.5">Atleta que recebe o repasse</label>
              <select
                id="sim-atleta"
                value={atletaId}
                onChange={e => { setAtletaId(e.target.value); setResultado(null); setVenda(null) }}
                className="w-full border border-acl-line rounded-sm p-2.5 text-sm bg-white"
              >
                {itemEscolhido.atletasIds.map(id => (
                  <option key={id} value={id}>{nomesAtletas[id] ?? id}</option>
                ))}
              </select>
              <p className="text-xs text-acl-muted mt-1.5">Itens com várias atletas ainda repassam para uma só.</p>
            </div>
          )}

          <div>
            <label htmlFor="sim-uso" className="block text-xs text-acl-muted mb-1.5">Tipo de uso</label>
            <select
              id="sim-uso"
              value={tipoUso}
              onChange={e => { setTipoUso(e.target.value); setResultado(null); setVenda(null) }}
              required
              className="w-full border border-acl-line rounded-sm p-2.5 text-sm bg-white focus:outline-none focus:border-acl-gold-deep"
            >
              <option value="">Selecione</option>
              {FINALIDADES_USO.map(f => <option key={f.valor} value={f.valor}>{f.rotulo}</option>)}
            </select>
            {bloqueioComercial && (
              <p className="text-xs text-amber-800 mt-1.5">
                Uso comercial bloqueado: {bloqueioComercial.toLowerCase()}. Veja em{" "}
                <Link to="/admin/autorizacoes-imagem" className="underline">Autorizações</Link>.
              </p>
            )}
          </div>

          <div>
            <label htmlFor="sim-prazo" className="block text-xs text-acl-muted mb-1.5">Prazo (meses)</label>
            <input
              id="sim-prazo"
              type="number"
              min={1}
              value={prazoMeses}
              onChange={e => setPrazoMeses(Number(e.target.value))}
              required
              className="w-full border border-acl-line rounded-sm p-2.5 text-sm focus:outline-none focus:border-acl-gold-deep"
            />
          </div>

          <button type="submit" disabled={loading || !!bloqueioComercial} className="btn-primary w-full disabled:opacity-50">
            {loading ? "Calculando..." : "Simular licenciamento"}
          </button>
        </form>

        {/* Resultado + cobrança */}
        <div className="space-y-6">
          {error && (
            <div className="bg-acl-wine/10 border border-acl-wine rounded-sm p-4" role="alert">
              <p className="text-acl-wine text-sm">{error}</p>
            </div>
          )}

          {resultado && (
            <div className="card-editorial p-6 space-y-4">
              <div className="flex items-center gap-2">
                <CheckCircle size={20} className="text-green-600" aria-hidden="true" />
                <h2 className="font-serif text-lg text-acl-ink">{resultado.itemTitulo}</h2>
              </div>

              <dl className="grid grid-cols-2 gap-4">
                <div>
                  <dt className="text-xs text-acl-muted mb-1">Valor da licença</dt>
                  <dd className="text-2xl font-serif text-acl-ink">{moeda(resultado.valorTotal)}</dd>
                </div>
                <div>
                  <dt className="text-xs text-acl-muted mb-1">Repasse da atleta</dt>
                  <dd className="text-2xl font-serif text-acl-gold-text">{moeda(resultado.repasseAtleta)}</dd>
                </div>
                <div>
                  <dt className="text-xs text-acl-muted mb-1">Comissão da plataforma</dt>
                  <dd className="text-lg text-acl-ink-soft">{moeda(resultado.comissaoPlataforma)}</dd>
                </div>
                <div>
                  <dt className="text-xs text-acl-muted mb-1">Atleta</dt>
                  <dd className="text-sm text-acl-ink-soft">{nomesAtletas[atletaId] ?? "—"}</dd>
                </div>
              </dl>
              <p className="text-xs text-acl-muted bg-acl-cream rounded-sm p-3">
                O repasse da atleta é fixo. A tarifa do Asaas sai da comissão da plataforma e aparece em Vendas depois do pagamento.
              </p>
            </div>
          )}

          {resultado && !venda && (
            <form onSubmit={gerarCobranca} className="card-editorial p-6 space-y-4" aria-labelledby="titulo-cobranca">
              <h2 id="titulo-cobranca" className="font-serif text-lg text-acl-ink flex items-center gap-2">
                <Receipt size={18} className="text-acl-gold-text" aria-hidden="true" />
                Gerar cobrança
              </h2>
              <div>
                <label htmlFor="cob-nome" className="block text-xs text-acl-muted mb-1.5">Quem está licenciando (nome ou razão social)</label>
                <input
                  id="cob-nome"
                  value={comprador}
                  onChange={e => setComprador(e.target.value)}
                  required
                  className="w-full border border-acl-line rounded-sm p-2.5 text-sm"
                />
              </div>
              <div>
                <label htmlFor="cob-doc" className="block text-xs text-acl-muted mb-1.5">CPF ou CNPJ</label>
                <input
                  id="cob-doc"
                  value={documento}
                  onChange={e => setDocumento(e.target.value)}
                  required
                  inputMode="numeric"
                  className="w-full border border-acl-line rounded-sm p-2.5 text-sm"
                />
                {sandbox && (
                  <p className="text-xs text-acl-muted mt-1.5">No sandbox use um CPF/CNPJ válido de teste (gerador de CPF serve).</p>
                )}
              </div>
              <button type="submit" disabled={cobrando || !podeCobrar} className="btn-primary w-full disabled:opacity-50">
                {cobrando ? "Gerando..." : sandbox ? "Gerar cobrança de teste" : "Gerar cobrança"}
              </button>
              {!podeCobrar && (
                <p className="text-xs text-amber-800">Configure a chave do Asaas no servidor para gerar cobranças.</p>
              )}
              {erroCobranca && <p className="text-sm text-acl-wine" role="alert">{erroCobranca}</p>}
            </form>
          )}

          {venda && (
            <div className="card-editorial p-6 space-y-4" aria-live="polite">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-serif text-lg text-acl-ink">Cobrança</h2>
                <span className={`px-2.5 py-1 rounded-sm text-xs ${classeStatusFinanceiro(venda.status)}`}>
                  {rotuloStatusFinanceiro(venda.status)}
                </span>
              </div>

              {venda.linkPagamento ? (
                <div className="space-y-2">
                  <p className="text-xs text-acl-muted">Envie este link para quem está licenciando. Lá ela escolhe Pix, boleto ou cartão.</p>
                  <div className="flex flex-wrap gap-2">
                    <a href={venda.linkPagamento} target="_blank" rel="noopener noreferrer"
                       className="px-4 py-2 bg-white border border-acl-line rounded-sm text-sm flex items-center gap-2">
                      <ExternalLink size={15} aria-hidden="true" /> Abrir fatura
                    </a>
                    <button type="button" onClick={copiarLink}
                            className="px-4 py-2 bg-white border border-acl-line rounded-sm text-sm flex items-center gap-2">
                      <Copy size={15} aria-hidden="true" /> {copiado ? "Copiado!" : "Copiar link"}
                    </button>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-acl-wine">{venda.erroGateway ?? "A cobrança não foi criada no Asaas."}</p>
              )}

              {estaPaga(venda.status) && (
                <dl className="grid grid-cols-3 gap-3 text-sm bg-acl-cream rounded-sm p-3">
                  <div><dt className="text-xs text-acl-muted">Atleta recebe</dt><dd className="text-acl-gold-text">{moeda(venda.valorRepasseAtleta)}</dd></div>
                  <div><dt className="text-xs text-acl-muted">Tarifa Asaas</dt><dd>{moeda(venda.taxaGateway)}</dd></div>
                  <div><dt className="text-xs text-acl-muted">Plataforma fica</dt><dd>{moeda(venda.valorLiquidoPlataforma)}</dd></div>
                </dl>
              )}

              {venda.linkPagamento && !estaPaga(venda.status) && (
                <div className="flex flex-wrap gap-2">
                  <button type="button" disabled={cobrando} onClick={() => acaoVenda(licenciamentoService.sincronizar)}
                          className="px-4 py-2 bg-white border border-acl-line rounded-sm text-sm flex items-center gap-2 disabled:opacity-50">
                    <RefreshCw size={15} aria-hidden="true" /> Atualizar status
                  </button>
                  {sandbox && (
                    <button type="button" disabled={cobrando} onClick={() => acaoVenda(licenciamentoService.simularPagamento)}
                            className="btn-primary text-sm flex items-center gap-2 disabled:opacity-50">
                      <FlaskConical size={15} aria-hidden="true" /> Simular pagamento (teste)
                    </button>
                  )}
                </div>
              )}

              {erroCobranca && venda.linkPagamento && <p className="text-sm text-acl-wine" role="alert">{erroCobranca}</p>}
              <Link to="/admin/licenciamentos" className="text-xs underline text-acl-gold-text">Ver todas as vendas</Link>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
