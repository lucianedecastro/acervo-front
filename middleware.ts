/* =====================================================
   MIDDLEWARE DA VERCEL (Routing Middleware)

   O site é uma SPA: o HTML que sai do servidor é sempre o
   mesmo index.html, e o conteúdo aparece só depois que o
   JavaScript roda. Buscadores e as prévias de link
   (WhatsApp, Facebook, LinkedIn, Telegram) nem sempre rodam
   JavaScript, então aqui:

   1. /sitemap.xml é gerado na hora a partir da API pública;
   2. robôs que abrem /atleta/:slug, /modalidades/:slug,
      /marcos/:id ou /carmen-brandao recebem o index.html já
      com título, descrição, endereço canônico, prévia, ficha
      estruturada (JSON-LD) e o texto da página;
   3. robôs que abrem as páginas fixas (início, sobre, atletas,
      modalidades, marcos, protagonistas, mapa...) recebem título, descrição
      e endereço canônico próprios e, nas listas, os links para
      cada perfil, para o Google encontrar e valorizar as páginas.

   Visitantes humanos seguem direto para a SPA, sem custo extra.
   ===================================================== */

import { next } from "@vercel/functions"
import {
  SITE_URL,
  Seo,
  AtletaParaSeo,
  ModalidadeParaSeo,
  seoAtleta,
  seoModalidade,
  seoCarmenBrandao,
  seoPaginaFixa,
  seoMarco,
  MarcoParaSeo,
  PAGINAS_FIXAS,
  TEXTO_CARMEN_BRANDAO,
  tagsHead,
  textoPuro,
} from "./src/seo/metadados"

export const config = {
  matcher: [
    "/",
    "/sitemap.xml",
    "/sobre",
    "/atletas",
    "/modalidades",
    "/marcos",
    "/protagonistas",
    "/mapa",
    "/arquitetura",
    "/acessibilidade",
    "/carmen-brandao",
    "/atleta/:slug",
    "/modalidades/:slug",
    "/marcos/:id",
  ],
}

const API_URL = (process.env.VITE_API_URL || "https://acervo-api.onrender.com").replace(/\/$/, "")

const ROBOS =
  /bot|crawler|spider|crawling|facebookexternalhit|facebookcatalog|whatsapp|telegram|slack|discord|linkedin|twitter|pinterest|embedly|skype|vkshare|redditbot|applebot|google-inspectiontool|bingpreview|yandex|baidu|duckduck/i

/** Rotas internas que não são perfis (ex.: /atleta/registro) */
const RESERVADOS = new Set(["registro"])

/* A API fica no plano gratuito do Render e pode demorar ao "acordar" */
async function buscarJson<T>(caminho: string, ms = 8000): Promise<T | null> {
  const ctrl = new AbortController()
  const t = setTimeout(() => ctrl.abort(), ms)
  try {
    const r = await fetch(`${API_URL}${caminho}`, { signal: ctrl.signal, headers: { accept: "application/json" } })
    return r.ok ? ((await r.json()) as T) : null
  } catch {
    return null
  } finally {
    clearTimeout(t)
  }
}

function escapar(v: string): string {
  return v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
}

async function paginaComSeo(
  request: Request,
  seo: Seo,
  titulo: string,
  texto: string,
  links: { href: string; nome: string }[] = []
): Promise<Response> {
  const base = await fetch(new URL("/index.html", request.url))
  if (!base.ok) return next()
  let html = await base.text()

  html = html.replace(/<!-- seo:inicio -->[\s\S]*?<!-- seo:fim -->/, `<!-- seo:inicio -->\n    ${tagsHead(seo)}\n    <!-- seo:fim -->`)
  // Conteúdo legível sem JavaScript; o React substitui tudo ao carregar
  html = html.replace(
    '<div id="root"></div>',
    `<div id="root"><main><h1>${escapar(titulo)}</h1><p>${escapar(texto)}</p>${listaDeLinks(links)}</main></div>`
  )

  return new Response(html, {
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=0, must-revalidate" },
  })
}

function listaDeLinks(links: { href: string; nome: string }[]): string {
  if (!links.length) return ""
  const itens = links.map((l) => `<li><a href="${escapar(l.href)}">${escapar(l.nome)}</a></li>`).join("")
  return `<ul>${itens}</ul>`
}

type AtletaLista = { slug?: string; nome?: string; nomeSocial?: string | null }
type ModalidadeLista = { slug?: string; nome?: string }
type MarcoLista = { id?: string; titulo?: string; ano?: number }

/** Links que cada página fixa mostra aos robôs */
async function linksDaPagina(caminho: string): Promise<{ href: string; nome: string }[]> {
  const nomeAtleta = (a: AtletaLista) => a.nomeSocial?.trim() || a.nome || a.slug || ""
  if (caminho === "/atletas" || caminho === "/mapa") {
    const atletas = (await buscarJson<AtletaLista[]>("/atletas")) || []
    return atletas.filter((a) => a.slug).map((a) => ({ href: `/atleta/${encodeURIComponent(a.slug!)}`, nome: nomeAtleta(a) }))
  }
  if (caminho === "/modalidades") {
    const mods = (await buscarJson<ModalidadeLista[]>("/modalidades")) || []
    return mods.filter((m) => m.slug).map((m) => ({ href: `/modalidades/${encodeURIComponent(m.slug!)}`, nome: m.nome || m.slug! }))
  }
  if (caminho === "/protagonistas") {
    const atletas = (await buscarJson<AtletaLista[]>("/atletas?pioneira=true")) || []
    return atletas.filter((a) => a.slug).map((a) => ({ href: `/atleta/${encodeURIComponent(a.slug!)}`, nome: nomeAtleta(a) }))
  }
  // Na API a rota dos marcos segue sendo /pioneiras (compatibilidade)
  if (caminho === "/marcos") {
    const marcos = (await buscarJson<MarcoLista[]>("/pioneiras")) || []
    return marcos
      .filter((m) => m.id)
      .map((m) => ({ href: `/marcos/${encodeURIComponent(m.id!)}`, nome: `${m.ano ? `${m.ano}: ` : ""}${m.titulo || ""}` }))
  }
  // Início e demais páginas: os caminhos principais do site
  return [
    { href: "/atletas", nome: "Atletas" },
    { href: "/modalidades", nome: "Modalidades" },
    { href: "/protagonistas", nome: "Protagonistas" },
    { href: "/marcos", nome: "Marcos" },
    { href: "/mapa", nome: "Mapa das atletas" },
    { href: "/carmen-brandao", nome: "Quem foi Carmen Brandão" },
    { href: "/sobre", nome: "Sobre o acervo" },
  ]
}

async function sitemap(): Promise<Response> {
  const [atletas, modalidades, marcos] = await Promise.all([
    buscarJson<{ slug?: string }[]>("/atletas", 20000),
    buscarJson<{ slug?: string }[]>("/modalidades", 20000),
    buscarJson<{ id?: string }[]>("/pioneiras", 20000),
  ])

  const caminhos = [...Object.keys(PAGINAS_FIXAS), "/carmen-brandao"]
  for (const a of atletas || []) if (a.slug) caminhos.push(`/atleta/${encodeURIComponent(a.slug)}`)
  for (const m of modalidades || []) if (m.slug) caminhos.push(`/modalidades/${encodeURIComponent(m.slug)}`)
  for (const p of marcos || []) if (p.id) caminhos.push(`/marcos/${encodeURIComponent(p.id)}`)

  const xml =
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    caminhos.map((c) => `  <url><loc>${SITE_URL}${c}</loc></url>`).join("\n") +
    "\n</urlset>\n"

  // Se a API falhou, não guarda em cache uma lista incompleta
  const completo = atletas !== null && modalidades !== null
  return new Response(xml, {
    headers: {
      "content-type": "application/xml; charset=utf-8",
      "cache-control": completo ? "public, max-age=0, s-maxage=3600" : "no-store",
    },
  })
}

export default async function middleware(request: Request) {
  const url = new URL(request.url)

  if (url.pathname === "/sitemap.xml") return sitemap()

  const ua = request.headers.get("user-agent") || ""
  if (!ROBOS.test(ua)) return next()

  const caminho = url.pathname === "/" ? "/" : url.pathname.replace(/\/$/, "")
  const fixa = seoPaginaFixa(caminho)
  if (fixa) {
    return paginaComSeo(request, fixa, PAGINAS_FIXAS[caminho].h1, fixa.descricao, await linksDaPagina(caminho))
  }

  if (caminho === "/carmen-brandao") {
    return paginaComSeo(request, seoCarmenBrandao(), "Carmen Brandão, a menina que saltava da ponte", TEXTO_CARMEN_BRANDAO)
  }

  const [, rota, slug] = url.pathname.split("/")
  if (!slug || RESERVADOS.has(slug)) return next()

  if (rota === "atleta") {
    const perfil = await buscarJson<{ atleta: AtletaParaSeo & { modalidadesIds?: string[] | null } }>(
      `/atletas/perfil/${encodeURIComponent(slug)}`
    )
    if (!perfil?.atleta) return next()
    // Endereço antigo: redirecionamento permanente para o atual
    const atual = (perfil.atleta as { slug?: string }).slug
    if (atual && atual !== decodeURIComponent(slug)) {
      return Response.redirect(new URL(`/atleta/${encodeURIComponent(atual)}`, url), 301)
    }
    const ids = perfil.atleta.modalidadesIds || []
    const todas = ids.length ? await buscarJson<{ id: string; nome: string }[]>("/modalidades", 4000) : null
    const nomes = (todas || []).filter((m) => ids.includes(m.id)).map((m) => m.nome)
    const seo = seoAtleta(perfil.atleta, nomes)
    const nome = perfil.atleta.nomeSocial?.trim() || perfil.atleta.nome
    return paginaComSeo(request, seo, nome, textoPuro(perfil.atleta.biografia) || seo.descricao)
  }

  if (rota === "modalidades") {
    const m = await buscarJson<ModalidadeParaSeo>(`/modalidades/slug/${encodeURIComponent(slug)}`)
    if (!m) return next()
    const seo = seoModalidade(m)
    return paginaComSeo(request, seo, m.nome, textoPuro(m.historia) || seo.descricao)
  }

  if (rota === "marcos") {
    const m = await buscarJson<MarcoParaSeo>(`/pioneiras/${encodeURIComponent(slug)}`)
    if (!m?.titulo) return next()
    const seo = seoMarco(m)
    const dona = (m as { atleta?: { slug?: string; nome?: string; nomeSocial?: string | null } | null }).atleta
    const atleta = dona?.slug
      ? [{ href: `/atleta/${encodeURIComponent(dona.slug)}`, nome: dona.nomeSocial?.trim() || dona.nome || dona.slug }]
      : []
    return paginaComSeo(request, seo, m.titulo, textoPuro(m.descricao) || seo.descricao, atleta)
  }

  return next()
}
