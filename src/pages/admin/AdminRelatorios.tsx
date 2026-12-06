import { useState } from "react"
import { BarChart3, Milestone, FileText, FileSpreadsheet, Loader2 } from "lucide-react"
import { relatorioService, RelatorioFormato, RelatorioTipo } from "@/services/relatorioService"

type Gerando = `${RelatorioTipo}.${RelatorioFormato}` | null

function BotaoDownload({
  formato,
  ocupado,
  desabilitado,
  onClick,
}: {
  formato: RelatorioFormato
  ocupado: boolean
  desabilitado: boolean
  onClick: () => void
}) {
  const Icone = formato === "pdf" ? FileText : FileSpreadsheet
  const rotulo = formato === "pdf" ? "Baixar PDF" : "Baixar Excel"
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={desabilitado}
      aria-busy={ocupado}
      className={`${formato === "pdf"
        ? "btn-primary"
        : "btn-secondary-light bg-white"
      } flex items-center gap-2 text-sm disabled:opacity-60`}
    >
      {ocupado ? <Loader2 size={15} className="animate-spin" aria-hidden="true" /> : <Icone size={15} aria-hidden="true" />}
      {ocupado ? "Gerando…" : rotulo}
    </button>
  )
}

export default function AdminRelatorios() {
  const [gerando, setGerando] = useState<Gerando>(null)
  const [erro, setErro] = useState<string | null>(null)
  const [incluirRascunhos, setIncluirRascunhos] = useState(false)

  async function baixar(tipo: RelatorioTipo, formato: RelatorioFormato) {
    setErro(null)
    setGerando(`${tipo}.${formato}`)
    try {
      await relatorioService.baixar(tipo, formato, { incluirRascunhos })
    } catch {
      setErro("Não foi possível gerar o relatório. Se o servidor estava dormindo, espere alguns segundos e tente de novo.")
    } finally {
      setGerando(null)
    }
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="font-serif text-2xl text-acl-ink">Relatórios</h1>
        <p className="text-sm text-acl-muted">
          Documentos prontos para apresentar, imprimir ou enviar a parceiros, gerados com os dados atuais do acervo.
        </p>
      </div>

      {erro && (
        <div role="alert" className="bg-acl-wine/10 border border-acl-wine rounded-sm p-3">
          <p className="text-acl-wine text-sm">{erro}</p>
        </div>
      )}

      <section className="card-editorial p-6 space-y-4" aria-labelledby="rel-panorama">
        <div className="flex items-start gap-4">
          <div className="w-11 h-11 shrink-0 rounded-sm bg-acl-gold/15 text-acl-gold-text flex items-center justify-center">
            <BarChart3 size={20} aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <h2 id="rel-panorama" className="font-serif text-xl text-acl-ink">Panorama do acervo</h2>
            <p className="text-sm text-acl-ink-soft">
              Os números do acervo: total de atletas e quantas há por região, estado, cidade natal, modalidade e
              categoria, além dos itens públicos por tipo e dos estados que ainda não têm atletas.
            </p>
            <p className="text-xs text-acl-muted">
              O Excel traz uma aba por tabela e a lista completa de atletas, com filtros.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 sm:pl-[3.75rem]">
          <BotaoDownload formato="pdf" ocupado={gerando === "panorama.pdf"} desabilitado={gerando !== null}
            onClick={() => baixar("panorama", "pdf")} />
          <BotaoDownload formato="xlsx" ocupado={gerando === "panorama.xlsx"} desabilitado={gerando !== null}
            onClick={() => baixar("panorama", "xlsx")} />
        </div>
      </section>

      <section className="card-editorial p-6 space-y-4" aria-labelledby="rel-linha">
        <div className="flex items-start gap-4">
          <div className="w-11 h-11 shrink-0 rounded-sm bg-acl-gold/15 text-acl-gold-text flex items-center justify-center">
            <Milestone size={20} aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <h2 id="rel-linha" className="font-serif text-xl text-acl-ink">
              A mulher brasileira no esporte ao longo do tempo
            </h2>
            <p className="text-sm text-acl-ink-soft">
              A linha do tempo das Pioneiras como documento: capa, marcos organizados por década, com atleta,
              modalidade, foto, descrição e fonte de pesquisa de cada um.
            </p>
            <p className="text-xs text-acl-muted">
              Os marcos são cadastrados em Admin &gt; Pioneiras. Sem rascunhos, o documento traz só o que já está publicado no site.
            </p>
          </div>
        </div>
        <label className="flex items-center gap-2 text-sm text-acl-ink-soft sm:pl-[3.75rem]">
          <input
            type="checkbox"
            checked={incluirRascunhos}
            onChange={(e) => setIncluirRascunhos(e.target.checked)}
            className="accent-acl-gold-deep"
          />
          Incluir marcos em rascunho (versão de trabalho, marcada na capa)
        </label>
        <div className="flex flex-wrap gap-2 sm:pl-[3.75rem]">
          <BotaoDownload formato="pdf" ocupado={gerando === "linha-do-tempo.pdf"} desabilitado={gerando !== null}
            onClick={() => baixar("linha-do-tempo", "pdf")} />
          <BotaoDownload formato="xlsx" ocupado={gerando === "linha-do-tempo.xlsx"} desabilitado={gerando !== null}
            onClick={() => baixar("linha-do-tempo", "xlsx")} />
        </div>
      </section>
    </div>
  )
}
