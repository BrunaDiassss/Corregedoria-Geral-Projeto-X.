import {calc,match,norm,reply} from './core.js'
const $=s=>document.querySelector(s),main=$('main'),ls=localStorage,read=k=>JSON.parse(ls[k]||'[]'),store=(k,v)=>ls[k]=JSON.stringify(v),esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),date=v=>v?new Date(v).toLocaleString('pt-BR'):'—'
let D,A,C={},rows=[],cart=[],timer
const say=s=>{$('[role=status]').textContent=s;clearTimeout(timer);timer=setTimeout(()=>$('[role=status]').textContent='',4500)}
async function api(path,data){
 let r=await fetch('/'+path,data?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}:{})
 if(r.status===403&&path.startsWith('admin')){A=null;main.innerHTML='';location.hash='negado'}
 let j=await r.json().catch(()=>({}));if(!r.ok)throw Object.assign(Error(j.error||'Serviço indisponível'),{retry:j.retry,status:r.status});return j
}
window.onunhandledrejection=e=>say(e.reason.message)
const icons=['M4 4h7l1 2 1-2h7v15h-7l-1 2-1-2H4z M12 6v15','M12 3l9 4v6q-1 6-9 9-8-3-9-9V7z M8 12l3 3 5-6','M3 9l9-6 9 6H3 M5 12v6m7-6v6m7-6v6M3 21h18','M5 3h14v18H5z M9 8h6m-6 4h6m-6 4h4','M5 5h14v16H5z M9 3h6v4H9z M8 14l3 3 5-6','M5 3h14v18H5z M8 7h8m-8 5h1m3 0h1m3 0h1m-9 4h1m3 0h1m3 0h1','M5 3h10l5 5v13H5z M14 3v6h6M9 13h7m-7 4h5','M12 2q0 10 10 10-10 0-10 10 0-10-10-10 10 0 10-10Z','M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0l5 10','M12 3a9 9 0 1 0 9 10Q11 15 12 3Z']
const icon=i=>'<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><path d="'+icons[i%10]+'"/></svg>'
const groups=['Código Penal','Código Disciplinar','Legislação Militar','Regulamentos','Procedimentos','Calculadora Penal','Documentos Oficiais','Assistente CRR']
const link=(t,h,c='')=>'<a class="'+c+'" href="#'+esc(h)+'">'+t+'</a>',btn=(t,a,c='')=>'<button type="button" class="'+c+'" data-a="'+esc(a)+'">'+t+'</button>',input=(n,t,v='',type='text')=>'<label>'+t+'<input name="'+n+'" type="'+type+'" value="'+esc(v)+'"></label>',sel=(n,t,list,v)=>'<label>'+t+'<select name="'+n+'">'+list.map(i=>{let [k,l]=Array.isArray(i)?i:[i,i];return '<option value="'+esc(k)+'" '+(k===v?'selected':'')+'>'+esc(l)+'</option>'}).join('')+'</select></label>',check=(n,t,v)=>'<label><input type="checkbox" name="'+n+'" '+(v?'checked':'')+'>'+t+'</label>',field=n=>$('[name="'+n+'"]'),find=id=>rows.find(x=>x.id===id),articles=()=>rows.filter(x=>x.tipo==='Artigo'),cats=r=>r.filter(x=>x.tipo==='Categoria').map(x=>[x.id,x.titulo]),title=x=>esc((x.numero?'Art. '+x.numero+' · ':'')+x.titulo),copy=async t=>{await navigator.clipboard.writeText(t);say('Copiado')},img=s=>/^data:image\/(png|jpeg|webp|gif);base64,/.test(s)?esc(s):'/crr.webp'
function menuDefaults(){
 return [['','Início'],['busca','Legislação'],...([0,1,3,5].map(i=>['grupo/'+i,groups[i]])),['sobre','Corregedoria']].map(([dest,label])=>({dest,label}))
}
function menuTargets(){
 return [['','Início'],['busca','Legislação'],...groups.map((name,i)=>['grupo/'+i,name]),['sobre','Corregedoria'],['lista/Favoritos','Favoritos'],['lista/Recentes','Recentes'],...rows.filter(x=>x.id!=='config').map(x=>['item/'+x.id,(x.numero?'Art. '+x.numero+' · ':'')+x.titulo])]
}
function menuEntries(c){
 const list=Array.isArray(c.navLinks)?c.navLinks.filter(x=>x&&typeof x.dest==='string'&&typeof x.label==='string').map(x=>({...x})):menuDefaults()
 const auto=rows.filter(x=>x.menu&&x.id!=='config'&&!list.some(m=>m.source===x.id||m.dest==='item/'+x.id)&&!c.navRemoved?.includes(x.id)).map(x=>({dest:'item/'+x.id,source:x.id,label:''}))
 list.splice(Array.isArray(c.navLinks)?list.length:list.length-1,0,...auto)
 return list
}
function menuHTML(list){
 const map=new Map(menuTargets())
 return list.filter(x=>!x.hidden&&map.has(x.dest)).map(x=>link(esc(x.label.trim()||map.get(x.dest)),x.dest)).join('')
}
function menuEditor(){
 const cfg=A.rows.find(x=>x.id==='config')||{id:'config',tipo:'Configuração',estado:'Publicado',titulo:'Corregedoria-Geral'}
 const targets=menuTargets(),map=new Map(targets)
 let list=menuEntries(cfg),removed=new Set(cfg.navRemoved||[])
 main.innerHTML=link('← Área CRR','admin')+'<div class="line"><h2>Menu superior</h2>'+btn('+ Adicionar link','new','primary')+'</div><p>Edite os nomes e escolha o destino de cada link. Remover um link preserva a página e seus artigos. A logo e o acesso da CRR permanecem disponíveis.</p><section class="menuDemo"><small>Prévia do menu</small><nav></nav></section><div id="navRows"></div><div class="line menuSave">'+btn('Restaurar padrão','reset')+'<div>'+link('Cancelar','admin')+' '+btn('Salvar menu','publish','primary')+'</div></div>'
 const container=$('#navRows')
 function preview(){$('.menuDemo nav').innerHTML=menuHTML(list)||'<span>Sem links visíveis</span>'}
 function draw(){
 container.innerHTML=list.map((x,i)=>'<div class="navRow" data-index="'+i+'"><b>'+String(i+1).padStart(2,'0')+'</b>'+input('label'+i,'Nome do link',x.label||map.get(x.dest)||'')+sel('dest'+i,'Destino',map.has(x.dest)?targets:[[x.dest,'Indisponível no acervo público'],...targets],x.dest)+'<div>'+btn('↑','up')+btn('↓','down')+btn(x.hidden?'Exibir':'Ocultar','hide')+btn('Remover','remove','danger')+'</div></div>').join('')||'<p>Adicione um link ou restaure o menu padrão.</p>'
 for(const [i,row] of [...container.children].entries()){
 if(!list[i])continue
 row.querySelector('input').maxLength=55
 for(const [a,t,disable] of [['up','Mover para cima',i===0],['down','Mover para baixo',i===list.length-1]]){
 const button=row.querySelector('[data-a='+a+']');button.disabled=disable;button.setAttribute('aria-label',t)
 }
 }
 preview()
 }
 container.oninput=e=>{
 const i=+e.target.closest('.navRow').dataset.index,x=list[i]
 if(e.target.tagName==='SELECT'){
 const auto=!x.label||x.label===map.get(x.dest)
 x.dest=e.target.value
 if(auto){x.label=map.get(x.dest);field('label'+i).value=x.label}
 }else x.label=e.target.value
 preview()
 }
 main.onclick=async e=>{
 if(e.target.closest('.menuDemo')){e.preventDefault();return}
 const a=e.target.dataset.a,row=e.target.closest('.navRow')
 if(!a)return
 let focus
 if(a==='publish'){
 for(const [i,x] of list.entries()){
 if(!field('label'+i).value.trim()&&map.has(x.dest)){field('label'+i).focus();return say('Preencha o nome do link.')}
 x.label=x.label.trim()
 }
 e.target.disabled=true
 try{
 await save([{...cfg,navLinks:list,navRemoved:[...removed]}])
 location.hash='admin';say('Menu salvo.')
 }finally{e.target.disabled=false}
 return
 }
 if(a==='reset'){
 if(!confirm('Restaurar os links originais e os conteúdos marcados para o menu?'))return
 list=menuEntries({});removed.clear()
 }else if(a==='new'){
 focus=list.length;list.push({label:'Novo link',dest:'busca'})
 }else if(row){
 const i=+row.dataset.index,x=list[i]
 if(a==='remove'){
 if(!confirm('Remover “'+field('label'+i).value+'” apenas do menu?'))return
 if(x.source)removed.add(x.source)
 if(x.dest.startsWith('item/'))removed.add(x.dest.slice(5))
 list.splice(i,1)
 }else if(a==='hide')x.hidden=!x.hidden
 else if(a==='up'||a==='down'){
 const j=i+(a==='up'?-1:1)
 if(list[j])[list[i],list[j]]=[list[j],list[i]]
 }
 }else return
 draw()
 if(focus!==undefined){field('label'+focus).focus();field('label'+focus).select()}
 }
 draw()
}
function shell(){
 document.body.classList.toggle('light',ls.theme==='light')
 document.body.style.setProperty('--green',C.cor&&C.cor.toLowerCase()!=='#00c896'?C.cor:'#e3e3e5')
 document.title=C.titulo||'Corregedoria-Geral • Projeto X'
 $('link[rel=icon]').href=img(C.imagem)
 $('header').innerHTML=link('<img width="42" src="'+img(C.imagem)+'"><strong>'+esc(C.titulo||'Corregedoria-Geral')+'<small>'+esc(C.cidade||'Projeto X')+'</small></strong>','','brand')+'<nav aria-label="Menu superior">'+menuHTML(menuEntries(C))+'</nav>'+link(icon(8),'busca','search')+btn(icon(9),'tema')+link(D.admin?'Painel CRR':'Área CRR',D.admin?'admin':'login','primary')
 $('.search').setAttribute('aria-label','Pesquisar');$('header button').setAttribute('aria-label','Alternar tema');$('header img').alt='';
 $('footer').innerHTML=esc(C.rodape||'Corregedoria-Geral • Projeto X   /   Ambiente de roleplay')+' · Sincronização '+date(D.sync)
}
const search='<form id="search">'+icon(8)+'<input aria-label="Pesquisa" placeholder="Buscar artigo ou infração…"><button class="primary">Buscar</button></form>'
function cover(c,preview=false){
 const src=img(c.imagem)
 return '<section class="hero cover"><div class="art" aria-hidden="true"><img class="wash" alt="" src="'+src+'"><img class="mark" alt="" src="'+src+'" fetchpriority="high"></div><div class="lead"><small>'+esc(c.cidade||'Projeto X')+' <span>/</span> Corregedoria-Geral</small><h1>'+esc(c.banner||'Corregedoria')+'<br><em>'+esc(c.sub||'Projeto X')+'</em></h1><p>'+esc(c.intro||'Consulte os códigos e procedimentos da Polícia ou tire suas dúvidas com a Corregedoria.')+'</p>'+(preview?'':search+'<div class="shortcuts">'+link(icon(7)+' Falar com o assistente','grupo/7','talk')+link('Meus favoritos','lista/Favoritos')+link('Recentes','lista/Recentes')+'</div>')+'</div></section>'
}
function home(){
 const labels=['Crimes, penas e multas','Conduta e sanções','Normas da corporação','Regras e diretrizes','Manuais de atuação','Simule penas e multas','Consulte publicações','Pergunte sobre as normas']
 const recent=rows.filter(x=>x.estado==='Publicado'&&['Artigo','Documento'].includes(x.tipo)).sort((a,b)=>b.data-a.data).slice(0,4)
 main.innerHTML=cover(C)+'<div class="line"><h2>Acesso rápido</h2>'+link('Todo o acervo ↗','busca')+'</div><div class="grid hub">'+groups.map((g,i)=>link(icon(i)+'<span><b>'+g+'</b><small>'+labels[i]+'</small></span><i>↗</i>','grupo/'+i,'card')).join('')+rows.filter(x=>x.home).map(x=>link(icon(+x.icone||0)+title(x),'item/'+x.id,'card')).join('')+'</div>'+(recent.length?'<h2>Atualizações do acervo</h2>'+recent.map(x=>link('<strong>'+title(x)+'</strong><time>'+date(x.data)+'</time>','item/'+x.id,'recent')).join(''):'')+'<section class="line panel">'+['Artigo','Categoria','Documento'].map(t=>'<span>'+rows.filter(x=>x.tipo===t&&x.estado==='Publicado').length+' '+t.toLowerCase()+'(s)</span>').join('')+'<span>Última revisão · '+date(Math.max(0,...rows.map(x=>x.data)))+'</span></section>'
 const box=$('#search input'),options=document.createElement('div')
 options.id='matches';options.setAttribute('aria-live','polite');$('#search').after(options)
 box.oninput=()=>{const term=box.value.trim();options.innerHTML=term.length?rows.filter(x=>x.id!=='config'&&match(x,term)).slice(0,4).map(x=>link(title(x)+' · '+esc(x.estado),'item/'+x.id)).join(''):''}
 box.onkeydown=e=>{if(e.key==='Escape')options.replaceChildren()}
 $('#search').onsubmit=e=>{e.preventDefault();location.hash='busca/'+encodeURIComponent(box.value.trim())}
}
function belongs(x,id){while(x?.pai){if(x.pai===id)return true;x=find(x.pai)}return false}
const summary=x=>'<small>'+esc(x.estado)+' · '+esc(x.grupo)+'</small><h3>'+title(x)+'</h3><p>'+esc(x.texto?.slice(0,150))+'</p>'
const empty='<p>Nenhum conteúdo publicado para esta seleção.</p>'
function browse(group,q='',parent=''){
 main.innerHTML='<h2>'+esc(find(parent)?.titulo||group||'Legislação')+'</h2><div class="tools">'+input('q','Pesquisar',q)+sel('pai','Categoria / capítulo',[['','Todas'],...cats(rows)],parent)+sel('status','Situação',['','Publicado','Revogado','Favoritos','Recentes','Comparar'])+input('grav','Gravidade')+input('pena','Até (min)','','number')+input('multa','Multa até R$','','number')+input('fianca','Fiança')+btn('Aplicar','filter')+link('Calculadora ↗','calc')+'</div><div id="results"></div>'
 function filter(){
 let v=n=>field(n).value,s=v('status'),ids=read(s)
 let list=rows.filter(x=>x.id!=='config'&&(!group||(group===groups[6]?x.tipo==='Documento':x.grupo===group))&&(!v('pai')||belongs(x,v('pai')))&&match(x,v('q'))&&(!s||s===x.estado||ids.includes(x.id))&&norm(x.gravidade).includes(norm(v('grav')))&&norm(x.fianca).includes(norm(v('fianca')))&&['multa','pena'].every(k=>!v(k)||x[k]!==''&&+x[k]<=+v(k)))
 if(s==='Recentes')list.sort((a,b)=>ids.indexOf(a.id)-ids.indexOf(b.id))
 $('#results').className=s==='Comparar'?'grid':''
 $('#results').innerHTML=list.map(x=>'<article>'+link(summary(x),'item/'+x.id)+(s==='Comparar'?detail(x):'')+actions(x)+'</article>').join('')||empty
 return list.length
 }
 $('.tools').oninput=filter
 $('[data-a=filter]').onclick=()=>{let n=filter();if(field('q').value)api('stats',{kind:n?'Pesquisa':'Sem resultado',key:field('q').value})}
 if(q)$('[data-a=filter]').click();else filter()
}
const actions=x=>['Favoritos','Comparar'].map(k=>btn((read(k).includes(x.id)?'✓ ':'+ ')+k,k+':'+x.id)).join('')+(x.tipo==='Artigo'&&x.estado==='Publicado'?btn('+ Calcular','add:'+x.id):'')+(D.admin?link('Editar','edit/'+x.id):'')
const rich=t=>esc(t).replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>').replace(/_([^_]+)_/g,'<em>$1</em>').replace(/^## (.+)$/gm,'<h3>$1</h3>').replace(/^&gt; (.+)$/gm,'<blockquote>$1</blockquote>')
function detail(x){return '<div class="body">'+rich(x.texto||'')+'</div>'+(x.imagem?'<img class="photo" src="'+img(x.imagem)+'">':'')+Object.entries({pena:'Pena (min)',multa:'Multa R$',fianca:'Fiança',classe:'Classificação',gravidade:'Gravidade',extras:'Informações complementares'}).map(([k,t])=>x[k]?'<p><b>'+t+'</b> · '+esc(x[k])+'</p>':'').join('')+(/^https:\/\//.test(x.url)?'<a rel="noreferrer" href="'+esc(x.url)+'">Abrir referência ↗</a>':'')}
function item(x){
 if(!x)return browse()
 store('Recentes',[x.id,...read('Recentes').filter(id=>id!==x.id)].slice(0,20))
 api('stats',{kind:'Leitura',key:x.id})
 main.innerHTML='<article id="paper"><img width="55" src="'+img(C.imagem)+'"><small>'+esc(x.grupo)+' / '+esc(x.estado)+' · v'+x.version+' · '+date(x.data)+'</small><h2>'+title(x)+'</h2>'+detail(x)+'</article>'+actions(x)+['A+','A−','Espaçamento','Ouvir','Copiar','Discord','Link','PDF','QR'].map(t=>btn(t,t)).join('')+'<div id="qr"></div>'+rows.filter(y=>y.pai===x.id||x.rel?.split(',').map(t=>t.trim()).includes(y.numero)&&y.numero).map(y=>link(title(y),'item/'+y.id,'card')).join('')
 main.onclick=async e=>{
 let a=e.target.dataset.a,t=$('#paper').innerText
 if(a==='Ouvir'){speechSynthesis.cancel();let s=new SpeechSynthesisUtterance(t);s.lang='pt-BR';speechSynthesis.speak(s)}
 if(a==='PDF')print()
 if(a==='QR')$('#qr').innerHTML='<img src="'+(await api('qr?id='+x.id)).url+'">'
 if(['Copiar','Link','Discord'].includes(a))copy(a==='Link'?location.href:a==='Discord'?'**'+x.titulo+'**\n'+t+'\n'+location.href:t)
 if(a==='A+'||a==='A−')$('#paper').style.fontSize=Math.max(12,parseFloat(getComputedStyle($('#paper')).fontSize)+(a==='A+'?2:-2))+'px'
 if(a==='Espaçamento')$('#paper').classList.toggle('space')
 }
}

function calculator(raw){
 let state={}
 try{let s=JSON.parse(raw);if(Array.isArray(s.cart)){state=s;cart=s.cart.filter(v=>Array.isArray(v)&&typeof v[0]==='string').slice(0,200)}}catch{}
 const active=articles().filter(x=>x.estado==='Publicado')
 cart=cart.filter(([id])=>active.some(x=>x.id===id))
 main.innerHTML='<h2>Calculadora penal</h2><p>Simulação com os valores atuais. Campos vazios de pena e multa não entram na soma. Percentuais incidem apenas sobre o tempo.</p>'+input('q','Pesquisar no acervo')+'<div id="options"></div><div id="basket"></div><div class="tools">'+input('plus','Agravante %',state.plus||0,'number')+input('minus','Redução total %',state.minus||0,'number')+'</div><article id="paper"></article>'+['Limpar','Copiar','Link','PDF'].map(t=>btn(t,t)).join('')
 function options(){$('#options').innerHTML=active.filter(x=>match(x,field('q').value)&&!cart.some(([id])=>id===x.id)).map(x=>btn(title(x),'put:'+x.id)).join('')||empty}
 function draw(){
 options()
 $('#basket').innerHTML=cart.map(([id,n],i)=>title(find(id))+(find(id).repetir?input('n'+i,'Quantidade',n,'number'):'')+btn('Remover','rm:'+i)+'<br>').join('')
 total()
 }
 function total(){
 cart.forEach(([id],i)=>cart[i][1]=Math.max(1,Math.min(999,Math.floor(+field('n'+i)?.value||1))))
 state={cart,plus:Math.max(0,+field('plus').value),minus:Math.min(100,Math.max(0,+field('minus').value))}
 $('#paper').textContent=calc(cart.map(([id,n])=>[find(id),n]),state.plus,state.minus,C.limite)
 }
 main.oninput=()=>{options();total()}
 main.onclick=e=>{
 let [a,k]=(e.target.dataset.a||'').split(':')
 if(a==='put')cart.push([k,1])
 if(a==='rm')cart.splice(+k,1)
 if(a==='Limpar'){cart=[];history.replaceState(null,'','#calc');return calculator('')}
 if(a==='Copiar')copy($('#paper').innerText)
 if(a==='PDF')print()
 if(a==='Link')copy(location.origin+'/#calc/'+encodeURIComponent(JSON.stringify(state)))
 draw()
 }
 draw()
}
function chat(){
 const history=JSON.parse(sessionStorage.crrChat||'[]')
 main.innerHTML='<section class="conversation"><div class="line"><small>CRR / Atendimento</small>'+btn('Nova conversa','reset')+'</div><h2>Assistente da Corregedoria</h2><p>'+'Respostas locais com base nas normas publicadas. Nenhuma mensagem é enviada à IA.</p><div id="chat" aria-live="polite"></div><div class="suggestions">'+['Como pesquisar um artigo?','Como usar a calculadora?','Como acessar a área CRR?','Como editar o menu?','Como salvar favoritos?'].map(t=>btn(t,'question')).join('')+'</div><form id="ask"><input name="q" aria-label="Pergunta" placeholder="Escreva sua dúvida…" maxlength="600" required><button class="primary">Enviar ↑</button></form><p>Não inclua dados pessoais. A conversa fica nesta aba até ser apagada ou fechada.</p></section>'
 const form=$('#ask'),log=$('#chat')
 function show({role,content,refs=[],offline}){
 let el=document.createElement('div');el.className='bubble '+role;log.append(el)
 el.innerHTML='<small>'+(role==='user'?'Você':'Assistente CRR')+'</small><p>'+rich(content)+'</p>'+(offline?'<small>Resposta local · IA indisponível</small>':'')+refs.map(find).filter(Boolean).map(x=>link(title(x)+' ↗','item/'+x.id)).join(' ')+(role==='assistant'?btn('Copiar','answer'):'')
 if(el.querySelector('button'))el.querySelector('button').onclick=()=>copy(content)
 }
 if(!history.length)show({role:'assistant',content:'Olá! Em que posso ajudar? Pode descrever a situação ou me dizer o número do artigo.'})
 history.forEach(show)
 let busy=false
 main.onclick=e=>{if(busy)return;if(e.target.dataset.a==='reset'){sessionStorage.removeItem('crrChat');chat()}if(e.target.dataset.a==='question'){field('q').value=e.target.textContent;form.requestSubmit()}}
 form.onsubmit=async e=>{
 e.preventDefault();const q=field('q').value.trim();if(!q||busy)return
 busy=true;field('q').value='';form.querySelector('button').disabled=true
 const user={role:'user',content:q};show(user)
 const pending=document.createElement('p');pending.textContent='Consultando o acervo…';log.append(pending);form.scrollIntoView({block:'nearest'})
 try{
 const {answer,refs,offline}=reply(q,rows,history.slice(-6))
 const msg={role:'assistant',content:answer,refs,offline};history.push(user,msg);show(msg)
 if(log.isConnected)sessionStorage.crrChat=JSON.stringify(history.slice(-24))
 }catch(err){show({role:'assistant',content:err.message||'Não consegui consultar agora. Tente novamente.'})}
 finally{busy=false;pending.remove();form.querySelector('button').disabled=false;if(form.isConnected){field('q').focus();form.scrollIntoView({block:'nearest'})}}
 }
}
const save=async items=>{try{return await api('admin/save',{items})}catch(err){
 if(err.status===503||err.status===429)err.message+=' Alterações ainda não salvas. Clique em salvar após a espera.'
 throw err
 }},fileData=f=>new Promise((resolve,reject)=>{let r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(f)})
async function done(){if(location.hash==='#admin')await route();else location.hash='admin'}
function admin(){
 const {u,rows:r,stats}=A
 main.innerHTML='<div class="line"><h2>Área CRR</h2><span>'+(u.avatar?'<img width="36" src="https://cdn.discordapp.com/avatars/'+u.id+'/'+u.avatar+'.png"> ':'')+esc(u.nome)+'</span>'+btn('Sair','logout')+'</div><div class="grid counts">'+['Publicado','Rascunho','Revogado','Lixeira'].map(k=>btn(k+' · '+r.filter(x=>x.estado===k&&x.id!=='config').length,'count:'+k)).join('')+'</div><div class="dashboard"><aside>'+['Artigo','Categoria','Documento','Página'].map(t=>link('+ '+t,'edit/'+t,'card')).join('')+link('Importar','import','card')+link('Menu superior','menu','card')+link('Personalização','edit/config','card')+link('Auditoria','log','card')+'<a class="card" download="portal.db" href="/admin/backup">Backup completo</a>'+link('Visualizar portal','','card')+'</aside><section><div class="tools">'+input('q','Filtrar')+sel('tipo','Tipo',['','Artigo','Categoria','Página','Documento'])+sel('estado','Situação',['Ativos','Rascunho','Publicado','Revogado','Arquivado','Lixeira'])+'</div><div id="list"></div><h3>Estatísticas</h3>'+stats.map(s=>'<p>'+esc(s.kind)+' · '+esc(find(s.key)?.titulo||s.key)+' <b>'+s.n+'</b></p>').join('')+'</section></div>'
 function draw(){
 let set=r.filter(x=>x.id!=='config'&&match(x,field('q').value)&&(!field('tipo').value||field('tipo').value===x.tipo)&&(field('estado').value==='Ativos'?x.estado!=='Lixeira':field('estado').value===x.estado)).sort(sort)
 $('#list').innerHTML='<h3>'+set.length+' registros</h3>'+set.map(x=>'<article draggable="true" data-id="'+x.id+'">'+link(title(x),'edit/'+x.id)+'<small>'+esc(x.tipo)+' · '+esc(x.estado)+' · v'+x.version+'</small>'+btn('Duplicar','dup:'+x.id)+btn(x.estado==='Lixeira'?'Restaurar':'Excluir','trash:'+x.id)+'</article>').join('')
 let drag
 for(let el of document.querySelectorAll('[draggable]')){
 el.ondragstart=()=>drag=el.dataset.id;el.ondragover=e=>e.preventDefault()
 el.ondrop=async e=>{e.preventDefault();if(!drag||drag===el.dataset.id)return;let a=set.find(x=>x.id===drag);set.splice(set.indexOf(a),1);set.splice(set.findIndex(x=>x.id===el.dataset.id),0,a);await save(set.map((x,ordem)=>({...x,ordem})));route()}
 }
 }
 main.oninput=draw;draw()
 main.onclick=async e=>{
 let [a,id]=(e.target.dataset.a||'').split(':'),x=r.find(x=>x.id===id)
 if(a==='count'){field('estado').value=id;draw()}if(a==='logout'){await api('admin/logout',{});sessionStorage.clear();location.href='/'}
 if(a==='dup'){await save([{...x,id:undefined,version:undefined,titulo:x.titulo+' (cópia)',estado:'Rascunho'}]);route()}
 if(a==='trash'&&confirm('Alterar situação de '+x.titulo+'?')){await save([{...x,estado:x.estado==='Lixeira'?'Rascunho':'Lixeira'}]);route()}
 }
}
function editor(key){
 let cfg=key==='config',x=A.rows.find(y=>y.id===key)|| (cfg?{id:key,tipo:'Configuração',titulo:'Corregedoria-Geral',estado:'Publicado'}:{tipo:key,estado:'Rascunho'})
 if(!['Artigo','Página','Documento','Categoria','Configuração'].includes(x.tipo))return admin()
 const f=(k,l,t)=>input(k,l,x[k],t),c=(k,l)=>check(k,l,x[k])
 let draft='draft:'+A.u.id+':'+key
 let backup=sessionStorage.getItem(draft)
 if(backup&&JSON.parse(backup).version===x.version&&confirm('Recuperar edição local?'))x=JSON.parse(backup)
 main.innerHTML=link('← Painel','admin')+'<h2>'+x.tipo+'</h2><form id="editor"><div class="tools">'+f('titulo',cfg?'Nome do portal':'Título')+(cfg?f('cidade','Cidade')+f('banner','Título do banner')+f('sub','Segunda linha')+f('intro','Apresentação')+f('cor','Destaque (ex. #eeeeee)')+f('rodape','Rodapé')+f('limite','Limite de prisão (min)','number')+c('manutencao','Em manutenção'):sel('grupo','Legislação',groups.filter((_,i)=>![5,7].includes(i)),x.grupo)+sel('pai','Categoria superior',[['','Raiz'],...cats(A.rows).filter(([id])=>id!==x.id)],x.pai)+sel('estado','Situação',['Rascunho','Publicado','Revogado','Arquivado','Lixeira'],x.estado)+f('agenda','Exibir a partir de (horário local)','datetime-local')+f('numero','Número')+f('classe','Classificação')+f('gravidade','Gravidade')+f('pena','Pena em minutos','number')+f('multa','Multa R$','number')+f('fianca','Fiança R$ ou Não')+f('chaves','Palavras-chave e sinônimos')+f('rel','Artigos relacionados (nº separados por vírgula)')+f('incomp','Incompatíveis (nº separados por vírgula)')+f('url','Link HTTPS')+f('icone','Ícone de 0 a 9','number')+c('home','Acesso rápido')+c('menu','Menu')+c('repetir','Permitir quantidades'))+'</div><label>Imagem PNG, JPEG ou WebP<input type="file" accept="image/png,image/jpeg,image/webp"></label>'+c('remove','Retirar imagem')+'<p>'+(cfg?'Sobre a Corregedoria':'Conteúdo · selecione um trecho para formatar')+'</p>'+['Negrito','Itálico','Título','Citação','Lista'].map((t,i)=>btn(t,'fmt:'+i)).join('')+'<textarea name="texto" rows="12">'+esc(x.texto)+'</textarea>'+f('extras','Exceções, agravantes, atenuantes e observações')+(D.ai?btn('Revisar com IA','review'):'')+'<p id="suggest"></p><h3>Pré-visualização</h3><article id="preview"></article><button class="primary">Salvar alterações</button></form>'
 const form=$('#editor');field('titulo').required=true
 const fields=form.querySelector('.tools')
 const sections=cfg?[['Identidade',['titulo','cidade','cor']],['Página inicial',['banner','sub','intro','rodape']],['Operação',['limite','manutencao']]]:[['Identificação',['titulo','numero','grupo','pai','estado','agenda']],['Penalidades e classificação',['classe','gravidade','pena','multa','fianca','incomp','repetir']],['Pesquisa e exibição',['chaves','rel','url','icone','home','menu']]]
 const layout=document.createElement('div');layout.className='editing';form.prepend(layout)
 const left=document.createElement('div'),right=document.createElement('div');layout.append(left,right)
 for(const [i,[name,keys]] of sections.entries()){
 const d=document.createElement('details');d.open=i===0||cfg;d.innerHTML='<summary>'+name+'</summary><div class="tools"></div>'
 for(let key of keys)d.lastChild.append(field(key).parentElement)
 left.append(d)
 }
 fields.remove()
 const review=$('#preview'),head=review.previousElementSibling,submit=form.querySelector('button.primary')
 for(const el of [...form.children])if(el!==layout&&![head,review,submit].includes(el))left.append(el)
 right.append(submit,head,review);submit.textContent=cfg?'Salvar personalização':'Salvar registro'
 right.className='proof'
 const status=document.createElement('p');right.insertBefore(status,head)
 function statusText(){status.textContent=cfg?'As mudanças ficam públicas ao salvar.':field('estado').value+(field('agenda').value?' · publicação programada':'')+' · '+field('texto').value.length+' caracteres'}
 form.addEventListener('input',statusText);statusText()
 
 for(let el of form.querySelectorAll('input[type=number]')){el.min=0;el.step=el.name==='multa'?0.01:1}
 if(x.agenda)field('agenda').value=new Date(Date.parse(x.agenda)-new Date(x.agenda).getTimezoneOffset()*60000).toISOString().slice(0,16)
 function data(){
 let y={...x}
 for(let el of form.elements)if(el.name)y[el.name]=el.type==='checkbox'?el.checked:el.value
 if(y.agenda)y.agenda=new Date(y.agenda).toISOString()
 if(y.remove)delete y.imagem
 delete y.remove
 return y
 }
 function preview(){let y=data();$('#preview').innerHTML=cfg?cover(y,true)+detail({...y,imagem:null}):'<h2>'+title(y)+'</h2>'+detail(y);if(y.numero)$('#suggest').textContent=A.rows.some(a=>a.id!==y.id&&a.numero===y.numero&&a.grupo===y.grupo)?'Número já cadastrado nesta legislação.':''}
 preview()
 form.oninput=async e=>{if(e.target.files?.length){if(e.target.files[0].size>2000000)return say('Limite de 2 MB');x.imagem=await fileData(e.target.files[0])}preview();try{sessionStorage.setItem(draft,JSON.stringify(data()))}catch{say('Sem espaço para rascunho local')}}
 form.onclick=async e=>{
 let [a,i]=(e.target.dataset.a||'').split(':'),el=field('texto')
 if(a==='fmt'){let m=['**','_','## ','> ','• '][i];el.setRangeText(m+el.value.slice(el.selectionStart,el.selectionEnd)+(i<2?m:''));el.dispatchEvent(new Event('input',{bubbles:true}))}
 if(a==='review'&&confirm('Enviar o texto à OpenAI para revisão?'))$('#suggest').textContent=(await api('admin/ask',{q:'Revise e sugira melhorias: '+el.value})).answer
 }
 form.onsubmit=async e=>{
 e.preventDefault();let y=data()
 if(y.fianca&&y.fianca!=='Não'&&!(Number(y.fianca)>=0))return say('Use um valor numérico ou Não')
 let seen=new Set([y.id]),parent=y.pai
 while(parent){if(seen.has(parent))return say('Hierarquia circular');seen.add(parent);parent=A.rows.find(z=>z.id===parent)?.pai}
 await save([y]);sessionStorage.removeItem(draft);done()
 }
}

function importer(){
 main.innerHTML=link('← Painel','admin')+'<h2>Importar artigos</h2><p>Cole um artigo por bloco, iniciando por Art. e número. Para tabelas, use cabeçalhos numero, titulo, texto, pena, multa, fianca, grupo. Confira os valores antes de salvar.</p><input type="file" accept=".md,.txt,.pdf,.docx,.xlsx,.csv,.json"><textarea rows="8"></textarea>'+btn('Analisar','parse')+'<p id="warnings"></p><div id="review"></div>'
 $('[data-a=parse]').onclick=async()=>{
 let f=$('input[type=file]').files[0],s=$('textarea').value
 if(f)s=(await api('admin/import',{name:f.name,file:await fileData(f)})).data
 let list=Array.isArray(s)?s:String(s).split(/\n(?=\s*#*\s*Art\.?\s*\d)/i).filter(t=>t.trim()).map(t=>{
 let [h,...rest]=t.trim().split('\n'),m=h.match(/Art\.?\s*(\d+[a-z]?)\s*[-—º.: ]*(.*)/i)
 return {numero:m?.[1],titulo:m?.[2]||h,texto:rest.join('\n'),pena:t.match(/pena\s*:?\s*(\d+)\s*min/i)?.[1],multa:t.match(/multa\s*:?\s*(?:R\$)?\s*(\d+)(?![\d.,])/i)?.[1]}
 })
 let keys=['numero','titulo','texto','pena','multa','fianca','grupo'],nums=list.map(x=>+x.numero).filter(Number.isFinite).sort((a,b)=>a-b)
 $('#warnings').textContent='Lacunas após os números '+(nums.filter((n,i)=>nums[i+1]>n+1).join(', ')||'nenhuma')
 $('#review').innerHTML=list.map((x,i)=>'<article class="tools">'+check('use','Incluir '+(i+1),true)+keys.map(k=>input(k,k,x[k])).join('')+(!x.numero||!x.titulo||!x.texto?'Incompleto. ':'')+(x.numero&&(list.filter(y=>y.numero===x.numero).length>1||A.rows.some(y=>y.numero===String(x.numero)))?'Número repetido':'')+'</article>').join('')+btn('Salvar seleção como rascunho','commit','primary')
 $('[data-a=commit]').onclick=async()=>{
 const items=[...document.querySelectorAll('#review article')].filter(a=>a.querySelector('input').checked).map(a=>({...Object.fromEntries(keys.map(k=>[k,a.querySelector('[name='+k+']').value])),tipo:'Artigo',estado:'Rascunho'}))
 if(!items.length)return say('Selecione ao menos um artigo')
 await save(items);done()
 }
 }
}
async function log(offset){
 let list=await api('admin/log?offset='+offset)
 main.innerHTML=link('← Painel','admin')+'<h2>Auditoria</h2>'+list.map((e,i)=>'<article>'+date(e.t)+' · '+esc(JSON.parse(e.user).nome)+' '+esc(JSON.parse(e.user).id)+' · '+esc(e.action)+'<details><summary>Antes / depois</summary><div class="grid">'+[e.old,e.new].map(v=>'<pre>'+esc(JSON.stringify(JSON.parse(v),(k,v)=>k==='imagem'?'[imagem]':v,2))+'</pre>').join('')+'</div></details>'+(JSON.parse(e.old)?btn('Restaurar versão anterior','restore:'+i):'')+'</article>').join('')+(list.length===50?link('Mais antigos','log/'+(offset+50)):'')
 main.onclick=async e=>{let [a,i]=(e.target.dataset.a||'').split(':');if(a==='restore'&&confirm('Restaurar versão?')){let x=JSON.parse(list[i].old);x.version=A.rows.find(y=>y.id===x.id)?.version;await save([x]);done()}}
}
const sort=(a,b)=>(a.ordem??1e6)-(b.ordem??1e6)
let seq=0
function recover(err,n){
 if(n!==seq||location.hash==='#negado')return
 const wait=Math.max(1,Number(err.retry)||5)
 const until=Date.now()+wait*1000
 main.innerHTML='<article><h2>Reconectando ao portal</h2><p>'+esc(err.message)+'</p><p role="timer"></p>'+btn('Tentar novamente','retry')+' '+link('Voltar ao início','')+'</article>'
 const text=main.querySelector('[role=timer]'),button=main.querySelector('button')
 const current=location.hash
 button.disabled=true
 const tick=()=>{
 if(n!==seq||current!==location.hash||!text.isConnected)return
 const left=Math.ceil((until-Date.now())/1000)
 if(left>0){text.textContent='Nova tentativa em '+left+' s.';setTimeout(tick,500);return}
 button.disabled=false
 if(err.retry||[429,502,503,504].includes(err.status)||err instanceof TypeError){route();return}
 text.textContent='Tente novamente quando o serviço estiver disponível.'
 }
 button.onclick=()=>route()
 tick()
}
async function route(){
 const n=++seq,[p,arg='']=location.hash.slice(1).split('/'),k=decodeURIComponent(arg)
 main.onclick=main.oninput=null;main.innerHTML='Carregando…'
 let d;try{d=await api('public')}catch(err){return recover(err,n)}
 if(n!==seq)return
 D=d;rows=D.rows.sort(sort);C=find('config')||{};shell();scrollTo(0,0)
 if(['admin','edit','import','log','menu'].includes(p)){
 let a
 try{a=await api('admin')}catch(err){return recover(err,n)}
 if(n!==seq)return;A=a
 if(p==='menu')return menuEditor()
 if(p==='admin')return admin()
 if(p==='edit')return editor(k)
 if(p==='import')return importer()
 return log(+k||0)
 }
 if(p==='login'&&D.admin){location.hash='admin';return}if(p==='login'||p==='negado'){main.innerHTML='<article><h2>'+(p==='login'?'Área restrita':'Acesso restrito')+'</h2><p>Entre com a conta que possui o cargo da Corregedoria. Neste navegador, o login fica salvo por até 30 dias. Em computador compartilhado, clique em Sair ao terminar.</p>'+(D.ready?'<a class="primary" href="/login">Entrar com Discord</a>':'Login indisponível. Configure o aplicativo Discord no servidor.')+'</article>';return}
 if(C.manutencao){main.innerHTML='<h2>Portal em manutenção</h2>';return}
 if(p==='sobre'){main.innerHTML='<h2>'+esc(C.titulo||'Corregedoria-Geral do Projeto X')+'</h2>'+detail(C.texto?C:{texto:'Portal público de consulta às normas e aos procedimentos do Projeto X.'});return}
 if(p==='item')return item(find(k))
 if(p==='calc'||p==='grupo'&&k==='5')return calculator(k==='5'?'':k)
 if(p==='grupo'&&k==='7')return chat()
 if(p==='grupo')return browse(groups[Number(k)])
 if(p==='lista'&&['Favoritos','Recentes'].includes(k)){browse();field('status').value=k;field('status').dispatchEvent(new Event('input',{bubbles:true}));return}
 if(p==='busca')return browse('',k)
 home()
}
document.onclick=async e=>{
 let [a,id]=(e.target.closest('button')?.dataset.a||'').split(':')
 if(a==='tema'){ls.theme=ls.theme==='light'?'dark':'light';shell()}
 if(['Favoritos','Comparar'].includes(a)){let ids=read(a);store(a,ids.includes(id)?ids.filter(i=>i!==id):[...ids,id]);e.target.textContent=(read(a).includes(id)?'✓ ':'+ ')+a;say('Seleção atualizada. Consulte o filtro Situação em Legislação.')}
 if(a==='add'){if(!cart.some(([v])=>v===id))cart.push([id,1]);location.hash='calc'}
}
window.onhashchange=route
setInterval(()=>{if(!document.hidden&&A&&/^#(admin|edit|log|import|menu)/.test(location.hash))api('admin/check').catch(()=>{if(A)say('Verificação temporariamente indisponível. Seu rascunho foi mantido.')})},60000)
if('serviceWorker'in navigator)navigator.serviceWorker.register('/sw.js')
route()





