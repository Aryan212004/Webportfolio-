// Runs after `vite build`. It does four things:
//  1. writes a real HTML file for every public page (title, description, canonical, readable text)
//  2. writes sitemap.xml and robots.txt
//  3. writes a neutral 404.html used by GitHub Pages as the fallback for app routes
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { OG_IMAGE, PAGES, PRIVATE_PREFIXES, SITE_URL, pageUrl } from '../src/seo/seoConfig.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dist = path.join(root, 'dist')

const esc = (s = '') =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const template = await readFile(path.join(dist, 'index.html'), 'utf8')
if (!template.includes('<div id="root"></div>')) {
  throw new Error('dist/index.html has no <div id="root"></div>. Check index.html.')
}

const setMeta = (html, attr, name, content) => {
  const tag = `<meta ${attr}="${name}" content="${esc(content)}" />`
  const re = new RegExp(`<meta ${attr}="${name}"[^>]*>`)
  return re.test(html) ? html.replace(re, () => tag) : html.replace('</head>', () => `  ${tag}\n  </head>`)
}

const setCanonical = (html, href) => {
  const tag = `<link rel="canonical" href="${esc(href)}" />`
  return /<link rel="canonical"[^>]*>/.test(html)
    ? html.replace(/<link rel="canonical"[^>]*>/, () => tag)
    : html.replace('</head>', () => `  ${tag}\n  </head>`)
}

const indexable = PAGES.filter((p) => p.index)
const navLinks = indexable
  .map((p) => `<li><a href="${pageUrl(p.path)}" style="color:#d4f55a">${esc(p.label)}</a></li>`)
  .join('')

// Plain text shown to search engines and before JavaScript loads. React replaces it when the app starts.
const fallback = (page) =>
  `<main id="seo-fallback" style="max-width:760px;margin:0 auto;padding:64px 24px;color:#f1f1f3;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;line-height:1.6">` +
  `<h1 style="font-size:2rem;line-height:1.15;margin:0 0 16px">${esc(page.h1)}</h1>` +
  `<p style="color:#a1a1aa;margin:0 0 24px">${esc(page.intro)}</p>` +
  `<nav aria-label="Pages"><ul style="list-style:none;padding:0;margin:0;display:grid;gap:8px">${navLinks}</ul></nav>` +
  `</main>`

function render(page) {
  const url = pageUrl(page.path)
  let html = template
  html = html.replace(/<title>[\s\S]*?<\/title>/, () => `<title>${esc(page.title)}</title>`)
  html = setMeta(html, 'name', 'description', page.description)
  html = setMeta(html, 'name', 'robots', page.index ? 'index, follow' : 'noindex, follow')
  html = setCanonical(html, url)
  html = setMeta(html, 'property', 'og:title', page.title)
  html = setMeta(html, 'property', 'og:description', page.description)
  html = setMeta(html, 'property', 'og:url', url)
  html = setMeta(html, 'property', 'og:image', OG_IMAGE)
  html = setMeta(html, 'name', 'twitter:title', page.title)
  html = setMeta(html, 'name', 'twitter:description', page.description)
  html = setMeta(html, 'name', 'twitter:image', OG_IMAGE)
  // The structured data in index.html describes the home page only.
  if (page.path !== '/') {
    html = html.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, () => '')
  }
  html = html.replace('<div id="root"></div>', () => `<div id="root">${fallback(page)}</div>`)
  return html
}

for (const page of PAGES) {
  const file = page.path === '/' ? path.join(dist, 'index.html') : path.join(dist, page.path, 'index.html')
  await mkdir(path.dirname(file), { recursive: true })
  await writeFile(file, render(page))
}

// 404.html is what GitHub Pages serves for app routes like /dashboard or /p/name. The app fixes the tags at runtime.
let notFound = template
notFound = setMeta(notFound, 'name', 'robots', 'noindex, nofollow')
await writeFile(path.join(dist, '404.html'), notFound)

const today = new Date().toISOString().slice(0, 10)
const sitemap =
  `<?xml version="1.0" encoding="UTF-8"?>\n` +
  `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  indexable.map((p) => `  <url><loc>${pageUrl(p.path)}</loc><lastmod>${today}</lastmod></url>`).join('\n') +
  `\n</urlset>\n`
await writeFile(path.join(dist, 'sitemap.xml'), sitemap)

const robots =
  `User-agent: *\nAllow: /\n` +
  PRIVATE_PREFIXES.map((p) => `Disallow: ${p}`).join('\n') +
  `\n\nSitemap: ${SITE_URL}/sitemap.xml\n`
await writeFile(path.join(dist, 'robots.txt'), robots)

console.log(`SEO pages written: ${PAGES.length} pages, ${indexable.length} in the sitemap.`)