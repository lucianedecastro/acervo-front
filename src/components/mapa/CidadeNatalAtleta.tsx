import { lazy, Suspense, useEffect, useState } from "react"
import { Link } from "react-router-dom"
import type { LocalAtleta } from "@/types/atleta"
import { carregarMunicipios, rotuloLocal, temCoordenadas } from "@/utils/municipios"

const MapaPontos = lazy(() => import("@/components/mapa/MapaPontos"))

/* =====================================================
   CIDADE NATAL no perfil público: mapinha com o ponto da atleta
   ===================================================== */

export default function CidadeNatalAtleta({ local, nome }: { local: LocalAtleta; nome: string }) {
  const [comCoordenadas, setComCoordenadas] = useState<LocalAtleta | null>(temCoordenadas(local) ? local : null)

  useEffect(() => {
    if (temCoordenadas(local)) {
      setComCoordenadas(local)
      return
    }
    // Cidade gravada sem coordenadas (ex.: importada): procura na lista do IBGE.
    carregarMunicipios()
      .then((base) => {
        const m = (base.municipios[local.uf] ?? []).find(
          (c) => c[1].localeCompare(local.cidade, "pt-BR", { sensitivity: "base" }) === 0
        )
        setComCoordenadas(m ? { ...local, latitude: m[2], longitude: m[3] } : null)
      })
      .catch(() => setComCoordenadas(null))
  }, [local])

  const rotulo = rotuloLocal(local)

  return (
    <section className="py-14 px-6 bg-acl-cream border-t border-acl-line">
      <div className="max-w-3xl mx-auto">
        <h2 className="mb-3">Cidade natal</h2>
        <div className="w-12 h-px bg-acl-gold-deep mb-6" />
        <p className="text-acl-ink-soft mb-5">{rotulo}</p>
        {temCoordenadas(comCoordenadas) && (
          <Suspense fallback={<div className="h-[280px] bg-acl-line/40 animate-pulse" />}>
            <MapaPontos
              altura="280px"
              zoomUnico={6}
              destaqueUf={local.uf}
              rotuloAcessivel={`Mapa com a cidade natal de ${nome}: ${rotulo}`}
              pontos={[{
                chave: rotulo,
                latitude: comCoordenadas.latitude,
                longitude: comCoordenadas.longitude,
                quantidade: 1,
                rotulo,
                conteudo: <span className="font-serif">{rotulo}</span>,
              }]}
            />
          </Suspense>
        )}
        <Link to="/mapa" className="inline-block mt-4 text-sm text-acl-gold-text underline hover:text-acl-ink">
          Ver o mapa com todas as atletas
        </Link>
      </div>
    </section>
  )
}
