import { useEffect, useState } from "react"
import LegendaImagem from "@/components/LegendaImagem"
import { useParams, useNavigate, Link } from "react-router-dom"
import { modalidadeService } from "@/services/modalidadeService"
import { ModalidadePublicaDTO } from "@/types/modalidade"
import { itemAcervoService } from "@/services/itemAcervoService"
import { atletaService } from "@/services/atletaService"
import { Atleta } from "@/types/atleta"
import { ItemAcervoResponseDTO } from "@/types/itemAcervo"
import CardItemAcervo from "@/components/CardItemAcervo"
import { htmlSeguro } from "@/utils/html"
import { navegarLinksInternos } from "@/utils/linksInternos"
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
  const [atletas, setAtletas] = useState<Atleta[]>([])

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
        // Atletas desta modalidade, em ordem alfabética (sem hierarquia)
        atletaService
          .listarPublico()
          .then((todas) =>
            setAtletas(
              todas
                .filter((a) => idsDeModalidade(a).includes(data.id))
                .sort((x, y) => nomeExibido(x).localeCompare(nomeExibido(y), "pt-BR"))
            )
          )
          .catch(() => setAtletas([]))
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
            <LegendaImagem
              como="div"
              legenda={modalidade.legendaFotoDestaque}
              credito={modalidade.creditoFotoDestaque}
              className="mt-3 text-center"
            />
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
              className="texto-rico"
              onClick={navegarLinksInternos(navigate)}
              dangerouslySetInnerHTML={{ __html: htmlSeguro(modalidade.historia) }}
            />
          ) : (
            <p className="text-acl-muted">
              Nenhuma descrição histórica disponível no momento.
            </p>
          )}
        </div>
      </section>

      {/* Atletas desta modalidade: só o nome, com link para o perfil */}
      {atletas.length > 0 && (
        <section className="py-14 px-6 bg-acl-cream border-t border-acl-line">
          <div className="max-w-3xl mx-auto">
            <h2 className="mb-3">Atletas desta modalidade no Acervo</h2>
            <div className="w-12 h-px bg-acl-gold-deep mb-8" />
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 border-t border-acl-line">
              {atletas.map((a) => (
                <li key={a.id} className="border-b border-acl-line">
                  <Link
                    to={`/atleta/${a.slug}`}
                    className="group flex items-center justify-between py-3 font-serif text-lg text-acl-ink hover:text-acl-gold-text"
                  >
                    {nomeExibido(a)}
                    <span aria-hidden="true" className="text-acl-gold-deep transition-transform group-hover:translate-x-1">→</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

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
                  <LegendaImagem
                    como="div"
                    legenda={foto.legenda}
                    credito={foto.autorNomePublico}
                    className="p-4 !text-sm !text-acl-ink-soft"
                  />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  )
}

/** A API pública pode devolver os vínculos como modalidadesIds ou modalidades */
function idsDeModalidade(a: Atleta): string[] {
  const x = a as Atleta & { modalidades?: string[] | null }
  return [...(a.modalidadesIds || []), ...(x.modalidades || [])]
}

function nomeExibido(a: Atleta): string {
  return a.nomeSocial?.trim() || a.nome
}
