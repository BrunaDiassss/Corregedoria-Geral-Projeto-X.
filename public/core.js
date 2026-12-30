export const norm=s=>String(s??'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase()
export function match(x,q){
 const terms=norm(q).match(/[a-z0-9]+/g)||[]
 const words=norm([x.numero,x.titulo,x.texto,x.chaves,x.gravidade,x.classe,x.grupo,x.estado,x.fianca==='Não'?'inafiancavel':''].join(' ')).match(/[a-z0-9]+/g)||[]
 return terms.filter(t=>!('a o e de da do por para qual quais artigo art os as que pena um uma em sao como sobre'.split(' ').includes(t))).every(t=>words.some(w=>{
 if(/^\d+$/.test(t))return +t===+w
 if(w.includes(t))return true
 if(t.length<5||Math.abs(w.length-t.length)>1)return false
 let i=0;while(t[i]===w[i]&&i<t.length)i++
 return t.slice(i+1)===w.slice(i+1)||t.slice(i)===w.slice(i+1)||t.slice(i+1)===w.slice(i)
 }))
}
export function calc(list,plus,minus,cap){
 let p=0,m=0,f=0,blocked=false,missing=false
 for(const [x,n] of list){
 if(list.some(([y])=>x!==y&&String(x.incomp||'').split(',').map(v=>v.trim()).includes(y.numero)&&y.numero))return 'Artigos incompatíveis. Confira a seleção.'
 p+=Number(x.pena||0)*n;m+=Math.round(100*x.multa||0)*n
 if(x.fianca==='Não')blocked=true
 else if(!x.fianca)missing=true
 else f+=Math.round(100*x.fianca)*n
 }
 let a=Math.round(p*(1+plus/100)*(1-minus/100))
 return list.map(([x,n])=>n+' × '+x.titulo+' · '+(x.pena||'—')+' min · multa R$ '+(x.multa||'—')).join('\n')+'\nPena base '+p+' min × '+(100+Number(plus))+'% × '+(100-minus)+'% = '+a+' min\nPena final '+(cap?Math.min(a,+cap):a)+' min\nMulta R$ '+(m/100).toFixed(2)+'\nFiança '+(blocked?'Inafiançável':missing?'Dados incompletos':'R$ '+(f/100).toFixed(2))
}
export function reply(q,rows,prior=[]){
 const t=norm(q).replace(/[!?.,]+/g,'').trim()
 const quick=answer=>({answer,refs:[],quick:true})
 if(/^(oi+|ola|opa|e ai|bom dia|boa noite|boa tarde|hey|tudo bem)( tudo bem| como vai)?$/.test(t))return quick('Olá! Tudo bem? Sou o assistente da Corregedoria do Projeto X. Posso ajudar a encontrar uma regra, explicar um artigo ou mostrar como usar a calculadora. Qual é sua dúvida?')
 if(/^(obrigad[oa]|valeu|agradeco)$/.test(t))return quick('Por nada! Se quiser consultar outra regra, é só me dizer o assunto.')
 if(t.includes('calculadora')||t.includes('como calcular'))return quick('Abra a Calculadora Penal e selecione os artigos da ocorrência. Confira as quantidades, os percentuais e o total. O cálculo é uma simulação. Se faltar algum valor, confira o artigo antes de usar o resultado.')
 if(/como (entrar|acessar)|login|area crr/.test(t))return quick('A consulta é aberta ao público. Para editar, clique em Área CRR e entre com o Discord. É necessário ter o cargo autorizado no servidor da Corregedoria.')
 if(/como (pesquisar|buscar|consultar)|o que voce faz/.test(t))return quick('Em Legislação, pesquise pelo número do artigo ou pelo assunto. Use os filtros para separar os artigos publicados dos revogados. Também pode escrever sua dúvida aqui.')
 if(/favorit/.test(t))return quick('Abra Legislação e clique em + Favoritos no artigo. Para voltar a ele, use Meus favoritos na página inicial. Os favoritos ficam salvos neste navegador.')
 if(/comparar|comparacao/.test(t))return quick('Clique em + Comparar nos artigos desejados. Depois vá a Legislação e escolha Comparar no filtro Situação para ver os textos lado a lado.')
 if(/menu|aba superior/.test(t))return quick('Na Área CRR, abra Menu superior. Altere o nome ou destino, mova pelas setas ou clique em Remover. Confira a prévia e clique em Salvar menu. Isso não apaga o conteúdo.')
 if(/como (criar|editar|publicar|cadastrar|apagar|remover).*artigo/.test(t))return quick('Entre na Área CRR. Para criar, use + Artigo. Para editar, abra o título na lista. Escolha a situação e clique em Salvar registro. Excluir move o artigo para a lixeira.')
 if(/como (copiar|compartilhar|baixar|imprimir)/.test(t))return quick('Abra o artigo. Use Link para compartilhar, Discord para copiar o texto formatado ou PDF para imprimir e salvar.')
 if(/o que (e|significa).*revogad/.test(t))return quick('Um artigo revogado deixou de valer. Ele permanece disponível para consulta e não entra na calculadora.')
 if(/^(ajuda|menu de ajuda|socorro|como funciona|o que voce pode fazer|preciso de ajuda)$/.test(t))return quick('Posso ajudar com pesquisa, favoritos, comparação e calculadora. Para consultar uma norma, escreva o assunto ou o número do artigo.')
 if(/^(quem e voce|voce e uma ia|quem e vc)$/.test(t))return quick('Sou o assistente de consulta da Corregedoria do Projeto X. Uso respostas prontas e os conteúdos publicados no portal. Não aplico punições.')
 if(/^(oi+|ola|bom dia|boa noite|boa tarde|opa|oi tudo bem|oii tudo bem|oie|oiee)( pessoal| tudo certo| como voce esta| td bem)?$/.test(t))return quick('Olá! Posso ajudar a localizar uma norma ou explicar como usar o portal. Qual é sua dúvida?')
 const docs=rows.filter(x=>x.id!=='config'&&['Publicado','Revogado'].includes(x.estado))
 if(!docs.length)return quick('Ainda não há normas publicadas para eu conferir. Posso explicar como consultar o portal ou usar a calculadora. Para confirmar uma regra específica, fale com a Corregedoria.')
 const words=v=>norm(v).split(/\W+/).filter(w=>(w.length>2||/^\d+$/.test(w))&&!'qual quais como que uma para por tem sobre artigo art pena multa fianca posso seria sao dos das com esta essa esse isso voce quero saber'.split(' ').includes(w))
 const number=t.match(/(?:art(?:igo)?\s*|^)(\d+[a-z]?)\b/)?.[1]
 if(number){
 const found=docs.filter(x=>x.tipo==='Artigo'&&norm(x.numero).replace(/^0+/,'')===number.replace(/^0+/,''))
 if(!found.length)return quick('Não encontrei o artigo '+number+' entre as normas publicadas. Confira o número ou informe o assunto.')
 docs.splice(0,docs.length,...found)
 }
 const keys=words(q)
 if(!number&&(!keys.length||/^(e |nesse|neste)/.test(t))){
 const previous=prior.filter(x=>x.role==='assistant').at(-1)
 const linked=docs.filter(x=>previous?.refs?.includes(x.id))
 if(linked.length&&/pena|multa|fianca|tempo|valor/.test(t)){
 const k=t.includes('fianca')?'fianca':t.includes('multa')||t.includes('valor')?'multa':'pena'
 const label={pena:'Pena',multa:'Multa',fianca:'Fiança'}[k]
 return {answer:linked.map(x=>x.titulo+' — '+(x.estado==='Revogado'?'Artigo revogado.':label+': '+(x[k]==null||x[k]===''?'não informada':k==='pena'?x[k]+' min':x[k]==='Não'?'inafiançável':'R$ '+x[k]))).join('\n'),refs:linked.map(x=>x.id)}
 }
 keys.push(...words(prior.filter(x=>x.role==='user').at(-1)?.content||''))
 }
 const hits=docs.map(x=>[x,(number?10:0)+keys.reduce((n,k)=>n+(match(x,k)?1:0)+(x.numero===k?5:0),0)]).filter(a=>a[1]>0).sort((a,b)=>b[1]-a[1]).slice(0,3).map(a=>a[0])
 if(!hits.length)return {answer:'Não encontrei uma norma publicada que confirme isso. Você sabe o número do artigo ou pode descrever a situação com outras palavras?',refs:[]}
 return {answer:'Encontrei '+(hits.length===1?'uma referência':'estas referências')+' no acervo do Projeto X.\n\n'+hits.map(x=>[(x.numero?'Art. '+x.numero+' — ':'')+x.titulo,x.estado==='Revogado'?'Revogado. Não use como norma vigente.':[x.texto?.slice(0,420),x.pena&&'Pena de '+x.pena+' min',x.multa&&'Multa de R$ '+x.multa,x.fianca&&(x.fianca==='Não'?'Inafiançável':'Fiança de R$ '+x.fianca)].filter(Boolean).join('\n')].join('\n')).join('\n\n'),refs:hits.map(x=>x.id)}
}
