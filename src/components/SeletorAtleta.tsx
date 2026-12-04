import { useMemo, useState } from "react"
import { Search } from "lucide-react"

export interface OpcaoAtleta {
  id: string
  nome: string
}

interface Props {
  atletas: OpcaoAtleta[]
  value: string
  onChange: (atletaId: string) => void
  /** Texto da opção vazia (ex.: "Todas as atletas"). */
  rotuloVazio?: string
  id?: string
}

const normalizar = (texto: string) =>
  texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()

/**
 * Escolha de atleta pelo nome (com busca sem acento), para o admin
 * não precisar copiar o ID do banco.
 */
export default function SeletorAtleta({
  atletas,
  value,
  onChange,
  rotuloVazio = "Selecione uma atleta...",
  id = "seletor-atleta",
}: Props) {
  const [busca, setBusca] = useState("")

  const ordenadas = useMemo(
    () => [...atletas].sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR")),
    [atletas]
  )

  const filtradas = useMemo(() => {
    const termo = normalizar(busca.trim())
    if (!termo) return ordenadas
    const achadas = ordenadas.filter(a => normalizar(a.nome).includes(termo))
    // Mantém a selecionada visível mesmo fora do filtro.
    const selecionada = ordenadas.find(a => a.id === value)
    return selecionada && !achadas.includes(selecionada) ? [selecionada, ...achadas] : achadas
  }, [busca, ordenadas, value])

  function aoBuscar(texto: string) {
    setBusca(texto)
    const termo = normalizar(texto.trim())
    if (!termo) return
    const achadas = ordenadas.filter(a => normalizar(a.nome).includes(termo))
    // Um único resultado: já seleciona.
    if (achadas.length === 1 && achadas[0].id !== value) onChange(achadas[0].id)
  }

  return (
    <div className="flex flex-col sm:flex-row gap-2 flex-1">
      <div className="relative sm:w-1/2">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-acl-muted" aria-hidden="true" />
        <input
          type="search"
          value={busca}
          onChange={e => aoBuscar(e.target.value)}
          placeholder="Buscar atleta pelo nome"
          aria-label="Buscar atleta pelo nome"
          className="w-full pl-9 pr-3 py-2.5 border border-acl-line rounded-sm text-sm focus:outline-none focus:border-acl-gold-deep"
        />
      </div>
      <select
        id={id}
        value={value}
        onChange={e => onChange(e.target.value)}
        aria-label="Atleta"
        className="sm:w-1/2 px-3 py-2.5 border border-acl-line rounded-sm text-sm bg-white focus:outline-none focus:border-acl-gold-deep"
      >
        <option value="">{rotuloVazio}</option>
        {filtradas.map(a => (
          <option key={a.id} value={a.id}>{a.nome}</option>
        ))}
      </select>
    </div>
  )
}
