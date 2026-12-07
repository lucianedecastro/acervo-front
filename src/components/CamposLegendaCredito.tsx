/* =====================================================
   CAMPOS DE LEGENDA E CRÉDITO (ADMIN / ATLETA)
   Par de campos reaproveitado em todos os formulários
   que recebem imagens.
   ===================================================== */

interface Props {
  idBase: string
  legenda: string
  credito: string
  onLegenda: (v: string) => void
  onCredito: (v: string) => void
  /** Rótulo da imagem, para leitores de tela (ex.: "foto de perfil") */
  rotulo?: string
  exemploLegenda?: string
  compacto?: boolean
  disabled?: boolean
}

export const EXEMPLO_CREDITO = "Ex.: Foto: Fulana de Tal / Acervo pessoal da atleta"

export default function CamposLegendaCredito({
  idBase,
  legenda,
  credito,
  onLegenda,
  onCredito,
  rotulo,
  exemploLegenda = "Ex.: Final do Sul-Americano, São Paulo, 1998",
  compacto,
  disabled,
}: Props) {
  const input = compacto
    ? "w-full border border-acl-line rounded-sm p-2 text-xs focus:outline-none focus:border-acl-gold-deep"
    : "w-full border border-acl-line rounded-sm p-2.5 text-sm focus:outline-none focus:border-acl-gold-deep"
  const label = compacto ? "block text-[11px] text-acl-muted mb-0.5" : "block text-xs text-acl-muted mb-1"
  const sufixo = rotulo ? ` (${rotulo})` : ""

  return (
    <div className={compacto ? "space-y-1.5" : "grid grid-cols-1 md:grid-cols-2 gap-3"}>
      <div>
        <label htmlFor={`${idBase}-legenda`} className={label}>
          Legenda<span className="sr-only">{sufixo}</span>
        </label>
        <input
          id={`${idBase}-legenda`}
          type="text"
          value={legenda}
          maxLength={600}
          disabled={disabled}
          onChange={(e) => onLegenda(e.target.value)}
          placeholder={exemploLegenda}
          className={input}
        />
      </div>
      <div>
        <label htmlFor={`${idBase}-credito`} className={label}>
          Crédito<span className="sr-only">{sufixo}</span>
        </label>
        <input
          id={`${idBase}-credito`}
          type="text"
          value={credito}
          maxLength={300}
          disabled={disabled}
          onChange={(e) => onCredito(e.target.value)}
          placeholder={EXEMPLO_CREDITO}
          className={input}
        />
      </div>
    </div>
  )
}
