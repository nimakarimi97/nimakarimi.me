// Cloudflare Worker gateway for the video downloader.
//
// Workers can't spawn processes, so yt-dlp/ffmpeg keep running in server.mjs on
// your own machine/VPS. This Worker is the public entry point: it validates
// requests, enforces CORS, injects the shared secret and streams the backend's
// SSE progress and finished files back to the browser.

const ALLOWED_HOSTS = [
  'youtube.com',
  'youtu.be',
  'instagram.com',
  'instagr.am',
]
const QUALITIES = new Set([
  'best',
  '2160',
  '1440',
  '1080',
  '720',
  '480',
  'audio',
])

function isAllowedUrl(raw) {
  try {
    const u = new URL(raw)
    if (u.protocol !== 'http:' && u.protocol !== 'https:')
      return false
    const host = u.hostname.replace(/^www\./, '')
    return ALLOWED_HOSTS.some(h => host === h || host.endsWith(`.${h}`))
  } catch {
    return false
  }
}

function corsHeaders(request, env) {
  const allowed = (env.ALLOWED_ORIGINS || '').split(',').map(o => o.trim()).filter(Boolean)
  const origin = request.headers.get('Origin') || ''
  const allowOrigin = allowed.includes('*')
    ? '*'
    : allowed.includes(origin)
      ? origin
      : ''
  const headers = {
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Vary': 'Origin',
  }
  if (allowOrigin)
    headers['Access-Control-Allow-Origin'] = allowOrigin
  return headers
}

function json(body, status, cors) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...cors },
  })
}

async function proxy(path, params, env, cors) {
  if (!env.BACKEND_URL)
    return json({ error: 'Downloader backend is not configured.' }, 503, cors)

  const target = new URL(path, env.BACKEND_URL)
  for (const [k, v] of Object.entries(params))
    target.searchParams.set(k, v)

  const headers = {}
  if (env.BACKEND_SECRET)
    headers['X-Downloader-Secret'] = env.BACKEND_SECRET
  // Optional Cloudflare Access service token, if the tunnel hostname is protected by Access.
  if (env.CF_ACCESS_CLIENT_ID && env.CF_ACCESS_CLIENT_SECRET) {
    headers['CF-Access-Client-Id'] = env.CF_ACCESS_CLIENT_ID
    headers['CF-Access-Client-Secret'] = env.CF_ACCESS_CLIENT_SECRET
  }

  let upstream
  try {
    upstream = await fetch(target, { headers })
  } catch {
    return json({ error: 'Downloader backend is offline.' }, 502, cors)
  }

  const out = new Headers(cors)
  for (const h of [
    'Content-Type',
    'Content-Length',
    'Content-Disposition',
    'Cache-Control',
  ]) {
    if (upstream.headers.has(h))
      out.set(h, upstream.headers.get(h))
  }

  return new Response(upstream.body, { status: upstream.status, headers: out })
}

export default {
  async fetch(request, env) {
    const cors = corsHeaders(request, env)
    const url = new URL(request.url)

    if (request.method === 'OPTIONS')
      return new Response(null, { status: 204, headers: cors })
    if (request.method !== 'GET')
      return json({ error: 'Method not allowed' }, 405, cors)

    // Reject browsers from origins that aren't allowed (non-browser clients send no Origin).
    const origin = request.headers.get('Origin')
    if (origin && !cors['Access-Control-Allow-Origin'])
      return json({ error: 'Origin not allowed' }, 403, cors)

    switch (url.pathname) {
      case '/api/health':
        return proxy('/api/health', {}, env, cors)

      case '/api/download': {
        const target = url.searchParams.get('url')?.trim() || ''
        const quality = url.searchParams.get('quality') || '1080'
        if (!isAllowedUrl(target))
          return json({ error: 'Please provide a valid YouTube or Instagram URL.' }, 400, cors)
        if (!QUALITIES.has(quality))
          return json({ error: 'Invalid quality.' }, 400, cors)
        return proxy('/api/download', { url: target, quality }, env, cors)
      }

      case '/api/file': {
        const name = url.searchParams.get('name') || ''
        if (!name || /[/\\]/.test(name) || name.startsWith('.'))
          return json({ error: 'Invalid file name.' }, 400, cors)
        return proxy('/api/file', { name }, env, cors)
      }

      default:
        return json({ error: 'Not found' }, 404, cors)
    }
  },
}
