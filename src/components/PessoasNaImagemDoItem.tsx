/* =====================================================
   PESSOAS NA IMAGEM (no formulário do item)
   Vale para todo item, memorial inclusive: o direito das
   pessoas da imagem fica registrado, sem esconder nada.
   ===================================================== */

import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { autorizacaoImagemService } from "@/services/autorizacaoImagemService"
import { atletaService } from "@/services/atletaService"
import { AutorizacaoImagemItem } from "@/types/autorizacaoImagem"
import CartaoAutorizacaoImagem, { OpcaoAtletaSimples } from "@/components/CartaoAutorizacaoImagem"
import { mensagemDeErro } from "@/utils/erroApi"
import { Users } from "lucide-react"

export default function PessoasNaImagemDoItem({ itemId, modo }: { itemId: string; modo: "admin" | "atleta" }) {
  const [item, setItem] = useState<AutorizacaoImagemItem | null>(null)
  const [atletas, setAtletas] = useState<OpcaoAtletaSimples[]>([])
  const [meuId, setMeuId] = useState<string | undefined>()
  const [erro, setErro] = useState<string | null>(null)

  useEffect(() => {
    const acoes = modo === "admin" ? autorizacaoImagemService.admin : autorizacaoImagemService.atleta
    Promise.all([
      acoes.buscar(itemId),
      (modo === "admin" ? atletaService.listarTodasAdmin() : atletaService.listarPublico()).catch(() => []),
      modo === "atleta" ? atletaService.buscarMeuPerfil().catch(() => null) : Promise.resolve(null),
    ])
      .then(([situacao, todas, eu]) => {
        setItem(situacao)
        setAtletas(todas.map(a => ({ id: a.id, nome: a.nome })).sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR")))
        setMeuId(eu?.id)
      })
      .catch(err => setErro(mensagemDeErro(err, "Não foi possível carregar quem aparece na imagem.")))
  }, [itemId, modo])

  const linkTela = modo === "admin" ? `/admin/autorizacoes-imagem?item=${itemId}` : "/dashboard/autorizacoes"

  return (
    <section className="space-y-2" aria-labelledby={`pessoas-${itemId}`}>
      <div className="flex items-center justify-between gap-3">
        <h2 id={`pessoas-${itemId}`} className="font-serif text-lg text-acl-ink flex items-center gap-2">
          <Users size={18} className="text-acl-gold-deep" aria-hidden="true" /> Pessoas na imagem
        </h2>
        <Link to={linkTela} className="text-xs text-acl-gold-text hover:underline">Ver em Autorizações</Link>
      </div>
      {erro ? (
        <p role="alert" className="text-sm text-acl-wine">{erro}</p>
      ) : !item ? (
        <p className="text-sm text-acl-muted" role="status">Carregando...</p>
      ) : (
        <CartaoAutorizacaoImagem item={item} atletas={atletas} modo={modo} titularId={meuId} onAtualizado={setItem} />
      )}
    </section>
  )
}
