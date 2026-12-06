import { useEffect } from "react"
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from "react-leaflet"
import type { LatLngBoundsExpression } from "leaflet"
import "leaflet/dist/leaflet.css"

/* =====================================================
   MAPA (Leaflet + OpenStreetMap, gratuito)
   Um ponto por cidade; o tamanho cresce com o número de atletas.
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
}

// Visão inicial: Brasil inteiro
const CENTRO_BRASIL: [number, number] = [-14.5, -52]

function Enquadrar({ pontos, zoomUnico }: { pontos: PontoMapa[]; zoomUnico: number }) {
  const map = useMap()
  useEffect(() => {
    if (pontos.length === 0) {
      map.setView(CENTRO_BRASIL, 4)
    } else if (pontos.length === 1) {
      map.setView([pontos[0].latitude, pontos[0].longitude], zoomUnico)
    } else {
      const limites: LatLngBoundsExpression = pontos.map((p) => [p.latitude, p.longitude] as [number, number])
      map.fitBounds(limites, { padding: [40, 40], maxZoom: 9 })
    }
  }, [map, pontos, zoomUnico])
  return null
}

export default function MapaPontos({ pontos, altura = "520px", zoomUnico = 8, rotuloAcessivel }: Props) {
  return (
    <div role="region" aria-label={rotuloAcessivel} style={{ height: altura }} className="w-full border border-acl-line relative z-0">
      <MapContainer center={CENTRO_BRASIL} zoom={4} scrollWheelZoom={false} style={{ height: "100%", width: "100%" }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Enquadrar pontos={pontos} zoomUnico={zoomUnico} />
        {pontos.map((p) => (
          <CircleMarker
            key={p.chave}
            center={[p.latitude, p.longitude]}
            radius={Math.min(7 + Math.sqrt(p.quantidade) * 3, 22)}
            pathOptions={{ color: "#8C4A3D", weight: 2, fillColor: "#C9A45C", fillOpacity: 0.85 }}
          >
            <Popup>{p.conteudo}</Popup>
          </CircleMarker>
        ))}
      </MapContainer>
    </div>
  )
}
