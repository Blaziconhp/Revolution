// Same-origin Node handler. Never forward arbitrary URLs, headers or user IDs.
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
module.exports = async function journal(req, res) {
  res.setHeader('Cache-Control','private, no-store')
  const fail = status => res.status(status).json({error:'Request rejected'})
  if (req.method !== 'POST') return fail(405)
  if (req.headers['content-type']?.split(';')[0] !== 'application/json') return fail(415)
  const {SUPABASE_URL:url, SUPABASE_PUBLISHABLE_KEY:key, APP_ORIGIN:origin} = process.env
  if (!/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(url) || !key?.startsWith('sb_publishable_') || !origin) return fail(503)
  if (req.headers.origin !== origin) return fail(403)
  const {action,email,password,payload,rev,previous} = req.body || {}
  const headers = {apikey:key,'Content-Type':'application/json'}
  let path, method, body
  if (action === 'login') {
    if (typeof email !== 'string' || typeof password !== 'string' || !email || !password || email.length>320 || password.length>1024) return fail(400)
    path='/auth/v1/token?grant_type=password'
    method='POST'
    body={email,password}
  } else {
    if (!['read','write','logout'].includes(action)) return fail(404)
    if (!/^Bearer [\w.-]+$/.test(req.headers.authorization || '')) return fail(401)
    headers.Authorization=req.headers.authorization
    if (action==='logout') {
      path='/auth/v1/logout?scope=local'
      method='POST'
    } else if (action==='read') {
      path='/rest/v1/vaults?select=payload,rev'
      method='GET'
    } else {
      if (!uuid.test(rev) || (previous!=='' && !uuid.test(previous)) || typeof payload!=='string' || payload.length>4000000 || !/^[A-Za-z0-9+/=]+\.[A-Za-z0-9+/=]+\.[A-Za-z0-9+/=]+$/.test(payload)) return fail(400)
      path='/rest/v1/vaults?select=rev'+(previous?'&rev=eq.'+previous:'')
      method=previous?'PATCH':'POST'
      headers.Prefer='return=representation'
      body={payload,rev}
    }
  }
  try {
    const r=await fetch(url+path,{method,headers,body:JSON.stringify(body),redirect:'error',signal:AbortSignal.timeout(12000)})
    if (!r.ok) return fail(r.status)
    if (action==='logout') return res.status(200).json({})
    const data=await r.json()
    if (action==='login') {
      if (!data.access_token || !data.user?.email_confirmed_at || data.user.is_anonymous) return fail(403)
      return res.status(200).json({token:data.access_token,primary:data.user.app_metadata?.revolution_role==='primary'})
    }
    return res.status(200).json(data)
  } catch {return fail(502)}
}
