import { useEffect, useMemo, useState } from "react"
import { contratoService } from "@/services/contratoService"
import {
  ConfiguracaoJuridica,
  ContratoAtleta,
  SignatarioContrato,
  StatusContrato,
  TipoAssinaturaContrato,
} from "@/types/contrato"
import ConferenciaContrato from "@/components/ConferenciaContrato"
import { mensagemDeErro } from "@/utils/erroApi"
import {
  CLASSE_STATUS_CONTRATO,
  ROTULO_SIGNATARIO,
  ROTULO_STATUS_CONTRATO,
  ROTULO_TIPO_ASSINATURA,
  URL_MINUTA_CONTRATO,
  URL_VALIDADOR_ITI,
  dataHora,
} from "@/utils/contrato"
import {
  FileSignature, ShieldCheck, ExternalLink, Upload, ChevronDown, ChevronUp, Link2, Download, Search,
} from "lucide-react"

const ORDEM_FILTROS: (StatusContrato | "TODOS")[] = [
  "AGUARDANDO_VALIDACAO", "RECUSADO", "NAO_ENVIADO", "VALIDADO", "TODOS",
]

const semAcento = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()

/** Abre o PDF numa aba nova; a aba é aberta antes do await para o navegador não bloquear. */
async function abrirArquivo(buscarLink: () => Promise<string>, onErro: (msg: string) => void) {
  const aba = window.open("", "_blank")
  try {
    const url = await buscarLink()
    if (aba) aba.location.href = url
    else window.location.href = url
  } catch (err) {
    aba?.close()
    onErro(mensagemDeErro(err, "Não foi possível abrir o arquivo do contrato."))
  }
}

/* =====================================================
   PAINEL DE UMA ATLETA
   ===================================================== */

function PainelContrato({ contrato, onAtualizado }: {
  contrato: ContratoAtleta
  onAtualizado: (c: ContratoAtleta) => void
}) {
  const sugestaoTipo = contrato.conferencia?.assinaturas.find(a => a.tipoProvavel)?.tipoProvavel ?? ""
  const sugestaoSignatario: SignatarioContrato =
    contrato.categoria === "ESPOLIO" ? "ESPOLIO"
      : contrato.categoria === "HISTORICA" ? "REPRESENTANTE_LEGAL"
        : "TITULAR"

  const [tipo, setTipo] = useState<TipoAssinaturaContrato | "">(sugestaoTipo)
  const [signatario, setSignatario] = useState<SignatarioContrato>(sugestaoSignatario)
  const [nomeSignatario, setNomeSignatario] = useState("")
  const [vinculo, setVinculo] = useState("")
  const [conferiuNoIti, setConferiuNoIti] = useState(false)
  const [recusando, setRecusando] = useState(false)
  const [motivo, setMotivo] = useState("")
  const [ocupado, setOcupado] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  // Preenche nome/vínculo com o que já está no cadastro da atleta.
  useEffect(() => {
    if (signatario === "ESPOLIO") {
      setNomeSignatario(contrato.nomeHerdeiroCadastrado ?? "")
      setVinculo(contrato.parentescoHerdeiroCadastrado ?? "")
    } else if (signatario === "REPRESENTANTE_LEGAL") {
      setNomeSignatario(contrato.nomeRepresentanteCadastrado ?? "")
      setVinculo(contrato.vinculoRepresentanteCadastrado ?? "")
    } else {
      setNomeSignatario("")
      setVinculo("")
    }
  }, [signatario, contrato])

  async function executar(acao: () => Promise<ContratoAtleta>, padrao: string) {
    setOcupado(true)
    setErro(null)
    try {
      onAtualizado(await acao())
      setRecusando(false)
      setMotivo("")
    } catch (err) {
      setErro(mensagemDeErro(err, padrao))
    } finally {
      setOcupado(false)
    }
  }

  const validar = () => executar(() => contratoService.validar(contrato.atletaId, {
    decisao: "VALIDADO",
    tipoAssinatura: tipo || undefined,
    signatario,
    nomeSignatario: nomeSignatario || undefined,
    vinculoSignatario: vinculo || undefined,
  }), "Não foi possível validar o contrato.")

  const recusar = () => executar(() => contratoService.validar(contrato.atletaId, {
    decisao: "RECUSADO",
    motivo,
  }), "Não foi possível recusar o contrato.")

  const enviarArquivo = (arquivo: File | undefined) => {
    if (!arquivo) return
    executar(() => contratoService.enviar(contrato.atletaId, arquivo), "Não foi possível enviar o PDF.")
  }

  const precisaNome = signatario !== "TITULAR"
  const podeValidar = !!tipo && conferiuNoIti && (!precisaNome || (nomeSignatario.trim() && vinculo.trim()))

  return (
    <div className="bg-acl-cream rounded-sm p-4 sm:p-5 space-y-5">
      {/* Arquivo */}
      {contrato.temArquivo ? (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => abrirArquivo(() => contratoService.linkArquivo(contrato.atletaId), setErro)}
              className="btn-primary text-sm flex items-center gap-2"
            >
              <Download size={15} aria-hidden="true" /> Abrir PDF
            </button>
            <a
              href={URL_VALIDADOR_ITI}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 bg-white border border-acl-line rounded-sm text-sm text-acl-ink flex items-center gap-2"
            >
              <ExternalLink size={15} aria-hidden="true" /> Validador do ITI
            </a>
          </div>
          <p className="text-xs text-acl-muted">
            Enviado em {dataHora(contrato.enviadoEm)}
            {contrato.enviadoPor && <> por {contrato.enviadoPor === "ATLETA" ? "a própria atleta" : contrato.enviadoPor}</>}
          </p>
          {contrato.hashArquivo && (
            <p className="text-xs text-acl-muted break-all">
              SHA-256: <code>{contrato.hashArquivo}</code>
            </p>
          )}
          <div>
            <p className="text-xs text-acl-muted mb-2">Conferência automática (apoio, não substitui o ITI)</p>
            <ConferenciaContrato conferencia={contrato.conferencia} />
          </div>
        </div>
      ) : (
        <p className="text-sm text-acl-muted">
          A atleta ainda não enviou o contrato assinado. Ela pode enviar pela área dela, ou você envia aqui.
        </p>
      )}

      {/* Decisão */}
      {contrato.status === "AGUARDANDO_VALIDACAO" && (
        <div className="border-t border-acl-line pt-4 space-y-4">
          <p className="text-sm text-acl-ink">Decisão da curadoria</p>

          <ol className="text-xs text-acl-ink-soft list-decimal pl-4 space-y-1">
            <li>Baixe o PDF e envie no validador do ITI.</li>
            <li>Confira se a assinatura é aprovada e se o nome bate com quem deveria assinar.</li>
            <li>Marque abaixo o tipo de assinatura e quem assinou.</li>
          </ol>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor={`tipo-${contrato.atletaId}`} className="block text-xs text-acl-muted mb-1.5">
                Tipo de assinatura
              </label>
              <select
                id={`tipo-${contrato.atletaId}`}
                value={tipo}
                onChange={e => setTipo(e.target.value as TipoAssinaturaContrato | "")}
                className="w-full border border-acl-line rounded-sm p-2.5 text-sm bg-white"
              >
                <option value="">Selecione</option>
                {(Object.keys(ROTULO_TIPO_ASSINATURA) as TipoAssinaturaContrato[]).map(t => (
                  <option key={t} value={t}>{ROTULO_TIPO_ASSINATURA[t]}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor={`sig-${contrato.atletaId}`} className="block text-xs text-acl-muted mb-1.5">
                Quem assinou
              </label>
              <select
                id={`sig-${contrato.atletaId}`}
                value={signatario}
                onChange={e => setSignatario(e.target.value as SignatarioContrato)}
                className="w-full border border-acl-line rounded-sm p-2.5 text-sm bg-white"
              >
                {(Object.keys(ROTULO_SIGNATARIO) as SignatarioContrato[]).map(s => (
                  <option key={s} value={s}>{ROTULO_SIGNATARIO[s]}</option>
                ))}
              </select>
            </div>
            {precisaNome && (
              <>
                <div>
                  <label htmlFor={`nome-${contrato.atletaId}`} className="block text-xs text-acl-muted mb-1.5">
                    Nome de quem assinou
                  </label>
                  <input
                    id={`nome-${contrato.atletaId}`}
                    value={nomeSignatario}
                    onChange={e => setNomeSignatario(e.target.value)}
                    className="w-full border border-acl-line rounded-sm p-2.5 text-sm bg-white"
                  />
                </div>
                <div>
                  <label htmlFor={`vinc-${contrato.atletaId}`} className="block text-xs text-acl-muted mb-1.5">
                    Vínculo com a atleta
                  </label>
                  <input
                    id={`vinc-${contrato.atletaId}`}
                    value={vinculo}
                    onChange={e => setVinculo(e.target.value)}
                    placeholder="Ex.: filha, inventariante, procuradora"
                    className="w-full border border-acl-line rounded-sm p-2.5 text-sm bg-white"
                  />
                </div>
              </>
            )}
          </div>

          <label className="flex items-start gap-2 text-sm text-acl-ink-soft">
            <input
              type="checkbox"
              checked={conferiuNoIti}
              onChange={e => setConferiuNoIti(e.target.checked)}
              className="mt-1 accent-acl-gold-deep"
            />
            Conferi no validador do ITI e a assinatura foi aprovada.
          </label>

          {!recusando ? (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={validar}
                disabled={!podeValidar || ocupado}
                className="btn-primary text-sm disabled:opacity-50"
              >
                Validar contrato
              </button>
              <button
                type="button"
                onClick={() => setRecusando(true)}
                disabled={ocupado}
                className="px-4 py-2 bg-white border border-acl-wine text-acl-wine rounded-sm text-sm"
              >
                Recusar
              </button>
            </div>
          ) : (
            <MotivoRecusa
              id={contrato.atletaId}
              motivo={motivo}
              setMotivo={setMotivo}
              ocupado={ocupado}
              onConfirmar={recusar}
              onCancelar={() => setRecusando(false)}
            />
          )}
        </div>
      )}

      {contrato.status === "VALIDADO" && (
        <div className="border-t border-acl-line pt-4 space-y-3">
          <p className="text-sm text-green-800">
            Validado em {dataHora(contrato.validadoEm)} por {contrato.validadoPor}.
          </p>
          <p className="text-xs text-acl-ink-soft">
            Assinatura {contrato.tipoAssinatura && ROTULO_TIPO_ASSINATURA[contrato.tipoAssinatura]} ·{" "}
            {contrato.signatario && ROTULO_SIGNATARIO[contrato.signatario]}
            {contrato.nomeSignatario && <>: {contrato.nomeSignatario}</>}
            {contrato.vinculoSignatario && <> ({contrato.vinculoSignatario})</>}
          </p>

          {contrato.statusBlockchain === "REGISTRADO" ? (
            <p className="text-sm text-acl-ink flex items-center gap-2">
              <Link2 size={15} className="text-acl-gold-text" aria-hidden="true" />
              Selado na blockchain em {dataHora(contrato.blockchainRegistradoEm)}.
              {contrato.blockchainExplorerUrl && (
                <a href={contrato.blockchainExplorerUrl} target="_blank" rel="noopener noreferrer"
                   className="underline text-acl-gold-text">Ver transação</a>
              )}
            </p>
          ) : (
            <button
              type="button"
              onClick={() => executar(() => contratoService.selar(contrato.atletaId), "Não foi possível selar o contrato.")}
              disabled={ocupado}
              className="btn-primary text-sm flex items-center gap-2 disabled:opacity-50"
            >
              <Link2 size={15} aria-hidden="true" />
              {contrato.statusBlockchain === "PENDENTE" ? "Conferir selo pendente" : "Selar na blockchain"}
            </button>
          )}

          {!recusando ? (
            <button type="button" onClick={() => setRecusando(true)} className="block text-xs text-acl-wine underline">
              Revogar validação
            </button>
          ) : (
            <MotivoRecusa
              id={contrato.atletaId}
              motivo={motivo}
              setMotivo={setMotivo}
              ocupado={ocupado}
              onConfirmar={recusar}
              onCancelar={() => setRecusando(false)}
            />
          )}
        </div>
      )}

      {contrato.status === "RECUSADO" && (
        <div className="border-t border-acl-line pt-4">
          <p className="text-sm text-acl-wine">
            Recusado em {dataHora(contrato.validadoEm)}: {contrato.motivoRecusa}
          </p>
          <p className="text-xs text-acl-muted mt-1">A atleta vê o motivo e pode enviar um novo PDF.</p>
        </div>
      )}

      {/* Envio em nome da atleta */}
      <div className="border-t border-acl-line pt-4">
        <label className="inline-flex items-center gap-2 text-sm text-acl-ink cursor-pointer">
          <Upload size={15} aria-hidden="true" />
          <span className="underline">
            {contrato.temArquivo ? "Substituir PDF em nome da atleta" : "Enviar PDF assinado em nome da atleta"}
          </span>
          <input
            type="file"
            accept="application/pdf,.pdf"
            className="sr-only"
            disabled={ocupado}
            onChange={e => { enviarArquivo(e.target.files?.[0]); e.target.value = "" }}
          />
        </label>
        {contrato.status === "VALIDADO" && (
          <p className="text-xs text-acl-muted mt-1">Um novo arquivo desfaz a validação atual.</p>
        )}
      </div>

      {ocupado && <p className="text-sm text-acl-muted" role="status">Salvando...</p>}
      {erro && <p className="text-sm text-acl-wine" role="alert">{erro}</p>}
    </div>
  )
}

function MotivoRecusa({ id, motivo, setMotivo, ocupado, onConfirmar, onCancelar }: {
  id: string
  motivo: string
  setMotivo: (m: string) => void
  ocupado: boolean
  onConfirmar: () => void
  onCancelar: () => void
}) {
  return (
    <div className="space-y-2">
      <label htmlFor={`motivo-${id}`} className="block text-xs text-acl-muted">
        Motivo (a atleta vai ler)
      </label>
      <textarea
        id={`motivo-${id}`}
        value={motivo}
        onChange={e => setMotivo(e.target.value)}
        rows={2}
        maxLength={1000}
        placeholder="Ex.: o PDF não tem assinatura digital; assine pelo gov.br e envie de novo."
        className="w-full border border-acl-line rounded-sm p-2.5 text-sm bg-white resize-none"
      />
      <div className="flex gap-2">
        <button
          type="button"
          onClick={onConfirmar}
          disabled={!motivo.trim() || ocupado}
          className="px-4 py-2 bg-acl-wine text-white rounded-sm text-sm disabled:opacity-50"
        >
          Confirmar recusa
        </button>
        <button type="button" onClick={onCancelar} className="px-4 py-2 text-sm text-acl-ink-soft">
          Cancelar
        </button>
      </div>
    </div>
  )
}

/* =====================================================
   PÁGINA
   ===================================================== */

export default function AdminContratos() {
  const [contratos, setContratos] = useState<ContratoAtleta[]>([])
  const [config, setConfig] = useState<ConfiguracaoJuridica | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [filtro, setFiltro] = useState<StatusContrato | "TODOS">("AGUARDANDO_VALIDACAO")
  const [busca, setBusca] = useState("")
  const [aberta, setAberta] = useState<string | null>(null)
  const [confirmandoChave, setConfirmandoChave] = useState(false)
  const [salvandoChave, setSalvandoChave] = useState(false)

  useEffect(() => {
    Promise.all([contratoService.listar(), contratoService.configuracao()])
      .then(([lista, cfg]) => {
        setContratos(lista)
        setConfig(cfg)
        // Abre na aba que tem algo; se nada aguarda validação, mostra todas.
        if (!lista.some(c => c.status === "AGUARDANDO_VALIDACAO")) setFiltro("TODOS")
      })
      .catch(err => setError(mensagemDeErro(err, "Não foi possível carregar os contratos.")))
      .finally(() => setLoading(false))
  }, [])

  const contagem = useMemo(() => {
    const c: Record<string, number> = { TODOS: contratos.length }
    contratos.forEach(x => { c[x.status] = (c[x.status] ?? 0) + 1 })
    return c
  }, [contratos])

  const visiveis = useMemo(() => {
    const termo = semAcento(busca.trim())
    return contratos.filter(c =>
      (filtro === "TODOS" || c.status === filtro) && (!termo || semAcento(c.nome ?? "").includes(termo)))
  }, [contratos, filtro, busca])

  const semContratoValidado = contratos.length - (contagem.VALIDADO ?? 0)

  async function alternarExigencia(ligar: boolean) {
    setSalvandoChave(true)
    try {
      setConfig(await contratoService.definirExigencia(ligar))
      setConfirmandoChave(false)
    } catch (err) {
      setError(mensagemDeErro(err, "Não foi possível salvar a exigência."))
    } finally {
      setSalvandoChave(false)
    }
  }

  const atualizar = (novo: ContratoAtleta) =>
    setContratos(lista => lista.map(c => (c.atletaId === novo.atletaId ? novo : c)))

  if (loading) return <p className="text-sm text-acl-muted" role="status">Carregando contratos...</p>

  const exigindo = config?.exigirContratoParaExibicao ?? false

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl text-acl-ink flex items-center gap-3 mb-1">
          <FileSignature size={24} className="text-acl-gold-text" aria-hidden="true" />
          Contratos das atletas
        </h1>
        <p className="text-acl-muted text-sm">
          O contrato de cessão autoriza o acervo a expor, abrigar e mediar o licenciamento.
          Só conta depois de validado aqui.{" "}
          <a href={URL_MINUTA_CONTRATO} target="_blank" rel="noopener noreferrer" className="underline text-acl-gold-text">
            Ver minuta
          </a>
        </p>
      </div>

      {error && (
        <div className="bg-acl-wine/10 border border-acl-wine rounded-sm p-3" role="alert">
          <p className="text-acl-wine text-sm">{error}</p>
        </div>
      )}

      {/* Exigência para exibição */}
      <section className="card-editorial p-5 space-y-3" aria-labelledby="titulo-exigencia">
        <div className="flex items-start gap-3">
          <ShieldCheck size={20} className={exigindo ? "text-green-700" : "text-acl-muted"} aria-hidden="true" />
          <div className="flex-1">
            <h2 id="titulo-exigencia" className="text-sm text-acl-ink">
              Exigir contrato validado para aparecer no site:{" "}
              <strong>{exigindo ? "ligado" : "desligado"}</strong>
            </h2>
            <p className="text-xs text-acl-muted mt-1">
              {exigindo
                ? "Só aparecem ao público as atletas com contrato validado e os itens delas. Itens de domínio público continuam visíveis."
                : "Hoje todas as atletas aprovadas aparecem no site. O licenciamento já exige contrato validado de qualquer forma."}
            </p>
            <p className="text-xs text-acl-ink-soft mt-2">
              {contagem.VALIDADO ?? 0} de {contratos.length} atletas com contrato validado.
            </p>
          </div>
        </div>

        {exigindo ? (
          <button type="button" onClick={() => alternarExigencia(false)} disabled={salvandoChave}
                  className="px-4 py-2 bg-white border border-acl-line rounded-sm text-sm">
            Desligar exigência
          </button>
        ) : confirmandoChave ? (
          <div className="bg-amber-50 border border-amber-300 rounded-sm p-3 space-y-2">
            <p className="text-sm text-amber-900">
              Isso tira {semContratoValidado} atleta{semContratoValidado === 1 ? "" : "s"} do site público
              agora, junto com os itens delas. Confirma?
            </p>
            <div className="flex gap-2">
              <button type="button" onClick={() => alternarExigencia(true)} disabled={salvandoChave}
                      className="btn-primary text-sm disabled:opacity-50">
                Sim, ligar
              </button>
              <button type="button" onClick={() => setConfirmandoChave(false)} className="px-4 py-2 text-sm">
                Cancelar
              </button>
            </div>
          </div>
        ) : (
          <button type="button" onClick={() => setConfirmandoChave(true)} className="btn-primary text-sm">
            Ligar exigência
          </button>
        )}
      </section>

      {/* Lista */}
      <section className="card-editorial p-5 space-y-4" aria-label="Contratos por atleta">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filtrar por situação">
          {ORDEM_FILTROS.map(f => (
            <button
              key={f}
              type="button"
              role="tab"
              aria-selected={filtro === f}
              onClick={() => setFiltro(f)}
              className={`px-3 py-1.5 rounded-sm text-xs border ${
                filtro === f ? "bg-acl-ink text-acl-cream border-acl-ink" : "bg-white text-acl-ink-soft border-acl-line"
              }`}
            >
              {f === "TODOS" ? "Todas" : ROTULO_STATUS_CONTRATO[f]} ({contagem[f] ?? 0})
            </button>
          ))}
        </div>

        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-acl-muted" aria-hidden="true" />
          <input
            type="search"
            value={busca}
            onChange={e => setBusca(e.target.value)}
            placeholder="Buscar atleta pelo nome"
            aria-label="Buscar atleta pelo nome"
            className="w-full pl-9 pr-3 py-2 border border-acl-line rounded-sm text-sm"
          />
        </div>

        {visiveis.length === 0 ? (
          <p className="text-sm text-acl-muted">Nenhuma atleta nesta situação.</p>
        ) : (
          <ul className="divide-y divide-acl-line border-y border-acl-line">
            {visiveis.map(c => {
              const expandida = aberta === c.atletaId
              return (
                <li key={c.atletaId} className="py-2">
                  <button
                    type="button"
                    onClick={() => setAberta(expandida ? null : c.atletaId)}
                    aria-expanded={expandida}
                    className="w-full flex items-center gap-3 py-2 text-left"
                  >
                    <span className="flex-1 min-w-0">
                      <span className="block text-sm text-acl-ink truncate">{c.nome}</span>
                      <span className="block text-xs text-acl-muted">
                        {c.categoria === "ESPOLIO" ? "Espólio · " : c.categoria === "HISTORICA" ? "Histórica · " : ""}
                        {c.enviadoEm ? `Enviado em ${dataHora(c.enviadoEm)}` : "Sem arquivo"}
                      </span>
                    </span>
                    <span className={`text-xs px-2 py-1 rounded-sm border ${CLASSE_STATUS_CONTRATO[c.status]}`}>
                      {ROTULO_STATUS_CONTRATO[c.status]}
                    </span>
                    {expandida
                      ? <ChevronUp size={16} className="text-acl-muted" aria-hidden="true" />
                      : <ChevronDown size={16} className="text-acl-muted" aria-hidden="true" />}
                  </button>
                  {expandida && <PainelContrato key={c.atletaId + c.status} contrato={c} onAtualizado={atualizar} />}
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </div>
  )
}
