/* =====================================================
   SEO — metadados das páginas públicas
   Funções puras (sem DOM): usadas pelo React no navegador
   (useSeo) e pelo middleware da Vercel, que entrega a
   página já preenchida para buscadores e para as prévias
   de WhatsApp, Facebook, LinkedIn e Telegram.
   ===================================================== */

export const SITE_URL = "https://www.acervodaatletabrasileira.com.br"
export const NOME_SITE = "Acervo Carmen Brandão"
export const NOME_COMPLETO = "Acervo Carmen Brandão da Mulher Brasileira no Esporte"
export const DESCRICAO_PADRAO =
  "Memória coletiva das mulheres no esporte brasileiro: acervo de pesquisa e banco de imagens que reconhece as atletas como titulares dos seus próprios acervos."
export const IMAGEM_PADRAO = `${SITE_URL}/og-image.png`

export interface Seo {
  titulo: string
  descricao: string
  url: string
  imagem: string
  imagemAlt: string
  tipo: "website" | "profile" | "article"
  jsonLd?: Record<string, unknown>
}

/* Formatos mínimos que as funções precisam (iguais aos DTOs públicos da API) */
export interface AtletaParaSeo {
  nome: string
  nomeSocial?: string | null
  slug: string
  biografia?: string | null
  fotoDestaqueUrl?: string | null
  fotoDestaque?: { url?: string | null } | null
  fotoPerfil?: { url?: string | null } | null
  naturalidade?: { cidade?: string | null; uf?: string | null } | null
}

export interface ModalidadeParaSeo {
  nome: string
  slug: string
  historia?: string | null
  fotos?: { urlVisualizacao?: string; publicId?: string; destaque?: boolean }[] | null
  fotoDestaquePublicId?: string | null
}

const ENTIDADES: Record<string, string> = {
  "&nbsp;": " ",
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#39;": "'",
  "&apos;": "'",
}

/** HTML do editor → texto corrido */
export function textoPuro(html: string | null | undefined): string {
  if (!html) return ""
  return html
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<\/(p|h[1-6]|li|div|br)>/gi, " ")
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/&[a-z#0-9]+;/gi, (e) => ENTIDADES[e.toLowerCase()] ?? " ")
    .replace(/\s+/g, " ")
    .trim()
}

/** Corta no limite sem quebrar palavra (descrições ficam até ~160 caracteres no Google) */
export function resumir(texto: string, max = 160): string {
  if (texto.length <= max) return texto
  const corte = texto.slice(0, max - 1)
  const ultimoEspaco = corte.lastIndexOf(" ")
  return `${corte.slice(0, ultimoEspaco > 80 ? ultimoEspaco : corte.length).replace(/[\s,;:.]+$/, "")}…`
}

export function seoPadrao(caminho = "/"): Seo {
  return {
    titulo: NOME_COMPLETO,
    descricao: DESCRICAO_PADRAO,
    url: `${SITE_URL}${caminho}`,
    imagem: IMAGEM_PADRAO,
    imagemAlt: "Monograma CB do Acervo Carmen Brandão ao lado do nome do acervo.",
    tipo: "website",
  }
}

export function seoAtleta(atleta: AtletaParaSeo, modalidades: string[] = []): Seo {
  const nome = atleta.nomeSocial?.trim() || atleta.nome
  const url = `${SITE_URL}/atleta/${atleta.slug}`
  const bio = textoPuro(atleta.biografia)
  const esporte = modalidades.length ? ` (${modalidades.join(", ")})` : ""
  const descricao = bio
    ? resumir(bio)
    : resumir(`${nome}${esporte}: trajetória, fotos e documentos no ${NOME_COMPLETO}.`)
  const foto = atleta.fotoDestaque?.url || atleta.fotoDestaqueUrl || atleta.fotoPerfil?.url || ""

  const pessoa: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: nome,
    url,
    description: descricao,
    gender: "Female",
    nationality: { "@type": "Country", name: "Brasil" },
    jobTitle: modalidades.length ? `Atleta de ${modalidades.join(", ")}` : "Atleta",
    subjectOf: { "@type": "WebSite", name: NOME_COMPLETO, url: SITE_URL },
  }
  if (atleta.nomeSocial && atleta.nomeSocial.trim() !== atleta.nome) pessoa.alternateName = atleta.nome
  if (modalidades.length) pessoa.knowsAbout = modalidades
  if (foto) pessoa.image = foto
  if (atleta.naturalidade?.cidade && atleta.naturalidade?.uf) {
    pessoa.birthPlace = { "@type": "Place", name: `${atleta.naturalidade.cidade}, ${atleta.naturalidade.uf}, Brasil` }
  }

  return {
    titulo: `${nome}${esporte} | ${NOME_SITE}`,
    descricao,
    url,
    imagem: foto || IMAGEM_PADRAO,
    imagemAlt: foto ? `Foto de ${nome}` : "Monograma CB do Acervo Carmen Brandão.",
    tipo: "profile",
    jsonLd: pessoa,
  }
}

export function seoModalidade(m: ModalidadeParaSeo): Seo {
  const url = `${SITE_URL}/modalidades/${m.slug}`
  const historia = textoPuro(m.historia)
  const descricao = historia
    ? resumir(historia)
    : resumir(`${m.nome}: a história das mulheres brasileiras na modalidade, no ${NOME_COMPLETO}.`)
  const destaque =
    m.fotos?.find((f) => f.publicId && f.publicId === m.fotoDestaquePublicId) ||
    m.fotos?.find((f) => f.destaque) ||
    m.fotos?.[0]
  const foto = destaque?.urlVisualizacao || ""

  return {
    titulo: `${m.nome} | ${NOME_SITE}`,
    descricao,
    url,
    imagem: foto || IMAGEM_PADRAO,
    imagemAlt: foto ? `Foto de ${m.nome} no acervo` : "Monograma CB do Acervo Carmen Brandão.",
    tipo: "article",
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: `${m.nome} — mulheres no esporte brasileiro`,
      url,
      description: descricao,
      isPartOf: { "@type": "WebSite", name: NOME_COMPLETO, url: SITE_URL },
    },
  }
}

export const IMAGEM_CARMEN_BRANDAO = `${SITE_URL}/carmen-brandao/og.jpg`

export function seoCarmenBrandao(): Seo {
  const url = `${SITE_URL}/carmen-brandao`
  const descricao =
    "Rio de Janeiro, 1916: Carmen Brandão, então Carmen Lydia, nadou, saltou e dançou quando ainda não existiam provas femininas. A história da atleta que dá nome ao Acervo."
  return {
    titulo: `Carmen Brandão, a menina que saltava da ponte | ${NOME_SITE}`,
    descricao,
    url,
    imagem: IMAGEM_CARMEN_BRANDAO,
    imagemAlt: "Carmen Brandão em pleno salto sobre o mar do Rio de Janeiro, em 1916.",
    tipo: "article",
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: "Carmen Brandão, a menina que saltava da ponte",
      description: descricao,
      url,
      image: IMAGEM_CARMEN_BRANDAO,
      inLanguage: "pt-BR",
      author: { "@type": "Person", name: "Luciane de Castro" },
      publisher: { "@type": "Organization", name: NOME_COMPLETO, url: SITE_URL },
      about: {
        "@type": "Person",
        name: "Carmen Brandão",
        alternateName: ["Carmen Lydia", "Maria Carmen Brandão", "Maria Carmen Lydia Brandão"],
        gender: "Female",
        nationality: { "@type": "Country", name: "Brasil" },
        description: "Nadadora, saltadora e bailarina carioca; fundou o Grupo dos Amphibios em 1916.",
      },
      isPartOf: { "@type": "WebSite", name: NOME_COMPLETO, url: SITE_URL },
    },
  }
}

/** Texto curto para quem abre a página sem JavaScript (robôs) */
export const TEXTO_CARMEN_BRANDAO =
  "Em janeiro de 1916, por iniciativa de Carmen Brandão, então conhecida como Carmen Lydia, nasceu no Rio de Janeiro o Grupo dos Amphibios, agremiação de moças dedicadas à natação. Carmen venceu os 50 metros na festa inaugural, saltava da ponte presidencial do Flamengo e do Pavilhão de Regatas de Botafogo e foi chamada de \"Kellerman brasileira\". O Flamengo tentou inscrevê-la em provas oficiais, mas a Federação de Remo recusou: não existiam provas femininas. Bailarina, dançou no Theatro Municipal em 1916 e, como Maria Carmen Brandão, formou gerações de bailarinos em São Paulo. Carmen competiu antes mesmo de existir onde competir."

function escapar(v: string): string {
  return v.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
}

/** Bloco de <head> (título + meta tags + JSON-LD) para o HTML servido aos robôs */
export function tagsHead(seo: Seo): string {
  const meta = (atr: "name" | "property", chave: string, valor: string) =>
    `<meta ${atr}="${chave}" content="${escapar(valor)}" />`
  const linhas = [
    `<title>${escapar(seo.titulo)}</title>`,
    meta("name", "description", seo.descricao),
    `<link rel="canonical" href="${escapar(seo.url)}" />`,
    meta("property", "og:type", seo.tipo),
    meta("property", "og:locale", "pt_BR"),
    meta("property", "og:site_name", NOME_SITE),
    meta("property", "og:url", seo.url),
    meta("property", "og:title", seo.titulo),
    meta("property", "og:description", seo.descricao),
    meta("property", "og:image", seo.imagem),
    meta("property", "og:image:alt", seo.imagemAlt),
    meta("name", "twitter:card", "summary_large_image"),
    meta("name", "twitter:title", seo.titulo),
    meta("name", "twitter:description", seo.descricao),
    meta("name", "twitter:image", seo.imagem),
  ]
  if (seo.imagem === IMAGEM_PADRAO || seo.imagem === IMAGEM_CARMEN_BRANDAO) {
    linhas.push(meta("property", "og:image:width", "1200"), meta("property", "og:image:height", "630"))
  }
  if (seo.jsonLd) {
    // "<" escapado para que nenhum texto da biografia feche a tag script
    linhas.push(
      `<script type="application/ld+json">${JSON.stringify(seo.jsonLd).replace(/</g, "\\u003c")}</script>`
    )
  }
  return linhas.join("\n    ")
}

/* =====================================================
   Páginas fixas do site público
   Cada uma ganha título, descrição e endereço canônico
   próprios no HTML entregue aos buscadores; sem isso o
   Google recebia o mesmo HTML para todas e tratava
   algumas como cópia da página inicial.
   ===================================================== */

export interface PaginaFixa {
  titulo: string
  h1: string
  descricao: string
}

export const PAGINAS_FIXAS: Record<string, PaginaFixa> = {
  "/": {
    titulo: NOME_COMPLETO,
    h1: "Toda atleta que competiu faz parte desta história",
    descricao: DESCRICAO_PADRAO,
  },
  "/sobre": {
    titulo: `Sobre o acervo | ${NOME_SITE}`,
    h1: 'Acervo "Carmen Brandão" da Mulher Brasileira no Esporte',
    descricao:
      "Plataforma digital dedicada à preservação, pesquisa e valorização dos acervos pessoais de atletas brasileiras, com atenção às trajetórias historicamente invisibilizadas.",
  },
  "/atletas": {
    titulo: `Atletas | ${NOME_SITE}`,
    h1: "Atletas",
    descricao: "Conheça as mulheres que transformaram o esporte brasileiro através de seus acervos pessoais.",
  },
  "/modalidades": {
    titulo: `Modalidades | ${NOME_SITE}`,
    h1: "Modalidades",
    descricao:
      "As modalidades esportivas do acervo e os contextos históricos da presença feminina em cada uma delas.",
  },
  "/protagonistas": {
    titulo: `Protagonistas | ${NOME_SITE}`,
    h1: "Protagonistas",
    descricao:
      "Mulheres cujas trajetórias ajudam a contar a história do esporte brasileiro: biografias, fontes e itens do acervo.",
  },
  "/marcos": {
    titulo: `Marcos: linha do tempo | ${NOME_SITE}`,
    h1: "Marcos",
    descricao:
      "Momentos que marcaram a história das mulheres no esporte brasileiro, registrados com fonte e em ordem cronológica.",
  },
  "/mapa": {
    titulo: `Mapa das atletas | ${NOME_SITE}`,
    h1: "Mapa das atletas",
    descricao: "De onde vêm as mulheres que fizeram a história do esporte brasileiro: as cidades natais das atletas do acervo.",
  },
  "/arquitetura": {
    titulo: `Arquitetura da plataforma | ${NOME_SITE}`,
    h1: "Arquitetura da plataforma",
    descricao: `Como funciona por dentro o ${NOME_COMPLETO}: tecnologia, licenciamento e selo de autenticidade.`,
  },
  "/acessibilidade": {
    titulo: `Acessibilidade | ${NOME_SITE}`,
    h1: "Acessibilidade",
    descricao: `Compromisso e recursos de acessibilidade do ${NOME_COMPLETO}.`,
  },
}

export function seoPaginaFixa(caminho: string): Seo | null {
  const p = PAGINAS_FIXAS[caminho]
  if (!p) return null
  return { ...seoPadrao(caminho === "/" ? "/" : caminho), titulo: p.titulo, descricao: p.descricao }
}

export interface MarcoParaSeo {
  id: string
  titulo: string
  descricao?: string | null
  ano?: number | null
  imagemUrl?: string | null
  atleta?: { nome: string; nomeSocial?: string | null } | null
}

export function seoMarco(m: MarcoParaSeo): Seo {
  const url = `${SITE_URL}/marcos/${m.id}`
  const nome = m.atleta ? m.atleta.nomeSocial?.trim() || m.atleta.nome : ""
  const texto = textoPuro(m.descricao)
  const descricao = texto
    ? resumir(texto)
    : resumir(`${m.titulo}${m.ano ? ` (${m.ano})` : ""}${nome ? `: ${nome}` : ""}. Marco da história do esporte no ${NOME_COMPLETO}.`)
  return {
    titulo: `${m.titulo}${m.ano ? ` (${m.ano})` : ""} | ${NOME_SITE}`,
    descricao,
    url,
    imagem: m.imagemUrl || IMAGEM_PADRAO,
    imagemAlt: m.imagemUrl ? (nome ? `Foto de ${nome}` : m.titulo) : "Monograma CB do Acervo Carmen Brandão.",
    tipo: "article",
  }
}
