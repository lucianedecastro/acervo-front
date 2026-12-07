/* =====================================================
   ABERTURA — CARMEN BRANDÃO
   Na primeira visita à página inicial, uma abertura em tela
   cheia apresenta a atleta que dá nome ao Acervo. A home
   continua por baixo: "Entrar no acervo" (ou Esc, ou clicar
   fora) fecha a abertura. Aparece uma vez por navegador.
   ===================================================== */

import { useEffect, useRef, useState } from "react"
import { Link } from "react-router-dom"

const CHAVE = "acervo:abertura-carmen-brandao:v1"

/** Robôs e prévias de link não devem ver a abertura */
const ROBOS = /bot|crawler|spider|slurp|facebookexternalhit|whatsapp|telegram|linkedin|embedly|preview|lighthouse|headless/i

function jaViu(): boolean {
  try {
    return localStorage.getItem(CHAVE) === "1"
  } catch {
    return true
  }
}

function marcarVista() {
  try {
    localStorage.setItem(CHAVE, "1")
  } catch {
    /* modo privado sem storage: só fecha */
  }
}

export default function AberturaCarmenBrandao() {
  const [aberta, setAberta] = useState(false)
  const [saindo, setSaindo] = useState(false)
  const botaoEntrar = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (ROBOS.test(navigator.userAgent) || jaViu()) return
    setAberta(true)
  }, [])

  useEffect(() => {
    if (!aberta) return
    const anterior = document.body.style.overflow
    document.body.style.overflow = "hidden"
    botaoEntrar.current?.focus()
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === "Escape") fechar()
    }
    window.addEventListener("keydown", aoTeclar)
    return () => {
      document.body.style.overflow = anterior
      window.removeEventListener("keydown", aoTeclar)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aberta])

  function fechar() {
    marcarVista()
    setSaindo(true)
    window.setTimeout(() => setAberta(false), 450)
  }

  if (!aberta) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="abertura-titulo"
      aria-describedby="abertura-texto"
      onClick={(e) => {
        if (e.target === e.currentTarget) fechar()
      }}
      className={`fixed inset-0 z-[100] bg-acl-ink/95 backdrop-blur-sm flex items-center justify-center p-6 overflow-y-auto transition-opacity duration-500 motion-reduce:transition-none ${
        saindo ? "opacity-0" : "opacity-100 animate-[abertura-entrada_.6s_ease-out] motion-reduce:animate-none"
      }`}
    >
      <div className="relative w-full max-w-5xl grid md:grid-cols-2 gap-10 md:gap-14 items-center">
        <figure className="w-full max-w-[18rem] sm:max-w-sm mx-auto md:mr-0">
          <div className="relative">
            <div
              aria-hidden="true"
              className="absolute inset-0 border border-acl-gold/45 translate-x-3 translate-y-3 md:translate-x-4 md:translate-y-4"
            />
            <div className="relative p-2.5 bg-[#1f1813] border border-white/10 shadow-[0_30px_60px_-30px_rgba(0,0,0,.9)]">
              <img
                src="/carmen-brandao/salto.webp"
                alt="Fotografia antiga: Carmen Brandão em pleno salto sobre o mar do Rio de Janeiro, em 1916, com o Pão de Açúcar ao fundo."
                width={803}
                height={951}
                className="w-full h-auto block [filter:sepia(.28)_contrast(1.04)] max-h-[38vh] md:max-h-[62vh] object-cover object-[center_40%]"
              />
            </div>
          </div>
        </figure>

        <div className="text-center md:text-left">
          <p className="eyebrow text-acl-gold mb-5">Quem dá nome a este Acervo</p>
          <h2
            id="abertura-titulo"
            className="!text-acl-cream !font-medium !leading-[0.95] text-[2.8rem] sm:text-[3.6rem] lg:text-[4.5rem] tracking-tight"
          >
            Carmen
            <br />
            Brandão
          </h2>
          <div className="w-14 h-px bg-acl-gold my-6 mx-auto md:mx-0" />
          <p className="font-serif italic text-acl-gold text-xl md:text-2xl leading-snug">
            A menina que saltava da ponte
          </p>
          <p id="abertura-texto" className="mt-5 text-acl-cream/75 leading-relaxed max-w-md mx-auto md:mx-0">
            Rio de Janeiro, 1916. Ela nadou, saltou e dançou quando ainda não existiam provas femininas
            para disputar.
          </p>

          <div className="mt-9 flex flex-col sm:flex-row gap-3 justify-center md:justify-start">
            <Link to="/carmen-brandao" onClick={marcarVista} className="btn-primary">
              Conhecer a história
            </Link>
            <button
              ref={botaoEntrar}
              type="button"
              onClick={fechar}
              className="px-5 py-3 text-sm border border-acl-cream/40 text-acl-cream hover:border-acl-gold hover:text-acl-gold transition-colors"
            >
              Entrar no acervo
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
