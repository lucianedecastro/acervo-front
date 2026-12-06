import { useEffect, useState } from "react"
import { MapContainer, GeoJSON, CircleMarker, Pane, Popup, Tooltip, useMap } from "react-leaflet"
import type { FeatureCollection } from "geojson"
import { geoJSON, type LatLngBoundsExpression, type PathOptions } from "leaflet"
import "leaflet/dist/leaflet.css"

/* =====================================================
   MAPA com a cara do Acervo
   Sem fundo de ruas: só o contorno dos estados do Brasil,
   desenhado nas cores do site (creme, dourado e vinho).
   Contornos em /dados/estados-br.json (Code for America, MIT, simplificado).
   Carregado sob demanda (React.lazy) para não pesar nas outras páginas.
   ===================================================== */

export interface PontoMapa {
  chave: string
  latitude: number
  longitude: number
  quantidade: number
  rotulo: string
  conteudo: React.ReactNode
}

interface Props {
  pontos: PontoMapa[]
  altura?: string
  zoomUnico?: number
  rotuloAcessivel: string
  /** Sigla do estado em destaque (filtro do Mapa ou estado da atleta) */
  destaqueUf?: string
  /** Enquadra o estado em destaque inteiro, em vez dos pontos */
  enquadrarEstado?: boolean
}

const COR = {
  fundo: "#F6F1E7",      // creme do site
  estado: "#FFFDF8",
  estadoDestaque: "#EFE2C4",
  borda: "#C9A45C",      // dourado
  bordaDestaque: "#9C7A3C",
  ponto: "#8C4A3D",      // vinho
  pontoBorda: "#FFFDF8",
}

const CENTRO_BRASIL: [number, number] = [-14.5, -52]
const LIMITES_BRASIL: LatLngBoundsExpression = [[-36, -76], [7, -30]]

let contornos: Promise<FeatureCollection> | null = null
function carregarContornos(): Promise<FeatureCollection> {
  if (!contornos) {
    contornos = fetch("/dados/estados-br.json")
      .then((r) => {
        if (!r.ok) throw new Error("Falha ao carregar o mapa")
        return r.json() as Promise<FeatureCollection>
      })
      .catch((err) => {
        contornos = null
        throw err
      })
  }
  return contornos
}

interface EnquadrarProps {
  pontos: PontoMapa[]
  zoomUnico: number
  estados: FeatureCollection | null
  estadoInteiro?: string
}

function Enquadrar({ pontos, zoomUnico, estados, estadoInteiro }: EnquadrarProps) {
  const map = useMap()
  useEffect(() => {
    // Filtro por estado: mostra o estado inteiro
    const feature = estadoInteiro
      ? estados?.features.find((f) => f.properties?.uf === estadoInteiro)
      : undefined
    if (feature) {
      map.fitBounds(geoJSON(feature).getBounds(), { padding: [24, 24] })
    } else if (pontos.length === 0) {
      map.setView(CENTRO_BRASIL, 4)
    } else if (pontos.length === 1) {
      map.setView([pontos[0].latitude, pontos[0].longitude], zoomUnico)
    } else {
      const limites: LatLngBoundsExpression = pontos.map((p) => [p.latitude, p.longitude] as [number, number])
      map.fitBounds(limites, { padding: [48, 48], maxZoom: 7 })
    }
  }, [map, pontos, zoomUnico, estados, estadoInteiro])
  return null
}

export default function MapaPontos({ pontos, altura = "520px", zoomUnico = 6, rotuloAcessivel, destaqueUf, enquadrarEstado = false }: Props) {
  const [estados, setEstados] = useState<FeatureCollection | null>(null)

  useEffect(() => {
    carregarContornos().then(setEstados).catch(() => setEstados(null))
  }, [])

  const estilo = (feature?: { properties?: { uf?: string } }): PathOptions => {
    const destaque = !!destaqueUf && feature?.properties?.uf === destaqueUf
    return {
      color: destaque ? COR.bordaDestaque : COR.borda,
      weight: destaque ? 1.6 : 0.8,
      fillColor: destaque ? COR.estadoDestaque : COR.estado,
      fillOpacity: 1,
    }
  }

  return (
    <div
      role="region"
      aria-label={rotuloAcessivel}
      style={{ height: altura, background: COR.fundo }}
      className="mapa-acervo w-full border border-acl-line relative z-0"
    >
      <MapContainer
        center={CENTRO_BRASIL}
        zoom={4}
        minZoom={3}
        maxZoom={10}
        maxBounds={LIMITES_BRASIL}
        maxBoundsViscosity={0.8}
        scrollWheelZoom={false}
        attributionControl={false}
        style={{ height: "100%", width: "100%", background: COR.fundo }}
      >
        {/* Estados numa camada abaixo dos pontos (chegam depois, sem cobrir os pontos) */}
        <Pane name="estados" style={{ zIndex: 300 }}>
          {estados && (
            <GeoJSON
              key={destaqueUf ?? "todos"}
              data={estados}
              style={estilo}
              interactive={false}
            />
          )}
        </Pane>
        <Enquadrar
          pontos={pontos}
          zoomUnico={zoomUnico}
          estados={estados}
          estadoInteiro={enquadrarEstado ? destaqueUf : undefined}
        />
        {pontos.map((p) => (
          <CircleMarker
            key={p.chave}
            center={[p.latitude, p.longitude]}
            radius={Math.min(6 + Math.sqrt(p.quantidade) * 3, 20)}
            pathOptions={{ color: COR.pontoBorda, weight: 2, fillColor: COR.ponto, fillOpacity: 0.9 }}
          >
            <Tooltip direction="top" offset={[0, -6]}>{p.rotulo}</Tooltip>
            <Popup>{p.conteudo}</Popup>
          </CircleMarker>
        ))}
      </MapContainer>
      <span className="absolute bottom-1 right-2 z-[400] text-[10px] text-acl-muted pointer-events-none">
        Contornos: Code for America (MIT)
      </span>
    </div>
  )
}
