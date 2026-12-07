import { useEffect, useState } from "react"
import { useParams, useNavigate, Link } from "react-router-dom"
import { itemAcervoService } from "@/services/itemAcervoService"
import { ItemAcervoResponseDTO, TIPO_ITEM_LABEL } from "@/types/itemAcervo"
import { modalidadeService } from "@/services/modalidadeService"
import { ArrowLeft, ShieldCheck, Download, Info, Tag } from "lucide-react"
import { cloudinaryImage } from "@/utils/cloudinary"
import { protecaoAnticopia } from "@/utils/protecaoImagem"
import LegendaImagem from "@/components/LegendaImagem"
import SeloAutenticidade from "@/components/SeloAutenticidade"
import PedidoLicenciamentoModal from "@/components/PedidoLicenciamentoModal"

export default function ItemAcervoDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [item, setItem] = useState<ItemAcervoResponseDTO | null>(null)
  const [loading, setLoading] = useState(true)
  const [modalidade, setModalidade] = useState<{ nome: string; slug?: string } | null>(null)
  const [pedindo, setPedindo] = useState(false)
  const [fotoSelecionada, setFotoSelecionada] = useState<string | null>(null)

  useEffect(() => {
    async function carregarItem() {
      if (!id) return
      try {
        const data = await itemAcervoService.obterPorId(id)
        setItem(data)
        if (data.modalidadeId) {
          // Nome real da modalidade do item (o acervo cobre todas as modalidades)
          modalidadeService
            .buscarPorId(data.modalidadeId)
            .then((m) => setModalidade({ nome: m.nome, slug: m.slug }))
            .catch(() => setModalidade(null))
        }
      } catch (error) {
        console.error("Erro ao carregar detalhes:", error)
      } finally {
        setLoading(false)
      }
    }
    carregarItem()
  }, [id])

  if (loading)
    return (
      <div className="p-10 text-center text-sm text-acl-muted animate-fade-pulse">
        Sincronizando dados do acervo...
      </div>
    )

  if (!item)
    return (
      <div className="p-10 text-center text-acl-wine">
        Item não localizado no catálogo.
      </div>
    )

  /**
   * Resolução da imagem principal:
   * - Prioriza foto de destaque
   * - Fallback para a primeira foto disponível
   */
  const fotos = (item.fotos ?? []).filter((f) => f.publicId && f.version)
  const fotoObj =
    fotos.find((f) => f.publicId === fotoSelecionada) ||
    fotos.find((f) => f.ehDestaque) ||
    fotos[0]
  // Crédito da foto; sem ele, o crédito autoral do item
  const creditoFoto = fotoObj?.autorNomePublico || item.creditoAutoral

  /**
   * URL protegida com marca d'água:
   * - Sempre derivada no frontend
   * - Contexto de detalhe (resolução maior)
   */
  const urlComProtecao =
    fotoObj?.publicId && fotoObj?.version
      ? cloudinaryImage({
          publicId: fotoObj.publicId,
          version: fotoObj.version,
          contexto: "detalhe-item",
        })
      : null

  const fotoPrincipal = urlComProtecao || null
  const licenciavel = item.disponivelParaLicenciamento && item.status === "DISPONIVEL_LICENCIAMENTO"

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-8 bg-acl-cream">
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-2 text-sm text-acl-ink-soft hover:text-acl-gold-text transition-colors"
      >
        <ArrowLeft size={16} /> Voltar para a galeria
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Coluna da Imagem */}
        <div className="space-y-4">
          <div className="relative border border-acl-line bg-white aspect-square overflow-hidden group">
            {/* Overlay de Proteção */}
            <div
              className="img-protegida absolute inset-0 z-30 select-none"
              {...protecaoAnticopia}
            />

            {fotoPrincipal ? (
              <img
                src={fotoPrincipal}
                alt={fotoObj?.legenda || item.titulo}
                {...protecaoAnticopia}
                className="img-protegida w-full h-full object-contain pointer-events-none select-none z-10"
                onError={(e) => {
                  /**
                   * Em caso de erro:
                   * - removemos o src
                   * - mantemos apenas o fallback visual
                   */
                  e.currentTarget.style.display = "none"
                }}
              />
            ) : (
              <div className="flex items-center justify-center h-full text-acl-muted p-8 text-center text-sm">
                Aguardando processamento da mídia
              </div>
            )}

            <div className="absolute bottom-3 right-3 bg-acl-ink text-acl-cream px-3 py-1.5 text-[11px] z-40">
              Visualização pública — original sob licenciamento
            </div>
          </div>

          {fotoObj && (
            <LegendaImagem
              como="div"
              legenda={fotoObj.legenda}
              credito={creditoFoto}
              className="!text-sm"
            />
          )}

          {fotos.length > 1 && (
            <ul className="flex flex-wrap gap-2" aria-label="Outras imagens deste item">
              {fotos.map((f, i) => {
                const ativa = f.publicId === fotoObj?.publicId
                return (
                  <li key={f.publicId}>
                    <button
                      type="button"
                      onClick={() => setFotoSelecionada(f.publicId)}
                      aria-pressed={ativa}
                      aria-label={`Ver imagem ${i + 1} de ${fotos.length}${f.legenda ? `: ${f.legenda}` : ""}`}
                      className={`w-16 h-16 border overflow-hidden bg-white ${ativa ? "border-acl-gold-deep ring-1 ring-acl-gold-deep" : "border-acl-line hover:border-acl-gold-deep"}`}
                    >
                      <img
                        src={cloudinaryImage({ publicId: f.publicId, version: f.version!, contexto: "card-atleta" })}
                        alt=""
                        {...protecaoAnticopia}
                        className="img-protegida w-full h-full object-cover pointer-events-none select-none"
                      />
                    </button>
                  </li>
                )
              })}
            </ul>
          )}

          <p className="text-xs text-acl-muted text-center leading-relaxed">
            Imagem com marca d&apos;água do Acervo. O arquivo original é entregue somente sob licenciamento.<br />
            Proteção por direitos autorais • Acervo Carmen Lydia
          </p>
        </div>

        {/* Coluna de Dados */}
        <div className="space-y-6">
          <header className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {modalidade?.slug ? (
                <Link
                  to={`/modalidades/${modalidade.slug}`}
                  className="inline-block border border-acl-line bg-white px-3 py-1 text-xs text-acl-ink-soft hover:border-acl-gold-deep hover:text-acl-gold-text transition-colors"
                >
                  {modalidade.nome}
                </Link>
              ) : (
                <span className="inline-block border border-acl-line bg-white px-3 py-1 text-xs text-acl-ink-soft">
                  {modalidade?.nome || "História esportiva"}
                </span>
              )}
              <span className="inline-block border border-acl-line bg-white px-3 py-1 text-xs text-acl-ink-soft">
                {item.tipo ? TIPO_ITEM_LABEL[item.tipo] ?? item.tipo : "Foto"}
              </span>
            </div>

            <h1 className="font-serif text-2xl sm:text-3xl text-acl-ink border-b border-acl-line pb-5">
              {item.titulo}
            </h1>
          </header>

          <div className="space-y-3">
            <h3 className="flex items-center gap-2 text-xs text-acl-muted">
              <Info size={14} /> Contexto histórico
            </h3>
            <p className="aside-serif text-acl-ink-soft text-lg bg-white p-4 border-l-2 border-acl-gold-deep">
              {item.descricao || "Item catalogado sem descrição narrativa."}
            </p>
          </div>

          {/* Licenciamento */}
          <div className="bg-white border border-acl-line p-6 space-y-4">
            <div className="flex items-start gap-3">
              <ShieldCheck className="shrink-0 text-acl-gold-text" size={26} strokeWidth={1.5} />
              <div>
                <h4 className="text-xs text-acl-ink mb-1">Licenciamento de uso</h4>
                <p className="text-xs text-acl-muted leading-relaxed">
                  {licenciavel
                    ? "Disponível para licenciamento. A curadoria analisa cada pedido e o original em alta resolução é entregue por e-mail após o pagamento."
                    : "Uso restrito a fins de pesquisa acadêmica e jornalística."}
                </p>
              </div>
            </div>

            {licenciavel ? (
              <button
                onClick={() => setPedindo(true)}
                className="w-full bg-acl-ink text-acl-cream text-sm py-3.5 flex items-center justify-center gap-3 hover:bg-acl-gold-deep hover:text-acl-ink transition-colors"
              >
                <Download size={16} />
                Solicitar original em alta resolução
              </button>
            ) : (
              <p className="text-xs text-acl-muted">
                Para pesquisa, escreva para a curadoria pelo e-mail indicado no rodapé.
              </p>
            )}
          </div>

          {pedindo && (
            <PedidoLicenciamentoModal itemId={item.id} itemTitulo={item.titulo} onFechar={() => setPedindo(false)} />
          )}

          <SeloAutenticidade item={item} />

          {/* Rodapé de Metadados */}
          <div className="grid grid-cols-2 gap-4">
            <div className="border border-acl-line p-3 bg-white">
              <span className="block text-[11px] text-acl-muted mb-1">Procedência</span>
              <span className="text-xs text-acl-ink">
                {item.procedencia || "Acervo Carmen Lydia"}
              </span>
            </div>
            <div className="border border-acl-line p-3 bg-white">
              <span className="block text-[11px] text-acl-muted mb-1">Catálogo</span>
              <span className="text-xs text-acl-ink">
                {item.status === "MEMORIAL" ? "Arquivo histórico" : "Exibição ativa"}
              </span>
            </div>
          </div>

          <div className="pt-4 border-t border-acl-line">
            <span className="text-[11px] text-acl-muted flex items-center gap-2">
              <Tag size={12} /> Local: {item.local || "Não identificado"} • Registro: {item.id}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}