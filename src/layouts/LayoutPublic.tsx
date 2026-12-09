import { useEffect, useRef, useState } from "react"
import { Outlet, Link, useLocation, useNavigate } from "react-router-dom"
import { useAuth } from "@/auth/AuthContext"
import { Menu, X } from "lucide-react"
import LogoMarca from "@/components/LogoMarca"

export default function LayoutPublic() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const { isAuthenticated, logout, role } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const menuRef = useRef<HTMLDivElement>(null)
  const botaoRef = useRef<HTMLButtonElement>(null)

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen)

  // Fecha o menu ao trocar de página
  useEffect(() => { setIsMenuOpen(false) }, [location.pathname])

  // Fecha com Esc (devolvendo o foco ao botão) e com clique fora do painel
  useEffect(() => {
    if (!isMenuOpen) return
    function aoTeclar(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setIsMenuOpen(false)
        botaoRef.current?.focus()
      }
    }
    function aoClicar(e: MouseEvent) {
      const alvo = e.target as Node
      if (menuRef.current?.contains(alvo) || botaoRef.current?.contains(alvo)) return
      setIsMenuOpen(false)
    }
    document.addEventListener("keydown", aoTeclar)
    document.addEventListener("mousedown", aoClicar)
    return () => {
      document.removeEventListener("keydown", aoTeclar)
      document.removeEventListener("mousedown", aoClicar)
    }
  }, [isMenuOpen])

  function handleLogout() {
    logout()
    setIsMenuOpen(false)
    navigate("/")
  }

  const navLinks = [
    { to: "/modalidades", label: "Modalidades" },
    { to: "/atletas", label: "Atletas" },
    { to: "/protagonistas", label: "Protagonistas" },
    { to: "/marcos", label: "Marcos" },
    { to: "/mapa", label: "Mapa" },
    { to: "/carmen-brandao", label: "Carmen Brandão" },
    { to: "/sobre", label: "Sobre" },
    { to: "/arquitetura", label: "Arquitetura" },
  ]

  const linkPainel = role === "ROLE_ADMIN" ? "/admin" : "/dashboard/atleta"

  return (
    <div className="min-h-screen flex flex-col bg-acl-cream">

      {/* =========================
          CABEÇALHO: nome completo + menu sanduíche à direita
          ========================= */}
      <nav id="menu" aria-label="Menu principal" className="sticky top-0 z-50 bg-acl-cream/95 backdrop-blur-sm border-b border-acl-line">
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 md:px-10 py-3 md:py-4">
          <div className="flex justify-between items-center gap-4">

            {/* Marca + nome completo em duas linhas */}
            <Link to="/" className="flex items-center gap-3 md:gap-4 min-w-0 text-acl-ink" aria-label="Acervo Carmen Brandão da Mulher Brasileira no Esporte, página inicial">
              <LogoMarca className="h-10 md:h-12 w-auto shrink-0" />
              <span className="flex flex-col min-w-0 font-serif leading-tight" aria-hidden="true">
                <span className="text-lg sm:text-xl md:text-2xl tracking-tight">
                  Acervo <span className="text-acl-gold-text">Carmen Brandão</span>
                </span>
                <span className="text-[12.5px] sm:text-sm md:text-base text-acl-ink-soft italic">
                  da Mulher Brasileira no Esporte
                </span>
              </span>
            </Link>

            {/* Ações à direita */}
            <div className="flex items-center gap-3 shrink-0">
              {!isAuthenticated ? (
                <Link to="/login" className="btn-primary hidden md:inline-flex">
                  Entrar
                </Link>
              ) : (
                <Link to={linkPainel} className="btn-primary hidden md:inline-flex">
                  Painel
                </Link>
              )}
              <button
                ref={botaoRef}
                onClick={toggleMenu}
                className="flex items-center gap-2 p-2.5 md:px-3.5 border border-acl-line rounded-sm text-acl-ink hover:border-acl-gold-deep transition-colors"
                aria-label={isMenuOpen ? "Fechar menu" : "Abrir menu"}
                aria-expanded={isMenuOpen}
                aria-controls="menu-painel"
              >
                {isMenuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
                <span className="hidden md:inline text-sm" aria-hidden="true">Menu</span>
              </button>
            </div>
          </div>

          {/* Painel do menu: largura total no celular, ancorado à direita no desktop */}
          {isMenuOpen && (
            <div
              id="menu-painel"
              ref={menuRef}
              className="absolute left-0 right-0 top-full md:left-auto md:right-10 md:w-80 md:mt-2 border border-acl-line md:rounded-sm bg-acl-cream shadow-lg overflow-hidden"
            >
              <div className="flex flex-col max-h-[calc(100vh-5rem)] overflow-y-auto">
                <Link
                  to="/"
                  className="px-6 py-3.5 text-sm text-acl-ink-soft border-b border-acl-line hover:bg-white transition-colors"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Página inicial
                </Link>
                {navLinks.map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    aria-current={location.pathname.startsWith(link.to) ? "page" : undefined}
                    className="px-6 py-3.5 text-sm text-acl-ink-soft border-b border-acl-line hover:bg-white hover:text-acl-gold-text transition-colors aria-[current=page]:text-acl-gold-text aria-[current=page]:font-medium"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {link.label}
                  </Link>
                ))}

                {!isAuthenticated ? (
                  <Link
                    to="/login"
                    className="px-6 py-3.5 text-sm text-center bg-acl-gold text-acl-ink md:hidden"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Entrar
                  </Link>
                ) : (
                  <>
                    <Link
                      to={linkPainel}
                      className="px-6 py-3.5 text-sm text-center bg-acl-gold text-acl-ink border-b border-acl-line md:hidden"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Painel
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="px-6 py-3.5 text-sm text-left text-acl-ink-soft hover:bg-white transition-colors"
                    >
                      Sair
                    </button>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </nav>

      {/* =========================
          CONTEÚDO DINÂMICO
          ========================= */}
      <main id="conteudo" tabIndex={-1} className="flex-1 focus:outline-none">
        <Outlet />
      </main>

      {/* =========================
          FOOTER
          ========================= */}
      <footer id="rodape" className="bg-acl-ink text-acl-cream py-14">
        <div className="max-w-6xl mx-auto px-6 md:px-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mb-10">

            {/* Coluna 1: Sobre */}
            <div>
              <p className="flex items-center gap-3 font-serif text-xl mb-3">
                <LogoMarca className="h-8 w-auto shrink-0" fundo="escuro" />
                <span>
                  Acervo <span className="text-acl-gold">Carmen Brandão</span>
                </span>
              </p>
              <p className="text-sm text-acl-cream/70 leading-relaxed">
                Plataforma digital dedicada à preservação, pesquisa e valorização dos acervos
                pessoais de atletas brasileiras, promovendo memória esportiva, sustentabilidade
                cultural e justiça financeira por meio de licenciamento ético.
              </p>
            </div>

            {/* Coluna 2: Navegação */}
            <div>
              <h2 className="eyebrow text-acl-gold mb-4 font-sans">Navegação</h2>
              <nav aria-label="Navegação do rodapé" className="space-y-2.5">
                {navLinks.map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    className="block text-sm text-acl-cream/70 hover:text-acl-gold transition-colors"
                  >
                    {link.label === "Sobre" ? "Sobre o acervo" : link.label}
                  </Link>
                ))}
                <Link to="/acessibilidade" className="block text-sm text-acl-cream/70 hover:text-acl-gold transition-colors">
                  Acessibilidade
                </Link>
              </nav>
            </div>

            {/* Coluna 3: Informações + INPI */}
            <div>
              <h2 className="eyebrow text-acl-gold mb-4 font-sans">Informações</h2>
              <p className="text-sm text-acl-cream/70 leading-relaxed mb-3">
                Desenvolvido por <span className="text-acl-cream">Luciane de Castro</span>
              </p>
              <p className="text-sm text-acl-cream/70 mb-3">
                Registro no INPI: <span className="text-acl-cream">BR512025005170-0</span>
              </p>
              <p className="text-sm text-acl-cream/70">
                E-mail:{" "}
                <a
                  href="mailto:luciane.castro@gmail.com"
                  className="text-acl-cream underline underline-offset-2 decoration-acl-gold/60 hover:text-acl-gold break-all"
                >
                  luciane.castro@gmail.com
                </a>
              </p>
            </div>
          </div>

          {/* Linha divisória + Copyright */}
          <div className="border-t border-acl-ink-soft pt-6 text-center">
            <p className="text-xs text-acl-cream/50">
              © {new Date().getFullYear()} Acervo Carmen Brandão. Todos os direitos reservados.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}