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
 let allowed=true,fail=false,renewed=0,calls=0;const realNow=Date.now;let elapsed=0;Date.now=()=>realNow()+elapsed;t.after(()=>{Date.now=realNow})
 global.fetch=async (url,opts)=>++calls&&fail===429?Response.json({retry_after:12},{status:429}):fail?new Response('',{status:503}):Response.json(url.endsWith('token')?{access_token:'mock',refresh_token:'r',expires_in:opts.body.get('grant_type')==='refresh_token'?(++renewed,604800):10}:{roles:allowed?['test']:[],user:{id:'1',username:'Teste'}})
 t.after(()=>{global.fetch=real})
 let cookie='',instance=server
 const call=async(p,b)=>{
 const headers=new Headers()
 const req={url:'/'+p,headers:{cookie,origin,'content-type':'application/json'},socket:{remoteAddress:'test'},method:b?'POST':'GET',async *[Symbol.asyncIterator](){yield Buffer.from(JSON.stringify(b))}}
 let status,data
 await instance.listeners('request')[0](req,{setHeader:(k,v)=>headers.set(k,v),writeHead:(s,h)=>{status=s;for(let k in h)headers.set(k,h[k])},end:v=>data=v})
 cookie=headers.get('set-cookie')?.split(';')[0]||cookie
 return {status,headers,json:()=>JSON.parse(data)}
 }
 assert.equal((await call('admin')).status,403)
 let state=new URL((await call('login')).headers.get('location')).searchParams.get('state')
 const login=await call('callback?code=mock&state='+state)
 assert.match(login.headers.get('set-cookie'),/Max-Age=2592000/)
 instance=(await import('./server.js?restart')).server
 assert.equal((await call('admin')).status,200)
 assert.equal(renewed,1)
 const saved=calls
 await Promise.all([call('admin'),call('admin'),call('admin/log')])
 assert.equal(calls,saved)
 fail=429
 const limited=await call('admin/check')
 assert.equal(limited.status,503)
 assert.equal(limited.headers.get('retry-after'),'12')
 assert.equal((await call('admin')).status,503)
 assert.equal(calls,saved+1)
 elapsed+=13000
 fail=true
 assert.equal((await call('admin/check')).status,503)
 fail=false;elapsed+=6000
 assert.equal((await call('admin/check')).status,200)
 assert.match((await call('ask',{q:'oi'})).json().answer,/Olá/)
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


test('Assistente local e continuação',async()=>{
 const {reply}=await import('./public/core.js')
 const list=[{id:'a',titulo:'Teste',estado:'Publicado',multa:'12'},{id:'b',titulo:'Teste',estado:'Rascunho'}]
 assert.deepEqual(reply('teste',list).refs,['a'])
 assert.match(reply('e a multa?',list,[{role:'user',content:'teste'}]).answer,/12/)
 assert.match(reply('dúvida',[]).answer,/não há normas/)
})
test('Dúvidas do portal sem IA',async()=>{
 const {reply}=await import('./public/core.js')
 const docs=[{id:'1',tipo:'Artigo',numero:'05',estado:'Publicado',titulo:'Teste',pena:'15'}]
 assert.match(reply('Como editar o menu?',[]).answer,/Salvar menu/)
 assert.match(reply('Art. 5',docs).answer,/15 min/)
 assert.match(reply('E a multa?',docs,[{role:'assistant',refs:['1']}]).answer,/não informada/)
 assert.match(reply('Artigo 2',docs).answer,/Não encontrei/)
})