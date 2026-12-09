import SecaoProtagonistas from "@/components/SecaoProtagonistas"

/* =====================================================
   PROTAGONISTAS — atletas marcadas pela curadoria
   (Admin > Atletas, caixa "Protagonista"). Ordem alfabética
   e cartões do mesmo tamanho: destaque sem ranking.
   ===================================================== */

export default function Protagonistas() {
  return (
    <div className="bg-acl-cream min-h-screen">
      <section className="bg-acl-ink py-16 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <p className="eyebrow text-acl-gold mb-5">Quem fez a história</p>
          <h1 className="font-serif text-3xl md:text-5xl text-acl-cream mb-5">Protagonistas</h1>
          <p className="text-acl-cream/70 max-w-2xl mx-auto leading-relaxed">
            Mulheres cujas trajetórias ajudam a contar a história do esporte brasileiro.
            Cada perfil reúne biografia, fontes e, quando há, itens do acervo.
          </p>
          <p className="aside-serif text-acl-gold mt-6">
            Toda atleta que competiu faz parte desta história.
          </p>
        </div>
      </section>

      <SecaoProtagonistas comCabecalho={false} />
    </div>
  )
}
