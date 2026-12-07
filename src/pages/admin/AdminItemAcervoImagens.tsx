import { useCallback, useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { itemAcervoService } from "@/services/itemAcervoService"
import { ItemAcervoResponseDTO } from "@/types/itemAcervo"
import CamposLegendaCredito from "@/components/CamposLegendaCredito"
import EditorLegendaFoto from "@/components/EditorLegendaFoto"
import { ArrowLeft, Upload, Loader2 } from "lucide-react"

/* =====================================================
   IMAGENS DO ITEM (CURADORIA)
   - Envia novas imagens com legenda e crédito
   - Edita legenda e crédito das imagens já enviadas
     (não mexe no arquivo nem no selo de autenticidade)
   ===================================================== */

export default function AdminItemAcervoImagens() {

  const { itemId } = useParams<{ itemId: string }>()
  const navigate = useNavigate()

  const [item, setItem] = useState<ItemAcervoResponseDTO | null>(null)
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [ehDestaque, setEhDestaque] = useState(true)
  const [legenda, setLegenda] = useState("")
  const [credito, setCredito] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)

  const carregar = useCallback(async () => {
    if (!itemId) return
    try {
      const dados = await itemAcervoService.obterPorIdAdmin(itemId)
      setItem(dados)
      // Já começa com o crédito do item; a curadoria ajusta se a foto for de outra autoria
      setCredito((c) => c || dados.creditoAutoral || "")
      setEhDestaque(!dados.fotos || dados.fotos.length === 0)
    } catch {
      setError("Não foi possível carregar o item.")
    }
  }, [itemId])

  useEffect(() => { carregar() }, [carregar])

  useEffect(() => {
    if (!file) { setPreview(null); return }
    const objectUrl = URL.createObjectURL(file)
    setPreview(objectUrl)
    return () => URL.revokeObjectURL(objectUrl)
  }, [file])

  async function handleUpload() {
    if (!file || !itemId) {
      setError("Item não identificado ou arquivo ausente.")
      return
    }

    try {
      setLoading(true)
      setError(null)
      setAviso(null)

      await itemAcervoService.adicionarFoto(
        itemId,
        file,
        {
          // publicId, versão e URL são preenchidos pelo backend/Cloudinary
          id: undefined,
          publicId: "",
          version: "",
          url: "",
          filename: file.name,

          legenda: legenda.trim() || undefined,
          ehDestaque,
          autorNomePublico: credito.trim() || undefined,
          licenciamentoPermitido: true,
        }
      )

      setAviso("Imagem enviada e vinculada ao item.")
      setFile(null)
      setLegenda("")
      await carregar()
    } catch (err) {
      console.error("Erro no upload:", err)
      setError("Erro ao enviar imagem. Verifique a conexão com o servidor.")
    } finally {
      setLoading(false)
    }
  }

  const fotos = item?.fotos ?? []

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate(-1)}
          aria-label="Voltar"
          className="p-2 border border-acl-line rounded-sm hover:border-acl-gold-deep transition-colors"
        >
          <ArrowLeft size={18} className="text-acl-ink-soft" />
        </button>

        <div>
          <h1 className="font-serif text-2xl text-acl-ink">
            Imagens do item
          </h1>
          <p className="text-sm text-acl-muted">
            {item?.titulo ?? `ID do item: ${itemId}`}
          </p>
        </div>
      </div>

      {error && (
        <div className="bg-acl-wine/10 border border-acl-wine rounded-sm p-3" role="alert">
          <p className="text-acl-wine text-sm">{error}</p>
        </div>
      )}
      {aviso && (
        <div className="bg-acl-gold/10 border border-acl-gold-deep rounded-sm p-3" role="status">
          <p className="text-acl-ink-soft text-sm">{aviso}</p>
        </div>
      )}

      {/* Imagens já enviadas */}
      <div className="card-editorial p-6">
        <h2 className="font-serif text-lg text-acl-ink">Imagens deste item</h2>
        <p className="text-xs text-acl-muted mt-1 mb-3">
          Toda imagem leva legenda (o que se vê: quem, onde, quando) e crédito (autoria e/ou acervo de origem).
          Mudar estes textos não altera o arquivo nem o selo de autenticidade.
        </p>
        {fotos.length === 0 ? (
          <p className="text-sm text-acl-muted">Nenhuma imagem enviada ainda.</p>
        ) : (
          <ul>
            {fotos.map((f) => (
              <EditorLegendaFoto
                key={f.publicId}
                foto={f}
                salvar={(dados) => itemAcervoService.atualizarLegendaFoto(itemId!, dados)}
                onSalva={(nova) =>
                  setItem((it) => it && { ...it, fotos: (it.fotos ?? []).map((x) => x.publicId === nova.publicId ? nova : x) })
                }
              />
            ))}
          </ul>
        )}
      </div>

      {/* Nova imagem */}
      <div className="card-editorial p-6 space-y-5">
        <h2 className="font-serif text-lg text-acl-ink">Enviar nova imagem</h2>
        <div>
          <label htmlFor="campo-1" className="block text-sm text-acl-ink-soft mb-2">
            Selecionar arquivo original (alta resolução)
          </label>
          <input id="campo-1"
            type="file"
            accept="image/*"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="w-full text-sm text-acl-ink-soft file:mr-4 file:py-2 file:px-4 file:border file:border-acl-line file:rounded-sm file:bg-white file:text-acl-ink-soft hover:file:border-acl-gold-deep cursor-pointer"
          />
        </div>

        <CamposLegendaCredito
          idBase="nova-foto"
          rotulo="nova imagem"
          legenda={legenda}
          credito={credito}
          onLegenda={setLegenda}
          onCredito={setCredito}
        />

        <label className="flex items-center gap-2.5 text-sm text-acl-ink-soft cursor-pointer">
          <input
            type="checkbox"
            checked={ehDestaque}
            onChange={(e) => setEhDestaque(e.target.checked)}
            className="w-4 h-4 accent-acl-gold-deep"
          />
          Marcar como foto de destaque deste item
        </label>

        {preview && (
          <div className="space-y-2 pt-4 border-t border-acl-line">
            <p className="text-xs text-acl-muted">
              Pré-visualização do arquivo
            </p>
            <div className="relative aspect-video border border-acl-line bg-acl-cream overflow-hidden">
              <img
                src={preview}
                alt="Pré-visualização"
                className="w-full h-full object-contain"
              />
            </div>
          </div>
        )}

        <div className="pt-2">
          <button
            onClick={handleUpload}
            disabled={loading || !file}
            className={`w-full btn-primary flex items-center justify-center gap-2 ${
              (loading || !file) ? "opacity-50 cursor-not-allowed" : ""
            }`}
          >
            {loading ? <Loader2 className="animate-spin" size={16} /> : <Upload size={16} />}
            {loading ? "Enviando para o acervo..." : "Confirmar e vincular imagem"}
          </button>
        </div>
      </div>

      <div className="bg-acl-gold/10 border border-acl-gold-deep rounded-sm p-4">
        <p className="text-xs text-acl-ink-soft">
          Nota: após o upload, o sistema gerará automaticamente as versões com marca d'água para visualização pública.
        </p>
      </div>
    </div>
  )
}
