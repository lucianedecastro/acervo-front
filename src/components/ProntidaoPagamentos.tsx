import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { licenciamentoService } from "@/services/licenciamentoService"
import { ProntidaoPagamentos as Prontidao } from "@/types/licenciamento"
import { CheckCircle, AlertTriangle, FlaskConical } from "lucide-react"

/** Faixa com o ambiente do Asaas e o que falta para cobrar. */
export default function ProntidaoPagamentos({ onCarregar }: { onCarregar?: (p: Prontidao) => void }) {
  const [p, setP] = useState<Prontidao | null>(null)

  useEffect(() => {
    licenciamentoService.prontidao()
      .then(dados => { setP(dados); onCarregar?.(dados) })
      .catch(() => setP(null))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (!p) return null

  const itens = [
    { ok: p.gatewayConfigurado, texto: p.gatewayConfigurado ? "Chave do Asaas configurada" : "Falta a chave do Asaas no servidor (ASAAS_API_KEY)" },
    { ok: p.webhookConfigurado, texto: p.webhookConfigurado ? "Aviso automático de pagamento (webhook) ligado" : "Webhook sem token: use \"Atualizar status\" para conferir pagamentos" },
    { ok: p.atletasComContaRecebimento > 0, texto: `${p.atletasComContaRecebimento} atleta(s) com conta de recebimento` },
  ]

  return (
    <div className={`rounded-sm border p-4 space-y-2 ${p.ambiente === "SANDBOX" ? "bg-sky-50 border-sky-200" : "bg-white border-acl-line"}`}>
      <p className="text-sm text-acl-ink flex items-center gap-2">
        {p.ambiente === "SANDBOX" && <FlaskConical size={15} className="text-sky-700" aria-hidden="true" />}
        Ambiente de pagamento: <strong>{p.ambiente === "SANDBOX" ? "Sandbox (teste, sem dinheiro real)" : "Produção (dinheiro real)"}</strong>
      </p>
      <ul className="text-xs space-y-1">
        {itens.map(i => (
          <li key={i.texto} className={`flex items-center gap-2 ${i.ok ? "text-green-700" : "text-amber-800"}`}>
            {i.ok ? <CheckCircle size={13} aria-hidden="true" /> : <AlertTriangle size={13} aria-hidden="true" />}
            {i.texto}
          </li>
        ))}
      </ul>
      {p.atletasComContaRecebimento === 0 && (
        <Link to="/admin/recebimentos" className="text-xs underline text-acl-gold-text">Configurar contas de recebimento</Link>
      )}
    </div>
  )
}
