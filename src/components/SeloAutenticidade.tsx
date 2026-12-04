import { BadgeCheck, ExternalLink } from "lucide-react"
import { ItemAcervoResponseDTO } from "@/types/itemAcervo"

/**
 * Selo de autenticidade público do item.
 * Só aparece quando o registro na blockchain foi confirmado.
 */
export default function SeloAutenticidade({ item }: { item: ItemAcervoResponseDTO }) {
  if (item.statusBlockchain !== "REGISTRADO" || !item.blockchainTxId) return null

  const data = item.dataRegistroBlockchain
    ? new Date(item.dataRegistroBlockchain).toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      })
    : null

  return (
    <section aria-labelledby="selo-titulo" className="bg-white border border-acl-line p-6 space-y-4">
      <div className="flex items-start gap-3">
        <BadgeCheck className="shrink-0 text-acl-gold-text" size={26} strokeWidth={1.5} aria-hidden="true" />
        <div className="space-y-1">
          <h4 id="selo-titulo" className="text-xs text-acl-ink">Selo de autenticidade</h4>
          <p className="text-xs text-acl-muted leading-relaxed">
            A impressão digital deste arquivo foi registrada em blockchain
            {data ? ` em ${data}` : ""}
            {item.blockchainRede ? `, na rede ${item.blockchainRede}` : ""}. O registro é público e
            não pode ser alterado depois. Ele prova que o arquivo guardado pelo acervo é o mesmo desde essa data.
          </p>
        </div>
      </div>

      {item.blockchainExplorerUrl && (
        <a
          href={item.blockchainExplorerUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-secondary-light w-full flex items-center justify-center gap-2"
        >
          Ver o registro público <ExternalLink size={14} aria-hidden="true" />
          <span className="sr-only">(abre em nova aba)</span>
        </a>
      )}

      <details className="text-[11px] text-acl-muted">
        <summary className="cursor-pointer hover:text-acl-gold-text">Como conferir</summary>
        <div className="mt-3 space-y-2 leading-relaxed break-all">
          {item.blockchainContentHash && (
            <p>
              <span className="text-acl-ink-soft">SHA-256 do arquivo original:</span>{" "}
              <code>{item.blockchainContentHash}</code>
            </p>
          )}
          {item.blockchainHashRegistrado && (
            <p>
              <span className="text-acl-ink-soft">Valor gravado na transação:</span>{" "}
              <code>{item.blockchainHashRegistrado}</code>
            </p>
          )}
          <p className="break-normal">
            O valor gravado é o SHA-256 do texto{" "}
            <code className="break-all">acervo-carmen-lydia:selo:v1|ITEM_ACERVO|{item.id}|&lt;SHA-256 do arquivo&gt;</code>.
            Ele aparece no campo &quot;Input Data&quot; da transação.
          </p>
        </div>
      </details>
    </section>
  )
}
