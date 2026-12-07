import { useEffect, useState } from "react"
import LegendaImagem from "@/components/LegendaImagem"
import { Link, useNavigate, useParams } from "react-router-dom"
import { ArrowLeft } from "lucide-react"
import { pioneiraService } from "@/services/pioneiraService"
import { MarcoPioneiro } from "@/types/pioneira"
import CardItemAcervo from "@/components/CardItemAcervo"
import { htmlSeguro } from "@/utils/html"

export default function PioneiraDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [marco, setMarco] = useState<MarcoPioneiro | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!id) return
    setLoading(true)
    pioneiraService
      .obter(id)
      .then(setMarco)
      .catch(() => setError("Marco não encontrado ou temporariamente indisponível."))
      .finally(() => setLoading(false))
  }, [id])

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center bg-acl-cream">
        <div className="text-center">
          <div className="w-10 h-10 bg-acl-gold rounded-sm mx-auto mb-4 animate-fade-pulse" />
          <p className="text-sm text-acl-muted">Carregando história...</p>
        </div>
      </div>
    )

  if (error || !marco)
    return (
      <div className="min-h-screen flex items-center justify-center bg-acl-cream px-6">
        <div className="text-center">
          <p className="text-acl-wine mb-6">{error}</p>
          <button onClick={() => navigate("/pioneiras")} className="btn-secondary-light">
            Voltar para a linha do tempo
          </button>
        </div>
      </div>
    )

  const nomeAtleta = marco.atleta ? marco.atleta.nomeSocial || marco.atleta.nome : null

  return (
    <div className="bg-acl-cream min-h-screen">
      <div className="max-w-5xl mx-auto px-6 pt-8">
        <Link
          to="/pioneiras"
          className="inline-flex items-center gap-2 text-sm text-acl-ink-soft hover:text-acl-gold-text transition-colors"
        >
          <ArrowLeft size={16} /> Linha do tempo
        </Link>
      </div>

      {/* Cabeçalho */}
      <section className="py-14 px-6">
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-[2fr_3fr] gap-12 items-center">
          <figure>
            <div className="bg-white p-2 border border-acl-line">
              {marco.imagemUrl ? (
                <img src={marco.imagemUrl} alt={marco.imagemLegenda || nomeAtleta || ""} className="w-full aspect-[4/5] object-contain" />
              ) : (
                <div className="w-full aspect-[4/5] bg-acl-line/40 flex items-center justify-center">
                  <span className="text-acl-muted text-xs">Imagem em pesquisa</span>
                </div>
              )}
            </div>
            {marco.imagemUrl && (
              <LegendaImagem legenda={marco.imagemLegenda} credito={marco.imagemCredito} className="mt-2 text-center" />
            )}
          </figure>
          <div>
            <p className="eyebrow text-acl-gold-text mb-3">
              Pioneira · {marco.dataTexto || marco.ano}
            </p>
            <h1 className="font-serif text-3xl md:text-4xl text-acl-ink leading-tight">
              {marco.titulo}
            </h1>
            {marco.atleta && (
              <p className="mt-5 text-acl-ink-soft">
                <Link
                  to={`/atleta/${marco.atleta.slug}`}
                  className="underline decoration-acl-gold-deep underline-offset-4 hover:text-acl-gold-text"
                >
                  {nomeAtleta}
                </Link>
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Contexto */}
      {(marco.descricao || marco.fontePesquisa) && (
        <section className="py-14 px-6 bg-white border-t border-acl-line">
          <div className="max-w-3xl mx-auto">
            <h2 className="mb-3">Contexto histórico</h2>
            <div className="w-12 h-px bg-acl-gold-deep mb-8" />
            {marco.descricao && (
              <div
                className="prose prose-sm max-w-none text-acl-ink-soft"
                style={{ lineHeight: "1.8" }}
                dangerouslySetInnerHTML={{ __html: htmlSeguro(marco.descricao) }}
              />
            )}
            {marco.fontePesquisa && (
              <p className="mt-8 text-xs text-acl-muted">
                Fonte:{" "}
                {marco.linkFontePesquisa ? (
                  <a href={marco.linkFontePesquisa} target="_blank" rel="noopener noreferrer" className="underline">
                    {marco.fontePesquisa}
                  </a>
                ) : (
                  marco.fontePesquisa
                )}
              </p>
            )}
          </div>
        </section>
      )}

      {/* Documentação no acervo */}
      {marco.itens && marco.itens.length > 0 && (
        <section className="py-14 px-6 bg-acl-ink">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-acl-cream mb-10">Documentos no acervo</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {marco.itens.map((item) => (
                <CardItemAcervo key={item.id} item={item} />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
