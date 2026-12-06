import { useState } from "react"
import { AcoesAutorizacao, autorizacaoImagemService } from "@/services/autorizacaoImagemService"
import {
  AutorizacaoImagemItem,
  DecisaoAutorizacaoDTO,
  PessoaDeclarada,
  PessoaNaImagem,
  PresencaImagem,
} from "@/types/autorizacaoImagem"
import { TipoAssinaturaContrato } from "@/types/contrato"
import ConferenciaContrato from "@/components/ConferenciaContrato"
import { mensagemDeErro } from "@/utils/erroApi"
import { ROTULO_TIPO_ASSINATURA, URL_VALIDADOR_ITI, dataHora } from "@/utils/contrato"
import {
  CLASSE_AUTORIZACAO,
  NIVEIS_USO,
  ROTULO_AUTORIZACAO,
  ROTULO_NIVEL,
  resumoPresenca,
} from "@/utils/autorizacaoImagem"
import { UsoAutorizadoImagem } from "@/types/autorizacaoImagem"
import { CheckCircle, AlertTriangle, Plus, Trash2, Upload, ExternalLink, UserCheck, ChevronDown, ChevronUp, Landmark } from "lucide-react"

export interface OpcaoAtletaSimples { id: string; nome: string }

type Modo = "atleta" | "admin"

const campo = "w-full px-3 py-2 border border-acl-line rounded-sm text-sm bg-white focus:outline-none focus:border-acl-gold-deep"

/** Abre o PDF numa aba nova; a aba é aberta antes do await para o navegador não bloquear. */
async function abrirArquivo(buscarLink: () => Promise<string>, onErro: (msg: string) => void) {
  const aba = window.open("", "_blank")
  try {
    const url = await buscarLink()
    if (aba) aba.location.href = url
    else window.location.href = url
  } catch (err) {
    aba?.close()
    onErro(mensagemDeErro(err, "Não foi possível abrir o termo."))
  }
}

/* =====================================================
   EDITOR: QUEM APARECE NA IMAGEM
   ===================================================== */

export function EditorPresenca({ item, atletas, modo, titularId, onSalvar, onCancelar }: {
  item: AutorizacaoImagemItem
  atletas: OpcaoAtletaSimples[]
  modo: Modo
  titularId?: string
  onSalvar: (presenca: PresencaImagem, pessoas: PessoaDeclarada[]) => Promise<void>
  onCancelar?: () => void
}) {
  // Sugere as outras atletas já ligadas ao item quando ainda não há lista.
  const sugeridas: PessoaDeclarada[] = item.pessoas.length > 0
    ? item.pessoas.map(p => ({ id: p.id, nome: p.nome, atletaId: p.atletaId, identificada: p.identificada }))
    : (titularId ? item.atletasIds.filter(id => id !== titularId) : item.atletasIds.slice(1)).map(id => ({ atletaId: id, nome: atletas.find(a => a.id === id)?.nome ?? "", identificada: true }))

  const [haOutras, setHaOutras] = useState<boolean | null>(
    item.presencaImagem === null ? null : item.presencaImagem !== "SO_TITULAR")
  const [pessoas, setPessoas] = useState<PessoaDeclarada[]>(
    sugeridas.length > 0 ? sugeridas : [{ nome: "", atletaId: null, identificada: true }])
  const [salvando, setSalvando] = useState(false)
  const [aviso, setAviso] = useState<string | null>(null)

  const mudar = (i: number, parte: Partial<PessoaDeclarada>) =>
    setPessoas(lista => lista.map((p, j) => (j === i ? { ...p, ...parte } : p)))

  async function salvar() {
    if (haOutras === null) return
    setAviso(null)
    if (!haOutras) {
      setSalvando(true)
      try { await onSalvar("SO_TITULAR", []) } finally { setSalvando(false) }
      return
    }
    const lista = pessoas.filter(p => !p.identificada || (p.nome ?? "").trim() || p.atletaId)
    if (lista.length === 0) {
      setAviso("Adicione pelo menos uma pessoa. Se ninguém sabe quem é, marque \"Não identificada\".")
      return
    }
    const presenca: PresencaImagem = lista.some(p => !p.identificada) ? "NAO_IDENTIFICADAS" : "OUTRAS_IDENTIFICADAS"
    setSalvando(true)
    try { await onSalvar(presenca, lista) } finally { setSalvando(false) }
  }

  const opcao = (valor: boolean, rotulo: string) => (
    <label className={`flex items-center gap-2 text-sm px-3 py-2 border rounded-sm cursor-pointer ${haOutras === valor
      ? "border-acl-gold-deep bg-acl-gold/10 text-acl-ink" : "border-acl-line text-acl-ink-soft"}`}>
      <input type="checkbox" checked={haOutras === valor} onChange={() => setHaOutras(haOutras === valor ? null : valor)} />
      {rotulo}
    </label>
  )

  return (
    <div className="space-y-4">
      <fieldset className="space-y-2">
        <legend className="text-sm text-acl-ink mb-1">Há outras pessoas nesta imagem além {modo === "atleta" ? "de mim" : "da titular"}?</legend>
        <div className="flex flex-col sm:flex-row gap-2">
          {opcao(false, "Não há outras pessoas")}
          {opcao(true, "Há outras pessoas")}
        </div>
      </fieldset>

      {haOutras && (
        <div className="space-y-3">
          <p className="text-xs text-acl-muted">
            Liste cada pessoa. Se ela tem cadastro no Acervo, escolha o nome na lista. Se ninguém sabe quem é,
            marque "Não identificada". Em foto de equipe, liste quem dá para reconhecer e acrescente uma
            "não identificada" para as demais.
          </p>
          {pessoas.map((p, i) => (
            <div key={p.id ?? `nova-${i}`} className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto_auto] gap-2 items-center">
              <input
                className={campo}
                placeholder={p.identificada ? "Nome" : "Pessoa não identificada"}
                value={p.identificada ? p.nome ?? "" : ""}
                disabled={!p.identificada}
                onChange={e => mudar(i, { nome: e.target.value })}
                aria-label={`Nome da pessoa ${i + 1}`}
              />
              <select
                className={campo}
                value={p.atletaId ?? ""}
                disabled={!p.identificada}
                onChange={e => {
                  const atleta = atletas.find(a => a.id === e.target.value)
                  mudar(i, { atletaId: e.target.value || null, nome: atleta ? atleta.nome : p.nome })
                }}
                aria-label={`Atleta cadastrada ${i + 1}`}
              >
                <option value="">Sem cadastro no Acervo</option>
                {atletas.map(a => <option key={a.id} value={a.id}>{a.nome}</option>)}
              </select>
              <label className="flex items-center gap-1.5 text-xs text-acl-ink-soft whitespace-nowrap">
                <input type="checkbox" checked={!p.identificada}
                  onChange={e => mudar(i, { identificada: !e.target.checked, atletaId: null })} />
                Não identificada
              </label>
              <button type="button" onClick={() => setPessoas(l => l.filter((_, j) => j !== i))}
                className="p-2 text-acl-muted hover:text-acl-wine" aria-label={`Remover pessoa ${i + 1}`}>
                <Trash2 size={15} />
              </button>
            </div>
          ))}
          <button type="button" onClick={() => setPessoas(l => [...l, { nome: "", atletaId: null, identificada: true }])}
            className="text-sm text-acl-gold-text flex items-center gap-1">
            <Plus size={14} /> Adicionar pessoa
          </button>
        </div>
      )}

      {aviso && <p role="alert" className="text-sm text-acl-wine">{aviso}</p>}

      <div className="flex gap-2">
        <button type="button" onClick={salvar} disabled={haOutras === null || salvando} className="btn-primary disabled:opacity-50">
          {salvando ? "Salvando..." : "Salvar"}
        </button>
        {onCancelar && (
          <button type="button" onClick={onCancelar} className="px-4 py-2 text-sm text-acl-ink-soft">Cancelar</button>
        )}
      </div>
    </div>
  )
}

/* =====================================================
   DECISÃO DA CURADORIA
   ===================================================== */

function DecisaoCuradoria({ pessoa, onDecidir }: {
  pessoa: PessoaNaImagem
  onDecidir: (dto: DecisaoAutorizacaoDTO) => Promise<void>
}) {
  const sugestao = pessoa.conferencia?.assinaturas.find(a => a.tipoProvavel)?.tipoProvavel ?? ""
  const [tipo, setTipo] = useState<TipoAssinaturaContrato | "">(pessoa.tipoAssinatura ?? sugestao)
  const [assinadoPor, setAssinadoPor] = useState(pessoa.assinadoPor ?? pessoa.nome)
  const [motivo, setMotivo] = useState("")
  const [nivel, setNivel] = useState<UsoAutorizadoImagem | "">(pessoa.nivelAutorizado ?? "")
  const [rateio, setRateio] = useState(pessoa.aceitaRateio)
  const [enviando, setEnviando] = useState(false)

  const decidir = async (dto: DecisaoAutorizacaoDTO) => {
    setEnviando(true)
    try { await onDecidir(dto) } finally { setEnviando(false) }
  }

  if (pessoa.status === "AUTORIZADA") {
    return (
      <div className="space-y-2">
        <p className="text-xs text-acl-muted">
          Se a pessoa pedir para retirar a autorização, revogue: vale para licenças futuras.
        </p>
        <div className="flex flex-col sm:flex-row gap-2">
          <input className={campo} placeholder="Motivo (opcional)" value={motivo} onChange={e => setMotivo(e.target.value)} aria-label="Motivo da revogação" />
          <button type="button" disabled={enviando} onClick={() => decidir({ decisao: "REVOGADA", motivo })}
            className="px-4 py-2 text-sm text-acl-wine border border-acl-line rounded-sm whitespace-nowrap disabled:opacity-50">
            Revogar autorização
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <p className="text-xs text-acl-muted">
        Confira o PDF no <a href={URL_VALIDADOR_ITI} target="_blank" rel="noreferrer" className="underline">validador do ITI</a> antes de autorizar.
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <select className={campo} value={tipo} onChange={e => setTipo(e.target.value as TipoAssinaturaContrato)} aria-label="Tipo de assinatura conferido">
          <option value="">Tipo de assinatura conferido</option>
          {Object.entries(ROTULO_TIPO_ASSINATURA).map(([v, r]) => <option key={v} value={v}>{r}</option>)}
        </select>
        <input className={campo} value={assinadoPor} onChange={e => setAssinadoPor(e.target.value)} placeholder="Quem assinou" aria-label="Quem assinou" />
      </div>
      <fieldset className="space-y-1.5">
        <legend className="text-xs text-acl-ink mb-1">Até onde a pessoa autorizou, conforme o termo?</legend>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {NIVEIS_USO.map(n => (
            <label key={n.valor} className={`flex items-start gap-2 text-xs px-3 py-2 border rounded-sm cursor-pointer ${nivel === n.valor
              ? "border-acl-gold-deep bg-acl-gold/10" : "border-acl-line"}`}>
              <input type="radio" name={`nivel-${pessoa.id}`} checked={nivel === n.valor} onChange={() => setNivel(n.valor)} className="mt-0.5" />
              <span><span className="block text-acl-ink">{n.rotulo}</span><span className="text-acl-muted">{n.detalhe}</span></span>
            </label>
          ))}
        </div>
        <label className="flex items-center gap-2 text-xs text-acl-ink-soft pt-1">
          <input type="checkbox" checked={rateio} onChange={e => setRateio(e.target.checked)} />
          Quer entrar no rateio das licenças pagas deste item
        </label>
      </fieldset>
      <div className="flex flex-col sm:flex-row gap-2">
        <button type="button" disabled={enviando || !tipo || !nivel}
          onClick={() => decidir({ decisao: "AUTORIZADA", tipoAssinatura: tipo || undefined, assinadoPor, nivel: nivel || undefined, aceitaRateio: rateio })}
          className="btn-primary whitespace-nowrap disabled:opacity-50">
          Autorização conferida
        </button>
        <input className={campo} placeholder="Motivo da recusa (aparece para a titular)" value={motivo}
          onChange={e => setMotivo(e.target.value)} aria-label="Motivo da recusa" />
        <button type="button" disabled={enviando || !motivo.trim()} onClick={() => decidir({ decisao: "RECUSADA", motivo })}
          className="px-4 py-2 text-sm text-acl-wine border border-acl-line rounded-sm whitespace-nowrap disabled:opacity-50">
          Recusar termo
        </button>
      </div>
    </div>
  )
}

/* =====================================================
   UMA PESSOA
   ===================================================== */

function LinhaPessoa({ item, pessoa, modo, acoes, onAtualizado, onErro }: {
  item: AutorizacaoImagemItem
  pessoa: PessoaNaImagem
  modo: Modo
  acoes: AcoesAutorizacao
  onAtualizado: (i: AutorizacaoImagemItem) => void
  onErro: (msg: string | null) => void
}) {
  const [enviando, setEnviando] = useState(false)
  const [aberta, setAberta] = useState(pessoa.status === "AGUARDANDO_VALIDACAO" && modo === "admin")
  const podeEnviar = pessoa.identificada && (modo === "admin" || pessoa.status !== "AUTORIZADA")

  async function enviar(arquivo: File | undefined) {
    if (!arquivo) return
    setEnviando(true)
    onErro(null)
    try {
      onAtualizado(await acoes.enviarTermo(item.itemId, pessoa.id, arquivo))
    } catch (err) {
      onErro(mensagemDeErro(err, "Não foi possível enviar o termo."))
    } finally {
      setEnviando(false)
    }
  }

  async function decidir(dto: DecisaoAutorizacaoDTO) {
    onErro(null)
    try {
      onAtualizado(await autorizacaoImagemService.admin.decidir(item.itemId, pessoa.id, dto))
    } catch (err) {
      onErro(mensagemDeErro(err, "Não foi possível registrar a decisão."))
    }
  }

  return (
    <li className="py-3 space-y-2">
      <div className="flex flex-col sm:flex-row sm:items-center gap-2">
        <div className="flex-1 min-w-0">
          <p className="text-sm text-acl-ink">{pessoa.nome}</p>
          <p className="text-xs text-acl-muted">
            {!pessoa.identificada
              ? "Não identificada: não tem como autorizar"
              : pessoa.atletaCadastrada
                ? <span className="inline-flex items-center gap-1"><UserCheck size={12} aria-hidden="true" /> Cadastrada na plataforma</span>
                : "Sem cadastro na plataforma"}
            {pessoa.termoEnviadoEm && <> · termo enviado em {dataHora(pessoa.termoEnviadoEm)}</>}
          </p>
          {pessoa.status === "AUTORIZADA" && pessoa.nivelAutorizado && (
            <p className="text-xs text-green-700 mt-0.5">
              Autorizou {ROTULO_NIVEL[pessoa.nivelAutorizado]}{pessoa.aceitaRateio ? " · quer entrar no rateio" : ""}
            </p>
          )}
          {pessoa.motivo && (pessoa.status === "RECUSADA" || pessoa.status === "REVOGADA") && (
            <p className="text-xs text-acl-wine mt-0.5">{pessoa.motivo}</p>
          )}
        </div>
        {pessoa.identificada && (
          <span className={`text-xs px-2.5 py-1 rounded-sm whitespace-nowrap self-start sm:self-auto ${CLASSE_AUTORIZACAO[pessoa.status]}`}>
            {ROTULO_AUTORIZACAO[pessoa.status]}
          </span>
        )}
        <div className="flex items-center gap-2">
          {pessoa.temTermo && (
            <button type="button" onClick={() => abrirArquivo(() => acoes.linkTermo(item.itemId, pessoa.id), onErro)}
              className="text-xs text-acl-ink-soft hover:text-acl-gold-text flex items-center gap-1">
              <ExternalLink size={13} /> Ver termo
            </button>
          )}
          {podeEnviar && (
            <label className={`text-xs flex items-center gap-1 cursor-pointer ${enviando ? "opacity-50" : "text-acl-gold-text hover:underline"}`}>
              <Upload size={13} /> {enviando ? "Enviando..." : pessoa.temTermo ? "Trocar termo" : "Enviar termo"}
              <input type="file" accept="application/pdf" className="sr-only" disabled={enviando}
                onChange={e => { enviar(e.target.files?.[0]); e.target.value = "" }} />
            </label>
          )}
          {modo === "admin" && pessoa.temTermo && (
            <button type="button" onClick={() => setAberta(v => !v)} aria-expanded={aberta}
              className="text-xs text-acl-ink-soft flex items-center gap-1">
              {aberta ? <ChevronUp size={13} /> : <ChevronDown size={13} />} Conferir
            </button>
          )}
        </div>
      </div>
      {modo === "admin" && aberta && pessoa.temTermo && (
        <div className="bg-acl-paper/50 border border-acl-line rounded-sm p-3 space-y-3">
          <ConferenciaContrato conferencia={pessoa.conferencia} />
          <DecisaoCuradoria pessoa={pessoa} onDecidir={decidir} />
        </div>
      )}
    </li>
  )
}

/* =====================================================
   CARTÃO DO ITEM
   ===================================================== */

export default function CartaoAutorizacaoImagem({ item, atletas, modo, titularId, onAtualizado }: {
  item: AutorizacaoImagemItem
  atletas: OpcaoAtletaSimples[]
  modo: Modo
  /** Atleta logada: fica fora da lista de "outras pessoas". */
  titularId?: string
  onAtualizado: (i: AutorizacaoImagemItem) => void
}) {
  const acoes: AcoesAutorizacao = modo === "admin" ? autorizacaoImagemService.admin : autorizacaoImagemService.atleta
  const [editando, setEditando] = useState(item.presencaImagem === null)
  const [erro, setErro] = useState<string | null>(null)

  async function salvar(presencaImagem: PresencaImagem, pessoas: PessoaDeclarada[]) {
    setErro(null)
    try {
      onAtualizado(await acoes.declarar(item.itemId, { presencaImagem, pessoas }))
      setEditando(false)
    } catch (err) {
      setErro(mensagemDeErro(err, "Não foi possível salvar."))
    }
  }

  return (
    <article className="card-editorial p-4 sm:p-5 space-y-4">
      <header className="flex gap-4 items-start">
        {item.fotoUrl
          ? <img src={item.fotoUrl} alt="" className="w-16 h-16 object-cover rounded-sm border border-acl-line shrink-0" />
          : <div className="w-16 h-16 rounded-sm bg-acl-cream border border-acl-line shrink-0" aria-hidden="true" />}
        <div className="flex-1 min-w-0 space-y-1">
          <h2 className="font-serif text-lg text-acl-ink">{item.titulo}</h2>
          {!item.licenciavel ? (
            <p className="text-xs text-acl-muted flex items-center gap-1.5">
              <Landmark size={13} aria-hidden="true" /> Memória e pesquisa: continua público no Acervo de qualquer jeito.
              As autorizações registram o direito de cada pessoa.
            </p>
          ) : item.usoComercialLiberado ? (
            <p className="text-xs text-green-700 flex items-center gap-1.5">
              <CheckCircle size={13} aria-hidden="true" /> Pode ser licenciado para todos os usos, inclusive comercial
            </p>
          ) : (
            <p className="text-xs text-amber-800 flex items-start gap-1.5">
              <AlertTriangle size={13} className="mt-0.5 shrink-0" aria-hidden="true" />
              <span>Por enquanto, só uso editorial, educativo e de pesquisa. {item.motivoBloqueio}.</span>
            </p>
          )}
        </div>
      </header>

      {editando ? (
        <EditorPresenca item={item} atletas={atletas.filter(a => a.id !== titularId)} modo={modo} titularId={titularId} onSalvar={salvar}
          onCancelar={item.presencaImagem ? () => setEditando(false) : undefined} />
      ) : (
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm text-acl-ink-soft">
              Outras pessoas na imagem: <strong className="text-acl-ink">{resumoPresenca(item, modo === "atleta" ? "eu" : "a titular")}</strong>
            </p>
            <button type="button" onClick={() => setEditando(true)} className="text-xs text-acl-gold-text hover:underline">
              Editar
            </button>
          </div>
          {item.pessoas.length > 0 && (
            <ul className="divide-y divide-acl-line border-t border-acl-line">
              {item.pessoas.map(p => (
                <LinhaPessoa key={p.id} item={item} pessoa={p} modo={modo} acoes={acoes} onAtualizado={onAtualizado} onErro={setErro} />
              ))}
            </ul>
          )}
        </div>
      )}

      {erro && <p role="alert" className="text-sm text-acl-wine">{erro}</p>}
    </article>
  )
}
