/* =====================================================
   ARQUITETURA DA PLATAFORMA
   O que está construído: camadas, tecnologias, serviços
   integrados, fluxo de curadoria, segurança e governança.
   ===================================================== */

import { ReactNode } from "react"

const NUMEROS = [
  { valor: "118", rotulo: "rotas na API REST documentada" },
  { valor: "3", rotulo: "perfis de acesso com permissões próprias" },
  { valor: "12", rotulo: "coleções no banco de dados" },
  { valor: "6", rotulo: "integrações com serviços e bibliotecas externas" },
]

const PERFIS = [
  {
    nome: "Público",
    texto: "Consulta livre a atletas, modalidades, marcos, protagonistas e itens publicados, sem cadastro.",
  },
  {
    nome: "Atleta",
    texto: "Perfil próprio, “Meu acervo” para enviar fotos e documentos, contrato, autorizações de imagem e extrato.",
  },
  {
    nome: "Curadoria",
    texto: "Administração do Acervo: atletas, modalidades, análise e publicação de itens, contratos, finanças e governança.",
  },
]

const FRONTEND = [
  { nome: "React 19 + TypeScript", texto: "Aplicação de página única com tipagem forte de ponta a ponta." },
  { nome: "Vite 7", texto: "Build rápido e otimizado para produção." },
  { nome: "React Router 7", texto: "Rotas públicas, da atleta e da curadoria, com áreas protegidas por perfil." },
  { nome: "Tailwind CSS", texto: "Sistema visual próprio, o “arquivo editorial”: Fraunces, Inter e paleta creme e ouro." },
  { nome: "Tiptap + DOMPurify", texto: "Editor de texto rico para biografias e histórias, com limpeza do HTML antes de exibir." },
  { nome: "Vercel Middleware", texto: "Páginas prontas para Google e prévias de WhatsApp, sitemap gerado na hora e dados estruturados (JSON-LD)." },
]

const BACKEND = [
  { nome: "Java 17 + Spring Boot 3.2", texto: "Base sólida, madura e amplamente adotada em sistemas institucionais." },
  { nome: "Spring WebFlux", texto: "API reativa e não bloqueante: atende muitas requisições com poucos recursos." },
  { nome: "MongoDB reativo", texto: "Banco de documentos, flexível para trajetórias, acervos e metadados históricos." },
  { nome: "Spring Security + JWT", texto: "Autenticação por token e controle de acesso por papel em cada rota." },
  { nome: "OpenAPI / Swagger", texto: "Documentação navegável de todas as rotas da API." },
  { nome: "Docker + GitHub Actions", texto: "Imagem em dois estágios, executada sem privilégios de root, e testes automáticos a cada mudança." },
]

const SERVICOS = [
  {
    nome: "Cloudinary",
    papel: "Imagens",
    texto: "Armazenamento e entrega das imagens, com marca d’água do Acervo aplicada automaticamente nas versões de visualização.",
  },
  {
    nome: "MongoDB Atlas",
    papel: "Dados",
    texto: "Banco de dados de documentos gerenciado na nuvem, lido pela API com driver reativo.",
  },
  {
    nome: "Polygon",
    papel: "Selo de integridade",
    texto: "A impressão digital (hash SHA-256) de cada item é registrada em blockchain pública, para que qualquer pessoa confira que o arquivo não foi alterado.",
  },
  {
    nome: "Resend",
    papel: "E-mail",
    texto: "Mensagens da plataforma, como a recuperação de senha, enviadas pelo domínio próprio do Acervo.",
  },
  {
    nome: "PDFBox + Bouncy Castle",
    papel: "Assinatura digital",
    texto: "Conferência automática de contratos assinados pelo gov.br ou com certificado ICP-Brasil, antes da validação da curadoria.",
  },
  {
    nome: "Asaas",
    papel: "Pagamentos",
    texto: "Cobrança com divisão automática do valor entre atleta e plataforma. Integração pronta, ativada quando o licenciamento abrir.",
  },
]

const FLUXO = [
  { passo: "Envio", texto: "A atleta, ou a curadoria por ela, cria o item como rascunho e anexa imagens e informações." },
  { passo: "Análise", texto: "A curadoria confere procedência, direitos e as pessoas que aparecem na imagem." },
  { passo: "Contrato", texto: "Só para itens oferecidos para licenciamento: contrato assinado digitalmente e conferido." },
  { passo: "Publicação", texto: "O item entra no acervo público, com marca d’água nas imagens." },
  { passo: "Selo", texto: "O hash do arquivo é registrado em blockchain, com link público para verificação." },
]

const PROTECAO = [
  {
    tecnica: "Marca d’água digital",
    termo: "watermarking",
    texto:
      "Toda imagem do acervo exibida no site recebe a marca do Acervo, aplicada pelo Cloudinary no momento da entrega. A cópia carrega a origem.",
  },
  {
    tecnica: "Proteção anticópia",
    termo: "bloqueio de menu de contexto e de arraste",
    texto:
      "O clique com o botão direito, o arrastar da imagem e o “salvar imagem” do toque longo no celular ficam desativados nas fotos do acervo.",
  },
  {
    tecnica: "Selo de integridade em blockchain",
    termo: "prova de existência por hash SHA-256",
    texto:
      "A impressão digital do arquivo é registrada na rede Polygon. Qualquer alteração na imagem muda o hash, e o selo público permite conferir a autenticidade.",
  },
  {
    tecnica: "Licença com assinatura digital",
    termo: "ICP-Brasil / gov.br",
    texto:
      "O arquivo original só é entregue depois do licenciamento, com contrato assinado digitalmente e autorização de todas as pessoas retratadas.",
  },
]

const SEGURANCA = [
  "Senhas guardadas com BCrypt, nunca em texto aberto.",
  "Token JWT com validade e papel da pessoa usuária; cada rota checa quem pode acessá-la.",
  "Dados pessoais, como CPF e e-mail, ficam fora das respostas públicas da API.",
  "Contratos e termos assinados em armazenamento privado, acessíveis só à titular e à curadoria.",
  "Uso comercial de uma imagem exige a autorização de todas as pessoas retratadas, com termo de anuência.",
  "Registro de decisões da curadoria (log de governança), exportável para auditoria.",
]

const ACESSIBILIDADE = [
  "Tradução para Libras com o VLibras, do governo federal.",
  "Barra de acessibilidade: tamanho do texto, alto contraste, fonte mais legível, espaçamento, links sublinhados e menos animações.",
  "Links de salto para o conteúdo e navegação completa pelo teclado.",
  "Anúncio da troca de página para leitores de tela.",
  "Textos alternativos nas imagens e contraste de cores revisado.",
]

function Titulo({ eyebrow, titulo, escuro }: { eyebrow: string; titulo: string; escuro?: boolean }) {
  return (
    <header className="mb-10">
      <p className={`eyebrow mb-3 ${escuro ? "text-acl-gold" : "text-acl-gold-text"}`}>{eyebrow}</p>
      <h2 className={escuro ? "!text-acl-cream" : ""}>{titulo}</h2>
      <div className={`w-12 h-px mt-5 ${escuro ? "bg-acl-gold" : "bg-acl-gold-deep"}`} />
    </header>
  )
}

function Lista({ itens }: { itens: { nome: string; texto: string }[] }) {
  return (
    <dl className="divide-y divide-acl-line border-y border-acl-line">
      {itens.map((i) => (
        <div key={i.nome} className="py-5 grid sm:grid-cols-[13rem_1fr] gap-1 sm:gap-6">
          <dt className="font-serif text-acl-ink text-[1.05rem]">{i.nome}</dt>
          <dd className="text-sm text-acl-ink-soft leading-relaxed">{i.texto}</dd>
        </div>
      ))}
    </dl>
  )
}

/** Caixa do diagrama de arquitetura */
function No({ titulo, sub, destaque, children }: { titulo: string; sub: string; destaque?: boolean; children?: ReactNode }) {
  return (
    <div
      className={`px-5 py-4 border text-center ${
        destaque ? "bg-acl-gold/10 border-acl-gold" : "bg-white/[0.04] border-white/15"
      }`}
    >
      <p className="font-serif text-acl-cream text-lg leading-tight">{titulo}</p>
      <p className="text-xs text-acl-cream/60 mt-1">{sub}</p>
      {children}
    </div>
  )
}

function Seta({ rotulo }: { rotulo: string }) {
  return (
    <div className="flex lg:flex-col items-center justify-center gap-2 py-2 lg:py-0 lg:px-2" aria-hidden="true">
      <span className="text-[0.65rem] uppercase tracking-[0.14em] text-acl-gold/80 order-2 lg:order-1">{rotulo}</span>
      <span className="text-acl-gold text-lg leading-none order-1 lg:order-2">
        <span className="lg:hidden">↓</span>
        <span className="hidden lg:inline">→</span>
      </span>
    </div>
  )
}

export default function Arquitetura() {
  return (
    <div className="bg-acl-cream min-h-screen">
      {/* ================= HERO ================= */}
      <section className="mb-0 bg-acl-ink pt-16 pb-14 md:pt-20 px-6">
        <div className="max-w-5xl mx-auto">
          <p className="eyebrow text-acl-gold mb-5">Estrutura técnica</p>
          <h1 className="!text-acl-cream text-4xl md:text-6xl !leading-[1.05] mb-6 max-w-3xl">
            Arquitetura da plataforma
          </h1>
          <p className="text-acl-cream/75 leading-relaxed max-w-2xl text-[1.05rem]">
            O Acervo "Carmen Brandão" da Mulher Brasileira no Esporte foi construído como um sistema completo, com
            interface pública, área da atleta, curadoria, gestão de direitos e selo de integridade em blockchain.
            Cada escolha técnica serve à mesma ideia: a memória é das atletas, e precisa ser confiável.
          </p>

          <dl className="mt-14 grid grid-cols-2 md:grid-cols-4 border-t border-white/15">
            {NUMEROS.map((n, i) => (
              <div
                key={n.rotulo}
                className={`pt-6 pb-2 pr-4 ${i > 0 ? "md:pl-6 md:border-l md:border-white/15" : ""} ${i % 2 === 1 ? "pl-4 border-l border-white/15 md:pl-6" : ""}`}
              >
                <dt className="sr-only">{n.rotulo}</dt>
                <dd>
                  <span className="block font-serif text-acl-gold text-4xl md:text-5xl leading-none">{n.valor}</span>
                  <span className="block text-xs text-acl-cream/65 mt-3 leading-snug">{n.rotulo}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ================= DIAGRAMA ================= */}
      <section className="mb-0 bg-[#231b15] py-16 px-6 border-t border-white/5" aria-labelledby="titulo-diagrama">
        <div className="max-w-5xl mx-auto">
          <p className="eyebrow text-acl-gold mb-3">Visão geral</p>
          <h2 id="titulo-diagrama" className="!text-acl-cream mb-10">
            Como as peças se conectam
          </h2>

          <div className="grid lg:grid-cols-[1fr_auto_1fr_auto_1fr] items-stretch">
            <No titulo="Navegador" sub="React + TypeScript · hospedado na Vercel" />
            <Seta rotulo="HTTPS + JWT" />
            <No titulo="API do Acervo" sub="Spring Boot WebFlux · Docker no Render" destaque />
            <Seta rotulo="driver reativo" />
            <No titulo="Banco de dados" sub="MongoDB Atlas" />
          </div>

          <div className="mt-6 lg:mt-8 lg:mx-[22%] border-t border-dashed border-acl-gold/40 pt-6">
            <p className="text-center text-[0.65rem] uppercase tracking-[0.14em] text-acl-gold/80 mb-4">
              A API se integra com
            </p>
            <ul className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {SERVICOS.map((s) => (
                <li key={s.nome} className="border border-white/15 px-3 py-3 text-center">
                  <p className="text-sm text-acl-cream">{s.nome}</p>
                  <p className="text-[0.7rem] text-acl-cream/55 mt-0.5">{s.papel}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ================= PERFIS ================= */}
      <section className="mb-0 py-20 px-6">
        <div className="max-w-5xl mx-auto">
          <Titulo eyebrow="Quem usa" titulo="Três perfis de acesso" />
          <div className="grid md:grid-cols-3 gap-5">
            {PERFIS.map((p, i) => (
              <div key={p.nome} className="card-editorial p-6">
                <p className="font-serif text-acl-gold-text text-sm mb-3">0{i + 1}</p>
                <h3 className="font-serif !text-lg text-acl-ink mb-2">{p.nome}</h3>
                <p className="text-sm text-acl-muted leading-relaxed">{p.texto}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= FRONT E BACK ================= */}
      <section className="mb-0 py-20 px-6 bg-white border-y border-acl-line">
        <div className="max-w-5xl mx-auto grid lg:grid-cols-2 gap-16">
          <div>
            <Titulo eyebrow="Interface" titulo="Frontend" />
            <Lista itens={FRONTEND} />
          </div>
          <div>
            <Titulo eyebrow="Servidor" titulo="Backend" />
            <Lista itens={BACKEND} />
          </div>
        </div>
      </section>

      {/* ================= SERVIÇOS ================= */}
      <section className="mb-0 py-20 px-6">
        <div className="max-w-5xl mx-auto">
          <Titulo eyebrow="Integrações" titulo="Serviços que sustentam o Acervo" />
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {SERVICOS.map((s) => (
              <div key={s.nome} className="card-editorial p-6 flex flex-col">
                <p className="eyebrow text-acl-gold-text">{s.papel}</p>
                <h3 className="font-serif !text-xl text-acl-ink mt-2 mb-3">{s.nome}</h3>
                <p className="text-sm text-acl-ink-soft leading-relaxed">{s.texto}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= FLUXO ================= */}
      <section className="mb-0 py-20 px-6 bg-white border-y border-acl-line">
        <div className="max-w-5xl mx-auto">
          <Titulo eyebrow="Curadoria" titulo="O caminho de um item até o acervo" />
          <ol className="grid md:grid-cols-5 gap-0 md:gap-4">
            {FLUXO.map((f, i) => (
              <li key={f.passo} className="relative pl-12 md:pl-0 pb-8 md:pb-0">
                {/* linha vertical (celular) / horizontal (tela grande) */}
                {i < FLUXO.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="absolute left-[1.05rem] top-9 bottom-0 w-px bg-acl-line md:left-10 md:right-[-1rem] md:top-[1.05rem] md:bottom-auto md:w-auto md:h-px"
                  />
                )}
                <span className="absolute left-0 top-0 md:static flex items-center justify-center w-9 h-9 rounded-full border border-acl-gold-deep bg-acl-cream font-serif text-acl-gold-text">
                  {i + 1}
                </span>
                <h3 className="font-serif !text-lg text-acl-ink md:mt-4">{f.passo}</h3>
                <p className="text-sm text-acl-ink-soft leading-relaxed mt-1">{f.texto}</p>
              </li>
            ))}
          </ol>
          <p className="text-sm text-acl-muted mt-10 max-w-3xl leading-relaxed">
            Atletas históricas, cadastradas pela equipe de pesquisa, aparecem no acervo público sem contrato: o
            contrato só existe quando a atleta, ou quem a representa, escolhe oferecer um item para licenciamento.
          </p>
        </div>
      </section>

      {/* ================= PROTEÇÃO DO CONTEÚDO LICENCIÁVEL ================= */}
      <section className="mb-0 py-20 px-6 bg-acl-ink" aria-labelledby="titulo-protecao">
        <div className="max-w-5xl mx-auto">
          <header className="mb-12 max-w-3xl">
            <p className="eyebrow text-acl-gold mb-3">Licenciamento seguro</p>
            <h2 id="titulo-protecao" className="!text-acl-cream">
              Conteúdo licenciável protegido em quatro camadas
            </h2>
            <div className="w-12 h-px mt-5 mb-6 bg-acl-gold" />
            <p className="text-acl-cream/75 leading-relaxed">
              Tudo o que é disponibilizado para licenciamento passa por proteções que se somam: uma identifica a
              origem, outra dificulta a cópia, outra prova a autenticidade e a última garante que o original só
              circula com autorização e remuneração da atleta.
            </p>
          </header>

          <ol className="grid sm:grid-cols-2 gap-px bg-white/10 border border-white/10">
            {PROTECAO.map((p, i) => (
              <li key={p.tecnica} className="bg-acl-ink p-7 md:p-8">
                <p className="font-serif text-acl-gold text-3xl leading-none">0{i + 1}</p>
                <h3 className="!text-acl-cream !text-xl font-serif mt-5">{p.tecnica}</h3>
                <p className="eyebrow text-acl-gold/80 mt-2 !normal-case !tracking-normal italic font-serif !text-sm">
                  {p.termo}
                </p>
                <p className="text-acl-cream/75 text-[0.95rem] leading-relaxed mt-4">{p.texto}</p>
              </li>
            ))}
          </ol>

          <p className="text-xs text-acl-cream/55 mt-6 max-w-3xl leading-relaxed">
            Nenhuma proteção na web impede uma captura de tela. Por isso as camadas trabalham juntas: a marca
            d’água identifica de onde a imagem veio, e o selo em blockchain comprova qual é o arquivo autêntico.
          </p>
        </div>
      </section>

      {/* ================= SEGURANÇA E GOVERNANÇA ================= */}
      <section className="mb-0 py-20 px-6 bg-white border-b border-acl-line">
        <div className="max-w-5xl mx-auto grid lg:grid-cols-[1fr_1.2fr] gap-14">
          <div>
            <Titulo eyebrow="Confiança" titulo="Segurança e governança" />
            <p className="text-acl-ink-soft leading-relaxed mb-5">
              O sistema adota práticas de segurança alinhadas a ambientes de produção, com separação clara de
              responsabilidades, proteção de dados sensíveis e controle rigoroso de acesso.
            </p>
            <p className="text-acl-ink-soft leading-relaxed">
              A governança respeita a titularidade das atletas sobre seus acervos pessoais: decisões sobre
              publicação, licenciamento e uso dos materiais são sempre orientadas pela autonomia das detentoras
              dos direitos.
            </p>
          </div>
          <ul className="space-y-4 lg:pt-16">
            {SEGURANCA.map((s) => (
              <li key={s} className="flex gap-4 border-b border-acl-line pb-4 last:border-0">
                <span aria-hidden="true" className="mt-2 w-1.5 h-1.5 rounded-full bg-acl-gold-deep flex-shrink-0" />
                <span className="text-acl-ink-soft text-[0.95rem] leading-relaxed">{s}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ================= ACESSIBILIDADE ================= */}
      <section className="mb-0 py-20 px-6">
        <div className="max-w-5xl mx-auto grid lg:grid-cols-[1fr_1.2fr] gap-14 items-start">
          <div>
            <Titulo eyebrow="Para todas as pessoas" titulo="Acessibilidade" />
            <p className="text-acl-ink-soft leading-relaxed">
              Memória coletiva precisa ser acessível. A plataforma segue as recomendações de acessibilidade para a
              web (WCAG) e oferece recursos próprios, disponíveis em todas as páginas.
            </p>
          </div>
          <ul className="space-y-4 lg:pt-16">
            {ACESSIBILIDADE.map((a) => (
              <li key={a} className="flex gap-4 border-b border-acl-line pb-4 last:border-0">
                <span aria-hidden="true" className="mt-2 w-1.5 h-1.5 rounded-full bg-acl-gold-deep flex-shrink-0" />
                <span className="text-acl-ink-soft text-[0.95rem] leading-relaxed">{a}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  )
}
