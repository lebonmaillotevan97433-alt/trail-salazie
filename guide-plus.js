(()=>{
const $=id=>document.getElementById(id)
const spots=[
['Hell-Bourg',-21.0642,55.5223,[4,9,11,14,19]],
['Grand Îlet',-21.031,55.475,[10,15,21]],
['Bélouve',-21.0608,55.5368,[5,13]],
['Mare à Poule d’Eau',-21.0515,55.5255,[12]],
['Mare à Vieille Place',-21.028,55.508,[16,18]],
['Col des Bœufs et environs',-21.0714,55.4496,[3,6,7,8,20]],
['Bébour',-21.131,55.573,[1]],
['Secteur d’Îlet à Vidot',-21.064,55.506,[2,17,22]]]
let map,points=[],request
const picker=$('zonePick'),status=$('outlook')
spots.forEach(([label],i)=>picker.add(new Option(label,i)))
function select(){
const [name,lat,lon,ids]=spots[+picker.value]
$('localRoutes').replaceChildren()
for(const id of ids){
const card=$('parcours-'+id),a=document.createElement('a')
a.href='#'+card.id;a.textContent=card.querySelector('h3').textContent+' · '+card.dataset.place+' ↗'
$('localRoutes').append(a)
}
$('osm').href='https://www.openstreetmap.org/#map=13/'+lat+'/'+lon
if(map){map.panTo([lat,lon]);points.forEach((m,i)=>m.setStyle({fillColor:i===+picker.value?'#ffc574':'#103b35',radius:i===+picker.value?13:9}))}
request?.abort();request=null;status.textContent='Prévisions indicatives pour le secteur de '+name+'.'
}
picker.onchange=select;select()
$('loadMap').onclick=async()=>{
const b=$('loadMap');b.disabled=true;b.textContent='Chargement…'
try{
if(!window.L)await new Promise((ok,no)=>{
let style=document.createElement('link');style.rel='stylesheet';style.href='https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';document.head.append(style)
let script=document.createElement('script');script.src='https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';script.onload=ok;script.onerror=no;document.head.append(script);setTimeout(no,12000)})
$('relief').hidden=false
map=L.map('relief',{scrollWheelZoom:false,preferCanvas:true}).setView([-21.075,55.51],11)
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:18,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).on('tileerror',()=>{$('tileMsg').textContent='Fond de carte partiellement indisponible. Utilise la liste des secteurs.'}).addTo(map)
points=spots.map(([label,lat,lon],i)=>L.circleMarker([lat,lon],{radius:9,color:'white',weight:3,fillOpacity:1,fillColor:'#103b35'}).bindTooltip(label).on('click',()=>{picker.value=i;select()}).addTo(map))
map.fitBounds(spots.map(x=>x.slice(1,3)),{padding:[24,24]});select();b.hidden=true
}catch{b.disabled=false;b.textContent='Réessayer la carte';$('tileMsg').textContent='Carte indisponible. Les fiches restent accessibles.'}}
$('forecast').onclick=async()=>{
request?.abort();let controller=request=new AbortController()
let [,lat,lon]=spots[+picker.value];status.textContent='Chargement des prévisions…'
const timeout=setTimeout(()=>controller.abort(),10000)
try{
const r=await fetch('https://api.open-meteo.com/v1/forecast?latitude='+lat+'&longitude='+lon+'&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_gusts_10m_max&timezone=Indian%2FReunion&forecast_days=3',{signal:controller.signal,cache:'no-store'})
if(!r.ok)throw Error()
const d=(await r.json()).daily;if(request!==controller||controller.signal.aborted)return
const val=(v,unit)=>Number.isFinite(v)?Math.round(v)+unit:'—'
const rows=d.time.map((day,i)=>{const p=document.createElement('p');p.textContent=new Date(day+'T12:00:00+04:00').toLocaleDateString('fr-FR',{timeZone:'Indian/Reunion',weekday:'short',day:'numeric',month:'short'})+' · '+val(d.temperature_2m_min[i],'°')+' à '+val(d.temperature_2m_max[i],' °C')+' · Pluie max. '+val(d.precipitation_probability_max[i],' %')+' · Rafales '+val(d.wind_gusts_10m_max[i],' km/h');return p})
status.replaceChildren(...rows)
}catch{if(request===controller)status.textContent='Prévisions indisponibles. Consulte Météo-France Réunion.'}finally{clearTimeout(timeout)}}
let install
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();install=e;$('install').hidden=false})
$('install').onclick=async()=>{if(install){await install.prompt();install=null;$('install').hidden=true}}
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{$('cacheState').textContent='Accueil enregistré pour la consultation hors ligne. Les informations peuvent dater de la dernière visite. Carte, météo et services externes nécessitent une connexion.'}).catch(()=>{})
})()
