import { useEffect, useState } from "react"
import LegendaImagem from "@/components/LegendaImagem"
import { useParams, useNavigate, Link } from "react-router-dom"
import { atletaService } from "@/services/atletaService"
import { Atleta } from "@/types/atleta"
import { ItemAcervoResponseDTO } from "@/types/itemAcervo"
import { ArrowLeft } from "lucide-react"

import CardItemAcervo from "@/components/CardItemAcervo"
import { htmlSeguro } from "@/utils/html"
import { navegarLinksInternos } from "@/utils/linksInternos"
import { pioneiraService } from "@/services/pioneiraService"
import { MarcoPioneiro } from "@/types/pioneira"
import { modalidadeService } from "@/services/modalidadeService"
import { useSeo } from "@/seo/useSeo"
import { seoAtleta } from "@/seo/metadados"
import CidadeNatalAtleta from "@/components/mapa/CidadeNatalAtleta"
import { rotuloLocal } from "@/utils/municipios"

const categoriaLabel: Record<string, string> = {
  ATIVA: "Ativa",
  HISTORICA: "Histórica",
  ESPOLIO: "Espólio",
}

export default function AtletaDetail() {
  const { slug } = useParams<{ slug: string }>()
  const navigate = useNavigate()

  const [atleta, setAtleta] = useState<Atleta | null>(null)
  const [itensAcervo, setItensAcervo] = useState<ItemAcervoResponseDTO[]>([])
  const [marcos, setMarcos] = useState<MarcoPioneiro[]>([])
  const [nomesModalidades, setNomesModalidades] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!slug) return

    async function carregar() {
      try {
        setLoading(true)
        setError(null)
        const data = await atletaService.buscarPerfilPublico(slug as string)
        // Endereço antigo (o nome foi corrigido): leva ao endereço atual
        if (data.atleta.slug && data.atleta.slug !== slug) {
          navigate(`/atleta/${data.atleta.slug}`, { replace: true })
          return
        }
        setAtleta(data.atleta)
        setItensAcervo(data.itens || [])
        // Marcos pioneiros da atleta: se falhar, o perfil segue normal
        pioneiraService
          .listar({ atletaId: data.atleta.id })
          .then(setMarcos)
          .catch(() => setMarcos([]))
        // Nomes das modalidades para o título e a ficha do Google
        const ids = data.atleta.modalidadesIds || []
        if (ids.length) {
          modalidadeService
            .listarPublico()
            .then((todas) => setNomesModalidades(todas.filter((m) => ids.includes(m.id)).map((m) => m.nome)))
            .catch(() => setNomesModalidades([]))
        }
      } catch (err) {
        console.error("Erro ao carregar perfil público:", err)
        setError("Perfil não encontrado ou temporariamente indisponível.")
      } finally {
        setLoading(false)
      }
    }

    carregar()
  }, [slug, navigate])

  useSeo(atleta ? seoAtleta(atleta, nomesModalidades) : null)

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center bg-acl-cream">
        <div className="text-center">
          <div className="w-10 h-10 bg-acl-gold rounded-sm mx-auto mb-4 animate-fade-pulse" />
          <p className="text-sm text-acl-muted">Carregando história...</p>
        </div>
      </div>
    )

  if (error || !atleta)
    return (
      <div className="min-h-screen flex items-center justify-center bg-acl-cream px-6">
        <div className="text-center">
          <p className="text-acl-wine mb-6">{error}</p>
          <button
            onClick={() => navigate("/atletas")}
            className="btn-secondary-light"
          >
            Voltar para a galeria
          </button>
        </div>
      </div>
    )

  const imagemPrincipal =
    atleta.fotoDestaqueUrl ||
    atleta.fotoPerfil?.url ||
    null

  // Legenda e crédito da mesma foto que aparece
  const fotoExibida = atleta.fotoDestaqueUrl
    ? atleta.fotoDestaque ?? null
    : atleta.fotoPerfil ?? null

  return (
    <div className="bg-acl-cream min-h-screen">
      {/* Botão Voltar */}
      <div className="max-w-5xl mx-auto px-6 pt-8">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-sm text-acl-ink-soft hover:text-acl-gold-text transition-colors"
        >
          <ArrowLeft size={16} /> Voltar
        </button>
      </div>

      {/* Header */}
      <section className="py-14 px-6">
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div>
            <div className="bg-white p-2 border border-acl-line">
              {imagemPrincipal ? (
                <img
                  src={imagemPrincipal}
                  alt={atleta.nome}
                  className="w-full aspect-[4/5] object-contain"
                />
              ) : (
                <div className="w-full aspect-[4/5] bg-acl-line/40 flex items-center justify-center">
                  <span className="text-acl-muted text-xs">Imagem em pesquisa</span>
                </div>
              )}
            </div>
            {imagemPrincipal && (
              <LegendaImagem
                como="div"
                legenda={fotoExibida?.legenda}
                credito={fotoExibida?.credito}
                className="mt-2 text-center"
              />
            )}
          </div>

          <div>
            <p className="eyebrow text-acl-gold-text mb-3">
              {categoriaLabel[atleta.categoria] ?? atleta.categoria}
              {marcos.length > 0 && " · Pioneira"}
            </p>
            <h1 className="font-serif text-3xl md:text-5xl text-acl-ink">
              {atleta.nome}
            </h1>
            {rotuloLocal(atleta.naturalidade) && (
              <p className="mt-4 text-acl-ink-soft">Nasceu em {rotuloLocal(atleta.naturalidade)}</p>
            )}
          </div>
        </div>
      </section>

      {/* Biografia */}
      <section className="py-14 px-6 bg-white border-t border-acl-line">
        <div className="max-w-3xl mx-auto">
          <h2 className="mb-3">Biografia e trajetória</h2>
          <div className="w-12 h-px bg-acl-gold-deep mb-8" />
          {atleta.biografia ? (
            <div
              className="texto-rico"
              onClick={navegarLinksInternos(navigate)}
              dangerouslySetInnerHTML={{ __html: htmlSeguro(atleta.biografia) }}
            />
          ) : (
            <p className="text-acl-muted italic">
              Biografia em fase de pesquisa.
            </p>
          )}
        </div>
      </section>

      {/* Cidade natal */}
      {atleta.naturalidade?.cidade && atleta.naturalidade?.uf && (
        <CidadeNatalAtleta local={atleta.naturalidade} nome={atleta.nomeSocial || atleta.nome} />
      )}

      {/* Marcos pioneiros */}
      {marcos.length > 0 && (
        <section className="py-14 px-6 bg-acl-cream border-t border-acl-line">
          <div className="max-w-3xl mx-auto">
            <h2 className="mb-3">Marcos pioneiros</h2>
            <div className="w-12 h-px bg-acl-gold-deep mb-8" />
            <ol className="space-y-4">
              {marcos.map((m) => (
                <li key={m.id}>
                  <Link
                    to={`/pioneiras/${m.id}`}
                    className="flex gap-5 items-baseline bg-white border border-acl-line p-4 hover:border-acl-gold-deep transition-colors"
                  >
                    <span className="font-serif text-xl text-acl-gold-text w-14 shrink-0">{m.ano}</span>
                    <span className="font-serif text-acl-ink">{m.titulo}</span>
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* Itens do Acervo */}
      {itensAcervo.length > 0 && (
        <section className="py-14 px-6 bg-acl-ink">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-acl-cream mb-10">Itens do acervo histórico</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {itensAcervo.map((item) => (
                <CardItemAcervo key={item.id} item={item} />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  )
}