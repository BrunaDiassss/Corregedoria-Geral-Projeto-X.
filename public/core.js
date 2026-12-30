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
