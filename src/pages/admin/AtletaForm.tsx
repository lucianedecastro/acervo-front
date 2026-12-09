import { useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { atletaService } from "@/services/atletaService"
import { modalidadeService } from "@/services/modalidadeService"
import { Modalidade } from "@/types/modalidade"
import {
  CategoriaAtleta,
  LocalAtleta,
  StatusAtleta,
  StatusVerificacao,
  TipoChavePix,
} from "@/types/atleta"
import { UserPlus, Save, X, Upload } from "lucide-react"
import RichTextEditor from "@/components/RichTextEditor"
import SeletorCidadeNatal from "@/components/SeletorCidadeNatal"
import CamposLegendaCredito from "@/components/CamposLegendaCredito"

export default function AtletaForm() {
  const { id } = useParams<{ id: string }>()
  const isEditing = Boolean(id)
  const navigate = useNavigate()

  /* =====================
     ESTADOS BASE
     ===================== */

  const [nome, setNome] = useState("")
  const [nomeSocial, setNomeSocial] = useState("")
  const [email, setEmail] = useState("")
  const [cpf, setCpf] = useState("")
  const [senha, setSenha] = useState("")
  const [biografia, setBiografia] = useState("")
  const [categoria, setCategoria] = useState<CategoriaAtleta>("HISTORICA")

  /* =====================
     MODALIDADES
     ===================== */

  const [modalidades, setModalidades] = useState<Modalidade[]>([])
  const [modalidadesSelecionadas, setModalidadesSelecionadas] = useState<string[]>([])

  /* =====================
     CURADORIA (ADMIN)
     ===================== */

  const [statusAtleta, setStatusAtleta] = useState<StatusAtleta>("ATIVO")
  const [pioneira, setPioneira] = useState(false)
  const [naturalidade, setNaturalidade] = useState<LocalAtleta | null>(null)
  const [slugAtual, setSlugAtual] = useState("")
  const [nomeSalvo, setNomeSalvo] = useState("")
  const [atualizandoSlug, setAtualizandoSlug] = useState(false)
  const [statusVerificacao, setStatusVerificacao] =
    useState<StatusVerificacao>("PENDENTE")
  const [observacoesAdmin, setObservacoesAdmin] = useState("")

  /* =====================
     REPRESENTAÇÃO
     ===================== */

  const [nomeRepresentante, setNomeRepresentante] = useState("")
  const [cpfRepresentante, setCpfRepresentante] = useState("")
  const [vinculoRepresentante, setVinculoRepresentante] = useState("")

  /* =====================
     FINANCEIRO
     ===================== */

  const [tipoChavePix, setTipoChavePix] = useState<TipoChavePix>("CPF")
  const [chavePix, setChavePix] = useState("")
  const [banco, setBanco] = useState("")
  const [agencia, setAgencia] = useState("")
  const [conta, setConta] = useState("")
  const [tipoConta, setTipoConta] = useState("")
  const [comissaoPlataformaDiferenciada, setComissaoPlataformaDiferenciada] =
    useState(0)
  const [contratoAssinado, setContratoAssinado] = useState(false)
  const [linkContratoDigital, setLinkContratoDigital] = useState("")
  const [dadosContato, setDadosContato] = useState("")

  /* =====================
     MÍDIA
     ===================== */

  const [fotoPerfilFile, setFotoPerfilFile] = useState<File | null>(null)
  const [fotoDestaqueFile, setFotoDestaqueFile] = useState<File | null>(null)

  const [legendaFotoPerfil, setLegendaFotoPerfil] = useState("")
  const [legendaFotoDestaque, setLegendaFotoDestaque] = useState("")
  const [creditoFotoPerfil, setCreditoFotoPerfil] = useState("")
  const [creditoFotoDestaque, setCreditoFotoDestaque] = useState("")
  // Para só gravar legenda/crédito quando algo mudou
  const [legendasSalvas, setLegendasSalvas] = useState({ perfil: "", destaque: "" })
  const [temFotoPerfil, setTemFotoPerfil] = useState(false)
  const [temFotoDestaque, setTemFotoDestaque] = useState(false)

  const [fotoPerfilPreview, setFotoPerfilPreview] = useState<string | null>(null)
  const [fotoDestaquePreview, setFotoDestaquePreview] = useState<string | null>(null)

  /* =====================
     UI
     ===================== */

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  /* =====================
     INIT
     ===================== */

  useEffect(() => {
    async function init() {
      try {
        setLoading(true)

        const mods = await modalidadeService.listarAdmin()
        setModalidades(mods)

        if (isEditing && id) {
          const data = await atletaService.buscarPorId(id)

          setNome(data.nome || "")
          setNomeSalvo(data.nome || "")
          setSlugAtual(data.slug || "")
          setNomeSocial(data.nomeSocial || "")
          setEmail(data.email || "")
          setCpf(data.cpf || "")
          setBiografia(data.biografia || "")
          setCategoria(data.categoria || "HISTORICA")
          setModalidadesSelecionadas(data.modalidadesIds || [])
          setStatusAtleta(data.statusAtleta || "ATIVO")
          setPioneira(Boolean(data.pioneira))
          setNaturalidade(data.naturalidade ?? null)
          setStatusVerificacao(data.statusVerificacao || "PENDENTE")
          setObservacoesAdmin(data.observacoesAdmin || "")

          const perfil = data.fotoPerfil
          const destaque = data.fotoDestaque
          setTemFotoPerfil(Boolean(perfil?.url))
          setTemFotoDestaque(Boolean(destaque?.url))
          if (perfil?.url) setFotoPerfilPreview(perfil.url)
          if (destaque?.url) setFotoDestaquePreview(destaque.url)
          else if (data.fotoDestaqueUrl) setFotoDestaquePreview(data.fotoDestaqueUrl)
          setLegendaFotoPerfil(perfil?.legenda || "")
          setCreditoFotoPerfil(perfil?.credito || "")
          setLegendaFotoDestaque(destaque?.legenda || "")
          setCreditoFotoDestaque(destaque?.credito || "")
          setLegendasSalvas({
            perfil: `${perfil?.legenda || ""}|${perfil?.credito || ""}`,
            destaque: `${destaque?.legenda || ""}|${destaque?.credito || ""}`,
          })
        }
      } finally {
        setLoading(false)
      }
    }

    init()
  }, [id, isEditing])

  const slugProposto = gerarSlug(nomeSalvo)
  const nomeAlterado = nome.trim() !== nomeSalvo.trim()

  async function atualizarEndereco() {
    if (!id) return
    setAtualizandoSlug(true)
    try {
      const atualizada = await atletaService.atualizarSlug(id)
      setSlugAtual(atualizada.slug || "")
    } catch (err) {
      console.error("Erro ao atualizar endereço:", err)
      alert("Não foi possível atualizar o endereço. Tente de novo.")
    } finally {
      setAtualizandoSlug(false)
    }
  }

  /* =====================
     SUBMIT
     ===================== */

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)

    const payload = {
      nome,
      nomeSocial,
      cpf,
      email,
      // Só envia senha se foi digitada: antes, toda edição trocava a senha para um padrão
      senha: senha || undefined,
      modalidades: modalidadesSelecionadas,
      biografia,
      categoria,
      statusAtleta,
      pioneira,
      // Objeto vazio apaga a cidade natal; nunca nulo, para a API não "manter" a antiga.
      naturalidade: naturalidade ?? { uf: "", cidade: "" },
    }

    try {
      let atletaId = id

      if (isEditing && id) {
        await atletaService.atualizar(id, payload as any)
      } else {
        const nova = await atletaService.criar(payload as any)
        atletaId = nova.id
      }

      if (atletaId) {
        if (statusVerificacao) {
          await atletaService.verificarAtleta(
            atletaId,
            statusVerificacao,
            observacoesAdmin || undefined
          )
        }

        if (fotoPerfilFile) {
          await atletaService.uploadFotoPerfil(atletaId, fotoPerfilFile)
        }

        if (fotoDestaqueFile) {
          await atletaService.uploadFotoDestaque(atletaId, fotoDestaqueFile)
        }

        // Legenda e crédito: grava quando há foto e (foto nova ou texto alterado)
        const perfilAtual = `${legendaFotoPerfil.trim()}|${creditoFotoPerfil.trim()}`
        if ((fotoPerfilFile || temFotoPerfil) && (fotoPerfilFile || perfilAtual !== legendasSalvas.perfil)) {
          await atletaService.atualizarLegendaFoto(atletaId, "perfil", {
            legenda: legendaFotoPerfil,
            credito: creditoFotoPerfil,
          })
        }
        const destaqueAtual = `${legendaFotoDestaque.trim()}|${creditoFotoDestaque.trim()}`
        if ((fotoDestaqueFile || temFotoDestaque) && (fotoDestaqueFile || destaqueAtual !== legendasSalvas.destaque)) {
          await atletaService.atualizarLegendaFoto(atletaId, "destaque", {
            legenda: legendaFotoDestaque,
            credito: creditoFotoDestaque,
          })
        }
      }

      navigate("/admin/atletas")
    } catch (err) {
      console.error(err)
      alert("Erro ao salvar atleta.")
    } finally {
      setSaving(false)
    }
  }

  if (loading) return null

  return (
    <form onSubmit={handleSubmit} className="space-y-8 max-w-5xl mx-auto">
      <h1 className="text-4xl font-medium flex items-center gap-3">
        <UserPlus />
        {isEditing ? `Editar: ${nome}` : "Nova Inserção Curatorial"}
      </h1>

      {/* DADOS PRINCIPAIS */}
      <section className="bg-white border border-acl-line rounded p-6 space-y-4">
        <h2 className="text-xl font-medium">Dados da Atleta</h2>

        <input
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          placeholder="Nome da atleta"
          className="w-full border border-acl-line p-3"
          required
        />

        <div className="space-y-1">
          <label htmlFor="nova-senha" className="text-sm text-acl-muted">
            {isEditing ? "Nova senha de acesso (opcional)" : "Senha de acesso (opcional)"}
          </label>
          <input
            id="nova-senha"
            type="password"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            autoComplete="new-password"
            minLength={8}
            placeholder={isEditing ? "Deixe em branco para manter a senha atual" : "Mínimo de 8 caracteres"}
            className="w-full border border-acl-line p-3"
          />
          <p className="text-xs text-acl-muted">
            Use para contas de teste ou quando a atleta não tem e-mail válido para recuperar a senha.
          </p>
        </div>

        {isEditing && slugAtual && (
          <div className="text-sm text-acl-muted space-y-2">
            <p>
              Endereço público: <code className="text-acl-ink">/atleta/{slugAtual}</code>
            </p>
            {nomeAlterado ? (
              <p>Salve o novo nome para poder atualizar o endereço.</p>
            ) : (
              slugProposto &&
              slugProposto !== slugAtual && (
                <div className="flex flex-wrap items-center gap-3">
                  <span>
                    Pelo nome atual, o endereço seria <code className="text-acl-ink">/atleta/{slugProposto}</code>.
                  </span>
                  <button
                    type="button"
                    onClick={atualizarEndereco}
                    disabled={atualizandoSlug}
                    className="border border-acl-gold text-acl-gold-text px-3 py-1.5 rounded hover:bg-acl-gold/10 disabled:opacity-50"
                  >
                    {atualizandoSlug ? "Atualizando..." : "Atualizar endereço"}
                  </button>
                  <span className="w-full text-xs">
                    O endereço antigo continua funcionando e leva para o novo.
                  </span>
                </div>
              )
            )}
          </div>
        )}

        <select
          value={categoria}
          aria-label="Categoria da atleta"
          onChange={(e) => setCategoria(e.target.value as CategoriaAtleta)}
          className="w-full border border-acl-line p-3"
        >
          <option value="ATIVA">ATIVA</option>
          <option value="HISTORICA">HISTÓRICA</option>
          <option value="ESPOLIO">ESPÓLIO</option>
        </select>

        <select
          value={statusVerificacao}
          aria-label="Situação da verificação"
          onChange={(e) => setStatusVerificacao(e.target.value as StatusVerificacao)}
          className="w-full border border-acl-line p-3"
        >
          <option value="PENDENTE">PENDENTE</option>
          <option value="VERIFICADO">VERIFICADO</option>
          <option value="REJEITADO">REJEITADO</option>
          <option value="MEMORIAL_PUBLICO">MEMORIAL PÚBLICO</option>
        </select>

        <select
          value={statusAtleta}
          aria-label="Status da atleta"
          onChange={(e) => setStatusAtleta(e.target.value as StatusAtleta)}
          className="w-full border border-acl-line p-3"
        >
          <option value="ATIVO">ATIVO</option>
          <option value="INATIVO">INATIVO</option>
          <option value="SUSPENSO">SUSPENSO</option>
        </select>

        <label className="flex items-start gap-3 border border-acl-gold-deep/60 bg-acl-cream p-4 cursor-pointer">
          <input
            type="checkbox"
            checked={pioneira}
            onChange={(e) => setPioneira(e.target.checked)}
            className="mt-1 w-4 h-4 accent-acl-gold-deep"
          />
          <span>
            <span className="block font-medium text-acl-ink">Protagonista</span>
            <span className="block text-xs text-acl-muted">
              Marcada, a atleta aparece na seção Protagonistas da Home e na página /protagonistas.
            </span>
          </span>
        </label>
      </section>

      {/* MODALIDADES */}
      <section className="bg-white border border-acl-line rounded p-6 space-y-4">
        <h2 className="text-xl font-medium">Modalidades</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {modalidades.map((modalidade) => (
        <label
        key={modalidade.id}
        className="flex items-center gap-3 border border-acl-line p-3 cursor-pointer font-medium"
      >
        <input
          type="checkbox"
          checked={modalidadesSelecionadas.includes(modalidade.id)}
          onChange={(e) => {
            if (e.target.checked) {
              setModalidadesSelecionadas((prev) => [
                ...prev,
                modalidade.id,
              ])
            } else {
              setModalidadesSelecionadas((prev) =>
                prev.filter((id) => id !== modalidade.id)
              )
            }
          }}
          className="w-5 h-5"
        />
        {modalidade.nome}
        </label>
    ))}
    </div>
    </section>


      {/* CIDADE NATAL */}
      <section className="card-editorial p-6 space-y-3">
        <h2 className="text-sm text-acl-ink-soft">Cidade natal</h2>
        <p className="text-xs text-acl-muted">Aparece no perfil público e no Mapa das atletas.</p>
        <SeletorCidadeNatal value={naturalidade} onChange={setNaturalidade} idPrefixo="admin-natal" />
      </section>

      {/* BIOGRAFIA */}
      <section className="card-editorial p-6 space-y-3">
        <h2 className="text-sm text-acl-ink-soft">Biografia</h2>
        <RichTextEditor
          value={biografia}
          onChange={setBiografia}
          placeholder="Conte a trajetória desta atleta no esporte brasileiro..."
          minHeight="220px"
        />
      </section>

      {/* IMAGENS */}
      <section className="card-editorial p-6 space-y-5">
        <h2 className="text-sm text-acl-ink-soft">Imagens</h2>

        {/* Foto de Perfil */}
        <div className="space-y-2.5">
          <label className="block text-xs text-acl-muted">Foto de perfil</label>

          {fotoPerfilPreview && (
            <img
              src={fotoPerfilPreview}
              className="w-28 border border-acl-line rounded-sm"
              alt="Pré-visualização foto de perfil"
            />
          )}

          <label className="flex items-center gap-2 text-sm text-acl-ink-soft cursor-pointer">
            <Upload size={15} /> Enviar arquivo
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0] || null
                setFotoPerfilFile(file)
                if (file) setFotoPerfilPreview(URL.createObjectURL(file))
              }}
            />
          </label>

          <CamposLegendaCredito
            idBase="foto-perfil"
            rotulo="foto de perfil"
            legenda={legendaFotoPerfil}
            credito={creditoFotoPerfil}
            onLegenda={setLegendaFotoPerfil}
            onCredito={setCreditoFotoPerfil}
            exemploLegenda="Ex.: Aida dos Santos, Jogos Olímpicos de Tóquio, 1964"
          />
        </div>

        {/* Foto de Destaque */}
        <div className="space-y-2.5 pt-4 border-t border-acl-line">
          <label className="block text-xs text-acl-muted">Foto de destaque</label>

          {fotoDestaquePreview && (
            <img
              src={fotoDestaquePreview}
              className="w-full max-w-md border border-acl-line rounded-sm"
              alt="Pré-visualização foto de destaque"
            />
          )}

          <label className="flex items-center gap-2 text-sm text-acl-ink-soft cursor-pointer">
            <Upload size={15} /> Enviar arquivo
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0] || null
                setFotoDestaqueFile(file)
                if (file) setFotoDestaquePreview(URL.createObjectURL(file))
              }}
            />
          </label>

          <CamposLegendaCredito
            idBase="foto-destaque"
            rotulo="foto de destaque"
            legenda={legendaFotoDestaque}
            credito={creditoFotoDestaque}
            onLegenda={setLegendaFotoDestaque}
            onCredito={setCreditoFotoDestaque}
            exemploLegenda="Ex.: Marta com a taça do Mundial sub-20, 2002"
          />
          <p className="text-[11px] text-acl-muted">
            Legenda e crédito aparecem abaixo da foto no perfil público. Ao trocar a foto, confira os dois campos.
          </p>
        </div>
      </section>

      {/* BOTÕES */}
      <div className="flex gap-3">
        <button
          type="submit"
          disabled={saving}
          className="btn-primary flex items-center gap-2 disabled:opacity-50"
        >
          <Save size={16} /> {saving ? "Salvando..." : "Salvar"}
        </button>
        <button
          type="button"
          onClick={() => navigate("/admin/atletas")}
          className="btn-secondary-light flex items-center gap-2"
        >
          <X size={16} /> Cancelar
        </button>
      </div>
    </form>
  )
}

/** Mesmo cálculo de slug da API (AtletaService.generateSlug) */
function gerarSlug(nome: string): string {
  return nome
    .trim()
    .replace(/\s/g, "-")
    .normalize("NFD")
    .replace(/[^\w-]/g, "")
    .toLowerCase()
    .replace(/-{2,}/g, "-")
    .replace(/(^-|-$)/g, "")
}
