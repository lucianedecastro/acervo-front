/* =====================================================
   HOMENAGEM — CARMEN LYDIA
   A atleta que dá nome ao Acervo. Texto e imagens a partir
   da pesquisa de Luciane de Castro (Ludopédio, 2020) e dos
   recortes da Hemeroteca Digital Brasileira (FBN).
   ===================================================== */

import { ReactNode } from "react"
import { useSeo } from "@/seo/useSeo"
import { seoCarmenLydia } from "@/seo/metadados"

const IMG = "/carmen-lydia"
const PAG = `${IMG}/paginas`

/** Crédito das imagens vindas de periódicos digitalizados */
const CREDITO_HEMEROTECA = "Hemeroteca Digital Brasileira / Fundação Biblioteca Nacional"

/* Tratamento de foto antiga: um leve tom sépia, sem apagar o original */
const SEPIA = "[filter:sepia(.28)_contrast(1.04)]"

interface FiguraProps {
  src: string
  alt: string
  largura: number
  altura: number
  legenda: ReactNode
  /** Autoria e/ou acervo de origem da imagem */
  credito?: ReactNode
  pagina?: string
  escura?: boolean
  className?: string
  prioridade?: boolean
}

function Figura({ src, alt, largura, altura, legenda, credito, pagina, escura, className = "", prioridade }: FiguraProps) {
  return (
    <figure className={className}>
      <div
        className={`p-2.5 sm:p-3 border shadow-[0_18px_40px_-24px_rgba(42,33,26,.55)] ${
          escura ? "bg-[#1f1813] border-white/10" : "bg-white border-acl-line"
        }`}
      >
        <img
          src={src}
          alt={alt}
          width={largura}
          height={altura}
          loading={prioridade ? "eager" : "lazy"}
          decoding="async"
          className={`w-full h-auto block ${SEPIA}`}
        />
      </div>
      <figcaption
        className={`mt-3 text-[0.8rem] leading-relaxed ${escura ? "text-acl-cream/70" : "text-acl-muted"}`}
      >
        {legenda}
        {credito && (
          <span className={`block mt-0.5 text-[0.72rem] ${escura ? "text-acl-cream/55" : "text-acl-muted/90"}`}>
            <span className="sr-only">Crédito da imagem: </span>
            <span aria-hidden="true">Crédito: </span>
            {credito}
          </span>
        )}
        {pagina && (
          <>
            {" "}
            <a
              href={pagina}
              target="_blank"
              rel="noopener noreferrer"
              className={`underline underline-offset-2 whitespace-nowrap ${
                escura ? "text-acl-gold hover:text-acl-cream" : "text-acl-gold-text hover:text-acl-ink"
              }`}
            >
              Ver a página original
              <span className="sr-only"> (abre em nova aba)</span>
            </a>
          </>
        )}
      </figcaption>
    </figure>
  )
}

function Capitulo({ numero, titulo, escuro }: { numero: string; titulo: string; escuro?: boolean }) {
  return (
    <header className="mb-8">
      <p className={`eyebrow mb-3 ${escuro ? "text-acl-gold" : "text-acl-gold-text"}`}>Capítulo {numero}</p>
      <h2 className={escuro ? "!text-acl-cream" : ""}>{titulo}</h2>
      <div className={`w-12 h-px mt-5 ${escuro ? "bg-acl-gold" : "bg-acl-gold-deep"}`} />
    </header>
  )
}

/** Citação de periódico em itálico serifado */
function Cit({ children }: { children: ReactNode }) {
  return <span className="font-serif italic text-acl-ink">“{children}”</span>
}

const P = "text-acl-ink-soft leading-[1.85] text-[1.05rem]"

const RESULTADOS = [
  { prova: "50 metros", detalhe: "prova que levava o seu nome", resultado: "1º lugar" },
  { prova: "Saltos de 5 a 6 metros", detalhe: "por um ponto: 55 a 56", resultado: "2º lugar" },
  { prova: "50 metros de costas", detalhe: "", resultado: "2º lugar" },
]

const LINHA_DO_TEMPO = [
  { data: "Jan. 1916", texto: "Funda o Grupo dos Amphibios e vence os 50 metros na festa inaugural, na praia do Flamengo." },
  { data: "Fev. 1916", texto: "Salta do varandim do Pavilhão de Regatas, em Botafogo, e é o “clou” da festa aquática." },
  { data: "Set. 1916", texto: "A Faceira a coloca na coluna “As vitórias do feminismo”." },
  { data: "Out. 1916", texto: "Dança no Theatro Municipal do Rio de Janeiro, em três espetáculos beneficentes." },
  { data: "1920", texto: "Casa-se em São Paulo e passa a assinar Maria Carmen Brandão." },
  { data: "1948", texto: "O Original Ballet Mímica Infantil e Juvenil, que ela dirige e coreografa, completa dez anos." },
  { data: "1949", texto: "Leva seus alunos ao palco e ao picadeiro num espetáculo em benefício da Cruz Vermelha." },
  { data: "1955", texto: "Lança o Teatro Permanente do Ballet." },
  { data: "Anos 1960", texto: "Forma bailarinos como Joshey Leão e Norma Masella." },
  { data: "1990", texto: "Em 14 de dezembro, grava seu depoimento ao Museu da Imagem e do Som de São Paulo." },
]

const RECORTES = [
  { arquivo: "1916-01-05-o-tico-tico", titulo: "O Tico-Tico", data: "5 de janeiro de 1916" },
  { arquivo: "1916-01-12-o-tico-tico", titulo: "O Tico-Tico", data: "12 de janeiro de 1916" },
  { arquivo: "1916-01-o-sportman", titulo: "O Sportman", data: "janeiro de 1916" },
  { arquivo: "1916-02-05-careta", titulo: "Careta", data: "5 de fevereiro de 1916" },
  { arquivo: "1916-02-a-faceira", titulo: "A Faceira", data: "fevereiro de 1916" },
  { arquivo: "1916-09-01-a-faceira", titulo: "A Faceira", data: "setembro de 1916" },
  { arquivo: "1916-09-23-careta", titulo: "Careta", data: "23 de setembro de 1916" },
  { arquivo: "1916-09-30-fon-fon", titulo: "Fon-Fon", data: "30 de setembro de 1916" },
  { arquivo: "1917-01-20-revista-da-semana", titulo: "Revista da Semana", data: "20 de janeiro de 1917" },
  { arquivo: "1949-06-rio", titulo: "Rio", data: "junho de 1949" },
]

const LINK_EXTERNO = "group block h-full bg-white border border-acl-line p-6 hover:border-acl-gold-deep transition-colors"

export default function CarmenLydia() {
  useSeo(seoCarmenLydia())

  return (
    <article className="bg-acl-cream -mb-16">
      {/* ================= ABERTURA ================= */}
      <header className="relative overflow-hidden bg-acl-ink">
        {/* "1916" em marca d'água */}
        <span
          aria-hidden="true"
          className="pointer-events-none select-none absolute -bottom-10 -left-4 font-serif font-semibold leading-none text-white/[0.035] text-[13rem] md:text-[22rem]"
        >
          1916
        </span>

        <div className="relative max-w-6xl mx-auto px-6 pt-16 pb-20 md:py-24 grid md:grid-cols-12 gap-12 md:gap-10 items-center">
          <div className="md:col-span-6 lg:col-span-6">
            <p className="eyebrow text-acl-gold mb-6">Homenagem</p>
            <h1 className="!text-acl-cream !font-medium !leading-[0.95] text-[3.4rem] sm:text-[4.5rem] lg:text-[5.75rem] tracking-tight">
              Carmen
              <br />
              Lydia
            </h1>
            <div className="w-16 h-px bg-acl-gold my-8" />
            <p className="font-serif italic text-acl-gold text-2xl md:text-[1.75rem] leading-snug">
              A menina que saltava da ponte
            </p>
            <p className="mt-6 text-acl-cream/75 leading-relaxed max-w-md">
              Rio de Janeiro, 1916. Ela nadou, saltou e dançou quando ainda não existiam provas femininas
              para disputar. Este Acervo leva o seu nome.
            </p>
            <a
              href="#capitulo-1"
              className="inline-flex items-center gap-3 mt-10 text-sm text-acl-cream/80 hover:text-acl-gold transition-colors"
            >
              <span className="w-8 h-px bg-current" aria-hidden="true" />
              Começar a leitura
            </a>
          </div>

          <figure className="md:col-span-6 lg:col-span-5 lg:col-start-8 w-full max-w-md mx-auto md:mr-0">
            <div className="relative">
              <div
                aria-hidden="true"
                className="absolute inset-0 border border-acl-gold/45 translate-x-3 translate-y-3 md:translate-x-5 md:translate-y-5"
              />
              <div className="relative p-2.5 sm:p-3 bg-[#1f1813] border border-white/10 shadow-[0_30px_60px_-30px_rgba(0,0,0,.9)]">
                <img
                  src={`${IMG}/salto.webp`}
                  alt="Fotografia antiga em preto e branco: Carmen Lydia em pleno salto, com o corpo estendido no ar, sobre o mar da baía de Guanabara, ao lado de uma plataforma de madeira. Ao fundo, o Pão de Açúcar."
                  width={803}
                  height={951}
                  fetchPriority="high"
                  className={`w-full h-auto block ${SEPIA}`}
                />
              </div>
            </div>
            <figcaption className="mt-8 md:mt-10 text-[0.8rem] leading-relaxed text-acl-cream/65">
              Em pleno salto, da ponte presidencial do Flamengo. <em>Careta</em>, 5 de fevereiro de 1916.
              <span className="block mt-0.5 text-[0.72rem] text-acl-cream/50">
                <span className="sr-only">Crédito da imagem: </span>
                <span aria-hidden="true">Crédito: </span>
                {CREDITO_HEMEROTECA}
              </span>
            </figcaption>
          </figure>
        </div>
      </header>

      {/* ================= I. UMA MENINA NA ÁGUA ================= */}
      <section id="capitulo-1" className="scroll-mt-20 py-20 md:py-28 px-6">
        <div className="max-w-5xl mx-auto grid md:grid-cols-[1fr_15rem] lg:grid-cols-[1fr_17rem] gap-12 md:gap-16 items-start">
          <div className="max-w-2xl">
            <Capitulo numero="I" titulo="Uma menina na água" />
            <p className={`${P} first-letter:font-serif first-letter:text-[4.6rem] first-letter:leading-[0.8] first-letter:float-left first-letter:mr-3 first-letter:mt-2 first-letter:text-acl-gold-deep`}>
              No verão de 1916, as revistas ilustradas do Rio de Janeiro começaram a publicar o retrato de uma
              menina de maiô escuro, de pé na ponta de uma plataforma de madeira sobre o mar. Chamava-se Carmen
              Lydia e ainda era uma adolescente. <em>O Tico-Tico</em> a apresentou assim:{" "}
              <Cit>a menina Carmen Lydia, exímia nadadora</Cit>.
            </p>
            <p className={`${P} mt-6`}>
              Numa cidade em que o mar ainda era, para as mulheres, lugar de banho medicinal e de passeio,
              Carmen nadava, saltava e mergulhava diante do público.
            </p>
          </div>
          <Figura
            src={`${IMG}/tico-tico.webp`}
            alt="Ilustração de revista: Carmen Lydia de pé, de maiô escuro, numa plataforma à beira-mar."
            largura={534}
            altura={1400}
            legenda={<>“A menina Carmen Lydia, exímia nadadora.” <em>O Tico-Tico</em>, 5 de janeiro de 1916.</>}
            credito={CREDITO_HEMEROTECA}
            pagina={`${PAG}/1916-01-05-o-tico-tico.webp`}
            className="max-w-[13rem] mx-auto md:mt-16 w-full"
          />
        </div>
      </section>

      {/* ================= II. GRUPO DOS AMPHIBIOS ================= */}
      <section className="mb-0 py-20 md:py-28 px-6 bg-white border-y border-acl-line">
        <div className="max-w-5xl mx-auto grid lg:grid-cols-[1fr_22rem] gap-12 lg:gap-16 items-start">
          <div className="max-w-2xl">
            <Capitulo numero="II" titulo="O Grupo dos Amphibios" />
            <p className={P}>
              Em janeiro de 1916, <em>O Tico-Tico</em> noticiou:{" "}
              <Cit>
                Por iniciativa de Mlle. Carmen Lydia, acaba de se fundar uma agremiação para a prática do mais
                salutar dos sports: a natação
              </Cit>
              . Era o Grupo dos Amphibios, formado por <Cit>diversas gentis senhoritas que se dedicam à natação no Cattete</Cit>.
              Os convites para a festa inaugural foram feitos pela própria Carmen.
            </p>
            <p className={`${P} mt-6`}>
              A festa aconteceu num domingo, na ponte presidencial da praia do Flamengo, diante de uma plateia{" "}
              <Cit>bastante numerosa e seleta</Cit>. Carmen venceu os 50 metros, prova que levava o seu nome. Foi
              segunda colocada nos saltos de 5 a 6 metros de altura, por um ponto (55 contra 56), e segunda também
              nos 50 metros de costas.
            </p>

            {/* A recusa */}
            <aside className="mt-10 border-l-[3px] border-acl-wine bg-acl-cream/70 px-6 py-6 md:px-8">
              <p className="eyebrow text-acl-wine mb-3">A recusa</p>
              <p className="text-acl-ink leading-[1.8]">
                O Flamengo chegou a tentar inscrevê-la em provas oficiais de natação. A recusa não veio do clube
                nem de Carmen, mas da <strong className="font-semibold">Federação de Remo</strong>, que organizava as
                competições aquáticas no Rio de Janeiro: não existiam provas femininas, e ela não pôde competir.
              </p>
            </aside>
          </div>

          {/* Quadro de resultados */}
          <div className="lg:mt-24">
            <div className="bg-acl-ink text-acl-cream p-7 md:p-8 shadow-[0_24px_50px_-30px_rgba(42,33,26,.8)]">
              <p className="eyebrow text-acl-gold">Festa inaugural</p>
              <p className="font-serif text-2xl mt-2 leading-snug">Grupo dos Amphibios</p>
              <p className="text-sm text-acl-cream/60 mt-1">Ponte presidencial, praia do Flamengo · jan. 1916</p>
              <dl className="mt-7 divide-y divide-white/10 border-y border-white/10">
                {RESULTADOS.map((r) => (
                  <div key={r.prova} className="py-4 flex items-baseline justify-between gap-4">
                    <dt>
                      <span className="block text-[0.95rem]">{r.prova}</span>
                      {r.detalhe && <span className="block text-xs text-acl-cream/55 mt-0.5">{r.detalhe}</span>}
                    </dt>
                    <dd className="font-serif text-acl-gold text-lg whitespace-nowrap">{r.resultado}</dd>
                  </div>
                ))}
              </dl>
              <p className="text-xs text-acl-cream/55 mt-5 leading-relaxed">
                Resultados publicados em <em>O Sportman</em>, janeiro de 1916.{" "}
                <a
                  href={`${PAG}/1916-01-o-sportman.webp`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-2 text-acl-gold hover:text-acl-cream"
                >
                  Ver a página original<span className="sr-only"> (abre em nova aba)</span>
                </a>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ================= III. KELLERMAN BRASILEIRA (faixa escura) ================= */}
      <section className="mb-0 py-20 md:py-28 px-6 bg-acl-ink">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-14 lg:gap-20 items-center">
          <div className="max-w-xl">
            <Capitulo numero="III" titulo="A “Kellerman brasileira”" escuro />
            <p className="text-acl-cream/80 leading-[1.85] text-[1.05rem]">
              Carmen ficou conhecida pelos saltos. Na festa aquática da Federação Brasileira das Sociedades do
              Remo, na enseada de Botafogo, atirou-se várias vezes à água do alto do varandim do Pavilhão de
              Regatas, <span className="font-serif italic text-acl-cream">“em mergulhos sensacionais”</span>.{" "}
              <em>A Faceira</em> a chamou de “o <em>clou</em>” da festa e registrou sua vitória no concurso aquático.
            </p>
            <p className="text-acl-cream/80 leading-[1.85] text-[1.05rem] mt-6">
              Logo ganhou um apelido: a “Kellerman brasileira”, referência à nadadora australiana Annette
              Kellerman, cujos saltos e mergulhos o público carioca via no cinematógrafo.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-5 sm:gap-8 items-start">
            <Figura
              src={`${IMG}/na-ponte.webp`}
              alt="Fotografia antiga: Carmen Lydia, de maiô, de pé numa plataforma de madeira sobre o mar, segurando as grades com os dois braços."
              largura={811}
              altura={1018}
              escura
              legenda="Em pose, na ponte presidencial do Flamengo."
              className="lg:-rotate-[1.5deg]"
            />
            <Figura
              src={`${IMG}/salto.webp`}
              alt="Fotografia antiga: Carmen Lydia em pleno salto sobre o mar, com o Pão de Açúcar ao fundo."
              largura={803}
              altura={951}
              escura
              legenda={<>E em pleno salto. <em>Careta</em>, 5 de fevereiro de 1916.</>}
              credito={CREDITO_HEMEROTECA}
              pagina={`${PAG}/1916-02-05-careta.webp`}
              className="mt-12 lg:rotate-[1.5deg]"
            />
          </div>
        </div>
      </section>

      {/* ================= IV. CONTRA A POLÍCIA E OS OLHARES ================= */}
      <section className="mb-0 pt-20 md:pt-28 px-6">
        <div className="max-w-5xl mx-auto grid md:grid-cols-[1fr_16rem] lg:grid-cols-[1fr_18rem] gap-12 md:gap-16 items-start">
          <div className="max-w-2xl">
            <Capitulo numero="IV" titulo="Contra a polícia e os olhares" />
            <p className={P}>
              O corpo de uma menina que saltava em público incomodava. Segundo a <em>Careta</em>, a polícia
              tentava impedir e tolerava <Cit>de má vontade</Cit> os seus <Cit>brincos desportivos</Cit>. Algumas
              senhoras a criticavam pelas roupas curtas de banho.
            </p>
            <p className={`${P} mt-6`}>
              Carmen respondeu com uma frase que, mais de um século depois, continua atual.
            </p>
          </div>
          <Figura
            src={`${IMG}/maillot.webp`}
            alt="Fotografia antiga em moldura oval: Carmen Lydia sentada, de maiô escuro, à beira da água."
            largura={900}
            altura={1336}
            legenda={<>Carmen Lydia de maiô. <em>Revista da Semana</em>, 20 de janeiro de 1917.</>}
            credito={CREDITO_HEMEROTECA}
            pagina={`${PAG}/1917-01-20-revista-da-semana.webp`}
            className="max-w-[16rem] mx-auto w-full md:mt-20"
          />
        </div>
      </section>

      {/* Citação */}
      <section className="mb-0 px-6 py-20 md:py-28" aria-label="Citação de Carmen Lydia">
        <figure className="max-w-4xl mx-auto text-center">
          <span aria-hidden="true" className="block font-serif text-acl-gold text-[6rem] md:text-[8rem] leading-[0.5] h-12 md:h-16">
            “
          </span>
          <blockquote className="font-serif italic text-acl-ink text-[1.9rem] sm:text-[2.4rem] md:text-[3.1rem] leading-[1.2] tracking-tight">
            A roupa que menos tolhe os movimentos e mais facilita os exercícios corporais.
          </blockquote>
          <figcaption className="mt-8 flex items-center justify-center gap-4 text-sm text-acl-muted">
            <span className="w-10 h-px bg-acl-gold-deep" aria-hidden="true" />
            <span>
              Carmen Lydia, à <em>Careta</em>, 1916
            </span>
            <span className="w-10 h-px bg-acl-gold-deep" aria-hidden="true" />
          </figcaption>
        </figure>
      </section>

      <section className="mb-0 pb-20 md:pb-28 px-6">
        <div className="max-w-5xl mx-auto grid md:grid-cols-[16rem_1fr] lg:grid-cols-[18rem_1fr] gap-12 md:gap-16 items-center">
          <Figura
            src={`${IMG}/faceira.webp`}
            alt="Ilustração de revista: Carmen Lydia de pé, de maiô, à beira-mar, com um veleiro ao fundo."
            largura={735}
            altura={1266}
            legenda={<>“Mlle. Carmen Lydia, a formosa nadadora brasileira.” <em>A Faceira</em>, setembro de 1916.</>}
            credito={CREDITO_HEMEROTECA}
            pagina={`${PAG}/1916-09-01-a-faceira.webp`}
            className="max-w-[16rem] mx-auto w-full order-2 md:order-1"
          />
          <div className="max-w-xl order-1 md:order-2">
            <p className="eyebrow text-acl-gold-text mb-4">As vitórias do feminismo</p>
            <p className="text-acl-ink-soft leading-[1.7] text-xl md:text-2xl font-serif">
              Naquele mesmo ano, <em>A Faceira</em> publicou sua foto numa coluna chamada “As vitórias do
              feminismo” e a descreveu como{" "}
              <Cit>
                a máxima figura feminina do <em>sport</em> náutico entre nós
              </Cit>
              .
            </p>
          </div>
        </div>
      </section>

      {/* ================= V. A BAILARINA ================= */}
      <section className="mb-0 py-20 md:py-28 px-6 bg-white border-y border-acl-line">
        <div className="max-w-5xl mx-auto">
          <div className="max-w-2xl">
            <Capitulo numero="V" titulo="A bailarina" />
            <p className={P}>
              Carmen também dançava. Aluna da Escola Dramática Municipal, apresentou-se em salões e festas, como
              no Pavilhão Mourisco, onde improvisou um bailado sobre motivos de <em>Salomé</em>.
            </p>
            <p className={`${P} mt-6`}>
              Em outubro de 1916, subiu ao palco do Theatro Municipal do Rio de Janeiro em três espetáculos em
              benefício de instituições de caridade, com a <em>Dança das Horas</em>, de Ponchielli, e{" "}
              <em>Coppélia</em>, de Léo Delibes. A <em>Fon-Fon</em> a apresentou como{" "}
              <Cit>
                a <em>mignonne</em> dançarina brasileira
              </Cit>{" "}
              e lembrou que ela era, além de bailarina, <Cit>uma exímia nadadora</Cit>.
            </p>
          </div>

          <div className="mt-14 grid grid-cols-2 md:grid-cols-3 gap-5 sm:gap-8 items-start">
            <Figura
              src={`${IMG}/bailarina-1.webp`}
              alt="Fotografia antiga: Carmen Lydia de tutu branco, na ponta dos pés, segurando a saia aberta."
              largura={710}
              altura={1400}
              legenda="De tutu."
            />
            <Figura
              src={`${IMG}/bailarina-2.webp`}
              alt="Fotografia antiga: Carmen Lydia em figurino oriental, com colares e saia de franjas, numa pose de dança."
              largura={710}
              altura={1400}
              legenda={<>“A jovem bailarina cuja próxima estreia desperta a curiosidade simpática dos apreciadores das danças estéticas.” <em>Careta</em>, 23 de setembro de 1916.</>}
              credito={CREDITO_HEMEROTECA}
              pagina={`${PAG}/1916-09-23-careta.webp`}
              className="md:mt-16"
            />
            <Figura
              src={`${IMG}/bailarina-fonfon.webp`}
              alt="Fotografia antiga: Carmen Lydia dançando, de vestido leve, com uma perna erguida e o braço estendido."
              largura={600}
              altura={806}
              legenda={<>Carmen Lydia, bailarina. <em>Fon-Fon</em>, 30 de setembro de 1916.</>}
              credito={CREDITO_HEMEROTECA}
              pagina={`${PAG}/1916-09-30-fon-fon.webp`}
              className="col-span-2 md:col-span-1 max-w-xs mx-auto md:max-w-none md:mt-6 w-full"
            />
          </div>
        </div>
      </section>

      {/* ================= VI. MARIA CARMEN BRANDÃO ================= */}
      <section className="mb-0 py-20 md:py-28 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="max-w-2xl">
            <Capitulo numero="VI" titulo="Maria Carmen Brandão, formadora de bailarinas" />
            <p className={P}>
              Em 1920, Carmen Lydia se casou em São Paulo e passou a assinar Maria Carmen Brandão. Com esse nome,
              dedicou a vida à dança e à formação de novas gerações. Diretora e coreógrafa do Original Ballet
              Mímica Infantil e Juvenil, que em 1948 completou dez anos, levou crianças ao palco e ao picadeiro,
              como num espetáculo de 1949 em benefício da Cruz Vermelha, em São Paulo. Em 1955 lançou o Teatro
              Permanente do Ballet e, nos anos 1960, formou bailarinos como Joshey Leão e Norma Masella.
            </p>
          </div>

          <div className="mt-14 grid md:grid-cols-[1.15fr_1fr] gap-8 md:gap-12 items-start">
            <Figura
              src={`${IMG}/maria-carmen-1948.webp`}
              alt="Fotografia de jornal com muitas pessoas reunidas; Maria Carmen Brandão aparece assinalada com um círculo vermelho."
              largura={1000}
              altura={541}
              legenda="Maria Carmen Brandão (assinalada), 1948."
            />
            <Figura
              src={`${IMG}/rio-1949.webp`}
              alt="Fotografia antiga: crianças fantasiadas, uma delas numa pequena motocicleta e outra numa bicicleta, segurando uma placa de circo."
              largura={1100}
              altura={997}
              legenda={<>Alunos de Maria Carmen Brandão em apresentação beneficente. Revista <em>Rio</em>, junho de 1949.</>}
              credito={CREDITO_HEMEROTECA}
              pagina={`${PAG}/1949-06-rio.webp`}
              className="md:mt-20"
            />
          </div>
        </div>
      </section>

      {/* ================= LINHA DO TEMPO ================= */}
      <section className="mb-0 py-20 md:py-28 px-6 bg-white border-y border-acl-line" aria-labelledby="titulo-linha">
        <div className="max-w-3xl mx-auto">
          <p className="eyebrow text-acl-gold-text mb-3">De 1916 a 1990</p>
          <h2 id="titulo-linha">Uma vida entre a água e o palco</h2>
          <div className="w-12 h-px bg-acl-gold-deep mt-5 mb-12" />

          <ol className="relative border-l border-acl-line ml-2 sm:ml-[7.5rem]">
            {LINHA_DO_TEMPO.map((item) => (
              <li key={item.data} className="relative pl-8 pb-9 last:pb-0">
                <span
                  aria-hidden="true"
                  className="absolute -left-[5px] top-[0.55rem] w-[9px] h-[9px] rounded-full bg-acl-cream border-2 border-acl-gold-deep"
                />
                <p className="font-serif text-acl-gold-text text-lg sm:absolute sm:-left-[7.5rem] sm:w-[6.25rem] sm:text-right sm:top-[0.1rem]">
                  {item.data}
                </p>
                <p className="text-acl-ink-soft leading-relaxed mt-1 sm:mt-0">{item.texto}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ================= POR QUE ESTE ACERVO LEVA O SEU NOME ================= */}
      <section className="mb-0 relative overflow-hidden bg-acl-ink py-20 md:py-28 px-6">
        <div className="max-w-5xl mx-auto grid lg:grid-cols-[1fr_20rem] gap-14 lg:gap-16 items-center">
          <div className="max-w-2xl">
            <p className="eyebrow text-acl-gold mb-3">O nome do Acervo</p>
            <h2 className="!text-acl-cream">Por que este Acervo leva o seu nome</h2>
            <div className="w-12 h-px bg-acl-gold mt-5 mb-8" />
            <p className="text-acl-cream/80 leading-[1.85] text-[1.05rem]">
              Carmen Lydia não tem medalha olímpica nem recorde homologado. Competiu quando ainda não existiam
              provas femininas, saltou quando a polícia preferia que ela ficasse na areia e respondeu às críticas
              defendendo o direito de mover o próprio corpo.
            </p>
            <p className="text-acl-cream/80 leading-[1.85] text-[1.05rem] mt-6">
              Sua história ficou guardada por mais de cem anos nas páginas de revistas esquecidas, até ser
              reencontrada na pesquisa sobre a natação feminina da década de 1910 que deu origem a este Acervo.
            </p>
            <p className="text-acl-cream/80 leading-[1.85] text-[1.05rem] mt-6">
              Ela é o símbolo do que o Acervo Carmen Lydia procura: mulheres que abriram caminho no esporte
              brasileiro e que a história quase esqueceu. Toda atleta que competiu faz parte desta história.
            </p>
            <p className="font-serif italic text-acl-gold text-2xl md:text-[2rem] leading-snug mt-4">
              E Carmen competiu antes mesmo de existir onde competir.
            </p>
          </div>
          <Figura
            src={`${IMG}/deitada-na-ponte.webp`}
            alt="Fotografia antiga: Carmen Lydia, de maiô, deitada sobre as tábuas de uma ponte à beira-mar, apoiada nos cotovelos."
            largura={734}
            altura={344}
            escura
            legenda="Carmen Lydia na ponte do Catete, Rio de Janeiro, c. 1916."
            className="max-w-md mx-auto w-full"
          />
        </div>
      </section>

      {/* ================= PARA SABER MAIS ================= */}
      <section className="mb-0 py-20 md:py-24 px-6" aria-labelledby="titulo-saber-mais">
        <div className="max-w-5xl mx-auto">
          <h2 id="titulo-saber-mais">Para saber mais</h2>
          <div className="w-12 h-px bg-acl-gold-deep mt-5 mb-10" />

          <ul className="grid md:grid-cols-3 gap-5">
            <li className="md:col-span-1">
              <a href="https://ludopedio.org.br/arquibancada/carmen-lydia/" target="_blank" rel="noopener noreferrer" className={LINK_EXTERNO}>
                <p className="eyebrow text-acl-gold-text">Artigo · Ludopédio, 2020</p>
                <p className="font-serif text-xl text-acl-ink mt-3 leading-snug group-hover:text-acl-gold-text transition-colors">
                  Carmen Lydia: impressões de uma história de esportes, artes e resistência através do século XX
                </p>
                <p className="text-sm text-acl-muted mt-3">Luciane de Castro, 7 de agosto de 2020</p>
                <span className="sr-only">(abre em nova aba)</span>
              </a>
            </li>
            {[
              { parte: "Parte 1", href: "http://acervo.mis-sp.org.br/audio/entrevista-de-maria-carmem-lidia-brandao-parte-12-2" },
              { parte: "Parte 2", href: "http://acervo.mis-sp.org.br/audio/depoimento-de-carmen-lidia-brandao-0" },
            ].map((d) => (
              <li key={d.parte}>
                <a href={d.href} target="_blank" rel="noopener noreferrer" className={LINK_EXTERNO}>
                  <p className="eyebrow text-acl-gold-text">Áudio · MIS-SP · {d.parte}</p>
                  <p className="font-serif text-xl text-acl-ink mt-3 leading-snug group-hover:text-acl-gold-text transition-colors">
                    Depoimento de Maria Carmen Lydia Brandão
                  </p>
                  <p className="text-sm text-acl-muted mt-3">
                    Gravado em 14 de dezembro de 1990, um de seus últimos relatos.
                  </p>
                  <span className="sr-only">(abre em nova aba)</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ================= RECORTES ORIGINAIS ================= */}
      <section className="mb-0 py-20 md:py-24 px-6 bg-white border-t border-acl-line" aria-labelledby="titulo-recortes">
        <div className="max-w-6xl mx-auto">
          <p className="eyebrow text-acl-gold-text mb-3">Hemeroteca Digital Brasileira</p>
          <h2 id="titulo-recortes">As páginas originais</h2>
          <div className="w-12 h-px bg-acl-gold-deep mt-5 mb-4" />
          <p className="text-acl-ink-soft max-w-2xl mb-10">
            As revistas em que Carmen Lydia apareceu, como foram impressas. Toque numa página para vê-la inteira.
          </p>

          <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-x-5 gap-y-8">
            {RECORTES.map((r) => (
              <li key={r.arquivo}>
                <a
                  href={`${PAG}/${r.arquivo}.webp`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group block"
                >
                  <div className="aspect-[3/4] overflow-hidden border border-acl-line bg-acl-cream p-1.5">
                    <img
                      src={`${PAG}/${r.arquivo}.webp`}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className={`w-full h-full object-cover object-top ${SEPIA} transition-transform duration-500 group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100`}
                    />
                  </div>
                  <p className="font-serif text-acl-ink mt-3 group-hover:text-acl-gold-text transition-colors">
                    <em>{r.titulo}</em>
                  </p>
                  <p className="text-xs text-acl-muted mt-0.5">
                    {r.data}
                    <span className="sr-only"> (abre a página em nova aba)</span>
                  </p>
                </a>
              </li>
            ))}
          </ul>

          <p className="text-xs text-acl-muted leading-relaxed mt-14 pt-6 border-t border-acl-line max-w-4xl">
            <span className="font-medium text-acl-ink-soft">Fontes:</span> <em>O Tico-Tico</em> (5 e 12/01/1916);{" "}
            <em>O Sportman</em> (01/1916); <em>Careta</em> (05/02 e 23/09/1916); <em>A Faceira</em> (02 e
            09/1916); <em>Fon-Fon</em> (30/09/1916); <em>Revista da Semana</em> (20/01/1917); <em>A Cigarra</em>{" "}
            (01/06/1920); <em>Rio</em> (06/1949). Acervo da Hemeroteca Digital Brasileira, Fundação Biblioteca
            Nacional. Pesquisa: Luciane de Castro (Ludopédio, 2020).
          </p>
        </div>
      </section>
    </article>
  )
}
