import { useEffect, useState } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { modalidadeService } from "@/services/modalidadeService"
import { ModalidadePublicaDTO } from "@/types/modalidade"
import { itemAcervoService } from "@/services/itemAcervoService"
import { ItemAcervoResponseDTO } from "@/types/itemAcervo"
import CardItemAcervo from "@/components/CardItemAcervo"
import { htmlSeguro } from "@/utils/html"
import { ArrowLeft } from "lucide-react"
import { useSeo } from "@/seo/useSeo"
import { seoModalidade } from "@/seo/metadados"

export default function ModalidadeDetail() {
  const { slug } = useParams<{ slug: string }>()
  const navigate = useNavigate()

  const [modalidade, setModalidade] = useState<ModalidadePublicaDTO | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [itens, setItens] = useState<ItemAcervoResponseDTO[]>([])

  useSeo(modalidade ? seoModalidade(modalidade) : null)

  useEffect(() => {
    if (!slug) {
      setError("Identificador da modalidade não informado.")
      setLoading(false)
      return
    }

    modalidadeService
      .buscarPorSlug(slug)
      .then((data) => {
        setModalidade(data)
        // Itens do acervo da modalidade: falha aqui não derruba a página
        itemAcervoService
          .listarPorModalidade(data.id)
          .then(setItens)
          .catch(() => setItens([]))
      })
      .catch((err) => {
        console.error("Erro ao buscar modalidade:", err)
        setError("Não foi possível carregar os detalhes desta modalidade.")
      })
      .finally(() => setLoading(false))
  }, [slug])

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center bg-acl-cream">
        <div className="text-center">
          <div className="w-10 h-10 bg-acl-gold rounded-sm mx-auto mb-4 animate-fade-pulse" />
          <p className="text-sm text-acl-muted">Carregando história...</p>
        </div>
      </div>
    )

  if (error || !modalidade)
    return (
      <div className="min-h-screen flex items-center justify-center bg-acl-cream px-6">
        <div className="text-center">
          <p className="text-acl-wine mb-6">{error}</p>
          <button
            onClick={() => navigate("/modalidades")}
            className="btn-secondary-light"
          >
            Voltar para a lista
          </button>
        </div>
      </div>
    )

  const fotoDestaqueUrl = modalidade.fotoDestaquePublicId
    ? `https://res.cloudinary.com/dcet9fpu0/image/upload/${modalidade.fotoDestaquePublicId}`
    : null

  return (
    <div className="bg-acl-cream min-h-screen">

      {/* Botão Voltar */}
      <div className="max-w-5xl mx-auto px-6 pt-8">
        <button
          onClick={() => navigate("/modalidades")}
          className="inline-flex items-center gap-2 text-sm text-acl-ink-soft hover:text-acl-gold-text transition-colors"
        >
          <ArrowLeft size={16} /> Voltar
        </button>
      </div>

      {/* Foto de destaque */}
      {fotoDestaqueUrl && (
        <section className="mt-8 px-6">
          <div className="max-w-5xl mx-auto">
            <div className="bg-acl-line/10 border border-acl-line flex justify-center">
              <img
                src={fotoDestaqueUrl}
                alt={`Foto de destaque da modalidade ${modalidade.nome}`}
                className="w-full max-h-[640px] object-contain"
              />
            </div>
            {(modalidade as any).legendaFotoDestaque && (
              <p className="mt-3 text-xs text-acl-muted text-center italic">
                {(modalidade as any).legendaFotoDestaque}
              </p>
            )}
          </div>
        </section>
      )}

      {/* Título */}
      <section className="py-14 px-6">
        <div className="max-w-5xl mx-auto text-center">
          <h1 className="font-serif text-3xl md:text-5xl text-acl-ink">
            {modalidade.nome}
          </h1>
        </div>
      </section>

      {/* História */}
      <section className="py-14 px-6 bg-white border-t border-acl-line">
        <div className="max-w-3xl mx-auto">
          <h2 className="mb-3">História e contexto</h2>
          <div className="w-12 h-px bg-acl-gold-deep mb-8" />

          {modalidade.historia ? (
            <div
              className="prose prose-sm max-w-none text-acl-ink-soft"
              dangerouslySetInnerHTML={{ __html: htmlSeguro(modalidade.historia) }}
              style={{
                lineHeight: "1.8",
              }}
            />
          ) : (
            <p className="text-acl-muted">
              Nenhuma descrição histórica disponível no momento.
            </p>
          )}
        </div>
      </section>

      {/* Itens do acervo desta modalidade */}
      {itens.length > 0 && (
        <section className="py-14 px-6 bg-acl-cream border-t border-acl-line">
          <div className="max-w-6xl mx-auto">
            <h2 className="mb-3">Itens do acervo</h2>
            <div className="w-12 h-px bg-acl-gold-deep mb-10" />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {itens.map((item) => (
                <CardItemAcervo key={item.id} item={item} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Galeria Fotográfica */}
      {modalidade.fotos && modalidade.fotos.length > 0 && (
        <section className="py-14 px-6 bg-acl-ink">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-acl-cream mb-10">Acervo fotográfico</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {modalidade.fotos.map((foto) => (
                <div key={foto.publicId} className="bg-white overflow-hidden">
                  <div className="h-64 bg-acl-line/10 flex items-center justify-center overflow-hidden">
                    <img
                      src={foto.urlVisualizacao}
                      alt={foto.legenda}
                      className="max-w-full max-h-full object-contain"
                    />
                  </div>
                  {foto.legenda && (
                    <p className="p-4 text-sm text-acl-ink-soft leading-relaxed">
                      {foto.legenda}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
