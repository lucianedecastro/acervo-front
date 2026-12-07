import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { atletaService } from "@/services/atletaService"
import { Atleta } from "@/types/atleta"
import { fotoExibidaDaAtleta } from "@/utils/fotoAtleta"

/* =====================================================
   SEÇÃO PIONEIRAS
   Atletas marcadas como pioneiras no admin (caixa "Pioneira").
   Ordem alfabética e cartões do mesmo tamanho: destaque sem ranking.
   ===================================================== */

interface SecaoPioneirasProps {
  /** Quantas mostrar (Home mostra uma seleção; /pioneiras mostra todas) */
  limite?: number
  /** Mostra o cabeçalho e o botão para /pioneiras (uso na Home) */
  comCabecalho?: boolean
}

export function CardPioneira({ atleta }: { atleta: Atleta }) {
  const foto = fotoExibidaDaAtleta(atleta)
  const imagem = foto.url
  return (
    <Link
      to={`/atleta/${atleta.slug}`}
      className="group block bg-white border border-acl-line hover:border-acl-gold-deep transition-colors"
    >
      <div className="aspect-[4/5] bg-acl-line/40 overflow-hidden">
        {imagem ? (
          <img
            src={imagem}
            alt={atleta.nome}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-xs text-acl-muted">
            Imagem em pesquisa
          </div>
        )}
      </div>
      <div className="p-4 border-t border-acl-line">
        <p className="eyebrow text-acl-gold-text text-[10px] mb-1">Pioneira</p>
        <h3 className="font-serif text-base text-acl-ink group-hover:text-acl-gold-text transition-colors leading-snug">
          {atleta.nomeSocial || atleta.nome}
        </h3>
        {foto.credito && (
          <p className="text-[10px] text-acl-muted mt-1.5 leading-snug">
            <span className="sr-only">Crédito da imagem: </span>
            <span aria-hidden="true">Crédito: </span>
            {foto.credito}
          </p>
        )}
      </div>
    </Link>
  )
}

export default function SecaoPioneiras({ limite, comCabecalho = true }: SecaoPioneirasProps) {
  const [pioneiras, setPioneiras] = useState<Atleta[]>([])
  const [carregou, setCarregou] = useState(false)

  useEffect(() => {
    atletaService
      .listarPioneiras()
      .then((lista) =>
        setPioneiras([...lista].sort((a, b) =>
          (a.nomeSocial || a.nome).localeCompare(b.nomeSocial || b.nome, "pt-BR")))
      )
      .catch(() => setPioneiras([]))
      .finally(() => setCarregou(true))
  }, [])

  // Sem pioneiras marcadas, a seção não aparece (evita bloco vazio)
  if (!carregou || pioneiras.length === 0) return null

  const exibidas = limite ? pioneiras.slice(0, limite) : pioneiras

  return (
    <section className="py-20 px-6 md:px-12 bg-white border-b border-acl-line" aria-labelledby="titulo-pioneiras">
      <div className="max-w-6xl mx-auto">
        {comCabecalho && (
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-12">
            <div className="max-w-xl">
              <p className="eyebrow text-acl-gold-text mb-3">Primeiras vezes</p>
              <h2 id="titulo-pioneiras" className="mb-3">Pioneiras</h2>
              <div className="w-12 h-px bg-acl-gold-deep mb-5" />
              <p className="text-acl-muted leading-relaxed">
                Atletas que chegaram primeiro e abriram caminho para quem veio depois.
              </p>
            </div>
            <Link to="/pioneiras" className="btn-primary self-start md:self-auto">
              Conhecer as pioneiras
            </Link>
          </div>
        )}

        {!comCabecalho && (
          <h2 id="titulo-pioneiras" className="mb-10">Atletas pioneiras</h2>
        )}

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 md:gap-6">
          {exibidas.map((a) => <CardPioneira key={a.id} atleta={a} />)}
        </div>

        {limite && pioneiras.length > limite && (
          <div className="text-center mt-10">
            <Link to="/pioneiras" className="btn-secondary-light">
              Ver todas as {pioneiras.length} pioneiras
            </Link>
          </div>
        )}
      </div>
    </section>
  )
}
