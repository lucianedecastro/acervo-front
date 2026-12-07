import { useState } from "react"
import { Outlet, Link, useNavigate } from "react-router-dom"
import { useAuth } from "@/auth/AuthContext"
import { Menu, X } from "lucide-react"
import LogoMarca from "@/components/LogoMarca"

export default function LayoutPublic() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const { isAuthenticated, logout, role } = useAuth()
  const navigate = useNavigate()

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen)

  function handleLogout() {
    logout()
    setIsMenuOpen(false)
    navigate("/")
  }

  const navLinks = [
    { to: "/modalidades", label: "Modalidades" },
    { to: "/atletas", label: "Atletas" },
    { to: "/pioneiras", label: "Pioneiras" },
    { to: "/mapa", label: "Mapa" },
    { to: "/carmen-brandao", label: "Carmen Brandão" },
    { to: "/sobre", label: "Sobre" },
    { to: "/arquitetura", label: "Arquitetura" },
  ]

  return (
    <div className="min-h-screen flex flex-col bg-acl-cream">

      {/* =========================
          NAVBAR
          ========================= */}
      <nav id="menu" aria-label="Menu principal" className="sticky top-0 z-50 bg-acl-cream/95 backdrop-blur-sm border-b border-acl-line">
        <div className="max-w-6xl mx-auto px-6 md:px-10 py-4">
          <div className="flex justify-between items-center gap-6">

            {/* Logo */}
            <Link
              to="/"
              className="flex items-center gap-3 font-serif text-xl md:text-2xl xl:text-xl text-acl-ink tracking-tight"
            >
              <LogoMarca className="h-8 md:h-9 w-auto shrink-0" />
              <span className="whitespace-nowrap">
                Acervo <span className="text-acl-gold-text">Carmen Brandão</span>
              </span>
            </Link>

            {/* Menu Desktop */}
            <div className="hidden xl:flex items-center gap-6">
              {navLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className="text-sm text-acl-ink-soft hover:text-acl-gold-text transition-colors whitespace-nowrap"
                >
                  {link.label}
                </Link>
              ))}

              {!isAuthenticated ? (
                <Link to="/login" className="btn-primary ml-2">
                  Entrar
                </Link>
              ) : (
                <div className="ml-2 flex items-center gap-3">
                  <Link
                    to={role === "ROLE_ADMIN" ? "/admin" : "/dashboard/atleta"}
                    className="btn-primary"
                  >
                    Painel
                  </Link>
                  <button onClick={handleLogout} className="btn-secondary-light">
                    Sair
                  </button>
                </div>
              )}
            </div>

            {/* Menu Mobile (Hamburger) */}
            <button
              onClick={toggleMenu}
              className="xl:hidden p-2.5 border border-acl-line rounded-sm text-acl-ink hover:border-acl-gold-deep transition-colors"
              aria-label={isMenuOpen ? "Fechar menu" : "Abrir menu"}
              aria-expanded={isMenuOpen}
              aria-controls="menu-mobile"
            >
              {isMenuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
            </button>
          </div>

          {/* Dropdown Mobile */}
          {isMenuOpen && (
            <div id="menu-mobile" className="xl:hidden mt-4 border border-acl-line rounded-sm bg-acl-cream overflow-hidden">
              <div className="flex flex-col">
                <Link
                  to="/"
                  className="px-5 py-3.5 text-sm text-acl-ink-soft border-b border-acl-line hover:bg-white transition-colors"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Página inicial
                </Link>
                {navLinks.map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    className="px-5 py-3.5 text-sm text-acl-ink-soft border-b border-acl-line hover:bg-white transition-colors"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {link.label}
                  </Link>
                ))}

                {!isAuthenticated ? (
                  <Link
                    to="/login"
                    className="px-5 py-3.5 text-sm text-center bg-acl-gold text-acl-ink"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Entrar
                  </Link>
                ) : (
                  <>
                    <Link
                      to={role === "ROLE_ADMIN" ? "/admin" : "/dashboard/atleta"}
                      className="px-5 py-3.5 text-sm text-center bg-acl-gold text-acl-ink border-b border-acl-line"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Painel
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="px-5 py-3.5 text-sm text-left text-acl-ink-soft hover:bg-white transition-colors"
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