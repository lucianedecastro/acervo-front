import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import EditorLegendaFoto from "@/components/EditorLegendaFoto"
import { itemAcervoService } from "@/services/itemAcervoService"
import { modalidadeService } from "@/services/modalidadeService"
import PessoasNaImagemDoItem from "@/components/PessoasNaImagemDoItem"
import {
  ItemAcervoResponseDTO,
  MeuItemAcervoDTO,
  STATUS_MEU_ITEM_LABEL,
  TIPO_ITEM_LABEL,
  TipoItemAcervo,
} from "@/types/itemAcervo"
import { ModalidadePublicaDTO } from "@/types/modalidade"
import { capaDoItem } from "@/utils/cloudinary"
import { mensagemDeErro } from "@/utils/erroApi"
import { Archive, Plus, Send, Trash2, Upload, PenLine, X, ImageOff } from "lucide-react"

const VAZIO: MeuItemAcervoDTO = {
  titulo: "",
  descricao: "",
  local: "",
  dataOriginal: "",
  procedencia: "",
  fotografoDoador: "",
  tipo: "FOTO",
  modalidadeId: "",
  restricoesUso: "",
  disponivelParaLicenciamento: false,
}

function paraFormulario(item: ItemAcervoResponseDTO): MeuItemAcervoDTO {
  return {
    titulo: item.titulo ?? "",
    descricao: item.descricao ?? "",
    local: item.local ?? "",
    dataOriginal: item.dataOriginal ?? "",
    procedencia: item.procedencia ?? "",
    fotografoDoador: item.creditoAutoral ?? "",
    tipo: item.tipo,
    modalidadeId: item.modalidadeId ?? "",
    restricoesUso: "",
    disponivelParaLicenciamento: !!item.disponivelParaLicenciamento,
  }
}

const CLASSE_STATUS: Record<string, string> = {
  RASCUNHO: "border-acl-line text-acl-ink-soft",
  EM_ANALISE_JURIDICA: "border-acl-gold-deep text-acl-gold-text bg-acl-gold/10",
  PUBLICADO: "border-green-700 text-green-700",
  DISPONIVEL_LICENCIAMENTO: "border-green-700 text-green-700",
  MEMORIAL: "border-green-700 text-green-700",
  ARQUIVADO: "border-acl-line text-acl-muted",
}

export default function AtletaAcervo() {
  const [itens, setItens] = useState<ItemAcervoResponseDTO[]>([])
  const [modalidades, setModalidades] = useState<ModalidadePublicaDTO[]>([])
  const [loading, setLoading] = useState(true)
  const [erro, setErro] = useState<string | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)

  // Formulário (novo ou edição de rascunho)
  const [editandoId, setEditandoId] = useState<string | null>(null)
  const [formAberto, setFormAberto] = useState(false)
  const [form, setForm] = useState<MeuItemAcervoDTO>(VAZIO)
  const [salvando, setSalvando] = useState(false)

  // Upload
  const [enviandoFotoId, setEnviandoFotoId] = useState<string | null>(null)
  const [legenda, setLegenda] = useState<Record<string, string>>({})
  const [credito, setCredito] = useState<Record<string, string>>({})

  async function carregar() {
    try {
      setItens(await itemAcervoService.meusItens())
    } catch (err) {
      setErro(mensagemDeErro(err, "Não foi possível carregar seu acervo."))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    carregar()
    modalidadeService.listarPublico().then(setModalidades).catch(() => setModalidades([]))
  }, [])

  function abrirNovo() {
    setEditandoId(null)
    setForm(VAZIO)
    setFormAberto(true)
    setErro(null)
    setAviso(null)
  }

  function abrirEdicao(item: ItemAcervoResponseDTO) {
    setEditandoId(item.id)
    setForm(paraFormulario(item))
    setFormAberto(true)
    setErro(null)
    setAviso(null)
  }

  function campo<K extends keyof MeuItemAcervoDTO>(chave: K, valor: MeuItemAcervoDTO[K]) {
    setForm(f => ({ ...f, [chave]: valor }))
  }

  async function salvar(e: React.FormEvent) {
    e.preventDefault()
    if (!form.titulo.trim() || !form.modalidadeId) {
      setErro("Preencha pelo menos o título e a modalidade.")
      return
    }
    setSalvando(true)
    setErro(null)
    try {
      if (editandoId) {
        await itemAcervoService.atualizarMeu(editandoId, form)
        setAviso("Rascunho atualizado.")
      } else {
        await itemAcervoService.criarMeu(form)
        setAviso("Item criado como rascunho. Agora adicione as imagens e envie para a curadoria.")
      }
      setFormAberto(false)
      await carregar()
    } catch (err) {
      setErro(mensagemDeErro(err, "Não foi possível salvar o item."))
    } finally {
      setSalvando(false)
    }
  }

  async function subirFoto(item: ItemAcervoResponseDTO, arquivo: File | undefined) {
    if (!arquivo) return
    setEnviandoFotoId(item.id)
    setErro(null)
    setAviso(null)
    try {
      await itemAcervoService.adicionarMinhaFoto(item.id, arquivo, {
        legenda: legenda[item.id]?.trim() || undefined,
        autorNomePublico: credito[item.id]?.trim() || undefined,
        ehDestaque: !item.fotos || item.fotos.length === 0,
      })
      setLegenda(l => ({ ...l, [item.id]: "" }))
      setCredito(c => ({ ...c, [item.id]: "" }))
      setAviso("Imagem adicionada.")
      await carregar()
    } catch (err) {
      setErro(mensagemDeErro(err, "Não foi possível enviar a imagem."))
    } finally {
      setEnviandoFotoId(null)
    }
  }

  async function enviarParaCuradoria(item: ItemAcervoResponseDTO) {
    if (!window.confirm("Enviar este item para a curadoria? Depois de enviado, ele não pode mais ser editado por aqui.")) return
    setErro(null)
    setAviso(null)
    try {
      await itemAcervoService.enviarMeuParaCuradoria(item.id)
      setAviso("Item enviado. A curadoria vai analisar e publicar.")
      await carregar()
    } catch (err) {
      setErro(mensagemDeErro(err, "Não foi possível enviar o item."))
    }
  }

  async function apagar(item: ItemAcervoResponseDTO) {
    if (!window.confirm(`Apagar o rascunho "${item.titulo}"?`)) return
    setErro(null)
    setAviso(null)
    try {
      await itemAcervoService.removerMeu(item.id)
      await carregar()
    } catch (err) {
      setErro(mensagemDeErro(err, "Não foi possível apagar o rascunho."))
    }
  }

  const nomeModalidade = (id: string) => modalidades.find(m => m.id === id)?.nome ?? ""

  if (loading) return <p className="text-sm text-acl-muted" role="status">Carregando seu acervo...</p>

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end gap-4">
        <div className="flex-1">
          <h1 className="font-serif text-2xl sm:text-3xl text-acl-ink flex items-center gap-3 mb-1">
            <Archive size={24} className="text-acl-gold-text" aria-hidden="true" />
            Meu acervo
          </h1>
          <p className="text-acl-muted text-sm max-w-2xl">
            Cadastre fotos, recortes, documentos e objetos da sua trajetória. Cada item começa como rascunho:
            você adiciona as imagens e envia para a curadoria, que revisa e publica no acervo.
          </p>
        </div>
        {!formAberto && (
          <button type="button" onClick={abrirNovo} className="btn-primary flex items-center gap-2 text-sm self-start sm:self-auto">
            <Plus size={15} aria-hidden="true" /> Novo item
          </button>
        )}
      </div>

      {erro && (
        <div className="bg-acl-wine/10 border border-acl-wine rounded-sm p-3" role="alert">
          <p className="text-acl-wine text-sm">{erro}</p>
        </div>
      )}
      {aviso && (
        <div className="bg-green-50 border border-green-700 rounded-sm p-3" role="status">
          <p className="text-green-700 text-sm">{aviso}</p>
        </div>
      )}

      {/* Formulário */}
      {formAberto && (
        <form onSubmit={salvar} className="card-editorial p-5 space-y-4" aria-labelledby="titulo-form-item">
          <div className="flex items-center justify-between">
            <h2 id="titulo-form-item" className="font-serif text-lg text-acl-ink">
              {editandoId ? "Editar rascunho" : "Novo item"}
            </h2>
            <button type="button" onClick={() => setFormAberto(false)} className="p-1.5 text-acl-muted hover:text-acl-ink" aria-label="Fechar formulário">
              <X size={18} aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="block md:col-span-2">
              <span className="text-xs text-acl-muted">Título *</span>
              <input className="border border-acl-line rounded-sm p-2.5 text-sm focus:outline-none focus:border-acl-gold-deep bg-white w-full mt-1" value={form.titulo} onChange={e => campo("titulo", e.target.value)} required
                placeholder="Ex.: Final do campeonato estadual de 1998" />
            </label>

            <label className="block">
              <span className="text-xs text-acl-muted">Tipo *</span>
              <select className="border border-acl-line rounded-sm p-2.5 text-sm focus:outline-none focus:border-acl-gold-deep bg-white w-full mt-1" value={form.tipo} onChange={e => campo("tipo", e.target.value as TipoItemAcervo)}>
                {(Object.keys(TIPO_ITEM_LABEL) as TipoItemAcervo[]).map(t => (
                  <option key={t} value={t}>{TIPO_ITEM_LABEL[t]}</option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-xs text-acl-muted">Modalidade *</span>
              <select className="border border-acl-line rounded-sm p-2.5 text-sm focus:outline-none focus:border-acl-gold-deep bg-white w-full mt-1" value={form.modalidadeId} onChange={e => campo("modalidadeId", e.target.value)} required>
                <option value="">Selecione</option>
                {modalidades.map(m => <option key={m.id} value={m.id}>{m.nome}</option>)}
              </select>
            </label>

            <label className="block">
              <span className="text-xs text-acl-muted">Data ou época</span>
              <input className="border border-acl-line rounded-sm p-2.5 text-sm focus:outline-none focus:border-acl-gold-deep bg-white w-full mt-1" value={form.dataOriginal} onChange={e => campo("dataOriginal", e.target.value)}
                placeholder="Ex.: 1998, ou anos 1980" />
            </label>

            <label className="block">
              <span className="text-xs text-acl-muted">Local</span>
              <input className="border border-acl-line rounded-sm p-2.5 text-sm focus:outline-none focus:border-acl-gold-deep bg-white w-full mt-1" value={form.local} onChange={e => campo("local", e.target.value)}
                placeholder="Cidade, estado ou competição" />
            </label>

            <label className="block md:col-span-2">
              <span className="text-xs text-acl-muted">Descrição e contexto</span>
              <textarea className="border border-acl-line rounded-sm p-2.5 text-sm focus:outline-none focus:border-acl-gold-deep bg-white w-full mt-1 min-h-[110px]" value={form.descricao} onChange={e => campo("descricao", e.target.value)}
                placeholder="O que aconteceu, quem aparece, por que esse momento é importante para você" />
            </label>

            <label className="block">
              <span className="text-xs text-acl-muted">Procedência</span>
              <input className="border border-acl-line rounded-sm p-2.5 text-sm focus:outline-none focus:border-acl-gold-deep bg-white w-full mt-1" value={form.procedencia} onChange={e => campo("procedencia", e.target.value)}
                placeholder="Ex.: acervo pessoal, álbum da família" />
            </label>

            <label className="block">
              <span className="text-xs text-acl-muted">Autoria da imagem (se souber)</span>
              <input className="border border-acl-line rounded-sm p-2.5 text-sm focus:outline-none focus:border-acl-gold-deep bg-white w-full mt-1" value={form.fotografoDoador} onChange={e => campo("fotografoDoador", e.target.value)}
                placeholder="Quem fotografou ou produziu" />
            </label>
          </div>

          <label className="flex items-start gap-3 border border-acl-line rounded-sm p-3">
            <input type="checkbox" className="mt-1" checked={form.disponivelParaLicenciamento}
              onChange={e => campo("disponivelParaLicenciamento", e.target.checked)} />
            <span className="text-sm text-acl-ink-soft">
              Quero oferecer este item para licenciamento.
              <span className="block text-xs text-acl-muted mt-1">
                Opcional. Exige o <Link to="/dashboard/contrato" className="underline">contrato de cessão</Link> validado.
                Sem marcar, o item fica no acervo só para memória e pesquisa. O valor é combinado com a curadoria.
              </span>
            </span>
          </label>

          <div className="flex gap-3">
            <button type="submit" disabled={salvando} className="btn-primary text-sm">
              {salvando ? "Salvando..." : editandoId ? "Salvar rascunho" : "Criar rascunho"}
            </button>
            <button type="button" onClick={() => setFormAberto(false)} className="btn-secondary-light text-sm">Cancelar</button>
          </div>
        </form>
      )}

      {formAberto && editandoId && <PessoasNaImagemDoItem key={editandoId} itemId={editandoId} modo="atleta" />}

      {/* Lista */}
      {itens.length === 0 && !formAberto ? (
        <div className="card-editorial p-8 text-center space-y-3">
          <p className="text-sm text-acl-muted">Você ainda não cadastrou nenhum item.</p>
          <button type="button" onClick={abrirNovo} className="btn-secondary-light text-sm">Cadastrar o primeiro item</button>
        </div>
      ) : (
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {itens.map(item => {
            const capa = capaDoItem(item)
            const rascunho = item.status === "RASCUNHO"
            const qtdFotos = item.fotos?.length ?? 0
            return (
              <li key={item.id} className="card-editorial overflow-hidden flex flex-col">
                <div className="aspect-[16/9] bg-acl-field flex items-center justify-center">
                  {capa
                    ? <img src={capa} alt="" className="w-full h-full object-cover" />
                    : <ImageOff size={28} className="text-acl-muted" aria-hidden="true" />}
                </div>
                <div className="p-4 space-y-3 flex-1 flex flex-col">
                  <div className="flex flex-wrap gap-2">
                    <span className={`px-2.5 py-1 border text-xs ${CLASSE_STATUS[item.status] ?? "border-acl-line"}`}>
                      {STATUS_MEU_ITEM_LABEL[item.status] ?? item.status}
                    </span>
                    <span className="px-2.5 py-1 border border-acl-line text-xs text-acl-muted">{TIPO_ITEM_LABEL[item.tipo] ?? item.tipo}</span>
                    {item.disponivelParaLicenciamento && (
                      <span className="px-2.5 py-1 border border-acl-line text-xs text-acl-muted">Quero licenciar</span>
                    )}
                  </div>
                  <div>
                    <h2 className="font-serif text-base text-acl-ink">{item.titulo}</h2>
                    <p className="text-xs text-acl-muted">
                      {[nomeModalidade(item.modalidadeId), item.dataOriginal, `${qtdFotos} ${qtdFotos === 1 ? "imagem" : "imagens"}`]
                        .filter(Boolean).join(" · ")}
                    </p>
                  </div>

                  {rascunho ? (
                    <div className="space-y-3 mt-auto">
                      {qtdFotos > 0 && (
                        <details className="border border-acl-line rounded-sm bg-white">
                          <summary className="cursor-pointer px-3 py-2 text-xs text-acl-ink-soft">
                            Legenda e crédito das imagens ({qtdFotos})
                          </summary>
                          <ul className="px-3">
                            {(item.fotos ?? []).map(f => (
                              <EditorLegendaFoto
                                key={f.publicId}
                                foto={f}
                                salvar={(dados) => itemAcervoService.atualizarMinhaLegendaFoto(item.id, dados)}
                                onSalva={(nova) => setItens(lista => lista.map(it => it.id !== item.id ? it : {
                                  ...it,
                                  fotos: (it.fotos ?? []).map(x => x.publicId === nova.publicId ? nova : x),
                                }))}
                              />
                            ))}
                          </ul>
                        </details>
                      )}
                      <div className="flex flex-col gap-2">
                        <input
                          className="border border-acl-line rounded-sm p-2.5 text-sm focus:outline-none focus:border-acl-gold-deep bg-white flex-1 text-sm"
                          placeholder="Legenda da próxima imagem: quem, onde, quando"
                          aria-label={`Legenda da próxima imagem de ${item.titulo}`}
                          maxLength={600}
                          value={legenda[item.id] ?? ""}
                          onChange={e => setLegenda(l => ({ ...l, [item.id]: e.target.value }))}
                        />
                        <input
                          className="border border-acl-line rounded-sm p-2.5 text-sm focus:outline-none focus:border-acl-gold-deep bg-white flex-1 text-sm"
                          placeholder="Crédito: quem fez a foto e/ou de que acervo ela vem"
                          aria-label={`Crédito da próxima imagem de ${item.titulo}`}
                          maxLength={300}
                          value={credito[item.id] ?? ""}
                          onChange={e => setCredito(c => ({ ...c, [item.id]: e.target.value }))}
                        />
                        <label className={`btn-secondary-light text-sm flex items-center justify-center gap-2 cursor-pointer ${enviandoFotoId === item.id ? "opacity-60 pointer-events-none" : ""}`}>
                          <Upload size={14} aria-hidden="true" />
                          {enviandoFotoId === item.id ? "Enviando..." : "Adicionar imagem"}
                          <input type="file" accept="image/*" className="sr-only"
                            onChange={e => { subirFoto(item, e.target.files?.[0]); e.target.value = "" }} />
                        </label>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button type="button" onClick={() => enviarParaCuradoria(item)} disabled={qtdFotos === 0}
                          className="btn-primary text-sm flex items-center gap-2 disabled:opacity-50"
                          title={qtdFotos === 0 ? "Adicione ao menos uma imagem" : undefined}>
                          <Send size={14} aria-hidden="true" /> Enviar para a curadoria
                        </button>
                        <button type="button" onClick={() => abrirEdicao(item)} className="btn-secondary-light text-sm flex items-center gap-2">
                          <PenLine size={14} aria-hidden="true" /> Editar
                        </button>
                        <button type="button" onClick={() => apagar(item)} className="px-3 py-2 border border-acl-line rounded-sm text-acl-ink-soft hover:text-acl-wine hover:border-acl-wine transition-colors"
                          aria-label={`Apagar rascunho ${item.titulo}`}>
                          <Trash2 size={14} aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs text-acl-muted mt-auto">
                      {item.status === "EM_ANALISE_JURIDICA"
                        ? "A curadoria está analisando este item. Se precisar mudar algo, fale com a curadoria."
                        : item.status === "ARQUIVADO"
                          ? "Item arquivado pela curadoria."
                          : <Link to={`/acervo/item/${item.id}`} className="underline">Ver no acervo público</Link>}
                    </p>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
