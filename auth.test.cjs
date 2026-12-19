const assert=require('node:assert/strict')
const handler=require('./api/journal')
const origin='https://example.invalid'
process.env.APP_ORIGIN=origin
process.env.SUPABASE_URL='https://fixture.supabase.co'
process.env.SUPABASE_PUBLISHABLE_KEY='sb_publishable_'+'test'
let calls=0,response={}
global.fetch=async(url,options)=>{
  calls++
  assert.ok(url.endsWith('/auth/v1/token?grant_type=password'))
  assert.deepEqual(Object.keys(JSON.parse(options.body)),['email','password'])
  return {ok:true,json:async()=>response}
}
function run(body,headers={}){
  return handler({method:'POST',headers:{origin,'content-type':'application/json',...headers},body},{
    setHeader(){},status(code){this.code=code;return this},json(data){return [this.code,data]}
  })
}
;(async()=>{
  for(const action of ['signup','admin','invite','create'])assert.equal((await run({action}))[0],404)
  assert.equal((await run({action:'read'}))[0],401)
  assert.equal((await run({action:'login'},{origin:'https://other.invalid'}))[0],403)
  assert.equal(calls,0)
  const credentials={action:'login',email:'test@example.invalid',password:'test',role:'primary'}
  response={access_token:'fixture',user:{},refresh_token:'discard'}
  assert.equal((await run(credentials))[0],403)
  response.user.email_confirmed_at='test'
  assert.deepEqual(await run(credentials),[200,{token:'fixture',primary:false}])
  response.user.app_metadata={revolution_role:'primary'}
  assert.deepEqual(await run(credentials),[200,{token:'fixture',primary:true}])
  console.log('Mocked registration, origin, session and role checks passed')
})()
