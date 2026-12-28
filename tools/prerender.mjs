import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { getRouteMetadata } from '../src/routeMetadata.js'

const template = readFileSync('dist/index.html', 'utf8')
const sitemap = readFileSync('dist/sitemap.xml', 'utf8')
const locations = Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g), match => match[1].trim())
if (!locations.length)
  throw new Error('No URLs found in dist/sitemap.xml')

function escapeHtml(value) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
}

function render(url, metadata) {
  const title = escapeHtml(metadata.title)
  const description = escapeHtml(metadata.description)
  const canonical = escapeHtml(url.href)
  let html = template

  function replace(pattern, value) {
    if (!pattern.test(html))
      throw new Error(`Missing metadata in dist/index.html: ${pattern}`)
    html = html.replace(pattern, (_, prefix) => prefix + value)
  }

  replace(/(<title>)[^<]*/, title)
  replace(/(<link rel="canonical" href=")[^"]*/, canonical)
  replace(/(<meta\s+name="description"\s+content=")[^"]*/, description)
  replace(/(<meta\s+property="og:title"\s+content=")[^"]*/, title)
  replace(/(<meta\s+property="og:description"\s+content=")[^"]*/, description)
  replace(/(<meta\s+property="og:url"\s+content=")[^"]*/, canonical)
  replace(/(<meta\s+name="twitter:title"\s+content=")[^"]*/, title)
  replace(/(<meta\s+name="twitter:description"\s+content=")[^"]*/, description)
  return html
}

writeFileSync('dist/404.html', template)
for (const location of locations) {
  const url = new URL(location)
  const metadata = getRouteMetadata(url.pathname)
  if (!metadata || url.href !== metadata.url)
    throw new Error(`Unsupported sitemap URL or missing route metadata: ${location}`)

  if (url.pathname === '/')
    continue

  const directory = join('dist', url.pathname)
  mkdirSync(directory, { recursive: true })
  writeFileSync(join(directory, 'index.html'), render(url, metadata))
}
console.log(`Prepared ${locations.length} sitemap pages and 404.html`)
