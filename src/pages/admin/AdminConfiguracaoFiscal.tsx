import { useEffect, useMemo, useState } from "react"
import { configuracaoFiscalService } from "@/services/configuracaoFiscalService"
import { atletaService } from "@/services/atletaService"
import { ConfiguracaoFiscal, ConfiguracaoFiscalDTO, RepasseAtleta } from "@/types/configuracaoFiscal"
import SeletorAtleta, { OpcaoAtleta } from "@/components/SeletorAtleta"
import { mensagemDeErro } from "@/utils/erroApi"
import { Settings, Save, Calculator, Users, Trash2, Plus, CheckCircle } from "lucide-react"

/* Percentuais em centésimos de ponto (8550 = 85,50%) para não errar no arredondamento. */
const paraCentesimos = (fracao: number) => Math.round(fracao * 10000)
const formatarPct = (centesimos: number) =>
  (centesimos / 100).toLocaleString("pt-BR", { maximumFractionDigits: 2 }) + "%"
const moeda = (valor: number) =>
  valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })

/** Barra com as duas partes da divisão, em proporção. */
function BarraDivisao({ atletaCent }: { atletaCent: number }) {
  const atletaPct = atletaCent / 100
  return (
    <div>
      <div className="flex h-10 rounded-sm overflow-hidden border border-acl-line" aria-hidden="true">
        <div
          className="bg-acl-gold flex items-center justify-center text-xs font-medium text-acl-ink transition-all"
          style={{ width: `${atletaPct}%` }}
        >
          {atletaPct >= 12 && `Atleta ${formatarPct(atletaCent)}`}
        </div>
        <div
          className="bg-acl-ink flex items-center justify-center text-xs text-acl-cream transition-all"
          style={{ width: `${100 - atletaPct}%` }}
        >
          {100 - atletaPct >= 12 && `Plataforma ${formatarPct(10000 - atletaCent)}`}
        </div>
      </div>
      <p className="sr-only">
        Atleta recebe {formatarPct(atletaCent)}, plataforma fica com {formatarPct(10000 - atletaCent)}.
      </p>
    </div>
  )
}

export default function AdminConfiguracaoFiscal() {
  const [config, setConfig] = useState<ConfiguracaoFiscal | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)

  // Regra global: só o repasse da atleta é editado; a comissão é o complemento.
  const [atletaCent, setAtletaCent] = useState(8500)
  const [observacaoLegal, setObservacaoLegal] = useState("")
  const [valorExemplo, setValorExemplo] = useState(250)

  // Divisões próprias
  const [excecoes, setExcecoes] = useState<RepasseAtleta[]>([])
  const [atletas, setAtletas] = useState<OpcaoAtleta[]>([])
  const [novaAtletaId, setNovaAtletaId] = useState("")
  const [novoPct, setNovoPct] = useState(90)
  const [salvandoExcecao, setSalvandoExcecao] = useState(false)
  const [erroExcecao, setErroExcecao] = useState<string | null>(null)

  useEffect(() => {
    async function carregar() {
      try {
        setLoading(true)
        setError(null)
        const [data, lista, todas] = await Promise.all([
          configuracaoFiscalService.buscar(),
          configuracaoFiscalService.listarExcecoes().catch(() => []),
          atletaService.listarTodasAdmin().catch(() => []),
        ])
        setConfig(data)
        setAtletaCent(paraCentesimos(data.percentualRepasseAtleta))
        setObservacaoLegal(data.observacaoLegal || "")
        setExcecoes(lista)
        setAtletas(todas.map(a => ({ id: a.id, nome: a.nome })))
      } catch (err) {
        console.error("Erro ao carregar configurações fiscais:", err)
        setError("Não foi possível carregar as regras fiscais atuais.")
      } finally {
        setLoading(false)
      }
    }
    carregar()
  }, [])

  const salvoCent = config ? paraCentesimos(config.percentualRepasseAtleta) : 8500
  const alterado = atletaCent !== salvoCent || observacaoLegal !== (config?.observacaoLegal || "")

  const exemplo = useMemo(() => {
    const repasse = Math.round(valorExemplo * atletaCent) / 10000
    return { repasse, plataforma: valorExemplo - repasse }
  }, [valorExemplo, atletaCent])

  const atletasDisponiveis = useMemo(
    () => atletas.filter(a => !excecoes.some(e => e.atletaId === a.id)),
    [atletas, excecoes]
  )

  function mudarAtleta(valor: number) {
    if (Number.isNaN(valor)) return
    setAtletaCent(Math.min(10000, Math.max(0, Math.round(valor * 100))))
    setAviso(null)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setAviso(null)
    setError(null)

    const payload: ConfiguracaoFiscalDTO = {
      percentualRepasseAtleta: atletaCent / 10000,
      percentualComissaoPlataforma: (10000 - atletaCent) / 10000,
      // Preservados como estão: ainda não entram no cálculo.
      taxaPreservacaoHistorica: config?.taxaPreservacaoHistorica ?? 0,
      custoFixoBlockchain: config?.custoFixoBlockchain ?? 0,
      observacaoLegal,
    }

    try {
      const atualizado = await configuracaoFiscalService.atualizar(payload)
      setConfig(atualizado)
      setAviso("Regra salva. Vale para os próximos licenciamentos; os já feitos não mudam.")
    } catch (err) {
      console.error("Erro ao salvar configuração fiscal:", err)
      setError(mensagemDeErro(err, "Erro ao salvar as novas taxas."))
    } finally {
      setSaving(false)
    }
  }

  async function adicionarExcecao() {
    if (!novaAtletaId) return
    setSalvandoExcecao(true)
    setErroExcecao(null)
    try {
      const salva = await configuracaoFiscalService.definirExcecao(
        novaAtletaId,
        Math.round(novoPct * 100) / 10000
      )
      setExcecoes(prev =>
        [...prev.filter(e => e.atletaId !== salva.atletaId), salva]
          .sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"))
      )
      setNovaAtletaId("")
    } catch (err) {
      setErroExcecao(mensagemDeErro(err, "Não foi possível salvar a divisão desta atleta."))
    } finally {
      setSalvandoExcecao(false)
    }
  }

  async function removerExcecao(e: RepasseAtleta) {
    if (!window.confirm(`${e.nome} volta a seguir a regra geral (${formatarPct(salvoCent)}). Confirmar?`)) return
    setErroExcecao(null)
    try {
      await configuracaoFiscalService.removerExcecao(e.atletaId)
      setExcecoes(prev => prev.filter(x => x.atletaId !== e.atletaId))
    } catch (err) {
      setErroExcecao(mensagemDeErro(err, "Não foi possível remover a divisão desta atleta."))
    }
  }

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="text-center">
        <div className="w-10 h-10 bg-acl-gold rounded-sm mx-auto mb-4 animate-fade-pulse" />
        <p className="text-sm text-acl-muted">Carregando regras fiscais...</p>
      </div>
    </div>
  )

  if (error && !config) return (
    <div className="flex items-center justify-center min-h-[60vh] px-6">
      <p className="text-acl-wine text-sm text-center">{error}</p>
    </div>
  )

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl text-acl-ink flex items-center gap-3 mb-2">
          <Settings size={24} className="text-acl-gold-text" />
          Configuração fiscal do acervo
        </h1>
        <p className="text-acl-muted text-sm">
          Como o valor de cada licenciamento é dividido entre a atleta e a plataforma.
        </p>
      </div>

      {/* Regra geral */}
      <form onSubmit={handleSubmit} className="card-editorial p-6 space-y-6">
        <div>
          <h2 className="font-serif text-xl text-acl-ink mb-1">Regra geral</h2>
          <p className="text-xs text-acl-muted">
            Vale para todas as atletas, menos as que têm divisão própria (abaixo).
          </p>
        </div>

        <BarraDivisao atletaCent={atletaCent} />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label htmlFor="pct-atleta" className="block text-xs text-acl-muted mb-1.5">
              Atleta recebe (%)
            </label>
            <input
              id="pct-atleta"
              type="number"
              min={0}
              max={100}
              step="0.01"
              value={atletaCent / 100}
              onChange={e => mudarAtleta(Number(e.target.value))}
              required
              className="w-full border border-acl-line rounded-sm p-2.5 text-base focus:outline-none focus:border-acl-gold-deep"
            />
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={atletaCent / 100}
              onChange={e => mudarAtleta(Number(e.target.value))}
              aria-label="Ajustar o percentual da atleta"
              className="w-full mt-3 accent-acl-gold-deep"
            />
          </div>

          <div>
            <p className="block text-xs text-acl-muted mb-1.5">Plataforma fica com (%)</p>
            <p className="w-full border border-acl-line bg-acl-cream rounded-sm p-2.5 text-base text-acl-ink-soft">
              {formatarPct(10000 - atletaCent)}
            </p>
            <p className="text-xs text-acl-muted mt-2">Calculado automaticamente: as duas partes somam 100%.</p>
          </div>
        </div>

        {/* Exemplo */}
        <div className="bg-acl-cream rounded-sm p-4">
          <div className="flex items-center gap-2 mb-3">
            <Calculator size={16} className="text-acl-gold-text" aria-hidden="true" />
            <p className="text-sm text-acl-ink">Exemplo</p>
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-acl-ink-soft">
            <label htmlFor="valor-exemplo">Numa licença de</label>
            <div className="relative">
              <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-acl-muted">R$</span>
              <input
                id="valor-exemplo"
                type="number"
                min={0}
                step="10"
                value={valorExemplo}
                onChange={e => setValorExemplo(Math.max(0, Number(e.target.value) || 0))}
                className="w-28 pl-8 pr-2 py-1.5 border border-acl-line rounded-sm text-sm bg-white focus:outline-none focus:border-acl-gold-deep"
              />
            </div>
            <span>
              a atleta recebe <strong className="text-acl-gold-text">{moeda(exemplo.repasse)}</strong> e
              a plataforma fica com <strong className="text-acl-ink">{moeda(exemplo.plataforma)}</strong>.
            </span>
          </div>
          <p className="text-xs text-acl-muted mt-3">
            Tarifas do meio de pagamento, quando ativado, são descontadas à parte.
          </p>
        </div>

        <div>
          <label htmlFor="obs" className="block text-xs text-acl-muted mb-1.5">
            Nota interna sobre esta regra
          </label>
          <textarea
            id="obs"
            rows={3}
            value={observacaoLegal}
            onChange={e => setObservacaoLegal(e.target.value)}
            placeholder="Ex.: Atualização de taxa aprovada em janeiro/2026"
            className="w-full border border-acl-line rounded-sm p-2.5 text-sm focus:outline-none focus:border-acl-gold-deep resize-none"
          />
          <p className="text-xs text-acl-muted mt-1">Só a equipe do acervo vê esta nota.</p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-2 border-t border-acl-line">
          <p className="text-xs text-acl-muted">
            {config?.atualizadoEm
              ? <>Última alteração em {new Date(config.atualizadoEm).toLocaleString("pt-BR")} por {config.atualizadoPor || "—"}</>
              : "Ainda não salva: usando o padrão 85% / 15%."}
          </p>
          <button
            type="submit"
            disabled={saving || !alterado}
            className="btn-primary flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Save size={16} />
            {saving ? "Salvando..." : "Salvar regra geral"}
          </button>
        </div>

        {aviso && (
          <p className="text-sm text-green-700 flex items-center gap-2" role="status">
            <CheckCircle size={16} aria-hidden="true" /> {aviso}
          </p>
        )}
        {error && <p className="text-sm text-acl-wine" role="alert">{error}</p>}
      </form>

      {/* Divisões próprias */}
      <section className="card-editorial p-6 space-y-5" aria-labelledby="titulo-excecoes">
        <div>
          <h2 id="titulo-excecoes" className="font-serif text-xl text-acl-ink mb-1 flex items-center gap-2">
            <Users size={18} className="text-acl-gold-text" aria-hidden="true" />
            Atletas com divisão própria
          </h2>
          <p className="text-xs text-acl-muted">
            Para contratos especiais. Estas atletas não seguem a regra geral.
          </p>
        </div>

        {excecoes.length === 0 ? (
          <p className="text-sm text-acl-muted">Nenhuma atleta com divisão própria. Todas seguem a regra geral.</p>
        ) : (
          <ul className="divide-y divide-acl-line border-y border-acl-line">
            {excecoes.map(e => {
              const cent = paraCentesimos(e.percentualRepasseAtleta)
              return (
                <li key={e.atletaId} className="py-3 flex items-center gap-4">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-acl-ink truncate">{e.nome}</p>
                    <p className="text-xs text-acl-muted">
                      Atleta {formatarPct(cent)} · Plataforma {formatarPct(10000 - cent)}
                    </p>
                  </div>
                  <div className="hidden sm:block w-40" aria-hidden="true">
                    <div className="flex h-2 rounded-full overflow-hidden bg-acl-ink">
                      <div className="bg-acl-gold" style={{ width: `${cent / 100}%` }} />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removerExcecao(e)}
                    className="p-2 text-acl-muted hover:text-acl-wine transition-colors"
                    aria-label={`Remover divisão própria de ${e.nome}`}
                    title="Voltar para a regra geral"
                  >
                    <Trash2 size={16} />
                  </button>
                </li>
              )
            })}
          </ul>
        )}

        <div className="bg-acl-cream rounded-sm p-4 space-y-3">
          <p className="text-sm text-acl-ink">Adicionar atleta</p>
          <SeletorAtleta
            atletas={atletasDisponiveis}
            value={novaAtletaId}
            onChange={setNovaAtletaId}
            id="nova-excecao"
          />
          <div className="flex flex-col sm:flex-row sm:items-end gap-3">
            <div>
              <label htmlFor="novo-pct" className="block text-xs text-acl-muted mb-1.5">Atleta recebe (%)</label>
              <input
                id="novo-pct"
                type="number"
                min={0}
                max={100}
                step="0.01"
                value={novoPct}
                onChange={e => setNovoPct(Math.min(100, Math.max(0, Number(e.target.value) || 0)))}
                className="w-32 border border-acl-line rounded-sm p-2.5 text-sm bg-white focus:outline-none focus:border-acl-gold-deep"
              />
            </div>
            <button
              type="button"
              onClick={adicionarExcecao}
              disabled={!novaAtletaId || salvandoExcecao}
              className="btn-primary flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Plus size={16} />
              {salvandoExcecao ? "Salvando..." : "Adicionar"}
            </button>
          </div>
          {erroExcecao && <p className="text-sm text-acl-wine" role="alert">{erroExcecao}</p>}
        </div>
      </section>
    </div>
  )
}
