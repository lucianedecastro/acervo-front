import { lazy, Suspense, useEffect, useMemo, useState } from "react"
import { Link } from "react-router-dom"
import { atletaService } from "@/services/atletaService"
import { modalidadeService } from "@/services/modalidadeService"
import type { AtletaMapaDTO, LocalAtleta } from "@/types/atleta"
import type { ModalidadePublicaDTO } from "@/types/modalidade"
import type { PontoMapa } from "@/components/mapa/MapaPontos"
import { carregarMunicipios, temCoordenadas, type Estado } from "@/utils/municipios"
import { useSeo } from "@/seo/useSeo"
import { NOME_SITE, seoPadrao } from "@/seo/metadados"

const MapaPontos = lazy(() => import("@/components/mapa/MapaPontos"))

/* =====================================================
   MAPA — de onde vêm as atletas do Acervo
   Um ponto por cidade natal; clicar mostra as atletas dali.
   ===================================================== */

interface Cidade {
  chave: string
  local: LocalAtleta & { latitude: number; longitude: number }
  atletas: AtletaMapaDTO[]
}

const chaveCidade = (l: LocalAtleta) => `${l.uf}|${l.cidade.toLocaleLowerCase("pt-BR")}`

export default function Mapa() {
  const [atletas, setAtletas] = useState<AtletaMapaDTO[]>([])
  const [estados, setEstados] = useState<Estado[]>([])
  const [modalidades, setModalidades] = useState<ModalidadePublicaDTO[]>([])
  const [uf, setUf] = useState("")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useSeo({
    ...seoPadrao("/mapa"),
    titulo: `Mapa das atletas | ${NOME_SITE}`,
    descricao: "De onde vêm as atletas do Acervo: as cidades natais das mulheres que fizeram a história do esporte brasileiro.",
  })

  useEffect(() => {
    modalidadeService.listarPublico().then(setModalidades).catch(() => setModalidades([]))

    Promise.all([atletaService.listarMapa(), carregarMunicipios()])
      .then(([lista, base]) => {
        setEstados(base.estados)
        // Cidade gravada sem coordenadas (ex.: importada): completa pela lista do IBGE.
        setAtletas(
          lista.map((a) => {
            if (temCoordenadas(a.naturalidade)) return a
            const m = (base.municipios[a.naturalidade.uf] ?? []).find(
              (c) => c[1].localeCompare(a.naturalidade.cidade, "pt-BR", { sensitivity: "base" }) === 0
            )
            return m ? { ...a, naturalidade: { ...a.naturalidade, latitude: m[2], longitude: m[3] } } : a
          })
        )
      })
      .catch(() => setError("Não foi possível carregar o mapa no momento."))
      .finally(() => setLoading(false))
  }, [])

  const nomeModalidade = useMemo(() => {
    const mapa: Record<string, string> = {}
    modalidades.forEach((m) => { mapa[m.id] = m.nome })
    return mapa
  }, [modalidades])

  // Só estados com ao menos uma atleta entram no filtro
  const estadosComAtletas = useMemo(() => {
    const ufs = new Set(atletas.map((a) => a.naturalidade.uf))
    return estados.filter((e) => ufs.has(e.uf))
  }, [estados, atletas])

  const cidades = useMemo(() => {
    const grupos = new Map<string, Cidade>()
    atletas
      .filter((a) => !uf || a.naturalidade.uf === uf)
      .forEach((a) => {
        if (!temCoordenadas(a.naturalidade)) return
        const chave = chaveCidade(a.naturalidade)
        const grupo = grupos.get(chave) ?? { chave, local: a.naturalidade, atletas: [] }
        grupo.atletas.push(a)
        grupos.set(chave, grupo)
      })
    return [...grupos.values()].sort((x, y) =>
      x.local.uf.localeCompare(y.local.uf) || x.local.cidade.localeCompare(y.local.cidade, "pt-BR")
    )
  }, [atletas, uf])

  const totalAtletas = cidades.reduce((n, c) => n + c.atletas.length, 0)

  const pontos: PontoMapa[] = useMemo(
    () =>
      cidades.map((c) => ({
        chave: c.chave,
        latitude: c.local.latitude,
        longitude: c.local.longitude,
        quantidade: c.atletas.length,
        rotulo: `${c.local.cidade}, ${c.local.uf}`,
        conteudo: (
          <div className="min-w-[180px]">
            <p className="font-serif text-base text-acl-ink mb-1">{c.local.cidade}, {c.local.uf}</p>
            <ul className="space-y-0.5">
              {c.atletas.map((a) => (
                <li key={a.id}>
                  <Link to={`/atleta/${a.slug}`} className="text-acl-gold-text underline">
                    {a.nomeSocial || a.nome}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ),
      })),
    [cidades]
  )

  const nomeEstado = estados.find((e) => e.uf === uf)?.nome

  return (
    <div className="bg-acl-cream min-h-screen">

      {/* Hero */}
      <section className="bg-acl-ink py-16 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <p className="eyebrow text-acl-gold mb-5">Cidades natais</p>
          <h1 className="font-serif text-3xl md:text-5xl text-acl-cream mb-5">Mapa das atletas</h1>
          <p className="text-acl-cream/70 max-w-2xl mx-auto leading-relaxed">
            De onde vêm as mulheres que fizeram a história do esporte brasileiro.
            Cada ponto é uma cidade natal; clique para ver quem nasceu ali.
          </p>
        </div>
      </section>

      {/* Filtro */}
      <section className="px-6 pt-10">
        <div className="max-w-6xl mx-auto flex flex-wrap items-end gap-4 justify-between">
          <p className="text-sm text-acl-muted" aria-live="polite">
            {loading
              ? "Carregando…"
              : `${totalAtletas} ${totalAtletas === 1 ? "atleta" : "atletas"} em ${cidades.length} ${cidades.length === 1 ? "cidade" : "cidades"}${nomeEstado ? ` de ${nomeEstado}` : ""}`}
          </p>
          {estadosComAtletas.length > 0 && (
            <div>
              <label htmlFor="filtro-estado" className="block text-xs text-acl-muted mb-1.5">Estado de nascimento</label>
              <select
                id="filtro-estado"
                value={uf}
                onChange={(e) => setUf(e.target.value)}
                className="border border-acl-line rounded-sm p-2.5 text-sm bg-white focus:outline-none focus:border-acl-gold-deep"
              >
                <option value="">Brasil inteiro</option>
                {estadosComAtletas.map((e) => (
                  <option key={e.uf} value={e.uf}>{e.nome}</option>
                ))}
              </select>
            </div>
          )}
        </div>
      </section>

      <section className="py-8 px-6">
        <div className="max-w-6xl mx-auto">
          {error && <p className="text-center text-acl-wine">{error}</p>}

          {!loading && !error && atletas.length === 0 && (
            <p className="text-center text-acl-muted">
              As cidades natais das atletas estão em pesquisa. Volte em breve.
            </p>
          )}

          {!error && atletas.length > 0 && (
            <div className="grid lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-8">
              <Suspense fallback={<div className="h-[520px] bg-acl-line/40 animate-pulse" />}>
                <MapaPontos pontos={pontos} destaqueUf={uf || undefined} enquadrarEstado rotuloAcessivel="Mapa das cidades natais das atletas" />
              </Suspense>

              {/* Lista: o mesmo conteúdo do mapa, em texto (leitores de tela e quem prefere ler) */}
              <div className="lg:max-h-[520px] lg:overflow-y-auto">
                <h2 className="font-serif text-xl text-acl-ink mb-4">Por cidade</h2>
                <ul className="space-y-4">
                  {cidades.map((c) => (
                    <li key={c.chave} className="border-b border-acl-line pb-3">
                      <p className="text-sm font-medium text-acl-ink">{c.local.cidade}, {c.local.uf}</p>
                      <ul className="mt-1 space-y-0.5">
                        {c.atletas.map((a) => (
                          <li key={a.id} className="text-sm">
                            <Link to={`/atleta/${a.slug}`} className="text-acl-gold-text hover:underline">
                              {a.nomeSocial || a.nome}
                            </Link>
                            {a.modalidadesIds.length > 0 && (
                              <span className="text-acl-muted">
                                {" "}· {a.modalidadesIds.map((id) => nomeModalidade[id]).filter(Boolean).join(", ")}
                              </span>
                            )}
                          </li>
                        ))}
                      </ul>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
