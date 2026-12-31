export const config = { path: '/api/guest/:token', rateLimit:{windowLimit:90,windowSize:60,aggregateBy:['ip','domain']} }

function reply(status, body) {
  return Response.json(body, { status, headers: {
    'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex', 'X-Content-Type-Options':'nosniff', 'Cross-Origin-Resource-Policy':'same-origin'
  }})
}

export default function guest(request, context) {
  if(request.headers?.get('sec-fetch-site')==='cross-site')return reply(403,{})
  return lookupGuest(request, context)
}
export async function lookupGuest(request, { params }, forGift=false) {
  if (request.method !== 'GET') return reply(405, { error: 'method' })
  const token = params.token
  const missing = () => reply(404, { error: 'not_found' })
  const unavailable = () => reply(503, { error: 'unavailable' })
  if (!/^g_[a-f0-9]{32}$/.test(token)) return missing()
  const url = process.env.GUEST_SCRIPT_URL
  const secret = process.env.GUEST_SCRIPT_SECRET
  if (!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(url) || !secret || secret.length < 32) return unavailable()
  try {
    const upstream = await fetch(url, {
      method: 'POST', body: JSON.stringify({ token, secret }),
      headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(8000)
    })
    if (!upstream.ok) return unavailable()
    const row = await upstream.json()
    if (row.error === 'not_found') return missing()
    const { name, lang, quota } = row
    if (typeof name !== 'string' || !name.trim() || name.length > 70 ||
        !['id','en'].includes(lang) || ![1,2].includes(quota)) return unavailable()
    if (forGift) {
      // Only a pre-migration web app omits the field entirely.
      if (!Object.hasOwn(row,'account')) return reply(200,{legacy:true})
      return reply(200,{account:['ARDI','WULAN'].includes(row.account)?row.account:null})
    }
    return reply(200, { name: name.trim(), lang, quota })
  } catch { return unavailable() }
}
