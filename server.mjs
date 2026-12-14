// Minimal static server for the built app (used by Percher). No dependencies.
import { createReadStream, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join, normalize } from 'node:path'

const root = join(import.meta.dirname, 'dist')
const port = Number(process.env.PORT) || 3000
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json',
  '.webmanifest': 'application/manifest+json', '.ico': 'image/x-icon', '.txt': 'text/plain',
}

function fileFor(urlPath) {
  const p = normalize(decodeURIComponent(urlPath.split('?')[0])).replace(/^(\.\.[/\\])+/, '')
  const full = join(root, p)
  if (!full.startsWith(root)) return null
  try { if (statSync(full).isFile()) return full } catch { /* not found */ }
  return null
}

createServer((req, res) => {
  const file = fileFor(req.url || '/') ?? join(root, 'index.html') // SPA fallback
  const ext = extname(file)
  res.setHeader('Content-Type', types[ext] ?? 'application/octet-stream')
  res.setHeader('Cache-Control', file.includes('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache')
  createReadStream(file).pipe(res)
}).listen(port, '0.0.0.0', () => console.log(`Klubbapp på port ${port}`))
