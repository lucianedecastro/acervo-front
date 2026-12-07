/* =====================================================
   EDITOR DE LEGENDA E CRÉDITO DE UMA FOTO DE ITEM
   Usado pela curadoria (Admin > Imagens do item) e pela
   atleta (Meu acervo, enquanto o item é rascunho).
   ===================================================== */

import { useState } from "react"
import { FotoDTO } from "@/types/itemAcervo"
import type { LegendaCreditoDTO } from "@/types/atleta"
import { cloudinaryImage } from "@/utils/cloudinary"
import CamposLegendaCredito from "@/components/CamposLegendaCredito"
import { Loader2, Save, Check } from "lucide-react"

interface Props {
  foto: FotoDTO
  /** Chamada à API (curadoria ou atleta) */
  salvar: (dados: LegendaCreditoDTO) => Promise<FotoDTO>
  onSalva: (f: FotoDTO) => void
}

export default function EditorLegendaFoto({ foto, salvar: gravar, onSalva }: Props) {
  const [legenda, setLegenda] = useState(foto.legenda ?? "")
  const [credito, setCredito] = useState(foto.autorNomePublico ?? "")
  const [salvando, setSalvando] = useState(false)
  const [salvo, setSalvo] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  const alterado = legenda !== (foto.legenda ?? "") || credito !== (foto.autorNomePublico ?? "")
  const miniatura = foto.version
    ? cloudinaryImage({ publicId: foto.publicId, version: foto.version, contexto: "card-atleta" })
    : ""

  async function salvar() {
    try {
      setSalvando(true)
      setErro(null)
      const atualizada = await gravar({ publicId: foto.publicId, legenda, credito })
      onSalva({ ...foto, legenda: atualizada.legenda, autorNomePublico: atualizada.autorNomePublico })
      setSalvo(true)
      setTimeout(() => setSalvo(false), 2500)
    } catch {
      setErro("Não foi possível salvar. Tente de novo.")
    } finally {
      setSalvando(false)
    }
  }

  return (
    <li className="flex gap-4 py-4 border-t border-acl-line first:border-t-0">
      <div className="w-24 h-24 shrink-0 bg-acl-cream border border-acl-line overflow-hidden">
        {miniatura && <img src={miniatura} alt="" className="w-full h-full object-cover" />}
      </div>
      <div className="flex-1 space-y-2 min-w-0">
        {foto.ehDestaque && <p className="text-[11px] text-acl-gold-text">Foto de destaque do item</p>}
        <CamposLegendaCredito
          idBase={`foto-${foto.publicId}`}
          rotulo={foto.ehDestaque ? "foto de destaque" : "foto do item"}
          legenda={legenda}
          credito={credito}
          onLegenda={setLegenda}
          onCredito={setCredito}
          compacto
        />
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={salvar}
            disabled={!alterado || salvando}
            className="px-3 py-1.5 text-xs border border-acl-line rounded-sm hover:border-acl-gold-deep disabled:opacity-40 flex items-center gap-1.5"
          >
            {salvando ? <Loader2 size={12} className="animate-spin" /> : <Save size={12} />}
            Salvar legenda e crédito
          </button>
          {salvo && (
            <span className="text-xs text-acl-gold-text flex items-center gap-1" role="status">
              <Check size={12} /> Salvo
            </span>
          )}
          {erro && <span className="text-xs text-acl-wine" role="alert">{erro}</span>}
        </div>
      </div>
    </li>
  )
}
