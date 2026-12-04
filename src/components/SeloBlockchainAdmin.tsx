import { useCallback, useEffect, useState } from "react"
import { AxiosError } from "axios"
import { BadgeCheck, ExternalLink, Loader2, ShieldAlert } from "lucide-react"
import { itemAcervoService } from "@/services/itemAcervoService"
import {
  ItemAcervoResponseDTO,
  STATUS_SELO_LABEL,
  StatusSeloServidor,
} from "@/types/itemAcervo"

function mensagemErroSelo(err: unknown): string {
  const resposta = (err as AxiosError<{ error?: string }>)?.response
  if (resposta?.data?.error) return resposta.data.error
  if ((err as AxiosError)?.code === "ECONNABORTED") {
    return "A rede demorou para responder. Recarregue a página em instantes para ver se o selo confirmou."
  }
  return "Não foi possível registrar o selo agora. Tente novamente em instantes."
}

/**
 * Painel do selo institucional (blockchain) de um item, na edição do admin.
 */
export default function SeloBlockchainAdmin({ itemId }: { itemId: string }) {
  const [item, setItem] = useState<ItemAcervoResponseDTO | null>(null)
  const [servidor, setServidor] = useState<StatusSeloServidor | null>(null)
  const [registrando, setRegistrando] = useState(false)
  const [gerandoHash, setGerandoHash] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  const carregar = useCallback(async () => {
    try {
      const [dadosItem, dadosServidor] = await Promise.all([
        itemAcervoService.obterPorIdAdmin(itemId),
        itemAcervoService.statusSelo(),
      ])
      setItem(dadosItem)
      setServidor(dadosServidor)
    } catch {
      setErro("Não foi possível carregar a situação do selo.")
    }
  }, [itemId])

  useEffect(() => {
    carregar()
  }, [carregar])

  async function registrar() {
    setRegistrando(true)
    setErro(null)
    try {
      setItem(await itemAcervoService.registrarSelo(itemId))
    } catch (err) {
      setErro(mensagemErroSelo(err))
      carregar()
    } finally {
      setRegistrando(false)
    }
  }

  async function gerarHash() {
    setGerandoHash(true)
    setErro(null)
    try {
      setItem(await itemAcervoService.gerarHashFotoAtual(itemId))
    } catch (err) {
      setErro(mensagemErroSelo(err))
    } finally {
      setGerandoHash(false)
    }
  }

  if (!item || !servidor) {
    return erro ? <p className="text-sm text-acl-wine">{erro}</p> : null
  }

  const status = item.statusBlockchain ?? "NAO_REGISTRADO"
  const temFoto = Boolean(item.blockchainContentHash)
  const temFotoSemHash = !temFoto && (item.fotos?.length ?? 0) > 0
  const podeRegistrar = servidor.configurado && temFoto && status !== "REGISTRADO"

  return (
    <section aria-labelledby="selo-admin-titulo" className="card-editorial p-6 space-y-4">
      <div className="flex items-start gap-3">
        {status === "REGISTRADO" ? (
          <BadgeCheck className="shrink-0 text-acl-gold-text" size={24} strokeWidth={1.5} aria-hidden="true" />
        ) : (
          <ShieldAlert className="shrink-0 text-acl-muted" size={24} strokeWidth={1.5} aria-hidden="true" />
        )}
        <div className="space-y-1">
          <h2 id="selo-admin-titulo" className="font-serif text-lg text-acl-ink">Selo de autenticidade</h2>
          <p className="text-sm text-acl-ink-soft">
            Situação: <strong>{STATUS_SELO_LABEL[status]}</strong>
            {item.blockchainRede ? ` · ${item.blockchainRede}` : ""}
          </p>
          <p className="text-xs text-acl-muted leading-relaxed">
            Registra a impressão digital (hash) da foto de destaque em blockchain, como prova pública
            de integridade. Não envia dados pessoais. Depois de selado, o selo continua valendo para
            aquela foto, mesmo que outra seja enviada.
          </p>
        </div>
      </div>

      {!servidor.configurado && (
        <p className="text-xs text-acl-muted bg-acl-cream p-3 rounded-sm">
          O servidor ainda não está conectado à blockchain. Falta configurar as variáveis
          BLOCKCHAIN_ALCHEMY_URL e BLOCKCHAIN_PRIVATE_KEY no Render.
        </p>
      )}

      {!temFoto && status !== "REGISTRADO" && status !== "PENDENTE" && (
        temFotoSemHash ? (
          <div className="text-xs text-acl-muted bg-acl-cream p-3 rounded-sm space-y-3">
            <p>
              Este item já tem foto, mas ela foi enviada antes do cálculo da impressão digital.
              Gere a impressão digital da foto atual para poder registrar o selo. A foto não é alterada.
            </p>
            <button
              type="button"
              onClick={gerarHash}
              disabled={gerandoHash}
              className="btn-secondary-light flex items-center gap-2 disabled:opacity-50"
            >
              {gerandoHash && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
              {gerandoHash ? "Calculando..." : "Gerar impressão digital da foto atual"}
            </button>
          </div>
        ) : (
          <p className="text-xs text-acl-muted bg-acl-cream p-3 rounded-sm">
            Envie uma foto para este item antes de registrar o selo.
          </p>
        )
      )}

      {status === "PENDENTE" && (
        <p className="text-xs text-acl-muted">
          A transação já foi enviada. Clicar de novo só confere se ela confirmou, sem pagar outra vez.
        </p>
      )}

      {erro && (
        <div role="alert" className="bg-acl-wine/10 border border-acl-wine rounded-sm p-3">
          <p className="text-acl-wine text-sm">{erro}</p>
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        {podeRegistrar && (
          <button
            type="button"
            onClick={registrar}
            disabled={registrando}
            className="btn-primary flex items-center gap-2 disabled:opacity-50"
          >
            {registrando && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
            {registrando
              ? "Aguardando a rede (até 1 min)..."
              : status === "PENDENTE"
                ? "Conferir confirmação"
                : status === "FALHA_REGISTRO"
                  ? "Tentar registrar de novo"
                  : "Registrar selo"}
          </button>
        )}

        {item.blockchainExplorerUrl && (
          <a
            href={item.blockchainExplorerUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary-light flex items-center gap-2"
          >
            Ver na blockchain <ExternalLink size={14} aria-hidden="true" />
            <span className="sr-only">(abre em nova aba)</span>
          </a>
        )}
      </div>
    </section>
  )
}
