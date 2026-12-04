import { useEffect, useMemo, useState } from "react"
import { Link } from "react-router-dom"
import { licenciamentoService } from "@/services/licenciamentoService"
import { ContaRecebimento, SubcontaPagamentoDTO } from "@/types/licenciamento"
import ProntidaoPagamentos from "@/components/ProntidaoPagamentos"
import { mensagemDeErro } from "@/utils/erroApi"
import { CheckCircle, Circle, ChevronDown, ChevronUp, Search, Wallet, Info } from "lucide-react"

const semAcento = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

const SUBCONTA_VAZIA: SubcontaPagamentoDTO = {
  celular: "", dataNascimento: "", cep: "", endereco: "", numeroEndereco: "", bairro: "", rendaMensal: 0,
}

/** O que falta para a atleta receber pelo Asaas, na ordem em que se resolve. */
function pendencias(c: ContaRecebimento) {
  const falta: string[] = []
  if (!c.identidadeVerificada) falta.push("identidade")
  if (!c.contratoValidado) falta.push("contrato")
  if (!c.walletId) falta.push("conta Asaas")
  return falta
}

function Marca({ ok, texto }: { ok: boolean; texto: string }) {
  return (
    <span className={`inline-flex items-center gap-1 text-xs ${ok ? "text-green-700" : "text-acl-muted"}`}>
      {ok ? <CheckCircle size={13} aria-hidden="true" /> : <Circle size={13} aria-hidden="true" />}
      {texto}
    </span>
  )
}

/* =====================================================
   PAINEL DE UMA ATLETA
   ===================================================== */

function PainelConta({ conta, onAtualizada }: { conta: ContaRecebimento; onAtualizada: (c: ContaRecebimento) => void }) {
  const [walletId, setWalletId] = useState(conta.walletId ?? "")
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const [ok, setOk] = useState<string | null>(null)
  const [mostrarSubconta, setMostrarSubconta] = useState(false)
  const [sub, setSub] = useState<SubcontaPagamentoDTO>(SUBCONTA_VAZIA)

  async function executar(acao: () => Promise<ContaRecebimento>, sucesso: string) {
    setSalvando(true)
    setErro(null)
    setOk(null)
    try {
      const nova = await acao()
      // O endpoint de escrita não recalcula a contagem de itens; mantém a da lista.
      onAtualizada({ ...nova, itensParaLicenciamento: conta.itensParaLicenciamento })
      setWalletId(nova.walletId ?? "")
      setOk(sucesso)
    } catch (err) {
      setErro(mensagemDeErro(err, "Não foi possível salvar a conta de recebimento."))
    } finally {
      setSalvando(false)
    }
  }

  const walletValido = UUID.test(walletId.trim())
  const campo = "w-full px-3 py-2 border border-acl-line rounded-sm text-sm focus:outline-none focus:border-acl-gold-deep"

  return (
    <div className="px-4 pb-5 pt-1 space-y-5 bg-acl-paper/40">
      <div className="space-y-2">
        <label htmlFor={`wallet-${conta.atletaId}`} className="block text-sm text-acl-ink">
          walletId da conta Asaas da atleta
        </label>
        <p className="text-xs text-acl-muted">
          Fica na conta Asaas dela, em Minha Conta &gt; Integrações. É para onde o Asaas manda o repasse de cada venda.
        </p>
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            id={`wallet-${conta.atletaId}`}
            value={walletId}
            onChange={e => setWalletId(e.target.value)}
            placeholder="00000000-0000-0000-0000-000000000000"
            className={`${campo} font-mono`}
          />
          <button
            type="button"
            disabled={salvando || !walletValido || walletId.trim() === (conta.walletId ?? "")}
            onClick={() => executar(() => licenciamentoService.definirWallet(conta.atletaId, walletId.trim()), "Conta vinculada.")}
            className="btn-primary whitespace-nowrap disabled:opacity-50"
          >
            Vincular
          </button>
          {conta.walletId && (
            <button
              type="button"
              disabled={salvando}
              onClick={() => executar(() => licenciamentoService.definirWallet(conta.atletaId, ""), "Conta desvinculada.")}
              className="px-4 py-2 text-sm text-acl-wine border border-acl-line rounded-sm hover:bg-acl-wine/5 disabled:opacity-50"
            >
              Desvincular
            </button>
          )}
        </div>
        {walletId.trim() !== "" && !walletValido && (
          <p className="text-xs text-amber-800">O walletId tem o formato 8-4-4-4-12 (letras e números).</p>
        )}
      </div>

      {!conta.walletId && (
        <div className="border-t border-acl-line pt-4 space-y-3">
          <button
            type="button"
            onClick={() => setMostrarSubconta(v => !v)}
            className="text-sm text-acl-ink-soft hover:text-acl-gold-text flex items-center gap-1"
            aria-expanded={mostrarSubconta}
          >
            {mostrarSubconta ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            Ou criar uma subconta Asaas para ela
          </button>
          {mostrarSubconta && (
            <div className="space-y-3">
              <p className="text-xs text-acl-muted flex gap-2">
                <Info size={14} className="shrink-0 mt-0.5" aria-hidden="true" />
                Só funciona se a conta Asaas da plataforma for de CNPJ e a identidade da atleta já estiver verificada.
                Nome, e-mail e CPF vêm do cadastro dela.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input className={campo} placeholder="Celular com DDD" value={sub.celular}
                  onChange={e => setSub({ ...sub, celular: e.target.value.replace(/\D/g, "") })} aria-label="Celular" />
                <input className={campo} type="date" value={sub.dataNascimento}
                  onChange={e => setSub({ ...sub, dataNascimento: e.target.value })} aria-label="Data de nascimento" />
                <input className={campo} placeholder="CEP" value={sub.cep}
                  onChange={e => setSub({ ...sub, cep: e.target.value.replace(/\D/g, "") })} aria-label="CEP" />
                <input className={campo} placeholder="Bairro" value={sub.bairro}
                  onChange={e => setSub({ ...sub, bairro: e.target.value })} aria-label="Bairro" />
                <input className={campo} placeholder="Endereço" value={sub.endereco}
                  onChange={e => setSub({ ...sub, endereco: e.target.value })} aria-label="Endereço" />
                <input className={campo} placeholder="Número" value={sub.numeroEndereco}
                  onChange={e => setSub({ ...sub, numeroEndereco: e.target.value })} aria-label="Número" />
                <input className={campo} type="number" min={0} step="0.01" placeholder="Renda mensal (R$)"
                  value={sub.rendaMensal || ""} onChange={e => setSub({ ...sub, rendaMensal: Number(e.target.value) })}
                  aria-label="Renda mensal" />
              </div>
              <button
                type="button"
                disabled={salvando || !conta.identidadeVerificada || !sub.celular || !sub.cep || !sub.endereco
                  || !sub.numeroEndereco || !sub.bairro || !sub.rendaMensal}
                onClick={() => executar(() => licenciamentoService.criarSubconta(conta.atletaId, sub), "Subconta criada e vinculada.")}
                className="btn-primary disabled:opacity-50"
              >
                Criar subconta
              </button>
            </div>
          )}
        </div>
      )}

      {erro && <p role="alert" className="text-sm text-acl-wine">{erro}</p>}
      {ok && <p role="status" className="text-sm text-green-700">{ok}</p>}
    </div>
  )
}

/* =====================================================
   PÁGINA
   ===================================================== */

export default function AdminRecebimentos() {
  const [contas, setContas] = useState<ContaRecebimento[]>([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState<string | null>(null)
  const [busca, setBusca] = useState("")
  const [todas, setTodas] = useState(false)
  const [aberta, setAberta] = useState<string | null>(null)

  useEffect(() => {
    licenciamentoService.listarRecebimentos()
      .then(setContas)
      .catch(err => setErro(mensagemDeErro(err, "Não foi possível carregar as contas de recebimento.")))
      .finally(() => setCarregando(false))
  }, [])

  // Quem licencia aparece primeiro; o memorial (sem itens à venda) só com "mostrar todas".
  const visiveis = useMemo(() => {
    const termo = semAcento(busca.trim())
    return contas
      .filter(c => todas || c.itensParaLicenciamento > 0 || c.walletId)
      .filter(c => !termo || semAcento(c.nome).includes(termo))
      .sort((a, b) => Number(b.prontaParaReceber) - Number(a.prontaParaReceber)
        || b.itensParaLicenciamento - a.itensParaLicenciamento
        || a.nome.localeCompare(b.nome, "pt-BR"))
  }, [contas, busca, todas])

  const prontas = contas.filter(c => c.prontaParaReceber).length
  const comItens = contas.filter(c => c.itensParaLicenciamento > 0)
  const comItensSemConta = comItens.filter(c => !c.prontaParaReceber).length

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl text-acl-ink mb-1">Recebimentos</h1>
        <p className="text-acl-muted text-sm">
          Para vender, a atleta precisa de identidade verificada, contrato validado e uma conta Asaas para receber o repasse.
          Atletas do memorial, sem itens à venda, não precisam de nada disso.
        </p>
      </div>

      <ProntidaoPagamentos />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="card-editorial p-4">
          <p className="text-xs text-acl-muted">Prontas para receber</p>
          <p className="text-2xl font-serif text-acl-ink">{prontas}</p>
        </div>
        <div className="card-editorial p-4">
          <p className="text-xs text-acl-muted">Com itens para licenciar</p>
          <p className="text-2xl font-serif text-acl-ink">{comItens.length}</p>
        </div>
        <div className="card-editorial p-4">
          <p className="text-xs text-acl-muted">Com itens, mas ainda sem poder receber</p>
          <p className={`text-2xl font-serif ${comItensSemConta > 0 ? "text-amber-800" : "text-acl-ink"}`}>{comItensSemConta}</p>
        </div>
      </div>

      <div className="card-editorial p-4 flex flex-col sm:flex-row gap-3 sm:items-center">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-acl-muted" aria-hidden="true" />
          <input
            value={busca}
            onChange={e => setBusca(e.target.value)}
            placeholder="Buscar atleta pelo nome"
            aria-label="Buscar atleta"
            className="w-full pl-9 pr-3 py-2 border border-acl-line rounded-sm text-sm focus:outline-none focus:border-acl-gold-deep"
          />
        </div>
        <label className="flex items-center gap-2 text-sm text-acl-ink-soft">
          <input type="checkbox" checked={todas} onChange={e => setTodas(e.target.checked)} />
          Mostrar todas as atletas
        </label>
      </div>

      <div className="card-editorial overflow-hidden">
        {carregando ? (
          <p className="p-8 text-center text-sm text-acl-muted">Carregando...</p>
        ) : erro ? (
          <p className="p-8 text-center text-sm text-acl-wine">{erro}</p>
        ) : visiveis.length === 0 ? (
          <div className="p-8 text-center space-y-1">
            <p className="text-sm text-acl-muted">Nenhuma atleta com itens para licenciar ainda.</p>
            <p className="text-xs text-acl-muted">
              Um item entra aqui quando é oferecido para licenciamento (exige <Link to="/admin/contratos" className="underline">contrato validado</Link>).
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-acl-line">
            {visiveis.map(c => {
              const falta = pendencias(c)
              const expandida = aberta === c.atletaId
              return (
                <li key={c.atletaId}>
                  <button
                    type="button"
                    onClick={() => setAberta(expandida ? null : c.atletaId)}
                    aria-expanded={expandida}
                    className="w-full text-left p-4 flex flex-col sm:flex-row sm:items-center gap-3 hover:bg-acl-paper/40"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-acl-ink flex items-center gap-2">
                        <Wallet size={14} className={c.prontaParaReceber ? "text-green-700" : "text-acl-muted"} aria-hidden="true" />
                        {c.nome}
                      </p>
                      <p className="text-xs text-acl-muted mt-0.5">
                        {c.itensParaLicenciamento} item(ns) para licenciar
                        {c.walletId && <> · conta <code className="text-[11px]">{c.walletId.slice(0, 8)}…</code></>}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-3">
                      <Marca ok={c.identidadeVerificada} texto="Identidade" />
                      <Marca ok={c.contratoValidado} texto="Contrato" />
                      <Marca ok={!!c.walletId} texto="Conta Asaas" />
                    </div>
                    <span className={`text-xs px-2.5 py-1 rounded-sm whitespace-nowrap ${
                      c.prontaParaReceber ? "bg-green-50 text-green-700" : "bg-amber-50 text-amber-800"
                    }`}>
                      {c.prontaParaReceber ? "Pronta para receber" : `Falta: ${falta.join(", ")}`}
                    </span>
                    {expandida ? <ChevronUp size={16} className="text-acl-muted" /> : <ChevronDown size={16} className="text-acl-muted" />}
                  </button>
                  {expandida && (
                    <PainelConta
                      conta={c}
                      onAtualizada={nova => setContas(lista => lista.map(x => (x.atletaId === nova.atletaId ? nova : x)))}
                    />
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}
