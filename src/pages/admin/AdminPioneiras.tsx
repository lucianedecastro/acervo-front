import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { Plus, Pencil, Trash2, ExternalLink } from "lucide-react"
import { pioneiraService } from "@/services/pioneiraService"
import { MarcoPioneiro } from "@/types/pioneira"

export default function AdminPioneiras() {
  const navigate = useNavigate()
  const [marcos, setMarcos] = useState<MarcoPioneiro[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  async function carregar() {
    try {
      setLoading(true)
      setError(null)
      setMarcos(await pioneiraService.listarAdmin())
    } catch {
      setError("Erro ao carregar os marcos pioneiros.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { carregar() }, [])

  async function remover(m: MarcoPioneiro) {
    if (!window.confirm(`Remover o marco "${m.titulo}"?`)) return
    try {
      await pioneiraService.remover(m.id)
      carregar()
    } catch {
      alert("Erro ao remover o marco.")
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-4">
        <div>
          <h1 className="font-serif text-2xl text-acl-ink">Pioneiras</h1>
          <p className="text-sm text-acl-muted">Marcos pioneiros das atletas, exibidos em linha do tempo</p>
        </div>
        <div className="ml-auto flex gap-2">
          <a href="/pioneiras" target="_blank" rel="noopener noreferrer"
            className="px-3 py-2 border border-acl-line rounded-sm text-sm text-acl-ink-soft hover:border-acl-gold-deep flex items-center gap-2">
            <ExternalLink size={14} /> Ver página
          </a>
          <button onClick={() => navigate("/admin/pioneiras/novo")} className="btn-primary flex items-center gap-2 text-sm">
            <Plus size={15} /> Novo marco
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-acl-wine/10 border border-acl-wine rounded-sm p-3">
          <p className="text-acl-wine text-sm">{error}</p>
        </div>
      )}

      {loading ? (
        <p className="text-sm text-acl-muted">Carregando…</p>
      ) : marcos.length === 0 ? (
        <div className="card-editorial p-6 text-center text-sm text-acl-muted">
          Nenhum marco cadastrado ainda.
        </div>
      ) : (
        <div className="card-editorial overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-acl-muted border-b border-acl-line">
                <th className="p-3 w-20">Ano</th>
                <th className="p-3">Marco</th>
                <th className="p-3">Atleta</th>
                <th className="p-3">Status</th>
                <th className="p-3 w-28"><span className="sr-only">Ações</span></th>
              </tr>
            </thead>
            <tbody>
              {marcos.map((m) => (
                <tr key={m.id} className="border-b border-acl-line last:border-0">
                  <td className="p-3 font-serif text-acl-gold-text">{m.ano}</td>
                  <td className="p-3 text-acl-ink">{m.titulo}</td>
                  <td className="p-3 text-acl-ink-soft">{m.atleta?.nome ?? "—"}</td>
                  <td className="p-3">
                    <span className={`inline-block px-2 py-0.5 border text-xs ${
                      m.status === "PUBLICADO" ? "border-acl-gold-deep text-acl-gold-text" : "border-acl-line text-acl-muted"
                    }`}>
                      {m.status === "PUBLICADO" ? "Publicado" : "Rascunho"}
                    </span>
                  </td>
                  <td className="p-3">
                    <div className="flex gap-2 justify-end">
                      <button onClick={() => navigate(`/admin/pioneiras/editar/${m.id}`)}
                        className="p-2 border border-acl-line rounded-sm hover:border-acl-gold-deep" title="Editar" aria-label={`Editar ${m.titulo}`}>
                        <Pencil size={14} />
                      </button>
                      <button onClick={() => remover(m)}
                        className="p-2 border border-acl-line rounded-sm hover:border-acl-wine" title="Remover" aria-label={`Remover ${m.titulo}`}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
