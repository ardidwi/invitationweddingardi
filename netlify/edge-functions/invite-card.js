// Preserve the invitation path without fetching any guest details for crawlers.
export const config = { path: '/to/*' }
export default async function inviteCard(request, context) {
  const response = await context.next()
  if (request.method !== 'GET' || response.status !== 200 ||
      !response.headers.get('content-type')?.includes('text/html')) return response
  const url = new URL(request.url)
  const path = url.pathname.replace(/[&"'<>`]/g, c => encodeURIComponent(c).replace(/'/g,'%27'))
  const lang = url.searchParams.get('lang')
  const query = new URLSearchParams()
  if (['en','id'].includes(lang)) query.set('lang',lang)
  if (url.searchParams.get('card') === '3') query.set('card','3')
  const suffix = query.size ? '?' + query.toString().replaceAll('&','&amp;') : ''
  const original = '<meta property="og:url" content="https://adwpwedding.netlify.app/">'
  const html = (await response.text()).replace(original, () =>
    '<meta property="og:url" content="https://adwpwedding.netlify.app'+path+suffix+'">')
  const headers = new Headers(response.headers)
  for (const h of ['content-length','content-encoding','etag','last-modified']) headers.delete(h)
  headers.set('cache-control','private, no-store')
  return new Response(html,{headers})
}
