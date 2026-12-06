/* =====================================================
   MUNICÍPIOS DO BRASIL
   Lista oficial do IBGE (5.570 municípios) com as coordenadas
   da sede de cada um, guardada no próprio site em
   /dados/municipios-br.json. Carrega só quando é preciso
   e uma única vez por visita.
   ===================================================== */

import type { LocalAtleta } from "@/types/atleta"

export interface Estado {
  uf: string
  nome: string
}

/** [código IBGE, nome, latitude, longitude] */
export type Municipio = [number, string, number, number]

interface BaseMunicipios {
  estados: Estado[]
  municipios: Record<string, Municipio[]>
}

let carregando: Promise<BaseMunicipios> | null = null

export function carregarMunicipios(): Promise<BaseMunicipios> {
  if (!carregando) {
    carregando = fetch("/dados/municipios-br.json")
      .then((r) => {
        if (!r.ok) throw new Error("Falha ao carregar municípios")
        return r.json() as Promise<BaseMunicipios>
      })
      .catch((err) => {
        carregando = null
        throw err
      })
  }
  return carregando
}

/** Converte um município da lista no formato gravado na atleta. */
export function paraLocal(uf: string, m: Municipio): LocalAtleta {
  return { uf, cidade: m[1], codigoIbge: m[0], latitude: m[2], longitude: m[3] }
}

/** "Joinville, SC" */
export function rotuloLocal(local?: LocalAtleta | null): string {
  if (!local?.cidade || !local?.uf) return ""
  return `${local.cidade}, ${local.uf}`
}

export function temCoordenadas(local?: LocalAtleta | null): local is LocalAtleta & { latitude: number; longitude: number } {
  return typeof local?.latitude === "number" && typeof local?.longitude === "number"
}
