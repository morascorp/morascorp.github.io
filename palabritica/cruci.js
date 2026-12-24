// Crucigrama con letras en rueda
{
const $=i=>document.getElementById(i);
const lee=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},guarda=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const mezcla=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
// Guardado: nivel actual, nivel más alto abierto, y por nivel las palabras halladas (h), letras reveladas (r) y palabras extra (x)
let G=lee('vara-cruci',{niv:0,max:0,d:{}}),V,E,orden,sel=[],arr=false,dedo=null;
const llave=(x,y)=>x+','+y,celdas=p=>[...p[0]].map((_,i)=>llave(p[1]+(p[3]?0:i),p[2]+(p[3]?i:0)));
const salva=()=>guarda('vara-cruci',G),hecho=()=>E.h.length===V.p.length;
const di=(t,s='')=>{$('cmsg').textContent=t;$('cdet').textContent=s};
const tablero=(nuevas=[])=>{const m={},ver=new Set(E.r);for(const p of V.p){celdas(p).forEach((k,i)=>{m[k]=p[0][i]});if(E.h.includes(p[0]))celdas(p).forEach(k=>ver.add(k))}
const t=$('ctab');t.style.setProperty('--c',V.c);t.style.setProperty('--r',V.f);t.innerHTML=Object.entries(m).map(([k,l],j)=>{const [x,y]=k.split(',').map(Number);return `<div class="h" style="grid-area:${y+1}/${x+1}">${ver.has(k)?`<div class="f ${nuevas.includes(k)?'nueva':''}" style="background-position:${-j*97%800}px ${-j*53%430}px">${l}</div>`:''}</div>`}).join('')};
const punto=i=>{const a=i/orden.length*2*Math.PI-Math.PI/2;return[50+34*Math.cos(a),50+34*Math.sin(a)]};
const rueda=()=>{$('rueda').querySelectorAll('button').forEach(b=>b.remove());orden.forEach((l,i)=>{const [x,y]=punto(i);$('rueda').insertAdjacentHTML('beforeend',`<button data-i="${i}" style="left:${x}%;top:${y}%">${l}</button>`)});marca()};
const marca=()=>{$('rueda').querySelectorAll('button').forEach(b=>b.classList.toggle('on',sel.includes(+b.dataset.i)));const w=sel.map(i=>orden[i]).join('');$('cpal').textContent=w;$('cpal').classList.toggle('hay',!!w);
const q=sel.map(punto);if(arr&&dedo)q.push(dedo);$('hilo').innerHTML=q.length>1?`<polyline points="${q.map(p=>p.join(',')).join(' ')}"/>`:'';$('cprueba').disabled=$('cborra').disabled=!sel.length};
const cierre=()=>{$('ctab').parentNode.classList.toggle('fin',hecho());const u=G.niv===NIVELES.length-1;$('csig').hidden=!hecho()||u;$('cpista').hidden=$('cpista2').hidden=hecho();const t=PALABRAS.find(q=>q[0]===V.l);if(hecho())di(u?'¡Terminó todos los niveles!':'¡Qué carga! Nivel completo.',t?`En tico, ${t[1]}: ${t[3]}`:'')};
const niveles=()=>{$('cniv').innerHTML=NIVELES.map((_,i)=>`<button data-l="${i}" aria-pressed="${i===G.niv}" ${i>G.max?'disabled':''} aria-label="Nivel ${i+1}">${i+1}</button>`).join('');$('ctit').textContent=`Nivel ${G.niv+1}`;$('cnum').textContent=`Nivel ${G.niv+1} de ${NIVELES.length}`;$('cant').disabled=!G.niv;$('cseg').disabled=G.niv>=Math.min(G.max,NIVELES.length-1);$('cextra').textContent=E.x.length?`Palabras extra: ${E.x.join(', ').toLowerCase()}.`:'También cuentan como extra las palabras válidas que no están en el tablero.'};
const abre=i=>{G.niv=i;V=NIVELES[i];E=G.d[i]??={h:[],r:[],x:[]};
// Si el nivel cambió desde la última vez, se olvida lo que ya no existe
const C=new Set(V.p.flatMap(celdas));E.h=E.h.filter(w=>V.p.some(p=>p[0]===w));E.r=E.r.filter(k=>C.has(k));orden=mezcla(V.l);sel=[];salva();tablero();rueda();niveles();const f=V.p.length-E.h.length;di(!i&&!E.h.length?`Una las letras: hay ${f} palabras.`:f===1?'Falta 1 palabra.':`${f} palabras por encontrar.`);cierre()};
const prueba=()=>{const w=sel.map(i=>orden[i]).join('');sel=[];dedo=null;marca();if(w.length<3)return w&&di('Las palabras son de 3 letras o más.');
const p=V.p.find(p=>p[0]===w);if(p){if(E.h.includes(w))return di('Esa ya está en el tablero.');if(!E.h.length)avisa('Empezó',{juego:'crucigrama',nivel:G.niv+1});E.h.push(w);const c=celdas(p);
// Una palabra puede completarse sola con las letras de las otras
const ver=new Set(E.r);V.p.forEach(q=>E.h.includes(q[0])&&celdas(q).forEach(k=>ver.add(k)));V.p.forEach(q=>{if(!E.h.includes(q[0])&&celdas(q).every(k=>ver.has(k)))E.h.push(q[0])});
if(hecho())G.max=Math.max(G.max,Math.min(G.niv+1,NIVELES.length-1));salva();if(hecho())avisa('Terminó crucigrama',{nivel:G.niv+1});tablero(c);const t=PALABRAS.find(q=>q[0]===w),f=V.p.length-E.h.length;di(f===1?'¡Bien! Falta 1.':`¡Bien! Faltan ${f}.`,t?`En tico, ${t[1]}: ${t[3]}`:'');niveles();cierre();return}
if(V.x.split(' ').includes(w)){if(E.x.includes(w))return di('Esa extra ya la tiene.');E.x.push(w);salva();niveles();return di(`${w}: válida, pero no está en el tablero.`)}
di(`${w} no está.`)};
const R=$('rueda'),lugar=e=>{const r=R.getBoundingClientRect();return[(e.clientX-r.left)/r.width*100,(e.clientY-r.top)/r.height*100]};
const cerca=([x,y])=>orden.findIndex((_,i)=>{const p=punto(i);return Math.hypot(p[0]-x,p[1]-y)<11});
let inicio=0,movio=false;
R.onpointerdown=e=>{const i=cerca(lugar(e));if(i<0||hecho())return;e.preventDefault();R.setPointerCapture(e.pointerId);arr=true;movio=false;inicio=i;if(sel.at(-1)===i)sel.pop();else if(!sel.includes(i))sel.push(i);dedo=null;marca()};
R.onpointermove=e=>{if(!arr)return;dedo=lugar(e);const i=cerca(dedo);if(i>=0&&i!==inicio&&!movio){movio=true;sel=[inicio]}if(movio&&i>=0){if(sel.at(-2)===i)sel.pop();else if(!sel.includes(i))sel.push(i)}marca()};
R.onpointerup=()=>{if(!arr)return;arr=false;dedo=null;movio?prueba():marca()};R.onpointercancel=()=>{arr=false;sel=[];dedo=null;marca()};
// Con teclado sobre la rueda: Enter o espacio escogen la letra enfocada
R.addEventListener('click',e=>{if(e.detail===0&&e.target.dataset.i&&!hecho()){const i=+e.target.dataset.i;if(!sel.includes(i))sel.push(i);marca()}});
$('cprueba').onclick=prueba;$('cborra').onclick=()=>{sel.pop();marca()};$('cmezcla').onclick=()=>{orden=mezcla(orden);sel=[];rueda()};
$('cpista').onclick=$('cpista2').onclick=()=>{$('chojan').classList.remove('abierta');const ver=new Set(E.r);V.p.forEach(p=>E.h.includes(p[0])&&celdas(p).forEach(k=>ver.add(k)));const p=V.p.find(p=>!E.h.includes(p[0]));if(!p)return;const k=celdas(p).find(k=>!ver.has(k));E.r.push(k);ver.add(k);V.p.forEach(q=>{if(!E.h.includes(q[0])&&celdas(q).every(k=>ver.has(k)))E.h.push(q[0])});
if(hecho())G.max=Math.max(G.max,Math.min(G.niv+1,NIVELES.length-1));salva();tablero([k]);niveles();const f=V.p.length-E.h.length;di(f===1?'Falta 1.':`Faltan ${f}.`);cierre()};
const hoja=a=>{$('chojan').classList.toggle('abierta',a);$('cnum').setAttribute('aria-expanded',a);if(a)$('ccierra').focus({preventScroll:true})};
$('cnum').onclick=e=>{e.stopPropagation();hoja(true)};$('ccierra').onclick=()=>{hoja(false);$('cnum').focus()};
document.addEventListener('click',e=>{if($('chojan').classList.contains('abierta')&&!$('chojan').contains(e.target))hoja(false)});
$('cniv').onclick=e=>{const b=e.target.closest('[data-l]');if(b){e.stopPropagation();abre(+b.dataset.l);hoja(false)}};$('cant').onclick=()=>abre(G.niv-1);$('cseg').onclick=()=>abre(G.niv+1);$('csig').onclick=()=>{abre(G.niv+1);scrollTo(0,0)};
addEventListener('keydown',e=>{if($('chojan').classList.contains('abierta')){if(e.key==='Escape')hoja(false);return}if($('dfondo').open||$('p-crucigrama').hidden||e.ctrlKey||e.metaKey||e.altKey||hecho())return;if(e.key==='Backspace'){e.preventDefault();sel.pop();marca();return}if(e.key==='Enter'){if(sel.length){e.preventDefault();prueba()}return}
const k=e.key.toUpperCase();if(k.length!==1)return;const l=k==='Ñ'?k:k.normalize('NFD')[0],i=orden.findIndex((o,i)=>o===l&&!sel.includes(i));if(i>=0){sel.push(i);marca()}});
abre(Math.min(G.niv,NIVELES.length-1));
}
