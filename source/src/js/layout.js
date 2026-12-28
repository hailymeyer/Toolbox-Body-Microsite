// What goes where: the storage areas, the fit rules, automatic fill, and links that carry a layout.
import {SYSTEMS} from './catalog.js';

/* Body dimensions, inches. DP is the compartment depth; the horizontal opening is CW x CH. */
/* depth lost to the door and its frame: a 14.5 in. deep compartment has about 12.75 in. clear with the door shut. Boxes are checked against the clear depth. */
export const DOOR=1.75;
export const BODY={L:97.25,H:44,BW:78,FL:38,FT:28,TG:12,WC:53.625,CW:93.5,CH:17.5,CT:3.625,DP:20,LB:1.5,LE:1.25,FW:28.75,FH:16.5,RW:18.75,RH:16.5,WW:38,WH:16};
/* Cab shelving, each side. w, h, d are the space for boxes; x0, x1, y, z place that space in the 3D cab.
   Estimated from Knapheide's photos and brochure, because no dimensions are published. Replace w, h and d with the engineering numbers. */
export const BAYS={
  lower:{name:'Lower bay',w:24,h:22.3,d:27.5,x0:80.4,x1:104.4,y:32.26,z:28.2},
  upper:{name:'Upper shelf',w:27,h:14.5,d:27.5,x0:80.6,x1:111.8,y:54.95,z:28.2}};
export const TRUCKS={ford:{name:'Ford F-250',cab:'2021 and newer crew cab'},gm:{name:'Silverado 2500 HD',cab:'2022 and newer crew cab'},ram:{name:'Ram 2500',cab:'2019 and newer crew cab'}};
export const SIDES={street:'Street side',curb:'Curb side'};
export const TYPES={box:'Tool boxes',drawer:'Drawer units',org:'Organizers'};

const EPS=1e-6,MAXPOS=5;
export const BOXES=[],BY=new Map();
SYSTEMS.forEach((s,i)=>s.items.forEach(x=>{const b={...x,sys:s.name,si:i};BOXES.push(b);BY.set(b.m,b)}));
export const get=m=>BY.get(m);
/* systems that stack and lock together */
const FAMILY={'DeWalt TSTAK':'tstak','Craftsman VersaStack':'tstak'};
export const fam=s=>FAMILY[s]||s;

/* ---- the layout: lists of model numbers, bottom box first ---- */
const blank=()=>({truck:'ford',street:[[],[],[],[]],curb:[[],[],[],[]],cab:{street:{lower:[],upper:[]},curb:{lower:[],upper:[]}}});
export const cfg={...blank(),dims:BODY};
export const items=p=>p.map(get).filter(Boolean);
export const qty=b=>b.w<=15?2:1;                                   // half-width boxes go in pairs
export const bw=b=>b.w*qty(b);
export const cabQty=(b,B)=>2*b.w<=B.w+EPS?2:1;
export const wid=p=>Math.max(0,...items(p).map(bw));
export const hgt=p=>items(p).reduce((a,b)=>a+b.h,0);
export const used=s=>cfg[s].reduce((a,p)=>a+wid(p),0);
export const cabWid=(p,B)=>Math.max(0,...items(p).map(b=>b.w*cabQty(b,B)));
const rank=m=>get(m)?.t=='org'?1:0;
export const sortStack=p=>p.sort((a,b)=>rank(a)-rank(b));          // organizers ride on top

/* boxes that can still be added to a stack: same system, short enough, and inside the width and depth that are left */
export function choices(where){
  if(where.area=='cab'){const B=BAYS[where.bay],p=cfg.cab[where.side][where.bay],o=items(p),room=B.h-hgt(p);
    return BOXES.filter(b=>b.d<=B.d&&b.w<=B.w+EPS&&b.h<=room+EPS&&(!o[0]||fam(b.sys)==fam(o[0].sys)))}
  const p=cfg[where.side][where.i],o=items(p),room=BODY.CW-used(where.side)+wid(p),high=BODY.CH-hgt(p);
  return BOXES.filter(b=>b.d<=BODY.DP-DOOR+EPS&&b.h<=high+EPS&&Math.max(bw(b),wid(p))<=room+EPS&&(!o[0]||fam(b.sys)==fam(o[0].sys)))}
export const stackAt=w=>w.area=='cab'?cfg.cab[w.side][w.bay]:cfg[w.side][w.i];
export const canAddPosition=s=>cfg[s].length<MAXPOS&&cfg[s].every(p=>p.length)&&BODY.CW-used(s)>=9.8*2-EPS&&BOXES.some(b=>bw(b)<=BODY.CW-used(s));

/* ---- fill an area with one system ----
   Tries every stack of up to three boxes, then picks the tallest that fit while avoiding repeats, so the result looks like a working load */
function stacks(list,H,wmax,q){const out=[],go=(p,h,start)=>{if(p.length)out.push({p:[...p],h});if(p.length==4)return;
    for(let i=start;i<list.length;i++){const b=list[i];if(h+b.h<=H+EPS&&b.w*q(b)<=wmax+EPS)go([...p,b],h+b.h,i)}};
  go([],0,0);return out}
function choose(all,H,n){const seen=new Map(),types=new Set(),res=[];
  for(let k=0;k<n;k++){let best=null,bs=-1e9;
    for(const s of all){let v=6*(s.h/H);const kinds=new Set(s.p.map(b=>b.t));v+=.4*kinds.size;for(const t of kinds)if(!types.has(t))v+=1.3;for(const b of s.p)v-=1.1*(seen.get(b.m)||0)+(b.w<12?.35:0);v-=.6*(s.p.length-new Set(s.p.map(b=>b.m)).size)+.12*s.p.length;
      const W=Math.max(...s.p.map(b=>b.w*qty(b)));for(const b of s.p)if(b.w*qty(b)<W-4)v-=.5;if(v>bs){bs=v;best=s}}
    if(!best)break;res.push(sortStack(best.p.map(b=>b.m).sort((a,b)=>get(b).h-get(a).h)));for(const b of best.p){seen.set(b.m,(seen.get(b.m)||0)+1);types.add(b.t)}}
  return res}
export function fillSide(side,sys){const list=BOXES.filter(b=>b.sys==sys&&b.d<=BODY.DP-DOOR&&b.h<=BODY.CH);if(!list.length)return;
  const wide=Math.max(...list.filter(b=>qty(b)==1).map(b=>b.w)),n=Math.min(MAXPOS,Math.max(4,Math.floor(BODY.CW/wide+EPS)));
  const r=choose(stacks(list,BODY.CH,BODY.CW/n,qty),BODY.CH,n);cfg[side]=r.concat(Array.from({length:Math.max(0,4-r.length)},()=>[]))}
export function fillCab(side,sys){for(const [k,B] of Object.entries(BAYS)){const H=k=='upper'?Math.min(B.h,8):B.h,list=BOXES.filter(b=>b.sys==sys&&b.d<=B.d&&b.w<=B.w&&b.h<=H);
    cfg.cab[side][k]=list.length?choose(stacks(list,H,B.w,b=>cabQty(b,B)),H,1)[0]||[]:[]}}
export function clearAll(){const b=blank();for(const k of ['street','curb','cab'])cfg[k]=b[k]}

/* ---- saved in the browser, and carried in links as readable model numbers ---- */
const enc=p=>p.join(','),dec=t=>(t||'').split(',').filter(m=>BY.has(m)).slice(0,6);
export function toHash(){const q=[['truck',cfg.truck]];for(const s in SIDES)if(cfg[s].some(p=>p.length))q.push([s,cfg[s].map(enc).join(';')]);
  const c=Object.keys(SIDES).flatMap(s=>Object.keys(BAYS).map(b=>enc(cfg.cab[s][b])));if(c.some(Boolean))q.push(['cab',c.join(';')]);return q.map(([k,v])=>k+'='+v).join('&')}
export function fromHash(h){const q=Object.fromEntries(String(h||'').replace(/^#/,'').split('&').map(p=>{const i=p.indexOf('=');try{return i<0?[p,'']:[p.slice(0,i),decodeURIComponent(p.slice(i+1))]}catch{return ['','']}}));
  if(!q.truck&&!q.street&&!q.curb&&!q.cab&&!q.system)return false;clearAll();if(TRUCKS[q.truck])cfg.truck=q.truck;
  for(const s in SIDES)if(q[s]){const l=q[s].split(';').slice(0,MAXPOS).map(dec);while(l.length<4)l.push([]);cfg[s]=l;trim(s)}
  if(q.cab){const l=q.cab.split(';').map(dec);Object.keys(SIDES).forEach((s,i)=>Object.keys(BAYS).forEach((b,j)=>{cfg.cab[s][b]=l[i*2+j]||[]}))}
  if(q.system&&SYSTEMS.some(s=>s.name==q.system)){for(const s in SIDES){fillSide(s,q.system);fillCab(s,q.system)}}
  return q}
/* drop anything that no longer fits, for links made with older sizes */
function trim(s){for(const p of cfg[s])while(p.length&&(hgt(p)>BODY.CH+EPS||items(p).some(b=>b.d>BODY.DP-DOOR)))p.pop();while(used(s)>BODY.CW+EPS)cfg[s][cfg[s].length-1].length?cfg[s][cfg[s].length-1].pop():cfg[s].pop()}
const KEY='knapheide-modular-layout';
export const save=()=>{try{localStorage.setItem(KEY,toHash())}catch{}};
export const load=()=>{try{return localStorage.getItem(KEY)}catch{return null}};
/* every box in the layout with its count */
export function tally(){const n=new Map(),add=(m,k)=>n.set(m,(n.get(m)||0)+k);
  for(const s in SIDES){for(const p of cfg[s])for(const b of items(p))add(b.m,qty(b));for(const k in BAYS)for(const b of items(cfg.cab[s][k]))add(b.m,cabQty(b,BAYS[k]))}
  return [...n].map(([m,k])=>({b:get(m),n:k})).sort((a,b)=>a.b.si-b.b.si||b.b.h-a.b.h)}
