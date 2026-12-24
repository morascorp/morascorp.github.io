// Sopa de letras: se arma sola con ocho palabras del tema escogido
{
const $=i=>document.getElementById(i),T=10,CUANTAS=8,DIR=[[1,0],[0,1],[1,1],[1,-1]],COL=['#f2c230','#7cc46a','#f08a6a','#6fb7e0','#e89ac0','#b9a0e6','#e8a94a','#5cc4b0'];
const lee=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},guarda=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const az=a=>a[Math.random()*a.length|0],mezcla=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
let S,desde=null,hasta=null,arrastra=false;

const veces=(c,w)=>{let n=0;for(let y=0;y<T;y++)for(let x=0;x<T;x++)for(const [a,b] of [...DIR,...DIR.map(([a,b])=>[-a,-b])]){const fx=x+a*(w.length-1),fy=y+b*(w.length-1);if(fx<0||fy<0||fx>=T||fy>=T)continue;let i=0;while(i<w.length&&c[(y+b*i)*T+x+a*i]===w[i])i++;if(i===w.length)n++}return n};
const arma=tema=>{for(;;){const usadas=lee('vara-sopa-usadas',{})[tema]||[],todas=TEMAS[tema][1],libres=todas.filter(w=>!usadas.includes(w));
const elige=[];for(const w of [...mezcla(libres),...mezcla(usadas)])if(elige.length<CUANTAS&&todas.includes(w)&&!elige.some(e=>e.includes(w)||w.includes(e)))elige.push(w);
const c=Array(T*T).fill(''),pal=[];
for(const w of elige.sort((a,b)=>b.length-a.length)){for(let k=0;k<300;k++){const [a,b]=az(DIR),x=Math.random()*T|0,y=Math.random()*T|0,fx=x+a*(w.length-1),fy=y+b*(w.length-1);if(fx>=T||fy>=T||fy<0)continue;
if([...w].some((l,i)=>{const q=c[(y+b*i)*T+x+a*i];return q&&q!==l}))continue;[...w].forEach((l,i)=>{c[(y+b*i)*T+x+a*i]=l});pal.push({w,a:y*T+x,b:fy*T+fx,ya:false});break}}
if(pal.length<CUANTAS)continue;const letras=elige.join('')+'AEIOLNRST';for(let i=0;i<T*T;i++)c[i]=c[i]||az(letras);
if(pal.some(p=>veces(c,p.w)!==1))continue;
const u=lee('vara-sopa-usadas',{}),nu=[...usadas,...elige.filter(w=>!usadas.includes(w))];u[tema]=nu.length>todas.length-CUANTAS?elige:nu;guarda('vara-sopa-usadas',u);return{tema,c,pal}}};

const linea=(a,b,col,cls='')=>{const m=i=>[(i%T)*10+5,(i/T|0)*10+5],[x1,y1]=m(a),[x2,y2]=m(b);return `<line class="${cls}" x1="${x1}" y1="${y1}" x2="${x2+.01}" y2="${y2}" stroke="${col}"/>`};
const raya=()=>{$('marcas').innerHTML=S.pal.map((p,i)=>p.ya?linea(p.a,p.b,COL[i]):'').join('')+(desde!==null?linea(desde,hasta??desde,'#c9b48c'):'')};
const nombre=w=>PALABRAS.find(p=>p[0]===w)?.[1]||w.toLowerCase();
const pinta=()=>{$('letras').innerHTML=S.c.map(l=>`<span>${l}</span>`).join('');$('lista').innerHTML=S.pal.map((p,i)=>`<li${p.ya?` class="ya" style="--c:${COL[i]}"`:''}>${p.w}</li>`).join('');
$('temas').innerHTML=TEMAS.map((t,i)=>`<button data-t="${i}" aria-pressed="${i===S.tema}">${t[0]}</button>`).join('');$('otras').className=S.pal.every(p=>p.ya)?'b':'b l';$('sotra').classList.toggle('lista',S.pal.every(p=>p.ya));$('stema').textContent=TEMAS[S.tema][0];raya()};
const di=(t,s='')=>{$('smsg').textContent=t;$('sdet').textContent=s};
const estado=()=>{const f=S.pal.filter(p=>!p.ya).length;di(f?(f===CUANTAS?`Pase el ${matchMedia('(pointer:coarse)').matches?'dedo':'mouse'} sobre cada palabra.`:`Faltan ${f}.`):'¡Tuanis, las encontró todas!')};
const nueva=t=>{S=arma(t);guarda('vara-sopa',S);desde=hasta=null;pinta();estado()};
// Lleva el dedo a la recta más cercana: horizontal, vertical o diagonal
const recta=(a,b)=>{const ax=a%T,ay=a/T|0,dx=b%T-ax,dy=(b/T|0)-ay;if(!dx&&!dy)return a;const o=Math.round(Math.atan2(dy,dx)/(Math.PI/4)),ux=Math.round(Math.cos(o*Math.PI/4)),uy=Math.round(Math.sin(o*Math.PI/4));let k=Math.max(Math.abs(dx),Math.abs(dy)),x,y;do{x=ax+ux*k;y=ay+uy*k;k--}while(x<0||y<0||x>=T||y>=T);return y*T+x};
const prueba=()=>{const p=S.pal.find(p=>!p.ya&&(p.a===desde&&p.b===hasta||p.a===hasta&&p.b===desde));desde=hasta=null;if(!p){raya();return false}p.ya=true;guarda('vara-sopa',S);pinta();const f=S.pal.filter(p=>!p.ya).length,s=PALABRAS.find(q=>q[0]===p.w),n=nombre(p.w);if(f===S.pal.length-1)avisa('Empezó',{juego:'sopa',tema:TEMAS[S.tema][0]});if(!f)avisa('Terminó sopa',{tema:TEMAS[S.tema][0]});
di(f?`${n[0].toUpperCase()+n.slice(1)}. ${f===1?'Falta 1':'Faltan '+f}.`:'¡Tuanis, las encontró todas!',S.tema===0&&s?`${s[1]}: ${s[3]}`:'');return true};
const celda=e=>{const r=$('sopa-t').getBoundingClientRect(),x=Math.floor((e.clientX-r.left)/r.width*T),y=Math.floor((e.clientY-r.top)/r.height*T);return Math.min(T-1,Math.max(0,y))*T+Math.min(T-1,Math.max(0,x))};
const t=$('sopa-t');
t.onpointerdown=e=>{e.preventDefault();t.setPointerCapture(e.pointerId);const c=celda(e);arrastra=true;
if(desde!==null&&c!==desde){hasta=recta(desde,c);if(prueba()){arrastra=false;return}}desde=c;hasta=c;raya()};
t.onpointermove=e=>{if(!arrastra)return;const h=recta(desde,celda(e));if(h!==hasta){hasta=h;raya()}};
// Un toque sin arrastrar deja marcada la primera letra; el segundo toque marca la última
t.onpointerup=()=>{if(!arrastra)return;arrastra=false;if(hasta!==desde)prueba()};t.onpointercancel=()=>{arrastra=false;desde=hasta=null;raya()};
$('temas').onclick=e=>{const b=e.target.closest('[data-t]');if(b&&+b.dataset.t!==S.tema)nueva(+b.dataset.t)};$('sotra').onclick=$('otras').onclick=()=>nueva(S.tema);
$('spista2').onclick=$('spista').onclick=()=>{const p=S.pal.find(p=>!p.ya);if(!p)return;desde=p.a;hasta=p.a;raya();di(`${p.w} empieza en la letra marcada.`)};
S=lee('vara-sopa',null);if(S&&TEMAS[S.tema]&&S.c?.length===T*T){pinta();estado()}else nueva(0);
}
