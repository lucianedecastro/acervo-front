import { useEffect, useMemo, useState } from "react"
import type { LocalAtleta } from "@/types/atleta"
import { carregarMunicipios, paraLocal, type Estado, type Municipio } from "@/utils/municipios"

/* =====================================================
   CIDADE NATAL — caixas de seleção em cascata
   Escolhe o estado; a segunda caixa mostra só as cidades dele.
   ===================================================== */

interface Props {
  value: LocalAtleta | null
  onChange: (local: LocalAtleta | null) => void
  idPrefixo?: string
}

const campo =
  "w-full border border-acl-line rounded-sm p-3 bg-white focus:outline-none focus:border-acl-gold-deep disabled:bg-acl-cream disabled:text-acl-muted"

export default function SeletorCidadeNatal({ value, onChange, idPrefixo = "natal" }: Props) {
  const [estados, setEstados] = useState<Estado[]>([])
  const [municipios, setMunicipios] = useState<Record<string, Municipio[]>>({})
  const [erro, setErro] = useState(false)
  // O estado fica guardado aqui também: dá para escolher o estado antes da cidade.
  const [uf, setUf] = useState(value?.uf ?? "")

  useEffect(() => {
    carregarMunicipios()
      .then((base) => {
        setEstados(base.estados)
        setMunicipios(base.municipios)
      })
      .catch(() => setErro(true))
  }, [])

  useEffect(() => {
    if (value?.uf) setUf(value.uf)
  }, [value?.uf])

  const cidades = useMemo(() => (uf ? municipios[uf] ?? [] : []), [uf, municipios])

  function escolherEstado(novaUf: string) {
    setUf(novaUf)
    // Trocar o estado apaga a cidade escolhida antes.
    if (value) onChange(null)
  }

  function escolherCidade(codigo: string) {
    if (!codigo) return onChange(null)
    const m = cidades.find((c) => String(c[0]) === codigo)
    if (m) onChange(paraLocal(uf, m))
  }

  // Registros antigos ou importados podem ter cidade sem código IBGE: casa pelo nome.
  const codigoAtual = value
    ? String(
        value.codigoIbge ??
          cidades.find((c) => c[1].localeCompare(value.cidade, "pt-BR", { sensitivity: "base" }) === 0)?.[0] ??
          ""
      )
    : ""

  if (erro) {
    return <p className="text-sm text-acl-wine">Não foi possível carregar a lista de cidades. Recarregue a página.</p>
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-3">
      <div>
        <label htmlFor={`${idPrefixo}-uf`} className="block text-xs text-acl-muted mb-1.5">Estado</label>
        <select
          id={`${idPrefixo}-uf`}
          value={uf}
          onChange={(e) => escolherEstado(e.target.value)}
          disabled={estados.length === 0}
          className={campo}
        >
          <option value="">{estados.length === 0 ? "Carregando…" : "Selecione"}</option>
          {estados.map((e) => (
            <option key={e.uf} value={e.uf}>{e.nome} ({e.uf})</option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor={`${idPrefixo}-cidade`} className="block text-xs text-acl-muted mb-1.5">Cidade</label>
        <select
          id={`${idPrefixo}-cidade`}
          value={codigoAtual}
          onChange={(e) => escolherCidade(e.target.value)}
          disabled={!uf || cidades.length === 0}
          className={campo}
        >
          <option value="">{uf ? "Selecione a cidade" : "Escolha o estado primeiro"}</option>
          {cidades.map((c) => (
            <option key={c[0]} value={String(c[0])}>{c[1]}</option>
          ))}
        </select>
      </div>
      {value && (
        <button
          type="button"
          onClick={() => { setUf(""); onChange(null) }}
          className="sm:col-span-2 justify-self-start text-xs text-acl-muted underline hover:text-acl-ink"
        >
          Limpar cidade natal
        </button>
      )}
    </div>
  )
}
