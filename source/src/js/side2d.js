// 2D drawings: the truck from each side, the compartment opening, and box pictures.
import {cfg,items,wid,used,qty,bw,BODY,BAYS,SIDES,cabQty,cabWid} from './layout.js';
import {FRONTS} from './fronts.js';
export const esc=v=>String(v??"").replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const DATA_URI="data:image/webp;base64,",BIG={},asked=new Set();
/* front picture of a box with its top left corner at (X, Y), in inches. big asks for the sharp version, loaded one box system at a time */
export function pic(b,X,Y,big){const F=FRONTS[b.m],m=b.m,v=k=>+k.toFixed(3);
  if(big&&!BIG[m]&&!asked.has(b.si)){asked.add(b.si);fetch(`img/boxes-${b.si}.json`).then(r=>{if(!r.ok)throw 0;return r.json()}).then(j=>{Object.assign(BIG,j);for(const e of document.querySelectorAll("image[data-big]"))if(j[e.dataset.big])e.setAttribute("href",DATA_URI+j[e.dataset.big])}).catch(()=>setTimeout(()=>asked.delete(b.si),5000))}
  return `<image ${big?`data-big="${m}" `:""}href="${DATA_URI+(big&&BIG[m]||F[4])}" x="${v(X+F[0])}" y="${v(Y+F[1])}" width="${F[2]}" height="${F[3]}" preserveAspectRatio="none"/>`}
/* one box on its own, on a shared scale so sizes compare at a glance */
export const thumb=(b,W=25,H=18)=>`<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${pic(b,(W-b.w)/2,H-.3-b.h)}</svg>`;

/* rubber stops for the open top door: outboard of the wheel arch, beside the lower doors, about halfway from the top door's hinge to the bottom of the body, as in Knapheide's photos */
const bumpXY=d=>{const E1=d.LE+d.FW+1,E2=d.L-d.LE-d.RW-1,uy=d.H-d.CT-d.CH-1,a=d.WC-d.WW/2,A=[];
 for(let i=0;i<=60;i++){const t=i/60,u=1-t,x=u*u*u*a+3*u*u*t*a+3*u*t*t*(a+d.WW*.12)+t*t*t*d.WC,y=3*u*u*t*d.WH*.72+3*u*t*t*d.WH+t*t*t*d.WH,l=Math.hypot(x-d.WC,y-d.WH*.35)||1;A.push([x+2.25*(x-d.WC)/l,y+2.25*(y-d.WH*.35)/l])}
 const at=y=>A.reduce((m,p)=>Math.abs(p[1]-y)<Math.abs(m[1]-y)?p:m)[0],g=y=>{const x=at(y);return[x-E1,E2-(2*d.WC-x)]};
 let y=uy*.52;while(y<uy-2&&Math.min(...g(y))<2)y+=.5;const[p,q]=g(y);return{y,x:[E1+Math.max(.6,Math.min(1,p/2)),E2-Math.max(.6,Math.min(1,q/2))]}};

/* 2D side views, drawn to match the 3D model. The cab, wheels, latches, chains, fuel fill, lamps, hitch and boxes are pictures taken square-on
   from the 3D models; the body panels, doors, wheel arch and flare are drawn from the dimensions with the same formulas the 3D body uses. */
const PART={"cab-gm":{"x0":-165,"x1":-1,"y1":80,"ax":-120.32},"cab-ford":{"x0":-166,"x1":-1,"y1":79,"ax":-124.06},"wheel":{"x0":-17.25,"x1":17.25,"y0":-0.2,"y1":34.3},"lamp":{"x0":0,"x1":1.2,"y0":29.8,"y1":40.7},"hitch-s":{"x0":-9.4,"x1":9.4,"y0":-6,"y1":4.5},"hitch-c":{"x0":-9.4,"x1":9.4,"y0":-6,"y1":4.5},"plate":{"x0":0.01,"x1":2.6,"y0":20.3,"y1":24.7},"latch-open":{"x0":-2.3,"x1":2.3,"y0":-1.3,"y1":2.3},"fuel":{"x0":-3.35,"x1":3.35,"y0":-3.35,"y1":3.35},"chain":{"x0":-0.9,"x1":0.9,"y0":-1.2,"y1":17.8},"latch-side":{"x0":-3.1,"x1":3.1,"y0":-2.3,"y1":2.3},"cab-ram":{"x0":-151,"x1":-1,"y1":81,"ax":-114.43},"shelf":{"x0":73.6,"x1":113.6,"y0":23.6,"y1":70.6}},CAB2D=n=>PART["cab-"+n]||PART["cab-gm"];
const pimg=(f,x,y,w,h,t="")=>`<image href="img/${f}.webp" x="${n2(x)}" y="${n2(y)}" width="${n2(w)}" height="${n2(h)}" preserveAspectRatio="none"${t?` transform="${t}"`:""}/>`,n2=v=>+(+v).toFixed(3);
/* a part picture placed with its own origin at (x, y); y counts down */
const part=(k,x,y,t)=>{const p=PART[k];return pimg(k,x+p.x0,y-p.y1,p.x1-p.x0,p.y1-p.y0,t)};
/* wheel arch as in the 3D body: steep sides, flat-ish top. Points are inches from the body front and up from the body bottom */
function arch(d){const a=d.WC-d.WW/2,b=d.WC+d.WW/2,C=[[[a,0],[a,d.WH*.72],[a+d.WW*.12,d.WH],[d.WC,d.WH]],[[d.WC,d.WH],[b-d.WW*.12,d.WH],[b,d.WH*.72],[b,0]]],P=[];
 C.forEach((c,k)=>{for(let i=k;i<=24;i++){const t=i/24,u=1-t,w=[u*u*u,3*u*u*t,3*u*t*t,t*t*t];P.push([0,1].map(j=>c.reduce((s,q,m)=>s+q[j]*w[m],0)))}});return P}
/* molded fender flare: a 2.3 in. tube following the arch, lit from above */
function flare(d,Y){const A=arch(d).map(([x,y])=>{const u=x-d.WC,v=y-d.WH*.35,l=Math.hypot(u,v)||1;return[x+1.1*u/l,y+1.1*v/l]}),
  N=A.map((p,i)=>{const a=A[Math.max(0,i-1)],b=A[Math.min(A.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[-(b[1]-a[1])/l,(b[0]-a[0])/l]}),
  line=o=>"M"+A.map(([x,y],i)=>`${n2(x+N[i][0]*o)} ${n2(Y(d.H-y-N[i][1]*o))}`).join("L"),band=(o,w,c)=>`<path d="${line(o)}" style="fill:none;stroke:${c};stroke-width:${w};stroke-linejoin:round"/>`;
 const C=[[0,136],[.12,150],[.3,181],[.55,206],[.8,222],[1.05,233],[1.35,240],[2.3,241]],col=k=>{const i=C.findIndex(c=>c[0]>=k),a=C[Math.max(0,i-1)],b=C[i],t=b[0]==a[0]?0:(k-a[0])/(b[0]-a[0]),v=Math.round(a[1]+(b[1]-a[1])*t);return `rgb(${v},${v},${v})`};
 return `<g class="flare">`+band(.03,2.42,"#d3d5d6")+Array.from({length:19},(_,i)=>band(i*.08/2,2.3-i*.08,col(i*.08))).join("")+band(1.1,.1,"#e6e6e5")+"</g>"}
export function sideView(s){const d=cfg.dims,curb=s=="curb",L=d.L,H=d.H,cb=CAB2D(cfg.truck),
 CAB=168,END=14,ML=curb?END:CAB,VW=CAB+L+END,MT=Math.max(5,83-(H+21)),G=MT+H+21,VH=G+4;
 const X=(x,w=0)=>ML+(curb?L-x-w:x),Y=fromTop=>MT+fromTop;
 const box=(x,y,w,h,st,r=.5)=>`<rect x="${X(x,w)}" y="${Y(y)}" width="${w}" height="${h}" rx="${r}" style="${st}"/>`;
 const text=(x,y,t,a="middle",z=3.4)=>`<text x="${x}" y="${y}" text-anchor="${a}" style="fill:#17222b;font:${z}px system-ui">${t}</text>`;
 /* everything but the boxes and the lettering is drawn as seen from the street side and mirrored for the curb side */
 const F=curb?`transform="translate(${ML+L} 0) scale(-1 1)"`:`transform="translate(${ML} 0)"`,
  R=(x,y,w,h,st,r=0)=>`<rect x="${n2(x)}" y="${n2(Y(y))}" width="${n2(w)}" height="${n2(h)}"${r?` rx="${r}"`:""} style="${st}"/>`,
  U=v=>Y(H-v),P=(pts,st)=>`<path d="M${pts.map(([x,y])=>n2(x)+" "+n2(U(y))).join("L")}Z" style="${st}"/>`;
 const cx=(L-d.CW)/2,bottom=d.CT+d.CH,TY=H-d.FT-1,top=Math.min(13,TY-.3),xr=Math.min(d.WC+12,L-20),lx=d.CW>=66?[-24,24]:[0],id="a2-"+s;
 let o=`<defs><linearGradient id="${id}d" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6e6e5"/><stop offset=".12" stop-color="#f3f3f3"/><stop offset=".7" stop-color="#f1f1f1"/><stop offset=".92" stop-color="#e3e3e3"/><stop offset="1" stop-color="#8f9599"/></linearGradient>
<linearGradient id="${id}c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9bcbe"/><stop offset=".1" stop-color="#c5c7c8"/><stop offset="1" stop-color="#cbcdce"/></linearGradient>
<linearGradient id="${id}w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c3c5c6"/><stop offset=".35" stop-color="#d9d9da"/><stop offset="1" stop-color="#dddddd"/></linearGradient>
<radialGradient id="${id}s"><stop offset=".55" stop-color="#17263a" stop-opacity=".3"/><stop offset="1" stop-color="#17263a" stop-opacity="0"/></radialGradient>
<clipPath id="${id}a"><path d="M-9 ${n2(G+2)}V${n2(U(0))}H${n2(d.WC-d.WW/2)}L${arch(d).map(([x,y])=>n2(x)+" "+n2(U(y))).join("L")}H${n2(L+9)}V${n2(G+2)}Z"/></clipPath></defs>
<g class="cab" ${F}><ellipse cx="${n2((L-CAB)/2)}" cy="${n2(G)}" rx="${n2((L+CAB)/2-4)}" ry="2.6" style="fill:url(#${id}s)"/>`;
 /* frame rails, cab with its front wheel, hitch and bumper, rear wheel in its arch */
 o+=R(cb.ax-20,H-.5,xr-cb.ax+20,8,"fill:#25292c")+R(xr,H-.5,L-5.5-xr,4.8,"fill:#25292c")+pimg("cab-"+(PART["cab-"+cfg.truck]?cfg.truck:"gm"),cb.x0,G-cb.y1,cb.x1-cb.x0,cb.y1);
 o+=`<g class="rear">`+part(curb?"hitch-c":"hitch-s",L,U(0),curb?`translate(${2*L} 0) scale(-1 1)`:"")+(top>4?R(L,H-top,.2,top-4,"fill:#1b1d1f"):"")+(TY-top>1.4?R(L,H-top-1.05,.34,.86,"fill:#141516",.06):"")+(curb?part("plate",L,Y(44)):"")
  +P([[L,TY-.7],[L+1.7,TY-.7],[L+2.6,TY+.25],[L+2.6,TY+d.TG-.4],[L+2.2,TY+d.TG],[L,TY+d.TG]],"fill:#e4e4e3;stroke:#b9bdbf;stroke-width:.08")+`<circle cx="${n2(L+.8)}" cy="${n2(U(TY+.6))}" r=".46" style="fill:#a3a8a6;stroke:#8a908f;stroke-width:.06"/>`+(curb?"":part("plate",L,Y(44)))+part("lamp",L,Y(44))+"</g>";
 o+=`<rect x="0" y="${n2(Y(0))}" width="${L}" height="${H}" style="fill:#e2e2e3"/><path d="M${arch(d).map(([x,y])=>n2(x)+" "+n2(U(y))).join("L")}Z" style="fill:url(#${id}w)"/>`
  +`<g class="wheel" clip-path="url(#${id}a)">${part("wheel",d.WC,G)}</g>`;
 /* top rail with its side marker, drip rail and the shadow under it */
 o+=R(0,0,L,d.CT-1.92,"fill:#e6e6e5")+R(0,d.CT-1.92,L-.12,.8,`fill:url(#${id}d)`)+R(0,d.CT-1.12,L,.5,"fill:#d9dadb")+`<circle cx="${n2(L-2.5)}" cy="${n2(Y(Math.max(.9,(d.CT-1.95)/2)))}" r=".56" style="fill:#db0922;stroke:#a30718;stroke-width:.08"/>`;
 /* lower doors: 1" lap all round, hinge leaf with its row of knuckle slots, latch */
 const slot=(x,y)=>`M${n2(x+.2)} ${n2(y-.475)}H${n2(x)}V${n2(y+.475)}H${n2(x+.2)}`;
 for(const[x,w,h]of[[d.LE,d.FW,d.FH],[L-d.LE-d.RW,d.RW,d.RH]]){const y=H-d.LB-h-1,x0=x-1,W=w+2,V=h+2,n=Math.max(1,Math.floor((V-.6)/2)),k=Math.min(1,W/9,V/5.2);
  o+=`<g class="door">`+R(x0,y,W,V,"fill:#e5e5e6;stroke:#868d92;stroke-width:.13",.1)+R(x0+.1,y+.1,.56,V-.2,"fill:#dadbdc")+R(x0+.68,y+.08,.05,V-.16,"fill:#b7babc")
   +`<path d="${[...Array(n)].map((_,i)=>slot(x0+.31,Y(H-d.LB-h/2)-(n-1)+i*2)).join("")}" transform="translate(0 0)" style="fill:none;stroke:#3a4247;stroke-width:.09"/>`
   +`<g class="latch" transform="translate(${n2(x0+W-5.1*k)} ${n2(Y(H-d.LB-h/2))}) scale(${n2(k)})">${part("latch-side",0,0)}</g></g>`}
 /* rubber stops, fender flare, fuel fill */
 {const q=bumpXY(d);o+=q.x.map(a=>`<circle cx="${n2(a)}" cy="${n2(U(q.y))}" r=".46" style="fill:#111213"/><circle cx="${n2(a-.08)}" cy="${n2(U(q.y)-.1)}" r=".2" style="fill:#2a2c2e"/>`).join("")}
 o+=flare(d,Y);if(!curb)o+=`<g class="fuel">${part("fuel",d.LE+d.FW+4.7,Y(bottom+4.6))}</g>`;
 /* upper compartment: door landing, opening, floor */
 o+=R(cx-1,d.CT-1,d.CW+2,d.CH+2,"fill:#e6e6e7;stroke:#8b9297;stroke-width:.11",.1)+R(cx,d.CT,d.CW,d.CH,`fill:url(#${id}c)`)+R(cx,bottom-.3,d.CW,.3,"fill:#b4b8ba")+"</g>";
 o+=`<rect class="shell" x="${ML}" y="${Y(0)}" width="${L}" height="${H}" style="fill:none;pointer-events:none"/>`;                    // the "Body" button zooms to this
 const p=cfg[s],ws=p.map(wid),blank=ws.filter(w=>!w).length,free=Math.max(0,d.CW-used(s)),
  ew=blank?Math.min(d.CW/p.length,free/blank):0,gap=Math.max(0,free-ew*blank)/(p.length+1);
 let at=cx+gap;
 p.forEach((st,i)=>{const w=ws[i]||ew,px=X(at,w),zw=Math.max(0,w-.5),filled=!!ws[i];let up=.3;
  o+=`<g class="slot${filled?" filled":""}" data-s="${s}" data-i="${i}">`+box(at+.25,d.CT+.35,zw,d.CH-.7,filled?"fill:#fff;fill-opacity:0":"fill:#fff;fill-opacity:.14;stroke:#7d8a92;stroke-width:.25;stroke-dasharray:1.2 .8",0);
  if(!filled){if(w>12)o+=text(px+w/2,Y(d.CT+d.CH/2)+1.2,`Position ${i+1}`)}
  else for(const x of items(st)){const bx=px+(w-bw(x))/2,by=Y(bottom-up-x.h);up+=x.h;
   for(let q=0;q<qty(x);q++)o+=`<g class="unit" ><title>${esc(x.sys+" "+x.n)}</title>${pic(x,bx+q*x.w,by,1)}</g>`}
  o+="</g>"+(d.CT>=3?text(px+w/2,Y(d.CT-1.92)-.02,i+1,"middle",2.2):"");at+=w+gap});
 /* in front of the boxes: bulb seal, ring strikers, the open door seen edge-on with its latches, and the sleeved chains that hold it */
 o+=`<g ${F} class="over" style="pointer-events:none"><rect x="${n2(cx-.07)}" y="${n2(Y(d.CT-.07))}" width="${n2(d.CW+.14)}" height="${n2(d.CH+.14)}" rx=".25" style="fill:none;stroke:#121313;stroke-width:.43"/><rect x="${n2(cx-.18)}" y="${n2(Y(d.CT-.18))}" width="${n2(d.CW+.36)}" height="${n2(d.CH+.36)}" rx=".3" style="fill:none;stroke:#2b2c2d;stroke-width:.12"/>`
  +lx.map(a=>{const m=cx+d.CW/2+a,y=Y(d.CT+.14);return `<rect x="${n2(m-1.15)}" y="${n2(y)}" width="2.3" height=".42" style="fill:#959b9f"/><path d="M${n2(m-.4)} ${n2(y)}v.4a.4 .42 0 0 0 .8 0v-.4" style="fill:none;stroke:#6f7679;stroke-width:.3"/><path d="M${n2(m-.4)} ${n2(y)}v.4a.4 .42 0 0 0 .8 0v-.4" style="fill:none;stroke:#e3e7e9;stroke-width:.17"/>`}).join("")
  +[0,1].map(e=>{const c=PART.chain,k=d.CH/17.5,x=cx+.62,w=c.x1-c.x0;return pimg("chain",x+c.x0,Y(bottom-c.y1*k),w,(c.y1-c.y0)*k,e?`translate(${n2(2*cx+d.CW)} 0) scale(-1 1)`:"")}).join("")
  +lx.map(a=>part("latch-open",cx+d.CW/2+a,Y(bottom+1))).join("")
  +R(cx-1,bottom+.2,.86,1.2,"fill:#cfd0d1")+R(cx+d.CW+.14,bottom+.2,.86,1.2,"fill:#cfd0d1")+R(cx-.15,bottom+.2,d.CW+.3,.82,"fill:#e8e8e8")+R(cx-.15,bottom+.2,d.CW+.3,.12,"fill:#f5f5f5")
  +R(cx-1,bottom+.98,d.CW+2,.3,"fill:#ececec",.05)+R(cx-1,bottom+.98,d.CW+2,.07,"fill:#c3c6c8")+R(cx-1,bottom+1.27,d.CW+2,.09,"fill:#92979a")+"</g>";
 return `<svg viewBox="0 0 ${VW} ${VH}" role="img" aria-label="${SIDES[s]} view of the truck and service body">${o}</svg>`}

/* the horizontal opening alone, front on: every position is a button */
export function openingView(s,sel){const d=BODY,p=cfg[s],ws=p.map(wid),blank=ws.filter(w=>!w).length,free=Math.max(0,d.CW-used(s)),ew=blank?Math.min(d.CW/p.length,free/blank):0,gap=Math.max(0,free-ew*blank)/(p.length+1);
  let at=gap,o="";const flip=s=="curb";
  p.forEach((st,i)=>{const w=ws[i]||ew,x=flip?d.CW-at-w:at;let up=0,g="";for(const b of items(st)){const bx=x+(w-bw(b))/2;up+=b.h;for(let q=0;q<qty(b);q++)g+=pic(b,bx+q*b.w,d.CH-up,1)}
    o+=`<g class="pos${st.length?" full":""}" role="button" tabindex="0" data-i="${i}" aria-pressed="${sel===i}" aria-label="Position ${i+1}: ${st.length?esc(items(st).map(b=>b.n).join(", ")):"empty"}"><rect class="hit" x="${n2(x)}" y="0" width="${n2(w)}" height="${d.CH}" rx=".6"/>${g}${st.length?"":`<path class="plus" d="M${n2(x+w/2)} ${d.CH/2-2.2}v4.4m-2.2-2.2h4.4"/>`}<rect class="ring" x="${n2(x+.15)}" y=".15" width="${n2(w-.3)}" height="${d.CH-.3}" rx=".5"/></g>`;at+=w+gap});
  return `<svg class="opening" viewBox="-.4 -.4 ${d.CW+.8} ${d.CH+.8}" role="group" aria-label="${SIDES[s]} compartment, ${d.CW} by ${d.CH} inches">${o}</svg>`}
/* cab shelving from one rear door, with its two bays as buttons. The picture is the 3D shelving, taken square-on */
export function cabView(s,sel){const S=PART.shelf,flip=s=="curb",W=S.x1-S.x0,H=S.y1-S.y0,X=(x,w=0)=>flip?S.x1-x-w:x-S.x0,Y=y=>S.y1-y;let o=`<image href="img/shelf.webp" x="0" y="0" width="${n2(W)}" height="${n2(H)}"${flip?` transform="translate(${n2(W)} 0) scale(-1 1)"`:""}/>`;
  for(const [k,B] of Object.entries(BAYS)){const st=cfg.cab[s][k],x0=(B.x0+B.x1-B.w)/2,cx=(B.x0+B.x1)/2;let up=0,g="";for(const b of items(st)){const n=cabQty(b,B),x=cx-n*b.w/2;up+=b.h;for(let q=0;q<n;q++)g+=pic(b,X(x+q*b.w,b.w),Y(B.y+up),1)}
    o+=`<g class="pos${st.length?" full":""}" role="button" tabindex="0" data-bay="${k}" aria-pressed="${sel===k}" aria-label="${B.name}: ${st.length?esc(items(st).map(b=>b.n).join(", ")):"empty"}"><rect class="hit" x="${n2(X(x0,B.w))}" y="${n2(Y(B.y+B.h))}" width="${B.w}" height="${B.h}" rx=".6"/>${g}${st.length?"":`<path class="plus" d="M${n2(X(cx))} ${n2(Y(B.y+B.h/2)-1.8)}v3.6m-1.8-1.8h3.6"/>`}<rect class="ring" x="${n2(X(x0,B.w)+.15)}" y="${n2(Y(B.y+B.h)+.15)}" width="${B.w-.3}" height="${B.h-.3}" rx=".5"/></g>`}
  return `<svg class="opening cab" viewBox="-.4 -.4 ${n2(W+.8)} ${n2(H+.8)}" role="group" aria-label="${SIDES[s]} of the cab shelving">${o}</svg>`}
