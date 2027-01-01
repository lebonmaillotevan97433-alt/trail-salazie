(()=>{
const q=s=>document.querySelector(s),night=q('.night')
function mode(v){
document.documentElement.classList.toggle('lune',v)
night.textContent=v?'Mode jour':'Mode nuit'
night.setAttribute('aria-pressed',String(v))
try{localStorage.setItem('nuit974',v?'1':'0')}catch{}
}
night.onclick=()=>mode(!document.documentElement.classList.contains('lune'))
try{mode(localStorage.getItem('nuit974')==='1')}catch{}
const panel=q('#duel'),sel=new Map()
function render(){
 panel.replaceChildren();panel.hidden=!sel.size
 if(!sel.size)return
 const h=document.createElement('h3');h.textContent='Comparaison · '+sel.size+'/3';panel.append(h)
 const row=document.createElement('div');row.className='comparaison';panel.append(row)
 for(const [c,b] of sel){
 const box=document.createElement('div'),a=c.querySelector('a[href^=sentier-]').cloneNode(false),p=document.createElement('p'),x=c.dataset,del=document.createElement('button')
 a.textContent=c.querySelector('h3').textContent
 p.textContent=x.level+' · '+(x.type==='Aller simple'&&q('#round').checked?'Retour compris':x.type)+' · '+(c.querySelector('.stats').dataset.km?Array.from(c.querySelector('.stats').children,t=>t.textContent).join(' · '):'Distance libre')
 del.textContent='Retirer';del.onclick=()=>b.click();box.append(a,p,del);row.append(box)
 }
}
if(panel){
for(const c of document.querySelectorAll('#sentiers article')){
 const b=document.createElement('button');b.textContent='Comparer';b.className='cmp';b.setAttribute('aria-pressed','false')
 b.onclick=()=>{
 if(sel.has(c))sel.delete(c)
 else if(sel.size<3)sel.set(c,b)
 else{panel.querySelector('h3').textContent='Retire une sortie pour en comparer une autre';panel.scrollIntoView({block:'center'});return}
 b.setAttribute('aria-pressed',String(sel.has(c)));b.textContent=sel.has(c)?'✓ Retirer du comparatif':'Comparer';render()
 if(sel.size>=2&&sel.has(c))panel.scrollIntoView({block:'center'})
 };c.append(b)
}
q('#round').addEventListener('change',()=>setTimeout(render))
q('#reset').addEventListener('click',()=>setTimeout(render))
}
const file=q('input[type=file]')
if(!file)return
const canvas=q('canvas'),range=q('input[type=range]'),out=q('output')
file.onchange=async()=>{
 canvas.hidden=range.hidden=true
 try{
 const f=file.files[0];if(!f||f.size>12000000)throw Error()
 const doc=new DOMParser().parseFromString(await f.text(),'application/xml')
 const pts=[];let d=0,lo=Infinity,hi=-Infinity
 for(const seg of doc.querySelectorAll('trkseg,rte')){
 let prev
 for(const pt of seg.querySelectorAll('trkpt,rtept')){
 const el=pt.querySelector('ele')?.textContent.trim(),z=Number(el),a=parseFloat(pt.getAttribute('lat'))*Math.PI/180,b=parseFloat(pt.getAttribute('lon'))*Math.PI/180
 if(!el||![a,b,z].every(Number.isFinite)){prev=null;continue}
 if(prev)d+=12742*Math.asin(Math.min(1,Math.sqrt(Math.sin((a-prev.a)/2)**2+Math.cos(a)*Math.cos(prev.a)*Math.sin((b-prev.b)/2)**2)))
 pts.push({d,z,start:!prev});prev={a,b};lo=Math.min(z,lo);hi=Math.max(z,hi)
 }}
 if(!(d>0))throw Error()
 const ctx=canvas.getContext('2d'),x=p=>10+820*p.d/d,y=p=>220-200*(p.z-lo)/(hi-lo||1)
 range.max=pts.length-1;range.value=0;range.hidden=canvas.hidden=false
 range.oninput=()=>{
 ctx.clearRect(0,0,840,240);ctx.beginPath()
 for(const p of pts)ctx[p.start?'moveTo':'lineTo'](x(p),y(p))
 ctx.lineWidth=4;ctx.strokeStyle='#00644e';ctx.stroke()
 const p=pts[range.value];ctx.fillStyle='#be441b';ctx.fillRect(x(p)-2,0,4,240)
 out.textContent=p.d.toLocaleString('fr-FR',{maximumFractionDigits:2})+' / '+d.toLocaleString('fr-FR',{maximumFractionDigits:2})+' km · altitude '+Math.round(p.z)+' m'
 };range.oninput()
 }catch{out.textContent='Choisis une trace GPX avec altitudes, de moins de 12 Mo.'}
}
})()
;(()=>{
const $=s=>document.querySelector(s)
const up=$('.up')
if(up){
 const position=()=>up.hidden=window.scrollY<850
 position();addEventListener('scroll',position,{passive:true})
 addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#links').classList.contains('open')){$('#menu').click();$('#menu').focus()}})
 const updateFav=()=>{
 try{
 const next=new Set(JSON.parse(localStorage.getItem('trail974')||'[]'))
 fav.clear();next.forEach(x=>fav.add(x))
 for(const c of cards){
 const title=c.querySelector('h3').textContent,b=c.querySelector('.photo button'),on=fav.has(title)
 b.textContent=on?'♥':'♡';b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label',(on?'Retirer des favoris · ':'Ajouter aux favoris · ')+title)
 }
 refresh()
 }catch{}
 }
 addEventListener('pageshow',e=>{if(e.persisted)updateFav()})
 addEventListener('storage',e=>{if(e.key==='trail974')updateFav()})
}
if(!$('#heart'))return
const heart=$('#heart'),name=$('h1').textContent,note=$('#feedback')
function loadFav(){try{return new Set(JSON.parse(localStorage.getItem('trail974')||'[]'))}catch{return new Set()}}
function show(){const on=loadFav().has(name);heart.textContent=on?'♥ Retirer des favoris':'♡ Ajouter aux favoris';heart.setAttribute('aria-pressed',String(on))}
heart.onclick=()=>{const f=loadFav();if(f.has(name))f.delete(name);else f.add(name)
try{localStorage.setItem('trail974',JSON.stringify([...f]));show();note.textContent=f.has(name)?'Enregistré sur cet appareil.':'Retiré de tes favoris.'}catch{note.textContent='Le navigateur bloque la sauvegarde locale.'}}
show();addEventListener('pageshow',show);addEventListener('storage',show)
$('#printRoute').onclick=()=>window.print()
$('#copyRoute').onclick=async()=>{const url=$('link[rel=canonical]').href;try{await navigator.clipboard.writeText(url);note.textContent='Lien copié.'}catch{prompt('Copie ce lien',url)}}
if(!$('#pace'))return
function estimate(){
 const pace=$('#pace'),pause=$('#breaks'),out=$('#timeEstimate')
 if(!pace.value||!pace.validity.valid||!pause.validity.valid){out.textContent='Renseigne ton allure et des pauses valides.';return}
 const km=Number($('.stats').dataset.km)*($('#twice')?.checked?2:1),mins=Math.ceil(km*Number(pace.value)+Number(pause.value)-1e-8)
 out.textContent=km.toLocaleString('fr-FR')+' km · environ '+(mins>=60?Math.floor(mins/60)+' h ':'')+mins%60+' min'
}
for(const input of document.querySelectorAll('.prep input[type=number],#twice'))input.addEventListener('input',estimate)
})()
