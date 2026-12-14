import fs from 'fs'
import path from 'path'
import { CHURCH, NAV } from './src/site/content'
import { PAGES, SHARE_IMAGE, STRUCTURED_DATA, pageUrl } from './src/site/seo'

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

const swap = (html, pattern, value) => {
  if (!pattern.test(html)) throw new Error(`seo-plugin: ${pattern} not found in index.html`)
  return html.replace(pattern, () => value)
}

// Readable text for crawlers and link previews that do not run JavaScript.
const noscript = (p) => `<noscript>
            <h1>${esc(p.title)}</h1>
            <p>${esc(p.description)}</p>
            <nav>${NAV.map((n) => `<a href="${n.to}">${esc(n.label)}</a>`).join(' ')}</nav>
            <p>${esc(CHURCH.long)}, Oman. ${esc(CHURCH.email)}</p>
            <p>Please enable JavaScript to view the full ${esc(CHURCH.name)} website.</p>
        </noscript>`

const render = (html, p) => {
  let out = swap(html, /<title>[\s\S]*?<\/title>/, `<title>${esc(p.title)}</title>`)
  out = swap(out, /<meta name="description"[^>]*>/, `<meta name="description" content="${esc(p.description)}" />`)
  out = swap(out, /<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${esc(p.title)}" />`)
  out = swap(out, /<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${esc(p.description)}" />`)
  out = swap(out, /<noscript>[\s\S]*?<\/noscript>/, noscript(p))
  const head = [
    `<link rel="canonical" href="${pageUrl(p.path)}" />`,
    `<meta property="og:url" content="${pageUrl(p.path)}" />`,
  ]
  if (p.path === '/') {
    head.push(`<script type="application/ld+json">${JSON.stringify(STRUCTURED_DATA).replace(/</g, '\\u003c')}</script>`)
  }
  return swap(out, /<\/head>/, `${head.join('\n        ')}\n    </head>`)
}

/** After the build, write one HTML file per page, a 404 page, sitemap.xml and robots.txt. */
export default function seo() {
  let outDir
  return {
    name: 'lhag-seo',
    apply: 'build',
    configResolved(c) { outDir = path.resolve(c.root, c.build.outDir) },
    closeBundle() {
      const index = path.join(outDir, 'index.html')
      if (!fs.existsSync(index)) return // the build itself failed
      const html = swap(fs.readFileSync(index, 'utf8'), /<\/head>/,
        `<meta property="og:image" content="${SHARE_IMAGE}" />\n    </head>`)
      const write = (file, body) => {
        const full = path.join(outDir, file)
        fs.mkdirSync(path.dirname(full), { recursive: true })
        fs.writeFileSync(full, body)
      }

      write('app.html', html) // shell for /events/:id and /admin, which have no fixed title
      write('404.html', swap(html, /<\/head>/, '<meta name="robots" content="noindex" />\n    </head>'))
      for (const p of PAGES) write(p.path === '/' ? 'index.html' : `${p.path.slice(1)}/index.html`, render(html, p))

      write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${PAGES.map((p) => `  <url><loc>${pageUrl(p.path)}</loc></url>`).join('\n')}
</urlset>
`)
      write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${pageUrl('/sitemap.xml')}\n`)
    },
  }
}
