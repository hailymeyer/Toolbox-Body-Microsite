// The layout builder: controls, box picker, and what is sent to the 3D stage.
import * as L from './layout.js';
import {SYSTEMS} from './catalog.js';
import {sideView,openingView,cabView,thumb,esc} from './side2d.js';
const $=i=>document.getElementById(i),{cfg,BODY,BAYS,SIDES,TRUCKS}=L,r1=v=>+v.toFixed(1);
const mouse=matchMedia('(hover:hover) and (pointer:fine)').matches,Tap=mouse?'Click':'Tap';
let area='comp',side='street',sel=0,mode='3d',stage=null,st={},touched=false;

/* ---- start: a shared link, then the last layout on this device, then an example ---- */
let q=L.fromHash(location.hash);if(!q){const s=L.load();if(s)q=L.fromHash(s)}
if(!q){for(const s in SIDES){L.fillSide(s,'Milwaukee Packout');L.fillCab(s,'Milwaukee Packout')}}else touched=true;
if(q&&q.area=='cab'){area='cab';sel='lower'}if(q&&q.side=='curb')side='curb';
window.cfgAPI={cfg,items:L.items,wid:L.wid,used:L.used,qty:L.qty,bw:L.bw,bays:BAYS,cabQty:L.cabQty};
const sysNow=()=>{for(const s in SIDES)for(const p of [...cfg[s],...Object.values(cfg.cab[s])]){const b=L.items(p)[0];if(b)return b.sys}return SYSTEMS[0].name};

/* ---- fixed controls ---- */
$('trucksel').innerHTML=Object.entries(TRUCKS).map(([k,t])=>`<label><img src="img/truck-${k}.webp" alt="" width="1175" height="464" loading="lazy">${t.name}<input type="radio" name="truck" value="${k}"${cfg.truck==k?' checked':''}></label>`).join('');
$('trucksel').onchange=e=>{cfg.truck=e.target.value;change()};
$('system').innerHTML=SYSTEMS.map(s=>`<option>${esc(s.name)}</option>`).join('');$('system').value=sysNow();
$('fill').onclick=()=>{const v=$('system').value,had=touched;for(const s in SIDES){L.fillSide(s,v);L.fillCab(s,v)}sel=area=='cab'?'lower':0;change();say(`Filled with ${v}. Change any stack below.`)};
document.querySelector('.areas').onclick=e=>{const t=e.target.closest('[data-area]');if(t)setArea(t.dataset.area)};
document.querySelector('.areas').onkeydown=e=>{if(e.key=='ArrowRight'||e.key=='ArrowLeft'){setArea(area=='comp'?'cab':'comp');$('tab-'+area).focus()}};
document.querySelector('.mode').onclick=e=>{const m=e.target.closest('[data-mode]')?.dataset.mode;if(m&&m!=mode)setMode(m)};

function setArea(a,s=side){area=a;side=s;sel=a=='cab'?'lower':0;for(const k of ['comp','cab']){const t=$('tab-'+k),on=k==a;t.setAttribute('aria-selected',on);t.tabIndex=on?0:-1}$('area').setAttribute('aria-labelledby','tab-'+a);draw();frame()}
/* aim the 3D view at the area being filled and open its doors */
function frame(){if(!stage)return;stage.closeAll();if(area=='cab')stage.cab(side,true);else stage.top(side,true);stage.view(area+':'+side)}
function setMode(m){mode=m;for(const b of document.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',b.dataset.mode==m);$('stage').style.visibility=m=='3d'?'':'hidden';$('flat').hidden=m=='3d';tools();draw()}

/* ---- the panel for one area and side ---- */
const where=()=>area=='cab'?{area,side,bay:sel}:{area,side,i:sel};
function draw(keep){const f=keep||document.activeElement?.dataset?.k,cab=area=='cab',p=L.stackAt(where())||[],o=L.items(p),room=cab?BAYS[sel].h-L.hgt(p):BODY.CH-L.hgt(p),more=L.choices(where()).length;
  const title=cab?BAYS[sel].name:`Position ${sel+1}`,w=cab?0:L.used(side);
  $('area').innerHTML=`<div class="sides"><div class="seg" role="group" aria-label="Side of the truck">${Object.entries(SIDES).map(([k,n])=>`<button type="button" data-k="s-${k}" data-side="${k}" aria-pressed="${side==k}">${n}</button>`).join('')}</div><button class="link" type="button" data-k="same" data-act="same">Copy to ${side=='street'?'curb':'street'} side</button></div>
   ${cab?cabView(side,sel):openingView(side,sel)}
   ${cab?`<p class="note" style="margin:0">Cab shelf space is estimated from photos of the shelving. Your distributor can confirm it for your truck.</p>`:`<div class="meter"><span>${r1(w)} of ${BODY.CW} in. of width used. ${BODY.CH} in. tall, ${BODY.DP} in. deep.</span><i><b style="width:${Math.min(100,w/BODY.CW*100)}%"></b></i></div>`}
   <div class="stack"><div class="sh"><h2>${title}</h2>${!cab&&o.length?'<button class="link" type="button" data-k="take" data-act="take" hidden></button>':''}</div>${o.length?`<ol>${[...p.keys()].reverse().map(j=>{const b=L.get(p[j]);if(!b)return'';const n=cab?L.cabQty(b,BAYS[sel]):L.qty(b);return `<li>${thumb(b,24,18)}<div><strong>${esc(b.n)}${n>1?' (pair)':''}</strong><span>${esc(b.sys)}<br>${b.w} W × ${b.d} D × ${b.h} H in.</span></div><button class="x" type="button" data-k="x${j}" data-act="rm" data-j="${j}" aria-label="Remove ${esc(b.n)}">×</button></li>`}).join('')}</ol><p>${more?`${r1(room)} in. of height left.`:`Nothing else in this system fits on top. ${r1(room)} in. of height is left.`}</p>`:`<p>${cab?'Empty. This space takes boxes up to '+BAYS[sel].w+' in. wide and '+BAYS[sel].h+' in. tall.':'Empty.'}</p>`}
   ${more?`<button class="btn line" type="button" data-k="add" data-act="add">${o.length?'Add a box on top':'Add a box'}</button>`:''}</div>
   <div class="sides">${cab?'<span></span>':L.canAddPosition(side)?'<button class="link" type="button" data-k="pos" data-act="pos">Add a position</button>':'<span></span>'}<button class="link" type="button" data-k="clr" data-act="clear">Clear this side</button></div>`;
  summary();takeText();if(mode=='2d')$('flat').innerHTML=cab?cabView(side,sel):sideView(side);
  if(f)$('area').querySelector(`[data-k="${f}"]`)?.focus({preventScroll:true})}
function summary(){const t=L.tally(),n=t.reduce((a,x)=>a+x.n,0);
  $('sum').innerHTML=`<h2>Your layout: ${n} box${n==1?'':'es'} on a ${esc(TRUCKS[cfg.truck].name)}</h2>${n?`<ul class="sumlist">${t.map(({b,n})=>`<li><b>${n}×</b><div><strong>${esc(b.n)}</strong><span>${esc(b.sys)}, model ${b.ds?`<a href="${esc(b.ds)}" target="_blank" rel="noopener">${esc(b.m)}</a>`:esc(b.m)}</span></div></li>`).join('')}</ul>`:'<p>Add boxes to see them listed here.</p>'}
   <div class="go"><a class="btn" href="https://www.knapheide.com/request-a-consult">Request a consultation</a><button class="btn line" type="button" id="copy">Copy layout link</button><button class="btn line" type="button" id="print">Print layout</button></div>
   <p class="note">Paste your layout link into the request so we can see what you need to carry. Check loaded weight against your truck's payload rating.</p>`;
  $('copy').onclick=copy;$('print').onclick=()=>{sheet();window.print()}}
$('area').onclick=e=>{const g=e.target.closest('.pos'),b=e.target.closest('button');
  if(g){const k=g.dataset.bay||+g.dataset.i,again=k===sel;sel=k;draw();$('area').querySelector(g.dataset.bay?`.pos[data-bay="${k}"]`:`.pos[data-i="${k}"]`)?.focus({preventScroll:true});if(again||!L.stackAt(where()).length)openPick();return}
  if(!b)return;if(b.dataset.side){if(b.dataset.side!=side)setArea(area,b.dataset.side);return}
  const a=b.dataset.act,o=side=='street'?'curb':'street';
  if(a=='add')openPick();
  if(a=='take')stage?.take(side,sel);
  if(a=='rm'){L.stackAt(where()).splice(+b.dataset.j,1);change('add')}
  if(a=='same'){if(area=='cab')cfg.cab[o]=structuredClone(cfg.cab[side]);else cfg[o]=structuredClone(cfg[side]);change();say(`${SIDES[o]} now matches.`)}
  if(a=='clear'){if(area=='cab')cfg.cab[side]={lower:[],upper:[]};else cfg[side]=[[],[],[],[]];sel=area=='cab'?'lower':0;change()}
  if(a=='pos'){cfg[side].push([]);sel=cfg[side].length-1;change();openPick()}};
$('area').onkeydown=e=>{const g=e.target.closest?.('.pos');if(g&&(e.key=='Enter'||e.key==' ')){e.preventDefault();g.dispatchEvent(new MouseEvent('click',{bubbles:true}))}};
$('flat').onclick=e=>{const g=e.target.closest('.slot,.pos');if(!g)return;sel=g.dataset.bay||+g.dataset.i;draw();if(!L.stackAt(where()).length)openPick()};
function change(focus){touched=true;if(area=='comp'){while(cfg[side].length>4&&!cfg[side][cfg[side].length-1].length&&sel<cfg[side].length-1)cfg[side].pop();sel=Math.min(sel,cfg[side].length-1)}
  L.save();try{history.replaceState(null,'','#'+L.toHash())}catch{}draw(focus);stage?.update()}

/* ---- box picker ---- */
let fs='',ft='';
function openPick(){fs=L.items(L.stackAt(where()))[0]?.sys||$('system').value;ft='';pickList();const d=$('pick');if(!d.open)d.showModal();d.querySelector('.box')?.focus()}
function pickList(){const w=where(),all=L.choices(w),cab=area=='cab',p=L.stackAt(w),lock=L.items(p)[0],sys=[...new Set(all.map(b=>b.sys))];if(fs&&!sys.includes(fs))fs=lock?'':sys[0]||'';
  const list=all.filter(b=>(!fs||b.sys==fs)&&(!ft||b.t==ft)).sort((a,b)=>b.h-a.h),room=r1((cab?BAYS[sel].h:BODY.CH)-L.hgt(p));
  $('pick').innerHTML=`<div class="dh"><h2 id="pickh">Add to ${cab?BAYS[sel].name.toLowerCase():'position '+(sel+1)}, ${SIDES[side].toLowerCase()}</h2><button type="button" data-close aria-label="Close">×</button></div>
   <div class="df"><select id="fs" aria-label="Box system">${sys.length>1?'<option value="">All systems that fit</option>':''}${sys.map(s=>`<option${s==fs?' selected':''}>${esc(s)}</option>`).join('')}</select><select id="ft" aria-label="Kind of box"><option value="">All kinds</option>${Object.entries(L.TYPES).map(([k,n])=>`<option value="${k}"${k==ft?' selected':''}>${n}</option>`).join('')}</select><p>Showing boxes that fit the ${room} in. of height left.${lock?' Stacks stay in one system so the boxes lock together.':''}</p></div>
   <div class="dg">${list.length?list.map(b=>`<button class="box" type="button" data-m="${esc(b.m)}">${thumb(b)}<strong>${esc(b.n)}</strong>${fs?'':esc(b.sys)+'<br>'}${b.w} W × ${b.d} D × ${b.h} H in.${(cab?L.cabQty(b,BAYS[sel]):L.qty(b))>1?'<br>Adds a side-by-side pair':''}</button>`).join(''):'<p>No boxes of this kind fit here. Try another kind or system.</p>'}</div>`;
  $('fs').onchange=e=>{fs=e.target.value;pickList();$('fs').focus()};$('ft').onchange=e=>{ft=e.target.value;pickList();$('ft').focus()}}
$('pick').onclick=e=>{const d=$('pick'),b=e.target.closest('[data-m]');if(b){const p=L.stackAt(where());p.push(b.dataset.m);L.sortStack(p);d.close();change('add');return}if(e.target==d||e.target.closest('[data-close]'))d.close()};

/* ---- link, print, messages ---- */
let tt;function say(t){$('toast').textContent=t;$('toast').classList.add('on');clearTimeout(tt);tt=setTimeout(()=>$('toast').classList.remove('on'),3200)}
async function copy(){const u=location.origin+location.pathname+'#'+L.toHash();try{await navigator.clipboard.writeText(u);say('Layout link copied.')}catch{const i=document.createElement('input');i.value=u;$('copy').after(i);i.select();say('Press copy to take the link.')}}
function sheet(){const t=L.tally();$('sheet').innerHTML=`<h1>Modular storage layout</h1><p>${esc(TRUCKS[cfg.truck].name)}, single rear wheel. Expanded horizontal compartment ${BODY.CW} W × ${BODY.CH} H × ${BODY.DP} D in. on each side.</p>${Object.entries(SIDES).map(([s,n])=>`<h2>${n} compartment</h2>${openingView(s)}`).join('')}<div class="cabs">${Object.entries(SIDES).map(([s,n])=>`<div><h2>Cab shelving, ${n.toLowerCase()}</h2>${cabView(s)}</div>`).join('')}</div>
  <h2>Boxes</h2><table><tr><th>Count</th><th>Box</th><th>System</th><th>Model</th><th>W × D × H, in.</th></tr>${t.map(({b,n})=>`<tr><td>${n}</td><td>${esc(b.n)}</td><td>${esc(b.sys)}</td><td>${esc(b.m)}</td><td>${b.w} × ${b.d} × ${b.h}</td></tr>`).join('')}</table><p>Cab shelf space is estimated. Confirm sizes and payload with your Knapheide distributor.</p>`}
addEventListener('beforeprint',sheet);

/* ---- 3D stage ---- */
function tools(){const b=[],cab=area=='cab',open=cab?st.cab:st[side],close=st.view&&st.view!='overview';
  if(mode=='3d'&&stage){if(st.out)b.push(['back','Put boxes back']);b.push(['doors',open?'Close doors':'Open doors']);if(!st.out||innerWidth>560)b.push(['view',st.view==area+':'+side?'Whole truck':'Close-up'])}
  const f=document.activeElement?.dataset?.t;$('tools').innerHTML=b.map(([k,n])=>`<button class="tool" type="button" data-t="${k}">${n}</button>`).join('');if(f)$('tools').querySelector(`[data-t="${f}"]`)?.focus();
  $('tip').textContent=mode=='2d'?`${Tap} a space to change its boxes.`:!stage?'':st.loading||`Drag to turn the truck. ${mouse?'Scroll':'Pinch'} to zoom.`;quiet();takeText();pins()}
/* the hint steps aside once the truck has been handled, unless it reports something */
let handled=false;function quiet(){$('tip').classList.toggle('quiet',handled&&!st.loading&&mode=='3d')}
$('stage').addEventListener('pointerdown',()=>{handled=true;quiet()});setTimeout(()=>{handled=true;quiet()},14000);
/* the button beside a position does the same as tapping its boxes on the truck */
function takeText(){const b=$('area').querySelector('[data-act=take]');if(!b)return;const h=mode=='3d'&&stage?stage.holds(side,sel):'',out=st.out==side&&st.outAt==sel;b.hidden=!h;b.textContent=h=='drawers'?out?'Close drawers':'Open drawers':out?'Put boxes back':'Slide boxes out'}

/* ---- tips on the truck: one at a time, pointing at what can be tapped. Each goes away once it has been done ---- */
let seen={},tipId='',watching=false;try{seen=JSON.parse(localStorage.getItem('kmts-tips'))||{}}catch{}
const keep=()=>{try{localStorage.setItem('kmts-tips',JSON.stringify(seen))}catch{}};
function nextTip(){if(mode!='3d'||!stage||!st.ready||st.loading||seen.off||$('pick').open)return null;
  if(area=='cab')return !seen.bay&&st.cab&&Object.values(cfg.cab[side]).some(p=>p.length)?['bay',()=>`${Tap} the boxes to change them`]:!seen.cab?['cab',()=>`${Tap} the door to ${st.cab?'close':'open'} it`]:null;
  if(!st.top[side])return seen.door&&seen.out?null:['top',()=>`${Tap} the door to open it`];
  if(st.out==side)return seen.back?null:['back',k=>k=='drawers'?`${Tap} again to close the drawers`:`${Tap} again to put the boxes back`];
  if(!seen.out&&L.used(side))return ['stack',k=>k=='drawers'?`${Tap} to open the drawers`:`${Tap} a stack to slide the boxes out`];
  return seen.door?null:['door',()=>`${Tap} any door to open or close it`]}
function pins(){const n=nextTip();$('tips').hidden=mode!='3d'||!stage||!st.ready||!!n;if(!n){tipId='';$('pin').hidden=true;return}
  if(!watching){watching=true;requestAnimationFrame(follow)}}
function follow(){const n=nextTip(),p=$('pin');if(!n){watching=false;tipId='';p.hidden=true;return}
  const a=stage.anchor(n[0],side),W=$('stage').clientWidth,H=$('stage').clientHeight,ok=a&&a.on&&a.x>14&&a.x<W-14&&a.y>70&&a.y<H-20;p.hidden=!ok;
  if(ok){const id=n[0]+side+a.kind+st.cab;if(id!=tipId){tipId=id;$('pint').textContent=n[1](a.kind)}
    const l=p.firstElementChild,w=l.offsetWidth/2+10,below=a.y<l.offsetHeight+34+64;p.classList.toggle('below',below);p.style.transform=`translate(${a.x.toFixed(1)}px,${a.y.toFixed(1)}px)`;l.style.setProperty('--dx',(Math.max(w,Math.min(W-w,a.x))-a.x).toFixed(1)+'px')}
  requestAnimationFrame(follow)}
$('pinx').onclick=()=>{seen={off:1};keep();pins();$('tips').focus({preventScroll:true})};
$('tips').onclick=()=>{seen={};keep();if(st.view!=area+':'+side||!(area=='cab'?st.cab:st.top[side]))frame();pins()};
const did=k=>{seen[k]=1;keep();pins()};
/* the label that follows a mouse */
const SAY={boxes:['Slide boxes out','Put boxes back'],drawers:['Open drawers','Close drawers'],door:['Open door','Close door'],gate:['Open tailgate','Close tailgate'],fuel:['Open fuel door','Close fuel door'],bay:['Change these boxes']};
function hover(t,x,y){const h=$('hov');h.hidden=!t;if(!t)return;h.textContent=SAY[t.what][t.on?1:0];const W=$('stage').clientWidth;h.style.transform=`translate(${Math.min(x+16,W-h.offsetWidth-8)}px,${y+20}px)`;
  if(!$('pin').hidden){const a=h.getBoundingClientRect(),b=$('pin').firstElementChild.getBoundingClientRect();if(a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top)h.hidden=true}}
$('tools').onclick=e=>{const k=e.target.closest('[data-t]')?.dataset.t;if(!k)return;
  if(k=='back')stage.putBack();if(k=='view')st.view==area+':'+side?stage.view('overview'):frame();
  if(k=='doors'){const on=!(area=='cab'?st.cab:st[side]);if(area=='cab')stage.cab(side,on);else stage.top(side,on)}};
draw();setArea(area,side);
const webgl=()=>{try{return !!document.createElement('canvas').getContext('webgl2')}catch{return false}};
if(webgl())import('./stage.js').then(m=>{stage=m.stage;stage.listen(s=>{st=s;tools()});stage.onAct(did);stage.onHover(hover);stage.onBay(b=>{if(area!='cab'||side!=b.side){area='cab';side=b.side}setSel(b.bay);$('area').querySelector('.stack').scrollIntoView({block:'nearest',behavior:'smooth'})});stage.start(area+':'+side);frame()}).catch(()=>flatOnly('The 3D view did not load. The side view still works.'));
else flatOnly('This browser cannot show the 3D view, so here is the side view.');
function setSel(k){sel=k;for(const n of ['comp','cab']){const t=$('tab-'+n),on=n==area;t.setAttribute('aria-selected',on);t.tabIndex=on?0:-1}draw()}
function flatOnly(t){$('stagemsg')?.remove();document.querySelector('.mode').hidden=true;setMode('2d');say(t)}
