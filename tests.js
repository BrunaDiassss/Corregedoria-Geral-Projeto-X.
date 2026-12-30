import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {calc,match} from './public/core.js'
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'crr-test-'))
Object.assign(process.env,{TEST_CRR:'1',DATA_DIR:dir,BASE_URL:'http://localhost:39123',DISCORD_CLIENT_ID:'test',DISCORD_CLIENT_SECRET:'test',DISCORD_GUILD_ID:'test',DISCORD_ROLE_ID:'test'})
const {published,server}=await import('./server.js')
test('Visibilidade',()=>{
 const x={id:'a',estado:'Publicado'}
 assert.deepEqual(published([x,{...x,id:'b',estado:'Rascunho'},{...x,id:'c',pai:'b'},{...x,id:'d',pai:'d'},{...x,id:'e',agenda:'2099-01-01'}]),[x])
})
test('Busca e cálculo',()=>{
 assert(match({titulo:'Verificação'},'verificacão'))
 assert.match(calc([[{pena:'12',multa:'10',fianca:'Não'},2]],50,0,30),/final 30 min/)
 assert.match(calc([[{numero:'1',incomp:'2'},1],[{numero:'2'},1]],0,0),/incompatíveis/)
})
test('OAuth simulado, gravação, bloqueio e revogação',async t=>{
 const real=fetch,origin=process.env.BASE_URL
 let allowed=true
 global.fetch=async url=>Response.json(url.endsWith('token')?{access_token:'mock'}:{roles:allowed?['test']:[],user:{id:'1',username:'Teste'}})
 t.after(()=>{global.fetch=real})
 let cookie=''
 const call=async(p,b)=>{
 const headers=new Headers()
 const req={url:'/'+p,headers:{cookie,origin,'content-type':'application/json'},socket:{remoteAddress:'test'},method:b?'POST':'GET',async *[Symbol.asyncIterator](){yield Buffer.from(JSON.stringify(b))}}
 let status,data
 await server.listeners('request')[0](req,{setHeader:(k,v)=>headers.set(k,v),writeHead:(s,h)=>{status=s;for(let k in h)headers.set(k,h[k])},end:v=>data=v})
 cookie=headers.get('set-cookie')?.split(';')[0]||cookie
 return {status,headers,json:()=>JSON.parse(data)}
 }
 assert.equal((await call('admin')).status,403)
 let state=new URL((await call('login')).headers.get('location')).searchParams.get('state')
 await call('callback?code=mock&state='+state)
 let body={items:[{tipo:'Categoria',titulo:'Teste',estado:'Rascunho'}]}
 let [x]=await (await call('admin/save',body)).json()
 assert.equal((await (await call('public')).json()).rows.length,0)
 x.estado='Publicado';body.items=[x]
 assert.equal((await call('admin/save',body)).status,200)
 assert.equal((await call('admin/save',body)).status,409)
 assert.equal((await (await call('public')).json()).rows.length,1)
 allowed=false
 assert.equal((await call('admin/save',body)).status,403)
})

