import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { autorizacaoImagemService } from "@/services/autorizacaoImagemService"
import { atletaService } from "@/services/atletaService"
import { AutorizacaoImagemItem } from "@/types/autorizacaoImagem"
import CartaoAutorizacaoImagem, { OpcaoAtletaSimples } from "@/components/CartaoAutorizacaoImagem"
import { mensagemDeErro } from "@/utils/erroApi"
import { URL_ASSINADOR_GOVBR } from "@/utils/contrato"
import { URL_MODELO_ANUENCIA } from "@/utils/autorizacaoImagem"
import { Users, Download, Info } from "lucide-react"

export default function AtletaAutorizacoes() {
  const [itens, setItens] = useState<AutorizacaoImagemItem[]>([])
  const [atletas, setAtletas] = useState<OpcaoAtletaSimples[]>([])
  const [meuId, setMeuId] = useState<string | undefined>()
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState<string | null>(null)

  useEffect(() => {
    Promise.all([
      autorizacaoImagemService.atleta.listar(),
      atletaService.listarPublico().catch(() => []),
      atletaService.buscarMeuPerfil().catch(() => null),
    ])
      .then(([lista, todas, eu]) => {
        setItens(lista)
        setAtletas(todas.map(a => ({ id: a.id, nome: a.nome })).sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR")))
        setMeuId(eu?.id)
      })
      .catch(err => setErro(mensagemDeErro(err, "Não foi possível carregar seus itens.")))
      .finally(() => setCarregando(false))
  }, [])

  const atualizar = (novo: AutorizacaoImagemItem) =>
    setItens(lista => lista.map(i => (i.itemId === novo.itemId ? novo : i)))

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl text-acl-ink mb-1 flex items-center gap-2">
          <Users size={22} className="text-acl-gold-deep" aria-hidden="true" /> Outras pessoas nas imagens
        </h1>
        <p className="text-sm text-acl-muted">
          Quando outras pessoas aparecem nos seus itens, a imagem é delas também, inclusive nos itens de memória.
          Cada uma pode autorizar só pesquisa e memória, até uso editorial ou todos os usos, e pode querer entrar no
          rateio das licenças. Nada aqui tira um item do acervo. Para licenciar para uso comercial (publicidade,
          produto), todas precisam autorizar todos os usos.
        </p>
      </div>

      <div className="card-editorial p-4 space-y-2 text-sm text-acl-ink-soft">
        <p className="flex items-start gap-2">
          <Info size={15} className="text-acl-gold-deep mt-0.5 shrink-0" aria-hidden="true" />
          <span>
            Converse com a colega do seu jeito, sem pressa. Se ela topar, ela assina o termo de anuência pelo{" "}
            <a href={URL_ASSINADOR_GOVBR} target="_blank" rel="noreferrer" className="underline">assinador gratuito do gov.br</a>{" "}
            e você envia o PDF aqui. Se ela não quiser, tudo bem: a recusa é respeitada e fica registrada.
            Se preferir que a curadoria faça o contato, é só falar com a gente.
          </span>
        </p>
        <a href={URL_MODELO_ANUENCIA} download className="inline-flex items-center gap-1.5 text-acl-gold-text hover:underline">
          <Download size={14} aria-hidden="true" /> Baixar o modelo do termo de anuência
        </a>
      </div>

      {carregando ? (
        <p className="text-sm text-acl-muted" role="status">Carregando...</p>
      ) : erro ? (
        <p role="alert" className="text-sm text-acl-wine">{erro}</p>
      ) : itens.length === 0 ? (
        <div className="card-editorial p-6 text-center space-y-1">
          <p className="text-sm text-acl-ink">Você ainda não tem itens no acervo.</p>
          <p className="text-xs text-acl-muted">
            Cadastre seus itens em <Link to="/dashboard/acervo" className="underline">Meu acervo</Link>.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {itens.map(item => (
            <CartaoAutorizacaoImagem key={item.itemId} item={item} atletas={atletas} modo="atleta"
              titularId={meuId} onAtualizado={atualizar} />
          ))}
        </div>
      )}
    </div>
  )
}
