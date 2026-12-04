import { useEffect, useMemo, useState } from "react"
import { Link } from "react-router-dom"
import { pioneiraService } from "@/services/pioneiraService"
import { modalidadeService } from "@/services/modalidadeService"
import { MarcoPioneiro } from "@/types/pioneira"
import { ModalidadePublicaDTO } from "@/types/modalidade"
import SecaoPioneiras from "@/components/SecaoPioneiras"

/* =====================================================
   PIONEIRAS — linha do tempo de "primeiras vezes"
   Ordem sempre cronológica e cartões do mesmo tamanho:
   é uma forma de ler a história, não um ranking.
   ===================================================== */

export default function Pioneiras() {
  const [marcos, setMarcos] = useState<MarcoPioneiro[]>([])
  const [modalidades, setModalidades] = useState<ModalidadePublicaDTO[]>([])
  const [modalidadeId, setModalidadeId] = useState("")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    modalidadeService.listarPublico().then(setModalidades).catch(() => setModalidades([]))
  }, [])

  useEffect(() => {
    setLoading(true)
    setError(null)
    pioneiraService
      .listar(modalidadeId ? { modalidadeId } : undefined)
      .then(setMarcos)
      .catch(() => setError("Não foi possível carregar a linha do tempo no momento."))
      .finally(() => setLoading(false))
  }, [modalidadeId])

  const nomeModalidade = useMemo(() => {
    const mapa: Record<string, string> = {}
    modalidades.forEach((m) => { mapa[m.id] = m.nome })
    return mapa
  }, [modalidades])

  // Só modalidades que aparecem em algum marco entram no filtro (quando sem filtro ativo)
  const modalidadesComMarco = useMemo(() => {
    if (modalidadeId) return modalidades
    const ids = new Set(marcos.map((m) => m.modalidadeId).filter(Boolean))
    return modalidades.filter((m) => ids.has(m.id))
  }, [modalidades, marcos, modalidadeId])

  return (
    <div className="bg-acl-cream min-h-screen">

      {/* Hero */}
      <section className="bg-acl-ink py-16 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <p className="eyebrow text-acl-gold mb-5">Primeiras vezes</p>
          <h1 className="font-serif text-3xl md:text-5xl text-acl-cream mb-5">Pioneiras</h1>
          <p className="text-acl-cream/70 max-w-2xl mx-auto leading-relaxed">
            Antes de cada conquista houve alguém que chegou primeiro. Aqui estão os marcos
            das atletas que abriram caminho, em ordem cronológica.
          </p>
          <p className="aside-serif text-acl-gold mt-6">
            Toda atleta que competiu faz parte desta história.
          </p>
        </div>
      </section>

      {/* Atletas marcadas como pioneiras no admin */}
      <SecaoPioneiras comCabecalho={false} />

      {/* Filtro */}
      <section className="px-6 pt-10">
        <div className="max-w-4xl mx-auto flex flex-wrap items-end gap-4 justify-between">
          <p className="text-sm text-acl-muted" aria-live="polite">
            {loading ? "Carregando…" : `${marcos.length} ${marcos.length === 1 ? "marco" : "marcos"} na linha do tempo`}
          </p>
          {modalidadesComMarco.length > 0 && (
            <div>
              <label htmlFor="filtro-modalidade" className="block text-xs text-acl-muted mb-1.5">Modalidade</label>
              <select
                id="filtro-modalidade"
                value={modalidadeId}
                onChange={(e) => setModalidadeId(e.target.value)}
                className="border border-acl-line rounded-sm p-2.5 text-sm bg-white focus:outline-none focus:border-acl-gold-deep"
              >
                <option value="">Todas</option>
                {modalidadesComMarco.map((m) => (
                  <option key={m.id} value={m.id}>{m.nome}</option>
                ))}
              </select>
            </div>
          )}
        </div>
      </section>

      {/* Linha do tempo */}
      <section className="py-12 px-6">
        <div className="max-w-4xl mx-auto">
          {error && <p className="text-center text-acl-wine">{error}</p>}

          {!loading && !error && marcos.length === 0 && (
            <p className="text-center text-acl-muted">
              Os marcos pioneiros estão em pesquisa. Volte em breve.
            </p>
          )}

          {marcos.length > 0 && (
            <ol className="relative border-l border-acl-gold-deep/40 ml-3 md:ml-24 space-y-10">
              {marcos.map((marco) => (
                <li key={marco.id} className="relative pl-8 md:pl-10">
                  {/* Ponto e ano */}
                  <span
                    aria-hidden="true"
                    className="absolute -left-[5px] top-2 w-[9px] h-[9px] rounded-full bg-acl-gold-deep"
                  />
                  <p className="font-serif text-2xl text-acl-gold-text md:absolute md:-left-28 md:top-0 md:w-20 md:text-right mb-2 md:mb-0">
                    {marco.ano}
                  </p>

                  <Link
                    to={`/pioneiras/${marco.id}`}
                    className="group grid grid-cols-[88px_1fr] sm:grid-cols-[112px_1fr] gap-5 bg-white border border-acl-line p-4 hover:border-acl-gold-deep transition-colors"
                  >
                    <div className="aspect-[4/5] bg-acl-line/40 overflow-hidden">
                      {marco.imagemUrl ? (
                        <img
                          src={marco.imagemUrl}
                          alt={marco.atleta?.nome ?? ""}
                          className="w-full h-full object-cover"
                          loading="lazy"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[10px] text-acl-muted text-center px-1">
                          Imagem em pesquisa
                        </div>
                      )}
                    </div>
                    <div className="min-w-0">
                      <h2 className="font-serif text-lg md:text-xl text-acl-ink group-hover:text-acl-gold-text transition-colors leading-snug">
                        {marco.titulo}
                      </h2>
                      {marco.atleta && (
                        <p className="text-sm text-acl-ink-soft mt-2">
                          {marco.atleta.nomeSocial || marco.atleta.nome}
                        </p>
                      )}
                      <p className="text-xs text-acl-muted mt-1">
                        {[marco.dataTexto, marco.modalidadeId ? nomeModalidade[marco.modalidadeId] : null]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    </div>
                  </Link>
                </li>
              ))}
            </ol>
          )}
        </div>
      </section>
    </div>
  )
}
