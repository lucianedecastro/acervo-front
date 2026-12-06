import { useEffect, useMemo, useState } from "react"
import { Link } from "react-router-dom"
import { ChevronDown, ChevronUp, ExternalLink, Inbox, RefreshCw } from "lucide-react"
import { licenciamentoService } from "@/services/licenciamentoService"
import { PedidoLicenciamentoAdmin, ProntidaoPagamentos, TIPO_USO_LABEL, TipoUsoPedido } from "@/types/licenciamento"
import { mensagemDeErro } from "@/utils/erroApi"
import { rotuloStatusFinanceiro } from "@/utils/statusFinanceiro"

const STATUS_LABEL: Record<string, string> = {
  SOLICITADO: "Novo pedido",
  AGUARDANDO_PAGAMENTO: "Aguardando pagamento",
  APROVADO: "Pago e entregue",
  NEGADO: "Negado",
  CANCELADO: "Cancelado",
  EM_ANALISE_JURIDICA: "Em análise jurídica",
  FINALIZADO: "Encerrado",
  PENDENTE: "Registro antigo",
}

const STATUS_CLASSE: Record<string, string> = {
  SOLICITADO: "bg-acl-gold/15 text-acl-gold-text",
  AGUARDANDO_PAGAMENTO: "bg-amber-50 text-amber-800",
  APROVADO: "bg-green-50 text-green-700",
  NEGADO: "bg-acl-wine/10 text-acl-wine",
  CANCELADO: "bg-acl-line/60 text-acl-muted",
}

const moeda = (v: number | null) =>
  v == null ? "—" : v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
const dataHora = (iso: string | null) =>
  iso ? new Date(iso).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" }) : "—"
const campo =
  "w-full px-3 py-2 border border-acl-line rounded-sm text-sm focus:outline-none focus:border-acl-gold-deep"

function Detalhe({
  pedido,
  sandbox,
  onAtualizado,
}: {
  pedido: PedidoLicenciamentoAdmin
  sandbox: boolean
  onAtualizado: (p: PedidoLicenciamentoAdmin) => void
}) {
  const [valor, setValor] = useState("")
  const [prazo, setPrazo] = useState("12")
  const [motivo, setMotivo] = useState("")
  const [negando, setNegando] = useState(false)
  const [ocupado, setOcupado] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const [ok, setOk] = useState<string | null>(null)

  async function executar(acao: () => Promise<PedidoLicenciamentoAdmin | void>, sucesso: string) {
    setOcupado(true)
    setErro(null)
    setOk(null)
    try {
      const novo = await acao()
      if (novo) onAtualizado(novo)
      setOk(sucesso)
    } catch (e) {
      setErro(mensagemDeErro(e, "Não foi possível concluir a ação."))
    } finally {
      setOcupado(false)
    }
  }

  const valorNumero = Number(valor.replace(",", "."))
  const valorOk = Number.isFinite(valorNumero) && valorNumero >= 5

  return (
    <div className="px-4 pb-5 pt-2 space-y-4 bg-acl-paper/40 text-sm">
      <dl className="grid sm:grid-cols-2 gap-x-6 gap-y-2">
        <div><dt className="text-xs text-acl-muted">E-mail</dt><dd className="break-all">{pedido.emailLicenciado ?? "—"}</dd></div>
        <div><dt className="text-xs text-acl-muted">CPF/CNPJ</dt><dd>{pedido.documentoLicenciado ?? "—"}</dd></div>
        <div><dt className="text-xs text-acl-muted">Telefone</dt><dd>{pedido.telefoneLicenciado ?? "—"}</dd></div>
        <div><dt className="text-xs text-acl-muted">Atleta (recebe o repasse)</dt><dd>{pedido.atletaNome ?? "—"}</dd></div>
        <div className="sm:col-span-2">
          <dt className="text-xs text-acl-muted">Como pretende usar</dt>
          <dd className="whitespace-pre-line">{pedido.descricaoUso ?? "—"}</dd>
        </div>
        {pedido.itemAcervoId && (
          <div className="sm:col-span-2">
            <Link to={`/acervo/item/${pedido.itemAcervoId}`} target="_blank"
              className="inline-flex items-center gap-1 text-xs text-acl-gold-text underline">
              Ver o item no site <ExternalLink size={12} aria-hidden="true" />
            </Link>
          </div>
        )}
      </dl>

      {pedido.status === "SOLICITADO" && !negando && (
        <div className="space-y-3 border-t border-acl-line pt-4">
          <p className="text-xs text-acl-muted">
            Ao aprovar, o sistema cria a cobrança no Asaas (com o repasse da atleta) e envia o link de pagamento para
            quem pediu. Quando o pagamento cair, o original é entregue por e-mail automaticamente.
          </p>
          <div className="grid sm:grid-cols-3 gap-3 items-end">
            <div>
              <label htmlFor={`valor-${pedido.id}`} className="block text-xs mb-1">Valor (R$) *</label>
              <input id={`valor-${pedido.id}`} inputMode="decimal" value={valor} onChange={(e) => setValor(e.target.value)}
                className={campo} placeholder="150,00" />
            </div>
            <div>
              <label htmlFor={`prazo-${pedido.id}`} className="block text-xs mb-1">Prazo da licença (meses)</label>
              <input id={`prazo-${pedido.id}`} type="number" min={1} value={prazo} onChange={(e) => setPrazo(e.target.value)}
                className={campo} placeholder="Sem prazo" />
            </div>
            <div className="flex gap-2">
              <button disabled={ocupado || !valorOk}
                onClick={() => executar(() => licenciamentoService.aprovarPedido(pedido.id, valorNumero,
                  prazo ? Number(prazo) : undefined), "Aprovado. O link de pagamento foi enviado por e-mail.")}
                className="flex-1 bg-acl-ink text-acl-cream px-4 py-2 text-sm hover:bg-acl-gold-deep hover:text-acl-ink disabled:opacity-50">
                {ocupado ? "Gerando cobrança..." : "Aprovar"}
              </button>
              <button disabled={ocupado} onClick={() => setNegando(true)}
                className="px-4 py-2 text-sm border border-acl-line hover:border-acl-wine hover:text-acl-wine">
                Negar
              </button>
            </div>
          </div>
          {valor && !valorOk && <p className="text-xs text-acl-wine">O valor mínimo do Asaas é R$ 5,00.</p>}
        </div>
      )}

      {pedido.status === "SOLICITADO" && negando && (
        <div className="space-y-3 border-t border-acl-line pt-4">
          <label htmlFor={`motivo-${pedido.id}`} className="block text-xs">
            Motivo (vai no e-mail para quem pediu; opcional)
          </label>
          <textarea id={`motivo-${pedido.id}`} rows={3} maxLength={1000} value={motivo}
            onChange={(e) => setMotivo(e.target.value)} className={campo} />
          <div className="flex gap-2">
            <button disabled={ocupado}
              onClick={() => executar(() => licenciamentoService.negarPedido(pedido.id, motivo), "Pedido negado e e-mail enviado.")}
              className="bg-acl-wine text-white px-4 py-2 text-sm disabled:opacity-50">
              Confirmar negativa
            </button>
            <button onClick={() => setNegando(false)} className="px-4 py-2 text-sm border border-acl-line">Voltar</button>
          </div>
        </div>
      )}

      {pedido.transacaoId && (
        <div className="space-y-2 border-t border-acl-line pt-4">
          <p>
            Cobrança: <strong>{moeda(pedido.valor)}</strong>
            {pedido.prazoMeses ? `, licença de ${pedido.prazoMeses} meses` : ", sem prazo"} ·{" "}
            {pedido.statusFinanceiro ? rotuloStatusFinanceiro(pedido.statusFinanceiro) : "—"}
          </p>
          {pedido.linkPagamento && (
            <a href={pedido.linkPagamento} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs text-acl-gold-text underline">
              Link de pagamento enviado <ExternalLink size={12} aria-hidden="true" />
            </a>
          )}
          {pedido.erroGateway && <p className="text-xs text-acl-wine">Asaas: {pedido.erroGateway}</p>}
          {pedido.status === "AGUARDANDO_PAGAMENTO" && (
            <div className="flex flex-wrap gap-2">
              <button disabled={ocupado}
                onClick={() => executar(async () => {
                  await licenciamentoService.sincronizar(pedido.transacaoId!)
                  return (await licenciamentoService.listarPedidos()).find((p) => p.id === pedido.id)
                }, "Status conferido no Asaas.")}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs border border-acl-line hover:border-acl-ink">
                <RefreshCw size={12} aria-hidden="true" /> Conferir pagamento no Asaas
              </button>
              {sandbox && (
                <button disabled={ocupado}
                  onClick={() => executar(async () => {
                    await licenciamentoService.simularPagamento(pedido.transacaoId!)
                    return (await licenciamentoService.listarPedidos()).find((p) => p.id === pedido.id)
                  }, "Pagamento simulado. O e-mail com o download foi enviado.")}
                  className="px-3 py-1.5 text-xs border border-acl-gold-deep text-acl-gold-text hover:bg-acl-gold/10">
                  Simular pagamento (sandbox)
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {pedido.status === "APROVADO" && (
        <div className="space-y-2 border-t border-acl-line pt-4">
          <p>Pago em {dataHora(pedido.pagamentoConfirmadoEm)}.</p>
          <p className="text-xs text-acl-muted">
            Link de download enviado em {dataHora(pedido.linkDownloadEnviadoEm)}, vale até{" "}
            {dataHora(pedido.downloadExpiraEm)} · aberto {pedido.downloadsRealizados ?? 0} vez(es).
          </p>
          <p className="text-xs text-acl-muted">
            Selo na blockchain: {pedido.blockchainTxId ? <span className="break-all">{pedido.blockchainTxId}</span> : "pendente"}
          </p>
          <button disabled={ocupado}
            onClick={() => executar(() => licenciamentoService.reenviarDownload(pedido.id), "Novo link enviado por e-mail.")}
            className="px-3 py-1.5 text-xs border border-acl-line hover:border-acl-ink">
            Enviar novo link de download
          </button>
        </div>
      )}

      {pedido.status === "NEGADO" && pedido.motivoNegativa && (
        <p className="border-t border-acl-line pt-4 text-xs text-acl-muted">Motivo: {pedido.motivoNegativa}</p>
      )}

      {erro && <p role="alert" className="text-sm text-acl-wine">{erro}</p>}
      {ok && <p role="status" className="text-sm text-green-700">{ok}</p>}
    </div>
  )
}

export default function AdminPedidosLicenciamento() {
  const [pedidos, setPedidos] = useState<PedidoLicenciamentoAdmin[]>([])
  const [prontidao, setProntidao] = useState<ProntidaoPagamentos | null>(null)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState<string | null>(null)
  const [filtro, setFiltro] = useState("ABERTOS")
  const [aberto, setAberto] = useState<string | null>(null)

  useEffect(() => {
    Promise.all([licenciamentoService.listarPedidos(), licenciamentoService.prontidao().catch(() => null)])
      .then(([lista, p]) => {
        setPedidos(lista)
        setProntidao(p)
      })
      .catch((e) => setErro(mensagemDeErro(e, "Não foi possível carregar os pedidos.")))
      .finally(() => setCarregando(false))
  }, [])

  const visiveis = useMemo(
    () =>
      pedidos.filter((p) =>
        filtro === "TODOS" ? true
          : filtro === "ABERTOS" ? p.status === "SOLICITADO" || p.status === "AGUARDANDO_PAGAMENTO"
          : p.status === filtro),
    [pedidos, filtro]
  )
  const novos = pedidos.filter((p) => p.status === "SOLICITADO").length

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="font-serif text-2xl text-acl-ink">Pedidos de licenciamento</h1>
        <p className="text-sm text-acl-muted">
          Pedidos feitos no site pelo botão "Solicitar original". Você aprova com um valor, a pessoa paga pelo link
          do e-mail e recebe o original automaticamente.
          {novos > 0 && <strong className="text-acl-ink"> {novos} novo(s) para analisar.</strong>}
        </p>
        {prontidao && !prontidao.gatewayConfigurado && (
          <p className="text-sm text-acl-wine">O Asaas não está configurado: dá para ver os pedidos, mas não aprovar.</p>
        )}
      </header>

      <div className="flex flex-wrap items-center gap-2">
        <label htmlFor="filtro-pedidos" className="text-xs text-acl-muted">Mostrar</label>
        <select id="filtro-pedidos" value={filtro} onChange={(e) => setFiltro(e.target.value)}
          className="px-3 py-1.5 border border-acl-line text-sm bg-white">
          <option value="ABERTOS">Em andamento</option>
          <option value="SOLICITADO">Novos</option>
          <option value="AGUARDANDO_PAGAMENTO">Aguardando pagamento</option>
          <option value="APROVADO">Pagos e entregues</option>
          <option value="NEGADO">Negados</option>
          <option value="TODOS">Todos</option>
        </select>
      </div>

      {carregando && <p className="text-sm text-acl-muted">Carregando...</p>}
      {erro && <p role="alert" className="text-sm text-acl-wine">{erro}</p>}

      {!carregando && !erro && visiveis.length === 0 && (
        <div className="flex items-center gap-3 border border-dashed border-acl-line p-6 text-sm text-acl-muted">
          <Inbox size={18} aria-hidden="true" /> Nenhum pedido aqui.
        </div>
      )}

      <ul className="border border-acl-line divide-y divide-acl-line bg-white">
        {visiveis.map((p) => (
          <li key={p.id}>
            <button
              onClick={() => setAberto(aberto === p.id ? null : p.id)}
              aria-expanded={aberto === p.id}
              className="w-full flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 px-4 py-3 text-left hover:bg-acl-paper/40"
            >
              <span className={`shrink-0 text-[11px] px-2 py-0.5 rounded-sm ${STATUS_CLASSE[p.status] ?? "bg-acl-line/60 text-acl-muted"}`}>
                {STATUS_LABEL[p.status] ?? p.status}
              </span>
              <span className="flex-1 min-w-0">
                <span className="block text-sm text-acl-ink truncate">{p.itemTitulo ?? "Item removido"}</span>
                <span className="block text-xs text-acl-muted truncate">
                  {p.nomeLicenciado ?? "—"} · {TIPO_USO_LABEL[p.tipoUso as TipoUsoPedido]?.split(" (")[0] ?? p.tipoUso ?? "—"}
                  {p.origem !== "PEDIDO_SITE" && " · registrado pela curadoria"}
                </span>
              </span>
              <span className="text-xs text-acl-muted shrink-0">{dataHora(p.criadoEm)}</span>
              {aberto === p.id ? <ChevronUp size={16} aria-hidden="true" /> : <ChevronDown size={16} aria-hidden="true" />}
            </button>
            {aberto === p.id && (
              <Detalhe
                pedido={p}
                sandbox={prontidao?.ambiente === "SANDBOX"}
                onAtualizado={(novo) => setPedidos((lista) => lista.map((x) => (x.id === novo.id ? novo : x)))}
              />
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
