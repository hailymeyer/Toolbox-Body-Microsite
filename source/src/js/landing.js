// Landing page: the box wall that shows what each compartment depth holds, and the starting points by system.
import {SYSTEMS} from './catalog.js';
import {DOOR} from './layout.js';
const $=i=>document.getElementById(i),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const all=SYSTEMS.flatMap((s,si)=>s.items.map(b=>({...b,si,sys:s.name}))),fits=(b,d)=>b.d<=d-DOOR+1e-6;
let depth=14.5,shown=0,timer,raf;
/* the pictures load once the wall is close to view */
async function draw(){const {pic}=await import('./side2d.js'),L=await import('./layout.js');
  $('wall').innerHTML=all.map(b=>`<svg viewBox="0 0 ${b.w} ${b.h}" style="--w:${b.w}" data-d="${b.d}" overflow="visible">${pic(b,0,0)}</svg>`).join('');set(depth,true);
  $('systems').innerHTML=SYSTEMS.map((s,si)=>{L.fillSide('curb',s.name);const p=L.items([...L.cfg.curb].sort((a,b)=>b.length-a.length||L.hgt(b)-L.hgt(a))[0]),W=26,H=18.4;let up=.2,g='';for(const b of p){up+=b.h;const n=L.qty(b);for(let q=0;q<n;q++)g+=pic(b,(W-n*b.w)/2+q*b.w,H-up)}
    return `<li><a href="build.html#system=${encodeURIComponent(s.name)}"><svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${g}</svg><strong>${s.name}</strong><span>${s.items.length} boxes</span></a></li>`}).join('');L.clearAll()}
function set(d,now){depth=d;for(const b of document.querySelectorAll('[data-depth]'))b.setAttribute('aria-pressed',+b.dataset.depth==d);
  for(const s of $('wall').children)s.classList.toggle('no',!fits({d:+s.dataset.d},d));const n=all.filter(b=>fits(b,d)).length;$('fitsof').textContent=`of ${all.length} boxes fit`;if(!now)$('fitsay').textContent=`${n} of ${all.length} boxes fit a compartment ${d} inches deep.`;
  cancelAnimationFrame(raf);if(now||reduce){shown=n;$('fits').textContent=n;return}
  const a=shown,t0=performance.now(),step=t=>{const k=Math.min(1,(t-t0)/600);shown=Math.round(a+(n-a)*k*(2-k));$('fits').textContent=shown;if(k<1)raf=requestAnimationFrame(step)};raf=requestAnimationFrame(step)}
document.querySelector('.dial .seg').onclick=e=>{const b=e.target.closest('[data-depth]');if(b){clearTimeout(timer);timer=-1;set(+b.dataset.depth)}};
let ready=null;new IntersectionObserver((e,o)=>{if(e.some(x=>x.isIntersecting)){o.disconnect();ready=draw()}},{rootMargin:'700px'}).observe($('wall'));
/* once, when the wall is first seen: from the standard depth to the expanded one */
new IntersectionObserver(async(e,o)=>{if(!e.some(x=>x.isIntersecting))return;o.disconnect();await ready;if(!timer)timer=setTimeout(()=>{if(depth==14.5)set(20)},reduce?0:1800)},{threshold:.9}).observe(document.querySelector('.dial'));
