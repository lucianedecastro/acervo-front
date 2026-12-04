import { ConferenciaAssinatura } from "@/types/contrato"
import { ROTULO_TIPO_ASSINATURA, dataHora } from "@/utils/contrato"
import { CheckCircle, AlertTriangle } from "lucide-react"

/** Resultado da conferência automática das assinaturas do PDF. */
export default function ConferenciaContrato({ conferencia }: { conferencia: ConferenciaAssinatura | null }) {
  if (!conferencia) {
    return <p className="text-xs text-acl-muted">Arquivo enviado antes da conferência automática.</p>
  }

  const tudoCerto =
    conferencia.pdfValido &&
    conferencia.assinaturas.length > 0 &&
    conferencia.assinaturas.every(a => a.integra) &&
    conferencia.assinaturas.some(a => a.cobreDocumentoInteiro)

  return (
    <div className="space-y-2">
      <p className={`text-sm flex items-center gap-2 ${tudoCerto ? "text-green-700" : "text-amber-800"}`}>
        {tudoCerto
          ? <CheckCircle size={15} aria-hidden="true" />
          : <AlertTriangle size={15} aria-hidden="true" />}
        {conferencia.observacao}
      </p>

      {conferencia.assinaturas.length > 0 && (
        <ul className="space-y-2">
          {conferencia.assinaturas.map((a, i) => (
            <li key={i} className="text-xs text-acl-ink-soft bg-white border border-acl-line rounded-sm p-3">
              <p className="text-sm text-acl-ink">{a.signatario || "Signatário sem nome"}</p>
              <p>Certificado emitido por: {a.emissor || "—"}</p>
              <p>
                Assinado em: {dataHora(a.assinadaEm)}
                {a.tipoProvavel && <> · Parece ser: <strong>{ROTULO_TIPO_ASSINATURA[a.tipoProvavel]}</strong></>}
              </p>
              <p>
                {a.integra ? "Assinatura confere com o conteúdo" : "Assinatura NÃO confere com o conteúdo"}
                {" · "}
                {a.cobreDocumentoInteiro ? "cobre o arquivo inteiro" : "o arquivo mudou depois desta assinatura"}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
