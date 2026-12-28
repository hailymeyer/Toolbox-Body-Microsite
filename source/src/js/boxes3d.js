// 3D models of the modular tool boxes, one builder per model number. Sizes come from each maker's published W x D x H.

import * as THREE from 'three';
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const LID_MAX=100*Math.PI/180;                      // lids open to 100 degrees
const sm=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
const mv=(v,goal,step)=>v+Math.sign(goal-v)*Math.min(step,Math.abs(goal-v));
// materials
const M=(color,rough=0.55,metal=0,extra={})=>new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal,envMapIntensity:0.6,...extra});
const red=M(0xcf1d2c,0.5,0,{side:THREE.DoubleSide}), redD=M(0xa8141f,0.6), blk=M(0x1e1e1e,0.55), blkD=M(0x0b0b0b,0.9), rim=M(0x2e2e2e,0.5), lidIn=M(0x2f2f2f,0.8), ribS=M(0x8c8c8c,0.4,1);
const rub=M(0x121212,0.95), steel=M(0xe4e4e4,0.22,1,{envMapIntensity:1.2}), white=M(0xf4f4f4,0.5);
const alu=M(0xd2d5d8,0.42,0.55,{envMapIntensity:1.4}), aluRib=M(0xb4b8bc,0.5,0.5,{envMapIntensity:1.2}); // brushed aluminium corner inserts

// chamfered block helpers (hard chamfers, no soft radii)
function cham(w,d,c,cc=false){const s=new THREE.Shape(),x=w/2,z=d/2;c=Math.min(c,x*0.9,z*0.9);
  const K=(cx,cz,px,pz)=>cc?s.quadraticCurveTo(cx,cz,px,pz):s.lineTo(px,pz);   // cc: concave scooped corners
  s.moveTo(-x+c,-z);s.lineTo(x-c,-z);K(x-c,-z+c,x,-z+c);s.lineTo(x,z-c);K(x-c,z-c,x-c,z);s.lineTo(-x+c,z);K(-x+c,z-c,-x,z-c);s.lineTo(-x,-z+c);K(-x+c,-z+c,-x+c,-z);return s}
function block(w,d,h,c,e,mat,inset=0,o={}){
  const s=cham(w-2*e,d-2*e,Math.max(c-e*0.4,0.02),o.concave);
  if(inset){const hs=cham(w-2*inset+2*e,d-2*inset+2*e,o.holeC??c*0.9);s.holes.push(new THREE.Path(hs.getPoints()))}
  const g=new THREE.ExtrudeGeometry(s,{depth:Math.max(h-2*e,0.01),bevelEnabled:e>0,bevelThickness:e,bevelSize:e,bevelSegments:1,curveSegments:o.concave?10:1});
  g.rotateX(-Math.PI/2);g.translate(0,e,0);
  const m=new THREE.Mesh(g,mat);m.castShadow=m.receiveShadow=true;return m}
function box(w,h,d,mat){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.castShadow=m.receiveShadow=true;return m}
const at=(m,x,y,z,parent)=>{m.position.set(x,y,z);parent.add(m);return m};

/* ===== Milwaukee PACKOUT Tool Box 48-22-8424 ===== */
function buildToolbox(){
const W=22.1,D=16.2,HB=4.3;
const root=new THREE.Group();

// ---------- body ----------
at(block(20.9,15.2,HB,1.7,0.12,red,0.42,{concave:true,holeC:2.1}),0,0,0,root); // hollow tub; scooped corners form hand holes behind the posts
at(block(20.06,14.36,0.22,2.1,0.02,red,0.45),0,3.72,0,root);      // inner rim ledge
at(block(20.2,14.5,0.35,0.3,0.04,redD),0,0.05,0,root);          // interior floor
for(const x of [-3.2,3.2])for(const z of [-3,3]) at(block(3.4,2.4,0.12,0.3,0.03,red),x,0.4,z,root); // floor pads
function rrect(w,h,r){const s=new THREE.Shape(),x=w/2,y=h/2;
  s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.quadraticCurveTo(x,-y,x,-y+r);s.lineTo(x,y-r);s.quadraticCurveTo(x,y,x-r,y);
  s.lineTo(-x+r,y);s.quadraticCurveTo(-x,y,-x,y-r);s.lineTo(-x,-y+r);s.quadraticCurveTo(-x,-y,-x+r,-y);return s}
const postG=new THREE.ExtrudeGeometry(rrect(1.25,0.62,0.2),{depth:2.5,bevelEnabled:false,curveSegments:8});postG.rotateX(-Math.PI/2);
for(const sx of [-1,1])for(const sz of [-1,1]){                 // metal-reinforced corners
  const cx=sx*(W/2-0.85),cz=sz*(D/2-0.85);
  at(block(1.7,1.7,1.0,0.45,0.1,red),cx,0,cz,root);
  at(block(1.7,1.7,2.1,0.45,0.1,red),cx,3.5,cz,root);               // tall top cap rises up the lid corner
  at(box(0.6,0.7,0.06,redD),cx,4.75,sz*(D/2+0.01),root);at(box(0.06,0.7,0.6,redD),sx*(W/2+0.01),4.75,cz,root); // cap panels
  for(const [y,mat,r] of [[0.5,steel,0.19],[5.2,blkD,0.13]]){const sc=new THREE.Mesh(new THREE.CylinderGeometry(r,r,0.06,16),mat);sc.rotation.x=Math.PI/2;at(sc,cx-sx*0.1,y,sz*(D/2+0.02),root)}
  const p=new THREE.Group();p.rotation.y=Math.atan2(sz,sx);       // flat face on the 45° diagonal
  const pm=new THREE.Mesh(postG,alu);pm.castShadow=true;p.add(pm);
  for(const f of [-1,1])for(const gx of [-0.2,0.2]) at(box(0.05,2.5,0.03,aluRib),gx,1.25,f*0.315,p); // vertical striations
  at(p,sx*(W/2-0.62),1.0,sz*(D/2-0.62),root);
}
for(const sx of [-1,1]){                                         // smooth end wall
  for(const z of [-2.6,2.6]) at(box(0.03,3.6,0.08,redD),sx*10.46,2.0,z,root);           // shallow vertical seams on a smooth end
  for(let z=-5.6;z<=5.61;z+=0.32) at(box(0.06,0.22,0.1,redD),sx*10.46,HB-0.25,z,root);   // cleat teeth along the top edge
}
for(const sz of [-1,1]){                                         // wall ribs + rims, front and back
  for(const x of [-4.7,4.7]) at(box(0.32,3.5,0.16,red),x,2.05,sz*7.66,root);
  at(box(17.2,0.38,0.18,red),0,HB-0.45,sz*7.67,root);
  at(box(17.2,0.3,0.18,red),0,0.3,sz*7.67,root);
}
at(box(8.8,2.7,0.03,redD),0,2.15,7.62,root);                     // recessed centre panel
const hole=new THREE.Mesh(new THREE.CylinderGeometry(0.42,0.42,0.06,28),blkD);hole.rotation.x=Math.PI/2;at(hole,0,2.95,7.65,root);
const ring=new THREE.Mesh(new THREE.TorusGeometry(0.5,0.09,8,28),red);at(ring,0,2.95,7.66,root);
// front handle: finger pocket, chamfered red mounts, rubber grip with grooves
at(box(5.6,1.5,0.03,M(0x6e0b14,0.8)),0,1.35,7.64,root);
at(box(6.4,0.22,0.5,red),0,2.18,7.83,root);                       // lip over the handle
const gG=new THREE.ExtrudeGeometry(rrect(0.62,0.82,0.28),{depth:4.6,bevelEnabled:true,bevelThickness:0.12,bevelSize:0.06,bevelSegments:3,curveSegments:8});
gG.center();gG.rotateY(Math.PI/2);
const grip=new THREE.Mesh(gG,rub);grip.castShadow=true;at(grip,0,1.35,8.12,root);
for(let x=-2.0;x<=2.01;x+=0.25) at(box(0.06,0.6,0.04,blkD),x,1.35,8.5,root);   // grooves
for(const x of [-2.95,2.95]) at(block(0.85,0.95,1.5,0.3,0.08,red),x,0.6,7.95,root);

// latches: lever hinged at its top on the body; steel wire bail hangs from the lever and hooks the lid
const latches=[];
function bailGeo(H){
  const P=[[-0.78,0,-0.32],[-0.78,0,0],[-0.78,H,0],[0.78,H,0],[0.78,0,0],[0.78,0,-0.32]].map(a=>new THREE.Vector3(...a));
  const pts=[P[0]];
  for(let i=1;i<P.length-1;i++){const p=P[i],a=P[i-1].clone().sub(p).normalize(),b=P[i+1].clone().sub(p).normalize();
    const pa=p.clone().addScaledVector(a,0.16),pb=p.clone().addScaledVector(b,0.16);
    pts.push(pa,pa.clone().add(pb).multiplyScalar(0.5).lerp(p,0.4),pb)}
  pts.push(P[P.length-1]);
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,false,'centripetal'),90,0.075,10,false)}
const bg=bailGeo(2.7);
for(const lx of [-7.35,7.35]){
  at(box(1.95,2.3,0.03,M(0x8e101a,0.75)),lx,3.1,7.62,root);                       // latch pocket
  for(const s of [-1,1]) at(block(0.28,0.55,2.4,0.08,0.04,red),lx+s*1.08,1.9,7.85,root); // red guide walls
  const L=new THREE.Group();L.position.set(lx,4.1,7.85);root.add(L);
  at(block(1.7,0.38,1.9,0.15,0.05,blk),0,-1.9,0,L);
  for(let x=-0.6;x<=0.61;x+=0.3) at(box(0.18,0.28,0.42,blk),x,0.06,0,L);            // hinge comb along the top
  at(box(0.95,0.6,0.05,rim),0,-0.55,0.21,L);                                         // raised pad
  for(const y of [-1.5,-1.3,-1.1]) at(box(1.45,0.09,0.06,rim),0,y,0.21,L);            // grip ridges
  const B=new THREE.Group();B.position.set(0,-0.75,0.27);L.add(B);
  const b=new THREE.Mesh(bg,steel);b.castShadow=true;B.add(b);latches.push({L,B});
}
// interior: a stepped three-pocket black bin at each end, open floor in the middle
function binShape(a,b,dx,dz,m){const P=[[-a,-b],[a-dx,-b],[a-dx,-b+dz*0.55],[a,-b+dz],[a,b-dz],[a-dx,b-dz*0.55],[a-dx,b],[-a,b]];
  const s=new THREE.Shape();P.forEach(([x,y],i)=>i?s.lineTo(x*m,y):s.moveTo(x*m,y));s.closePath();return s}
const grey=M(0x474747,0.6,0,{side:THREE.DoubleSide});blk.side=THREE.DoubleSide;blkD.side=THREE.DoubleSide;
function ext(shape,h,mat){const g=new THREE.ExtrudeGeometry(shape,{depth:h,bevelEnabled:false});g.rotateX(-Math.PI/2);const m=new THREE.Mesh(g,mat);m.castShadow=m.receiveShadow=true;return m}
for(const sx of [-1,1]){const bx=sx*7.6;
  const wall=binShape(1.9,5.4,0.7,1.5,sx);wall.holes.push(new THREE.Path(binShape(1.75,5.25,0.7,1.5,sx).getPoints()));
  at(ext(wall,3.4,blk),bx,0.5,0,root);
  at(ext(binShape(1.9,5.4,0.7,1.5,sx),0.1,blkD),bx,0.5,0,root);
  const lip=binShape(1.98,5.48,0.7,1.5,sx);lip.holes.push(new THREE.Path(binShape(1.72,5.22,0.7,1.5,sx).getPoints()));
  at(ext(lip,0.1,grey),bx,3.9,0,root);
  for(const z of [-1.8,1.8]){at(box(3.5,2.9,0.1,blk),bx,2.05,z,root);at(box(3.5,0.08,0.14,grey),bx,3.5,z,root)}
}

// ---------- lid ----------
const PY=HB+0.25,PZ=-(D/2-0.05);
const pivot=new THREE.Group();pivot.position.set(0,PY,PZ);root.add(pivot);
const lid=new THREE.Group();lid.position.set(0,-0.25,-PZ);pivot.add(lid);
const LH=2.2,LT=LH;
// lid = solid base + 3/4" deep top layer with the stacking pockets cut through it
const PD=0.75,LB=LH-PD;
at(block(21.6,15.9,LB,0.5,0.15,blk),0,0,0,lid);
at(block(21.6,15.9,0.6,0.5,0,blk,0.45),0,LB-0.3,0,lid);           // fills the seam between base and top layer
const pk=[];
for(const s of [-1,1]){
  const X=(a,b)=>s>0?[a,b]:[-b,-a];
  pk.push([...X(1.5,5.6),-7.1,-2.9,1],[...X(6.0,9.9),-7.1,-2.9,1],[...X(1.5,9.9),-2.4,1.7,0],[...X(1.5,5.6),2.2,6.6,1],[...X(6.0,9.9),2.2,6.6,1]);
  at(box(0.18,0.6,8.5,rim),s*10.88,1.15,0,lid);                    // lid end grips
}
pk.push([-0.85,0.85,-7.2,6.6,0]);
for(let x=-7.8;x<=7.81;x+=2.6){const r=at(box(0.6,0.4,0.6,blk),x,LH-0.55,-7.75,lid);r.rotation.x=0.45} // ribs over the back edge                                  // centre channel
{const e=0,s=cham(21.6,15.9,0.5);          // square-cornered, straight-walled pockets
 for(const [x0,x1,z0,z1] of pk){const h=cham(x1-x0,z1-z0,0.001);
   s.holes.push(new THREE.Path(h.getPoints().map(p=>new THREE.Vector2(p.x+(x0+x1)/2,p.y-(z0+z1)/2))))}
 const g=new THREE.ExtrudeGeometry(s,{depth:PD,bevelEnabled:false,curveSegments:1});
 g.rotateX(-Math.PI/2);const m=new THREE.Mesh(g,blk);m.castShadow=m.receiveShadow=true;at(m,0,LB+e,0,lid)}
for(const [x0,x1,z0,z1,tab] of pk){const w=x1-x0,d=z1-z0,cx=(x0+x1)/2,cz=(z0+z1)/2;
  at(box(w-0.3,0.02,d-0.3,blkD),cx,LB+0.01,cz,lid);                // darker pocket floor
  if(tab) at(box(Math.min(1.5,w*0.4),0.3,0.5,blk),cx,LB+0.15,z0+0.4,lid);  // stacking catch
}
at(box(1.4,0.35,13.5,blk),0,LB+0.17,-0.3,lid);                     // channel is shallower
const badge=at(box(3.4,0.04,1.5,red),5.8,LB+0.03,-0.35,lid);badge.rotation.y=0.12;
const sw=at(box(2.5,0.045,0.12,white),5.8,LB+0.035,-0.45,lid);sw.rotation.y=0.38;
at(box(3.4,1.3,0.3,blk),-3.6,1.15,7.98,lid);                      // front vent block, left of the lock point
for(let x=-4.85;x<=-2.34;x+=0.5) at(box(0.16,0.95,0.06,blkD),x,1.15,8.15,lid);
for(const lx of [-7.35,7.35]) at(box(1.9,0.34,0.85,blk),lx,1.95,7.72,lid).userData.noTaper=1; // latch keepers
// taper the whole lid: every wall leans in ~0.6" from bottom edge to top
{const T=0.2;for(const m of [...lid.children]){if(!m.isMesh||m.userData.noTaper)continue;
  m.updateMatrix();const g=m.geometry.clone();g.applyMatrix4(m.matrix);const P=g.attributes.position;
  for(let i=0;i<P.count;i++){const x=Math.abs(P.getX(i)),z=Math.abs(P.getZ(i)),y=P.getY(i);
    const dist=Math.min(10.8-x,7.95-z,(18.25-x-z)/1.414),w=Math.min(1,Math.max(0,1-dist/0.4)); // outer walls lean; pocket walls stay vertical
    const t=w*Math.min(1,Math.max(0,y/LH))+(1-w)*(y>0?1:0);P.setX(i,P.getX(i)*(1-T*t/10.8));P.setZ(i,P.getZ(i)*(1-T*t/7.95))}
  g.computeVertexNormals();m.geometry=g;m.position.set(0,0,0);m.rotation.set(0,0,0);m.scale.set(1,1,1)}}
// lid underside: seal tongue, three raised panels, ribs, TICK boss, screw bosses
at(block(19.9,14.2,0.35,1.6,0.04,lidIn,0.3),0,-0.35,0,lid);
at(block(9.4,12.6,0.14,0.9,0.03,lidIn),0,-0.14,0,lid);
for(const s of [-1,1]){at(block(4.0,12.6,0.14,0.7,0.03,lidIn),s*7.55,-0.14,0,lid);
  at(box(0.22,0.26,13.2,lidIn),s*5.05,-0.13,0,lid);}
{const c=new THREE.Mesh(new THREE.CylinderGeometry(1.35,1.35,0.12,40),lidIn);at(c,0,-0.2,0.3,lid);
 const r=new THREE.Mesh(new THREE.TorusGeometry(1.35,0.06,8,40),rim);r.rotation.x=Math.PI/2;at(r,0,-0.26,0.3,lid);
 for(const [x,z] of [[-0.75,-0.45],[0.75,-0.45],[-0.75,1.05],[0.75,1.05]]){const d=new THREE.Mesh(new THREE.CylinderGeometry(0.11,0.11,0.04,14),blkD);at(d,x,-0.27,z,lid)}}
for(const [x,z] of [[-7.55,-5.2],[-7.55,-1.6],[-7.55,2],[-7.55,5.2],[7.55,-5.2],[7.55,-1.6],[7.55,2],[7.55,5.2],[-3.4,-5.6],[3.4,-5.6],[-3.4,5.6],[3.4,5.6],[-1.4,-5.8],[1.4,5.8]]){
  const d=new THREE.Mesh(new THREE.CylinderGeometry(0.14,0.14,0.04,14),blkD);at(d,x,-0.16,z,lid)}
for(const x of [-7.5,-2.5,2.5,7.5]){                              // hinge knuckles on the lid
  const k=new THREE.Mesh(new THREE.CylinderGeometry(0.34,0.34,1.9,20),blk);k.rotation.z=Math.PI/2;k.castShadow=true;at(k,x,0.25,PZ,lid)}
for(const x of [-5,0,5]){                                         // hinge knuckles on the body
  const k=new THREE.Mesh(new THREE.CylinderGeometry(0.34,0.34,2.4,20),red);k.rotation.z=Math.PI/2;k.castShadow=true;at(k,x,PY,PZ,root)}

let open=0,openT=0;
return {root,target:3.2,dist:[16,110],views:{iso:[27,19,33],front:[0,5,46],side:[46,5,0],top:[0,50,0.01],back:[-10,16,-42]},
 buttons:[{label:()=>openT?'Close lid':'Open lid',pressed:()=>!!openT,click:()=>{openT=openT?0:1}}],
 tick(step){open=mv(open,openT,step*1.4);
  const k=sm(open/0.4);for(const {L,B} of latches){L.rotation.x=-1.35*k;B.rotation.x=(Math.PI*0.97+1.35)*k}
  pivot.rotation.x=-sm((open-0.25)/0.75)*LID_MAX}}
}

/* ===== Milwaukee PACKOUT 2-Drawer Tool Box 48-22-8442 ===== */
function buildDrawer(fr=[1,1]){
blk.side=THREE.DoubleSide;blkD.side=THREE.DoubleSide;
const hole=M(0x160709,0.95);
function rrect(w,h,r){const s=new THREE.Shape(),x=w/2,y=h/2;
  s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.quadraticCurveTo(x,-y,x,-y+r);s.lineTo(x,y-r);s.quadraticCurveTo(x,y,x-r,y);
  s.lineTo(-x+r,y);s.quadraticCurveTo(-x,y,-x,y-r);s.lineTo(-x,-y+r);s.quadraticCurveTo(-x,-y,-x+r,-y);return s}
function tube(P,r){const pts=[P[0]];
  for(let i=1;i<P.length-1;i++){const p=P[i],a=P[i-1].clone().sub(p).normalize(),b=P[i+1].clone().sub(p).normalize();
    const pa=p.clone().addScaledVector(a,0.22),pb=p.clone().addScaledVector(b,0.22);
    pts.push(pa,pa.clone().add(pb).multiplyScalar(0.5).lerp(p,0.4),pb)}
  pts.push(P[P.length-1]);
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,false,'centripetal'),160,r,10,false)}

const W=22.2,D=16.3,HB=11.9,H=14.3;
const root=new THREE.Group();

// ---------- shell ----------
at(block(20.9,15.2,HB,1.7,0.12,red,0,{concave:true}),0,0,0,root);   // body; scooped corners form hand holes behind the posts
const FZ=7.6;                                                       // front face of the shell
const slots=[];{const n=fr.length,av=10.1-0.3*(n-1),tot=fr.reduce((a,b)=>a+b,0);let y=1.4;for(const f of fr){const h=av*f/tot;slots.unshift([y,y+h]);y+=h+0.3}slots.reverse()} // drawer openings (y bottom, y top), bottom first
for(const [y0,y1] of slots) at(box(16.8,y1-y0,0.02,hole),0,(y0+y1)/2,FZ+0.01,root);   // dark cavity behind each drawer
// front frame around the drawers
for(const sx of [-1,1]) at(box(0.35,HB-1.0,0.5),sx*8.575,(HB+1.0)/2,FZ+0.25,root).material=red;
for(const [y0,y1] of [[1.0,1.4],...slots.slice(0,-1).map(([a,b])=>[b,b+0.3]),[11.5,11.9]]) at(box(17.5,y1-y0,0.5,red),0,(y0+y1)/2,FZ+0.25,root);
// sides: smooth with two shallow vertical seams; back: one framed panel
for(const sx of [-1,1]) for(const z of [-2.6,2.6]) at(box(0.03,9.6,0.08,redD),sx*10.46,6.2,z,root);
for(const [w,h,x,y] of [[15,0.08,0,1.6],[15,0.08,0,11.0],[0.08,9.4,-7.5,6.3],[0.08,9.4,7.5,6.3]]) at(box(w,h,0.03,redD),x,y,-7.61,root);
// base: front platform carrying the security-bar pivots and the slot it slides into
at(block(9.6,1.95,0.95,0.25,0.06,red),0,0,8.5,root);
at(box(5.6,0.45,0.02,hole),0,0.46,9.49,root);
for(const sx of [-1,1]) at(block(0.5,0.9,1.1,0.12,0.05,red),sx*2.85,0.05,8.98,root);
for(const x of [-5.4,5.4]) at(box(2.2,0.25,0.02,hole),x,0.2,7.62,root);   // cleat recesses

// ---------- corners: short red foot caps, tall 45° aluminium posts ----------
const PH=9.9;
const postG=new THREE.ExtrudeGeometry(rrect(1.25,0.62,0.2),{depth:PH,bevelEnabled:false,curveSegments:8});postG.rotateX(-Math.PI/2);
for(const sx of [-1,1])for(const sz of [-1,1]){
  const cx=sx*(W/2-0.85),cz=sz*(D/2-0.85);
  at(block(1.7,1.7,1.6,0.45,0.1,red),cx,0,cz,root);
  at(block(1.7,1.7,0.45,0.45,0.06,red),cx,HB-0.45,cz,root);
  const sc=new THREE.Mesh(new THREE.CylinderGeometry(0.19,0.19,0.06,16),steel);sc.rotation.x=Math.PI/2;at(sc,cx-sx*0.1,0.7,sz*(D/2+0.02),root);
  const p=new THREE.Group();p.rotation.y=Math.atan2(sz,sx);
  const pm=new THREE.Mesh(postG,alu);pm.castShadow=true;p.add(pm);
  for(const f of [-1,1])for(const gx of [-0.2,0.2]) at(box(0.05,PH,0.03,aluRib),gx,PH/2,f*0.315,p);
  at(p,sx*(W/2-0.62),1.6,sz*(D/2-0.62),root);
}

// ---------- drawers ----------
const TRAVEL=11.5, drawers=[];
const handleG=new THREE.ExtrudeGeometry(rrect(0.36,0.5,0.14),{depth:7.4,bevelEnabled:true,bevelThickness:0.08,bevelSize:0.04,bevelSegments:2,curveSegments:6});
handleG.center();handleG.rotateY(Math.PI/2);
slots.forEach(([y0,y1],i)=>{
  const g=new THREE.Group();g.position.y=y0;root.add(g);
  const mid=new THREE.Group();g.add(mid);                              // middle slide member travels half as far
  const dr=new THREE.Group();g.add(dr);
  const fh=y1-y0-0.06;
  at(block(16.7,0.45,fh,0.12,0.05,red),0,0.03,FZ+0.24,dr);           // drawer front
  at(box(4.6,fh-0.3,0.03,redD),0,fh/2,FZ+0.475,dr);                    // centre channel for the bar
  at(box(5.6,0.35,0.3,red),0,fh-1.55,FZ+0.58,dr);                      // ledge under the handle
  const hm=new THREE.Mesh(handleG,rub);hm.castShadow=true;at(hm,0,fh-0.95,FZ+0.75,dr);
  for(let x=-3.2;x<=3.21;x+=0.22) at(box(0.06,0.24,0.04,blkD),x,fh-1.05,FZ+0.98,dr);   // ribbed grip
  if(i===slots.length-1){at(box(3.1,Math.min(1.5,fh-1.6),0.04,M(0xe2343f,0.45)),6.0,fh-1.3,FZ+0.48,dr);
    const sw=at(box(2.2,0.08,0.03,white),6.0,fh-1.35,FZ+0.51,dr);sw.rotation.z=0.2}
  // tray, floor and dividers
  const th=Math.min(4.55,fh-0.5),dh=Math.max(0.6,th-0.95);
  at(block(16.9,13.0,th,0.2,0.03,red,0.3),0,0.15,FZ-6.5,dr);
  at(box(16.4,0.1,12.5,redD),0,0.22,FZ-6.5,dr);
  for(const x of [-2.8,2.8]) at(box(0.1,dh,12.3,blk),x,0.25+dh/2,FZ-6.5,dr);
  at(box(16.3,dh,0.1,blk),0,0.25+dh/2,FZ-6.5,dr);
  // ball-bearing slides: drawer member on the tray, middle member between
  for(const sx of [-1,1]){at(box(0.06,0.55,12.6,steel),sx*8.5,Math.min(2.3,th*0.5),FZ-6.6,dr);at(box(0.06,0.7,12.6,ribS),sx*8.56,Math.min(2.3,th*0.5),FZ-6.8,mid)}
  drawers.push({dr,mid,t:0,goal:0});
});

// ---------- security bar ----------
const BH=12.15, BY=0.48, BZ=8.98;
const barG=tube([[-2.6,0,0],[-2.25,0,0],[-2.25,BH,0],[2.25,BH,0],[2.25,0,0],[2.6,0,0]].map(a=>new THREE.Vector3(...a)),0.1);
const bar=new THREE.Group();bar.position.set(0,BY,BZ);root.add(bar);
const barM=new THREE.Mesh(barG,steel);barM.castShadow=true;bar.add(barM);

// ---------- fixed lid ----------
const LH=2.4,PD=0.75,LB=LH-PD;
const lid=new THREE.Group();lid.position.y=HB;root.add(lid);
at(block(21.6,15.9,LB,0.5,0.15,blk),0,0,0,lid);
at(block(21.6,15.9,0.6,0.5,0,blk,0.45),0,LB-0.3,0,lid);
const pk=[];
for(const s of [-1,1]){
  const X=(a,b)=>s>0?[a,b]:[-b,-a];
  pk.push([...X(1.5,5.6),-7.1,-2.9,1],[...X(6.0,9.9),-7.1,-2.9,1],[...X(1.5,9.9),-2.4,1.7,0],[...X(1.5,5.6),2.2,6.6,1],[...X(6.0,9.9),2.2,6.6,1]);
  at(box(0.2,0.7,8.5,rim),s*10.88,1.2,0,lid);                                 // end carry grips
  for(let z=-3.6;z<=3.61;z+=0.4) at(box(0.12,0.4,0.16,blkD),s*10.98,1.05,z,lid);
  const dot=new THREE.Mesh(new THREE.CylinderGeometry(0.13,0.13,0.06,14),red);dot.rotation.x=Math.PI/2;at(dot,s*9.9,0.75,7.97,lid);
}
pk.push([-0.85,0.85,-7.1,6.6,0]);
{const s=cham(21.6,15.9,0.5);
 for(const [x0,x1,z0,z1] of pk){const h=cham(x1-x0,z1-z0,0.001);
   s.holes.push(new THREE.Path(h.getPoints().map(p=>new THREE.Vector2(p.x+(x0+x1)/2,p.y-(z0+z1)/2))))}
 const g=new THREE.ExtrudeGeometry(s,{depth:PD,bevelEnabled:false,curveSegments:1});
 g.rotateX(-Math.PI/2);const m=new THREE.Mesh(g,blk);m.castShadow=m.receiveShadow=true;at(m,0,LB,0,lid)}
for(const [x0,x1,z0,z1,tab] of pk){const w=x1-x0,d=z1-z0,cx=(x0+x1)/2,cz=(z0+z1)/2;
  at(box(w-0.3,0.02,d-0.3,blkD),cx,LB+0.01,cz,lid);
  if(tab) at(box(Math.min(1.5,w*0.4),0.3,0.5,blk),cx,LB+0.15,z0+0.4,lid);
}
at(box(1.4,0.35,13.5,blk),0,LB+0.17,-0.3,lid);
const badge=at(box(3.4,0.04,1.5,red),5.8,LB+0.03,-0.35,lid);badge.rotation.y=0.12;
const bsw=at(box(2.5,0.045,0.12,white),5.8,LB+0.035,-0.45,lid);bsw.rotation.y=0.38;
for(let x=-8.4;x<=8.41;x+=2.1) at(box(1.8,1.3,0.3,blk),x,0.95,-7.95,lid);     // segmented back face
at(box(1.9,0.75,1.5,red),0,0.75,8.35,lid).userData.noTaper=1;                // red bar catch at the front
at(box(0.9,0.2,0.05,hole),0,0.75,9.11,lid).userData.noTaper=1;
// taper: outer walls lean in ~0.6" toward the top; pocket walls stay vertical
{const T=0.2;for(const m of [...lid.children]){if(!m.isMesh||m.userData.noTaper)continue;
  m.updateMatrix();const g=m.geometry.clone();g.applyMatrix4(m.matrix);const P=g.attributes.position;
  for(let i=0;i<P.count;i++){const x=Math.abs(P.getX(i)),z=Math.abs(P.getZ(i)),y=P.getY(i);
    const dist=Math.min(10.8-x,7.95-z,(18.25-x-z)/1.414),w=Math.min(1,Math.max(0,1-dist/0.4));
    const t=w*Math.min(1,Math.max(0,y/LH))+(1-w)*(y>0?1:0);
    P.setX(i,P.getX(i)*(1-T*t/10.8));P.setZ(i,P.getZ(i)*(1-T*t/7.95))}
  g.computeVertexNormals();m.geometry=g;m.position.set(0,0,0);m.rotation.set(0,0,0);m.scale.set(1,1,1)}}

let barT=0,barGoal=0;const NAMES={1:['Drawer'],2:['Bottom drawer','Top drawer'],3:['Bottom drawer','Middle drawer','Top drawer'],4:['Drawer 4','Drawer 3','Drawer 2','Drawer 1']};
return {root,target:7,dist:[22,130],views:{iso:[30,24,40],front:[0,9,54],side:[54,9,0],top:[0,62,0.01],back:[-12,20,-50]},
 buttons:[
  {label:()=>barGoal?'Lock bar':'Unlock bar',pressed:()=>!!barGoal,click:()=>{if(barGoal){barGoal=0;drawers.forEach(d=>d.goal=0)}else barGoal=1}},
  ...drawers.map((d,i)=>({label:()=>NAMES[drawers.length][i]||'Drawer '+(drawers.length-i),pressed:()=>!!d.goal,click:()=>{d.goal=d.goal?0:1;if(d.goal)barGoal=1}})).reverse()],
 tick(step){const allShut=drawers.every(d=>d.t<1e-4);
  if(barGoal===1||allShut)barT=mv(barT,barGoal,step*0.9);
  for(const d of drawers){if(d.goal===0||barT>=1)d.t=mv(d.t,d.goal,step*1.1);const z=TRAVEL*sm(d.t);d.dr.position.z=z;d.mid.position.z=z*0.5}
  bar.rotation.x=sm(barT/0.5)*Math.PI/2;bar.position.z=BZ-11.3*sm((barT-0.5)/0.5)}}
}

/* ===== the rest of the PACKOUT line: one parametric builder, sized from the catalog's published W x D x H ===== */
const clr=new THREE.MeshPhysicalMaterial({color:0xeaf3f7,roughness:0.06,metalness:0,transparent:true,opacity:0.3,side:THREE.DoubleSide,envMapIntensity:1.2,depthWrite:false});
const clrEdge=M(0xc9d6dc,0.2,0,{transparent:true,opacity:0.55});
function RR(w,h,r){const s=new THREE.Shape(),x=w/2,y=h/2;
  s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.quadraticCurveTo(x,-y,x,-y+r);s.lineTo(x,y-r);s.quadraticCurveTo(x,y,x-r,y);
  s.lineTo(-x+r,y);s.quadraticCurveTo(-x,y,-x,y-r);s.lineTo(-x,-y+r);s.quadraticCurveTo(-x,-y,-x+r,-y);return s}
/* Recessed handles. A lid is built from a floor slab plus a top layer with the pocket cut out of it, so a folded handle
   lies below the lid surface. Rects are [x0,x1,z0,z1] in lid inches, z toward the front. */
function clipHalf(p,ax,v,keepLess){const o=[],f=q=>keepLess?v-q[ax]:q[ax]-v;
  for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],da=f(a),db=f(b);if(da>=0)o.push(a);if(da*db<0){const k=da/(da-db);o.push([a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k])}}return o}
const polyArea=p=>Math.abs(p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a[0]*b[1]-b[0]*a[1]},0)/2);
function cutPoly(poly,rects){let L=[poly];for(const [x0,x1,z0,z1] of rects){const N=[];for(const p of L){const X=p.map(q=>q[0]),Z=p.map(q=>q[1]);
    if(Math.max(...X)<=x0||Math.min(...X)>=x1||Math.max(...Z)<=z0||Math.min(...Z)>=z1){N.push(p);continue}
    const m=clipHalf(clipHalf(p,0,x0,false),0,x1,true);
    for(const q of [clipHalf(p,0,x0,true),clipHalf(p,0,x1,false),clipHalf(m,1,z0,true),clipHalf(m,1,z1,false)]) if(q.length>2&&polyArea(q)>1e-3)N.push(q)}L=N}return L}
const outline=(w,d,c,x=0,z=0)=>{c=Math.min(c,w*0.45,d*0.45);const a=w/2,b=d/2;return [[-a+c,-b],[a-c,-b],[a,-b+c],[a,b-c],[a-c,b],[-a+c,b],[-a,b-c],[-a,-b+c]].map(q=>[q[0]+x,q[1]+z])};
function extrudePolys(L,y0,h,mat){const g=new THREE.ExtrudeGeometry(L.map(p=>new THREE.Shape(p.map(q=>new THREE.Vector2(q[0],-q[1])))),{depth:h,bevelEnabled:false});g.rotateX(-Math.PI/2);g.translate(0,y0,0);const m=new THREE.Mesh(g,mat);m.castShadow=m.receiveShadow=true;return m}
function pocketLid(par,w,d,LH,c,e,mat,rects,PD,floorM){const F=LH-PD,o=outline(w,d,c),L=cutPoly(o,rects);
  at(block(w,d,F,c,Math.min(e,F*0.4),mat),0,0,0,par);par.add(extrudePolys(L,F-e,PD,mat));
  const top=extrudePolys(L,LH-e,e,mat),P=top.geometry.attributes.position,E=o.map((q,i)=>{const r=o[(i+1)%8],l=Math.hypot(r[0]-q[0],r[1]-q[1]),n=[-(r[1]-q[1])/l,(r[0]-q[0])/l];return {n,k:n[0]*q[0]+n[1]*q[1]}});
  for(let i=0;i<P.count;i++){if(P.getY(i)<LH-1e-4)continue;let x=P.getX(i),z=P.getZ(i);const near=E.map(s=>({s,v:s.n[0]*x+s.n[1]*z-s.k})).filter(q=>q.v<e-1e-6).sort((a,b)=>a.v-b.v);   // bevel the outside edge
    if(near.length==1){const {s,v}=near[0];x+=s.n[0]*(e-v);z+=s.n[1]*(e-v)}
    else if(near.length>1){const [A,B]=near.map(q=>q.s),D=A.n[0]*B.n[1]-A.n[1]*B.n[0];if(Math.abs(D)>1e-3){const a=A.k+e,b=B.k+e;x=(a*B.n[1]-b*A.n[1])/D;z=(A.n[0]*b-B.n[0]*a)/D}}
    P.setX(i,x);P.setZ(i,z)}
  top.geometry.computeVertexNormals();par.add(top);
  for(const [x0,x1,z0,z1] of rects){const X0=Math.max(x0,-w/2+e),X1=Math.min(x1,w/2-e),Z0=Math.max(z0,-d/2+e),Z1=Math.min(z1,d/2-e);at(box(X1-X0,0.03,Z1-Z0,floorM),(X0+X1)/2,F+0.005,(Z0+Z1)/2,par)}}
/* o: span (outside of the arms), hg (pivot to bar center), aw arm width, th thickness, bar grip width; well = one open pocket, otherwise a U-shaped groove; out = arms run outside the lid ends */
function handleRects(o,dir){if(o.lift)return [[-0.86,0.86,-o.span/2-0.16,o.span/2+0.16]];const s=o.span/2,b=o.hg+o.bar/2+0.16,i=o.hg-o.bar/2-0.16;let L;
  if(o.well)L=[[-s-0.2,s+0.2,-b,0.8]];
  else{const fr=[-1.7,1.7,-i-0.02,-i+0.85];L=o.out?[[-99,99,-b,-i],fr]:[[-s-0.15,-s+o.aw+0.15,-b,0.62],[s-o.aw-0.15,s+0.15,-b,0.62],[-s-0.15,s+0.15,-b,-i],fr]}
  return dir=="d"?L.map(([x0,x1,z0,z1])=>[z0,z1,-x1,-x0]):L}
function foldHandle(par,o,TY,dir){const t=new THREE.Group(),g=new THREE.Group();t.position.set(0,TY-0.05-o.th/2,0);if(dir=="d")t.rotation.y=Math.PI/2;t.userData.grab=1;par.add(t);t.add(g);
  const cyl=(r,l,m)=>{const q=new THREE.Mesh(new THREE.CylinderGeometry(r,r,l,24),m);q.rotation.z=Math.PI/2;q.castShadow=true;return q};
  if(o.lift){at(block(o.span,1.4,o.th,0.22,0.09,o.gripM),0,-o.th/2,0,g);for(const s of [-1,1]) at(block(0.42,1.1,o.lift+0.05,0.08,0.02,o.armM),s*(o.span/2-0.32),-o.th/2-o.lift,0,g);
    return {rotation:{set x(v){g.position.y=o.lift*(1+v/(Math.PI/2))}}}}
  for(const s of [-1,1]){const x=s*(o.span/2-o.aw/2);at(block(o.aw,o.th-0.02,o.hg,0.14,0.05,o.armM),x,0,0,g);at(cyl(o.th/2-0.01,o.aw,o.armM),x,0,0,g);
    if(o.tube) at(block(o.aw+0.12,o.th,1.15,0.2,0.06,o.armM),x,o.hg-0.62,0,g)}
  if(o.tube){at(cyl(o.th/2-0.05,o.span-o.aw,alu),0,o.hg,0,g);if(o.sleeve){at(cyl(o.th/2-0.01,o.span*0.3,o.sleeve),0,o.hg,0,g);for(let x=-o.span*0.13;x<=o.span*0.131;x+=0.3) at(cyl(o.th/2,0.08,M(0x0a0a0a,0.9)),x,o.hg,0,g)}}
  else{const gg=new THREE.ExtrudeGeometry(RR(o.th-0.12,o.bar-0.12,0.24),{depth:o.span-0.2,bevelEnabled:true,bevelThickness:0.06,bevelSize:0.05,bevelSegments:2,curveSegments:8});gg.center();gg.rotateY(Math.PI/2);const q=new THREE.Mesh(gg,o.gripM);q.castShadow=true;at(q,0,o.hg,0,g);
    for(let x=-(o.span/2-1.4);x<=o.span/2-1.39;x+=0.32) at(box(0.07,0.05,o.th*0.75,M(0x0a0a0a,0.9)),x,o.hg+o.bar/2,0,g)}
  return g}
let BAIL=null;
function bailWire(){if(BAIL)return BAIL;const H=2.7;
  const P=[[-0.78,0,-0.32],[-0.78,0,0],[-0.78,H,0],[0.78,H,0],[0.78,0,0],[0.78,0,-0.32]].map(a=>new THREE.Vector3(...a));
  const pts=[P[0]];
  for(let i=1;i<P.length-1;i++){const p=P[i],a=P[i-1].clone().sub(p).normalize(),b=P[i+1].clone().sub(p).normalize();
    const pa=p.clone().addScaledVector(a,0.16),pb=p.clone().addScaledVector(b,0.16);pts.push(pa,pa.clone().add(pb).multiplyScalar(0.5).lerp(p,0.4),pb)}
  pts.push(P[P.length-1]);return BAIL=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,false,'centripetal'),90,0.075,10,false)}
// lever latch with a steel wire bail; y = lever hinge height, z = front face
function packLatch(root,x,y,z,s=1){
  const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);root.add(g);
  at(box(1.95,2.3,0.03,M(0x8e101a,0.75)),0,-1.0,-0.23,g);
  for(const k of [-1,1]) at(block(0.28,0.55,2.4,0.08,0.04,red),k*1.08,-2.2,0,g);
  const L=new THREE.Group();g.add(L);
  at(block(1.7,0.38,1.9,0.15,0.05,blk),0,-1.9,0,L);
  for(let a=-0.6;a<=0.61;a+=0.3) at(box(0.18,0.28,0.42,blk),a,0.06,0,L);
  at(box(0.95,0.6,0.05,rim),0,-0.55,0.21,L);
  for(const b of [-1.5,-1.3,-1.1]) at(box(1.45,0.09,0.06,rim),0,b,0.21,L);
  const B=new THREE.Group();B.position.set(0,-0.75,0.27);L.add(B);
  const b=new THREE.Mesh(bailWire(),steel);b.castShadow=true;B.add(b);return {L,B}}
// PACKOUT lid, built at the 21.6 x 15.9 in. size of the Tool Box lid and then scaled to fit
function packLid(LH,under,gr){                                    // gr: handle grooves, in this lid's own units
  const lid=new THREE.Group(),PD=gr?0.92:0.75,LB=LH-PD;
  at(block(21.6,15.9,LB,0.5,0.15,blk),0,0,0,lid);
  if(!gr) at(block(21.6,15.9,0.6,0.5,0,blk,0.45),0,LB-0.3,0,lid);
  const pk=[];
  for(const s of [-1,1]){const X=(a,b)=>s>0?[a,b]:[-b,-a];
    pk.push([...X(1.5,5.6),-7.1,-2.9,1],[...X(6.0,9.9),-7.1,-2.9,1],[...X(1.5,9.9),-2.4,1.7,0],[...X(1.5,5.6),2.2,6.6,1],[...X(6.0,9.9),2.2,6.6,1]);
    at(box(0.18,0.6,8.5,rim),s*10.88,LB*0.6,0,lid)}
  if(gr&&gr.compact) pk.splice(0,99,[1.7,9.5,-7.0,-2.7,1],[1.7,9.5,-2.2,1.9,0],[1.7,9.5,2.4,6.7,1],[-6.1,-1.7,-5.0,5.0,0]);else pk.push([-0.85,0.85,-7.2,6.6,0]);
  if(!gr)for(let a=-7.8;a<=7.81;a+=2.6){const r=at(box(0.6,0.4,0.6,blk),a,LH-0.55,-7.75,lid);r.rotation.x=0.45}
  const cb=(w,h,d,x,y,z,m)=>{for(const p of cutPoly(outline(w,d,0.01,x,z),gr)) lid.add(extrudePolys([p],y,h,m))};
  if(gr){lid.add(extrudePolys(cutPoly(outline(21.6,15.9,0.5),[...pk.map(q=>q.slice(0,4)),...gr]),LB,PD,blk));
    for(const [x0,x1,z0,z1] of gr) at(box(x1-x0-0.04,0.03,z1-z0-0.04,blkD),(x0+x1)/2,LB+0.005,(z0+z1)/2,lid)}
  else{const s=cham(21.6,15.9,0.5);
   for(const [x0,x1,z0,z1] of pk){const h=cham(x1-x0,z1-z0,0.001);s.holes.push(new THREE.Path(h.getPoints().map(p=>new THREE.Vector2(p.x+(x0+x1)/2,p.y-(z0+z1)/2))))}
   const g=new THREE.ExtrudeGeometry(s,{depth:PD,bevelEnabled:false,curveSegments:1});g.rotateX(-Math.PI/2);
   const m=new THREE.Mesh(g,blk);m.castShadow=m.receiveShadow=true;at(m,0,LB,0,lid)}
  for(const [x0,x1,z0,z1,tab] of pk){const w=x1-x0,d=z1-z0,cx=(x0+x1)/2,cz=(z0+z1)/2;
    if(gr) cb(w-0.3,0.02,d-0.3,cx,LB,cz,blkD);else at(box(w-0.3,0.02,d-0.3,blkD),cx,LB+0.01,cz,lid);if(tab&&!gr) at(box(Math.min(1.5,w*0.4),0.3,0.5,blk),cx,LB+0.15,z0+0.4,lid);if(tab&&gr) cb(Math.min(1.5,w*0.4),0.3,0.5,cx,LB,Math.max(z0,-6)+0.4,blk)}
  if(gr) gr.compact||cb(1.4,0.35,13.5,0,LB,-0.3,blk);else at(box(1.4,0.35,13.5,blk),0,LB+0.17,-0.3,lid);
  const badge=at(box(3.4,0.04,1.5,red),5.8,LB+0.03,-0.35,lid);badge.rotation.y=0.12;
  const sw=at(box(2.5,0.045,0.12,white),5.8,LB+0.035,-0.45,lid);sw.rotation.y=0.38;
  {const T=0.2;for(const m of [...lid.children]){if(!m.isMesh)continue;
    m.updateMatrix();const g=m.geometry.clone();g.applyMatrix4(m.matrix);const P=g.attributes.position;
    for(let i=0;i<P.count;i++){const x=Math.abs(P.getX(i)),z=Math.abs(P.getZ(i)),y=P.getY(i);
      const dist=Math.min(10.8-x,7.95-z,(18.25-x-z)/1.414),w=Math.min(1,Math.max(0,1-dist/0.4));
      const t=w*Math.min(1,Math.max(0,y/LH))+(1-w)*(y>0?1:0);P.setX(i,P.getX(i)*(1-T*t/10.8));P.setZ(i,P.getZ(i)*(1-T*t/7.95))}
    g.computeVertexNormals();m.geometry=g;m.position.set(0,0,0);m.rotation.set(0,0,0);m.scale.set(1,1,1)}}
  if(under){at(block(19.9,14.2,0.35,1.6,0.04,lidIn,0.3),0,-0.35,0,lid);at(block(19.9,14.2,0.12,1.6,0.03,lidIn),0,-0.12,0,lid);
    for(let i=-3;i<=3;i++) at(box(0.14,0.26,13.4,blk),i*2.75,-0.22,0,lid);for(let j=-1;j<=1;j++) at(box(19.2,0.26,0.14,blk),0,-0.22,j*3.5,lid)}
  return lid}

function buildPack(sp){
  const {W,D,H,kind}=sp,root=new THREE.Group(),FZ=(D-1.0)/2,tw=W-1.2,td=D-1.0;
  const LH=kind=="org"?(H<3?0.85:1.05):kind=="case"?2.5:2.2,HB=H-LH-(kind=="org"?0:0.2);
  const anim={open:0,goal:0},latches=[],btn=[];let pivot=null,handle=null,door=null;
  // ---------- body ----------
  if(kind=="org"){
    at(block(W-0.3,D-0.3,HB,1.0,0.08,red,0.35,{holeC:0.9}),0,0,0,root);
    at(block(W-1.0,D-1.0,0.15,0.8,0.02,redD),0,0.05,0,root);
    at(block(W-0.3,D-0.3,0.2,1.0,0.03,red,0.3,{holeC:0.9}),0,HB-0.2,0,root);              // seal rim
    for(const sz of [-1,1]) at(box(W-3.2,0.18,0.14,red),0,HB*0.5,sz*((D-0.3)/2+0.05),root); // wall rib
    if(H>6){at(box(W-1.1,HB-0.6,0.2,red),0,HB/2,-D*0.17,root);const dm=M(0x2a2b2d,0.6);                    // deep organizer: fixed cross wall and loose black dividers
      for(let i=1;i<4;i++) at(box(0.16,HB-0.8,D*0.62,dm),-(W-1.2)/2+i*(W-1.2)/4,HB/2-0.1,D*0.15,root);for(let i=1;i<3;i++) at(box(0.16,HB-0.8,D*0.27,dm),-(W-1.2)/2+i*(W-1.2)/3,HB/2-0.1,-D*0.325,root)}
    else{const nh=W>15?2:1,sp2=W>15?1.1:0,hwid=(W-1.2-sp2)/nh,bh=Math.max(0.5,HB-0.55),bd=(D-1.2)/3,bin=M(0xd21b29,0.42);   // removable red bins: two small, one wide, two small
      if(nh==2) at(box(sp2-0.2,HB*0.5,D-1.3,red),0,HB*0.25,0,root);
      for(let h=0;h<nh;h++){const x0=-(W-1.2)/2+h*(hwid+sp2);for(let j=0;j<3;j++)for(let i=0;i<(j==1?1:2);i++){const w=j==1?hwid:hwid/2;at(block(w-0.16,bd-0.16,bh,0.35,0.03,bin,0.12,{holeC:0.3}),x0+(i+0.5)*w,0.3,-(D-1.2)/2+(j+0.5)*bd,root)}}}
    // front handle under the lid seam
    const hw=Math.min(5.2,W*0.32);at(box(hw+1.2,Math.min(1.3,HB-0.5),0.05,M(0x6e0b14,0.8)),0,HB*0.48,(D-0.3)/2+0.01,root);
    const gg=new THREE.ExtrudeGeometry(RR(0.5,0.6,0.2),{depth:hw,bevelEnabled:true,bevelThickness:0.08,bevelSize:0.04,bevelSegments:2,curveSegments:6});gg.center();gg.rotateY(Math.PI/2);
    const g=new THREE.Mesh(gg,rub);g.castShadow=true;at(g,0,Math.max(0.5,HB*0.45),(D-0.3)/2+0.35,root);
    for(const s of [-1,1]) at(block(0.7,0.6,Math.min(1.2,HB-0.3),0.2,0.05,red),s*(hw/2+0.45),0.15,(D-0.3)/2+0.2,root);
  } else {
    const hollow=kind!="cab";
    at(block(tw,td,HB,1.7,0.12,red,hollow?0.42:0,{concave:true,holeC:2.1}),0,0,0,root);
    if(hollow){at(block(tw-0.84,td-0.84,0.22,2.1,0.02,red,0.45),0,HB-0.58,0,root);at(block(tw-0.7,td-0.7,0.35,0.3,0.04,redD),0,0.05,0,root)}
    for(const sx of [-1,1])for(const sz of [-1,1]){const cx=sx*(W/2-0.85),cz=sz*(D/2-0.85);
      if(sp.posts){at(block(1.7,1.7,1.0,0.45,0.1,red),cx,0,cz,root);at(block(1.7,1.7,2.1,0.45,0.1,red),cx,HB-0.8,cz,root);
        const PH=HB-1.8,pg=new THREE.ExtrudeGeometry(RR(1.25,0.62,0.2),{depth:PH,bevelEnabled:false,curveSegments:8});pg.rotateX(-Math.PI/2);
        const p=new THREE.Group();p.rotation.y=Math.atan2(sz,sx);const pm=new THREE.Mesh(pg,alu);pm.castShadow=true;p.add(pm);
        for(const f of [-1,1])for(const gx of [-0.2,0.2]) at(box(0.05,PH,0.03,aluRib),gx,PH/2,f*0.315,p);
        at(p,sx*(W/2-0.62),1.0,sz*(D/2-0.62),root);
        const sc=new THREE.Mesh(new THREE.CylinderGeometry(0.19,0.19,0.06,16),steel);sc.rotation.x=Math.PI/2;at(sc,cx-sx*0.1,0.5,sz*(D/2+0.02),root)}
      else at(block(1.5,1.5,HB+0.3,0.45,0.1,red),sx*(tw/2-0.55),0,sz*(td/2-0.55),root)}
    for(const sx of [-1,1]){                                          // ends: seams and cleat teeth
      for(const z of [-td*0.17,td*0.17]) at(box(0.03,HB-0.8,0.08,redD),sx*(tw/2+0.01),HB/2,z,root);
      for(let z=-(td/2-1.9);z<=td/2-1.89;z+=0.32) at(box(0.06,0.22,0.1,redD),sx*(tw/2+0.01),HB-0.25,z,root)}
    for(const sz of [-1,1]){at(box(tw-3.7,0.38,0.18,red),0,HB-0.45,sz*(td/2+0.07),root);at(box(tw-3.7,0.3,0.18,red),0,0.3,sz*(td/2+0.07),root);
      if(tw>14&&kind!="cab")for(const x of [-tw*0.225,tw*0.225]) at(box(0.32,HB-0.8,0.16,red),x,HB/2-0.1,sz*(td/2+0.06),root)}
    const hole=(x,y,r)=>{const c=new THREE.Mesh(new THREE.CylinderGeometry(r,r,0.08,24),dark);c.rotation.x=Math.PI/2;at(c,x,y,FZ+0.05,root);const q=new THREE.Mesh(new THREE.TorusGeometry(r+0.06,0.14,8,24),red);at(q,x,y,FZ+0.08,root)};
    if(kind=="box"&&W<15) hole(0,1.5,0.62);
    else if(kind=="box"&&H>15){at(trapezoid(5.0,6.6,3.6,0.16,red),0,0.25,FZ+0.02,root);at(block(3.4,0.3,2.3,0.35,0.06,blk),0,0.75,FZ+0.24,root);at(box(2.6,1.3,0.04,dark),0,2.05,FZ+0.41,root);for(let i=-3;i<=3;i++) at(box(0.18,0.5,0.14,red),i*0.62,3.4,FZ+0.24,root)}
    else if(kind!="cab"){if(HB>3.4) hole(0,3.15,0.62);                    // front grab handle low in the middle, round latch window above it
      const gl=Math.min(4.6,tw*0.42);
      at(box(gl+1,1.5,0.03,M(0x6e0b14,0.8)),0,1.35,FZ+0.02,root);at(box(gl+1.8,0.22,0.5,red),0,2.18,FZ+0.23,root);
      const gg=new THREE.ExtrudeGeometry(RR(0.62,0.82,0.28),{depth:gl,bevelEnabled:true,bevelThickness:0.12,bevelSize:0.06,bevelSegments:3,curveSegments:8});gg.center();gg.rotateY(Math.PI/2);
      const g=new THREE.Mesh(gg,rub);g.castShadow=true;at(g,0,1.35,FZ+0.52,root);
      for(let x=-(gl/2-0.3);x<=gl/2-0.29;x+=0.25) at(box(0.06,0.6,0.04,blkD),x,1.35,FZ+0.9,root);
      for(const s of [-1,1]) at(block(0.85,0.95,1.5,0.3,0.08,red),s*(gl/2+0.65),0.6,FZ+0.35,root)}
    if(HB>7&&kind!="cab"){const y=H>15?HB*0.56:W<15?HB*0.42:HB*0.68;                       // Milwaukee PACKOUT logo
      const l=at(box(Math.min(5,tw*0.4),0.75,0.03,white),0,y,FZ+0.04,root);l.rotation.z=0.06;
      at(box(Math.min(3.6,tw*0.3),0.4,0.03,white),Math.min(0.8,tw*0.05),y-0.85,FZ+0.04,root)}
  }
  // ---------- what comes inside ----------
  if(sp.foam){at(block(tw-1.0,td-1.0,HB-1.2,1.4,0.06,M(0x26282a,0.98)),0,0.35,0,root);for(const z of [-0.25,0,0.25]) at(box(tw-1.6,0.03,0.05,M(0x0d0e0f,1)),0,HB-0.83,z*td,root)}
  if(sp.trays){const tm=M(0x232527,0.6),w=tw*0.44,d=td-1.6,h=Math.min(3.4,HB*0.4),g=new THREE.Group();g.position.set(-tw/2+w/2+0.75,HB-h-0.85,0);root.add(g);
    at(block(w,d,h,0.8,0.05,tm,0.16,{holeC:0.7}),0,0,0,g);at(block(w-0.2,d-0.2,0.12,0.7,0.02,tm),0,0,0,g);at(block(0.7,d-0.4,h*0.95,0.1,0.05,tm),0,0,0,g)}
  if(sp.cells) dividers(root,tw-1.0,td-1.0,HB*0.62,0.35,0,2,3,redD);
  // ---------- lid ----------
  const lw=kind=="org"?W-0.3:W-0.5,ld=kind=="org"?D-0.3:D-0.3;
  const hinged=kind!="cab";
  const PY=HB+0.25,PZ=-(ld/2-0.05);
  pivot=new THREE.Group();pivot.position.set(0,hinged?PY:HB,hinged?PZ:0);root.add(pivot);
  const holder=new THREE.Group();holder.position.set(0,hinged?-0.25:0,hinged?-PZ:0);pivot.add(holder);let hO=null;
  if(kind=="org"){
    clearLid(holder,lw,ld,LH,1.0,0xf2f6f8,0xdde5e8);
  } else {
    // long handles drop into a U-shaped groove around the lid; the compact box carries front to back down its center line
    if(sp.handle){const dir=sp.handle;hO=dir=="w"?{span:lw-1.0,hg:ld/2-1.25,aw:0.95,th:0.82,bar:0.9,tube:1,sleeve:rub,armM:blk}:{span:ld*0.84,hg:lw/2-1.15,aw:0.85,th:0.82,bar:0.85,armM:blk,gripM:rub}}
    const kx=lw/21.6,kz=ld/15.9,gr=hO&&handleRects(hO,sp.handle).map(([a,b,c,d])=>[a/kx,b/kx,c/kz,d/kz]);if(gr&&W<15){gr.compact=1;gr.pop()}const L=packLid(LH,hinged,gr);L.scale.set(kx,1,kz);holder.add(L);
    if(hO) handle=foldHandle(holder,hO,LH,sp.handle);
    if(W>=15&&hinged){at(block(3.4,0.5,1.5,0.15,0.05,blk),0,LH-1.75,ld/2-0.12,holder);for(let i=0;i<6;i++) at(box(0.16,1.15,0.1,rim),(i-2.5)*0.5,LH-1.0,ld/2+0.16,holder)}
  }
  // latches
  const lx=sp.lx?[-W*sp.lx,W*sp.lx]:kind=="org"&&W<15?[-(W/2-1.3),W/2-1.3]:W>=15?[-W/3,W/3]:[0];
  if(kind=="org"){const s=Math.min(0.82,(HB+LH)/4.0);for(const x of lx){latches.push(packLatch(root,x,HB-0.05,(D-0.3)/2+0.12,s));
      at(box(1.9*s,0.24*s,0.5*s,tintEdge(0xdde5e8)),x,LH-0.2*s,ld/2+0.02,holder)}}
  else if(kind!="cab")for(const x of lx){latches.push(packLatch(root,x,HB-0.2,FZ+0.25,1));at(box(1.9,0.34,0.85,blk),x,1.95,ld/2-0.2,holder)}
  if(hinged){const kx=lw>15?[-7.5,-2.5,2.5,7.5]:[-lw/4,lw/4];
    for(const x of kx){const k=new THREE.Mesh(new THREE.CylinderGeometry(0.3,0.3,1.6,20),kind=="org"?clrEdge:blk);k.rotation.z=Math.PI/2;at(k,x,0.25,PZ,holder)}}
  // ---------- cabinet door ----------
  if(kind=="cab"){
    at(box(tw-1.6,HB-1.4,0.03,M(0x160709,0.95)),0,HB/2+0.1,FZ+0.01,root);                       // dark cavity
    for(const s of [-1,1]) at(box(0.4,HB-0.8,0.45,red),s*(tw/2-0.6),HB/2+0.1,FZ+0.22,root);
    at(box(tw-1.2,0.4,0.45,red),0,0.55,FZ+0.22,root);
    door=new THREE.Group();door.position.set(0,HB-0.35,FZ+0.45);root.add(door);
    const dh=HB-1.15;
    at(block(tw-1.5,0.4,dh,0.15,0.05,red),0,-dh,0,door).rotation.x=0;
    at(block(tw-2.6,0.12,dh-1.4,0.4,0.05,red),0,-dh+0.75,0.2,door);for(const s of [-1,1]) at(block(0.5,0.16,3.0,0.12,0.04,red),s*3.0,-dh+0.75,0.3,door);
    at(box(3.6,1.4,0.35,blk),0,-dh+0.8,0.3,door);at(box(2.6,0.35,0.1,blkD),0,-dh+0.75,0.5,door);
    const l=at(box(Math.min(5,tw*0.4),0.75,0.03,white),0,-dh*0.42,0.34,door);l.rotation.z=0.06;
    at(box(Math.min(3.6,tw*0.3),0.4,0.03,white),0.8,-dh*0.42-0.85,0.34,door);
    btn.push({label:()=>anim.goal?'Close door':'Open door',pressed:()=>!!anim.goal,click:()=>{anim.goal=anim.goal?0:1}});
  } else btn.push({label:()=>anim.goal?'Close lid':'Open lid',pressed:()=>!!anim.goal,click:()=>{anim.goal=anim.goal?0:1}});
  const hs={up:0,goal:0};if(handle)btn.push({label:()=>hs.goal?'Fold handle down':'Raise handle',pressed:()=>!!hs.goal,click:()=>{hs.goal=hs.goal?0:1}});
  const top=H+(hO?hO.hg-0.4:0),R=Math.hypot(W,D,top)*1.65,u=[27,19,33].map(v=>v/46.7);
  return {root,target:top*0.42,dist:[R*0.35,R*2.4],
   views:{iso:u.map((v,i)=>v*R+(i==1?top*0.2:0)),front:[0,top*0.45,R],side:[R,top*0.45,0],top:[0,R*1.05,0.01],back:[-R*0.2,top*0.6,-R*0.9]},
   buttons:btn,
   tick(step){anim.open=mv(anim.open,anim.goal,step*1.4);const o=anim.open;
     if(door){door.rotation.x=-sm(o)*1.62;return}
     const k=sm(o/0.4);for(const {L,B} of latches){L.rotation.x=-1.35*k;B.rotation.x=(Math.PI*0.97+1.35)*k}
     if(handle){hs.up=mv(hs.up,hs.goal,step*1.6);handle.rotation.x=-Math.PI/2*(1-sm(hs.up)*(1-sm(o/0.3)))}   // folded flat in its groove, and always while the lid is open
     pivot.rotation.x=-sm((o-0.25)/0.75)*LID_MAX}}
}
const PACK={"48-22-8422":{W:9.8,D:16.2,H:13.0,kind:"box",handle:"d",cells:1},"48-22-8450":{W:20.7,D:15.2,H:6.2,kind:"case",lx:0.25,foam:1},
 "48-22-8425":{W:22.1,D:16.2,H:11.1,kind:"box",posts:1,handle:"w",lx:0.25,trays:1},"48-22-8429":{W:22.05,D:16.14,H:16.93,kind:"box",posts:1,lx:0.23,trays:1},
 "48-22-8423":{W:22.0,D:16.25,H:17.0,kind:"box",posts:1,handle:"w",blackArms:1,lx:0.23,trays:1},"48-22-8445":{W:19.5,D:14.5,H:14.7,kind:"cab"},
 "48-22-8436":{W:9.8,D:16.2,H:2.5,kind:"org"},"48-22-8435":{W:9.8,D:15.2,H:4.6,kind:"org"},"48-22-8431":{W:19.7,D:16.3,H:2.5,kind:"org"},
 "48-22-8430":{W:19.7,D:15.2,H:4.6,kind:"org"},"48-22-8432":{W:19.7,D:15.2,H:7.0,kind:"org"}};

/* ===== DeWalt ToughSystem 2.0, DeWalt TSTAK, Klein MODbox, FLEX Stack Pack and ToughBuilt StackTech =====
   one parametric builder; each brand's colours, latches, corners, drawer fronts and logo come from the product photos */
const BRAND={
 tsys:{body:0x303235,lid:0x36383b,acc:0xfdb913,LH:2.3,drawerLH:1.9,lidStyle:"tsys",latchX:0.3,pillars:1,label:1,latch:{w:2.3,h:3.7,a:0x1a1b1d,b:0x34363a,bail:1,over:0.7},seal:0xfdb913,orgClip:0xfdb913,trim:1,panel:1,logo:"dewalt",bin:0xf09a00,face:0x2c2e31,faceLine:0xfdb913,pullStyle:"tsys",pull:{w:4.8,h:0.95,c:0xfdb913}},
 tstak:{body:0x45484c,lid:0x4c4f53,acc:0xf7ae1a,LH:2.3,drawerLH:1.7,lidStyle:"tstak",topText:0xf7ae1a,pillars:1,latchX:0.33,latch:{w:2.0,h:1.9,a:0xd9dcde,b:0xb4b8bb,metal:1,over:0.62},logo:"tstak",bin:0xe58f00,face:0x45484c,pullStyle:"tstak",pull:{w:"full",h:1.05,c:0xf7ae1a}},
 klein:{body:0xf4602a,lid:0x3f4245,LH:2.0,lidStyle:"klein",lidE:0.4,latch:{w:2.3,h:2.4,a:0x18191b,b:0x2e3033,bail:1,over:0.75},lidOver:0.15,frame:1.5,bottomLock:1,rail:1,seal:0xf4602a,pullStyle:"kl",logo:"klein",bin:0xe87322,tint:0xffd9c2,tintE:0xe8ddd6,face:0x3f4245,pullTop:1,pull:{w:4.6,h:0.7,c:0x0e0e0f,recess:1}},
 flex:{body:0x8b9095,lid:0x1f2022,LH:2.4,drawerLH:2.0,lidStyle:"flex",lidE:0.4,pillars:1,latchX:0.27,latch:{w:2.2,h:3.3,a:0x17181a,b:0x2a2c2f,over:0.68},corners:"flex",logo:"flex",bin:0x777d82,tint:0xb9c0c5,tintE:0x8f979c,face:0x8b9095,facePanel:1,pullLow:1,pull:{w:3.8,h:0.95,c:0x141517,recess:1},drawerLogo:1,strap:1},
 ridgid:{body:0x2f3134,lid:0x36383b,LH:2.5,drawerLH:2.5,lidStyle:"ridgid",lidE:0.5,round:1,pillars:1,latchX:0.34,latch:{w:2.7,h:3.3,a:0x17181a,b:0x2c2e31,bail:1,stripe:0xf36a21,over:0.72},seal:0xf36a21,sideWires:1,orgHandleC:0xf58a2e,bigLogo:1,logo:"ridgid",bin:0xe8641a,tint:0xffe3d2,tintE:0xe9dcd3,face:0x292b2e,pull:{w:4.4,h:1.0,c:0xf47b2a}},
 kobalt:{body:0x232425,lid:0x2b2c2e,acc:0x1f5fd1,lidStyle:"kob",kobTab:1,seal:0x2f74e6,orgClip:0x1f5fd1,frontHandleC:0x1f5fd1,pullStyle:"kob",LH:2.2,pillars:1,latchX:0.31,latch:{w:1.9,h:2.8,a:0x1f5fd1,b:0x2a4f96,bail:1},logo:"kobalt",bin:0x26282a,face:0x313335,pull:{w:1.6,h:0.7,c:0x5b6066},orgHandleC:0x1f5fd1,handleC:0x1f5fd1},
 ryobi:{body:0x4a4d50,lid:0xb4ca1a,LH:2.0,lidE:0.45,lidCh:1.6,latchX:0.36,frontHandleC:0xb4ca1a,latch:{w:2.1,h:2.9,a:0x1e2022,b:0x34373a,bail:1,over:0.72},studs:1,logo:"ryobi",bin:0x9db80e,face:0x44474a,pull:{w:4.8,h:1.7,c:0x85898d},logoOnPull:1,slide:M(0x1a1b1c,0.5),lockBar:1},
 craftsman:{body:0x222325,lid:0xdc1f22,boxLidOnly:1,LH:2.6,drawerLH:1.7,lidStyle:"tstak",topText:0xf4f4f4,sideBlk:1,pillars:1,latchX:0.33,latch:{w:2.1,h:1.9,a:0xdfe2e4,b:0xb4b8bb,metal:1,over:0.62},logo:"craftsman",bin:0xc2141a,face:0x222325,pullStyle:"tstak",pull:{w:"full",h:1.05,c:0xdc1f22}},
 tb:{body:0x2b2d30,lid:0x35373a,ch:2.0,lidCh:2.1,LH:1.7,drawerLH:1.5,trayLid:1,latchCenter:1,latch:{w:5.8,h:3.3,a:0x1f2023,b:0x24262a,stripe:0xf7941d,flat:1,over:0.5},lockTab:0xf7941d,pullStyle:"tb",slide:M(0x26282a,0.4,0.5),drawerLogo:1,drawerLogoLeft:1,vents:1,logo:"tb",bin:0xf08a22,binAlt:0x1d1e20,tint:0xc4cdd2,tintE:0x9aa4aa,face:0x26272a,pull:{w:5.0,h:1.0,c:0x0d0d0e,recess:1,stripe:0xf7941d}}};
const smoke=new THREE.MeshPhysicalMaterial({color:0xaab4ba,roughness:0.08,transparent:true,opacity:0.38,side:THREE.DoubleSide,envMapIntensity:1.2,depthWrite:false});
const dark=M(0x0c0c0d,0.95);
// lever latch hinged at its foot on the body; it tips forward to release the lid
function genLatch(root,x,y,z,L,s){
  const g=new THREE.Group();g.position.set(x,y,z);root.add(g);const A=M(L.a,L.metal?0.34:L.flat?0.42:0.5,L.metal?0.3:0,{envMapIntensity:L.metal?1:0.6}),B=M(L.b,0.35,L.metal?0.3:0.25);
  const w=L.w*s,h=L.h*s;
  at(block(w,0.32,h,0.12,0.04,A),0,0,0,g);
  if(L.flat){at(block(w*0.96,0.12,h*0.4,0.1,0.03,A),0,h*0.42,0.18,g)}
  else if(!L.metal){at(box(w*0.72,h*0.42,0.06,B),0,h*0.66,0.2,g);for(let i=0;i<4;i++) at(box(w*0.7,0.07,0.06,M(0x0a0a0a,0.8)),0,h*0.14+i*0.16*s,0.19,g)}
  else {at(box(w*0.8,0.08,0.06,M(0x8e9296,0.4,1)),0,h*0.35,0.19,g);at(box(w*0.8,0.08,0.06,M(0x8e9296,0.4,1)),0,h*0.6,0.19,g)}
  const k=new THREE.Mesh(new THREE.CylinderGeometry(0.16*s,0.16*s,w*0.9,12),A);k.rotation.z=Math.PI/2;at(k,0,0.05,0,g);
  if(L.stripe) at(box(w*(L.flat?0.5:0.55),0.14,0.05,M(L.stripe,0.45)),0,h*(L.flat?0.13:0.3),0.22,g);
  if(L.bail){const b=new THREE.Mesh(bailWire(),steel);b.castShadow=true;b.scale.set(w/1.9,h/2.9,s);b.position.set(0,h*0.12,0.25);g.add(b)}
  return g}
// molded top handle; sits on the lid so it lifts with it
function genHandle(par,span,hgt,armM,gripM,y,dir,heavy){
  const g=new THREE.Group();g.position.y=y;par.add(g);if(dir=="d")g.rotation.y=Math.PI/2;const k=heavy?1.4:1;
  for(const s of [-1,1]) at(block(0.9*k,1.1*k,hgt,0.2,0.06,armM),s*(span/2-0.45*k),0,0,g);
  const gg=new THREE.ExtrudeGeometry(RR(1.0*k,0.8*k,0.32*k),{depth:span-0.2,bevelEnabled:true,bevelThickness:0.08,bevelSize:0.05,bevelSegments:2,curveSegments:8});gg.center();gg.rotateY(Math.PI/2);
  const m=new THREE.Mesh(gg,gripM);m.castShadow=true;at(m,0,hgt+0.25*k,0,g);
  for(let x=-(span/2-1.4*k);x<=span/2-1.4*k+0.01;x+=0.3) at(box(0.07,0.06,0.85*k,M(0x0a0a0a,0.9)),x,hgt+0.66*k,0,g);
  return g}
function genLogo(root,S,cx,y,z,w){                       // brand mark on a front face, kept to simple shapes
  const W=M(0xf4f4f4,0.5),Y=M(0xfdbb13,0.45),K=M(0x111111,0.7),O=M(0xe8640f,0.5);
  if(S.logo=="plain"){at(box(3.2,0.55,0.03,W),cx,y+0.3,z,root);at(box(2.9,0.26,0.03,M(0xaeb3b7,0.5)),cx,y-0.24,z,root)}
  else if(S.logo=="dewalt"){at(box(Math.min(3.8,w*0.5),0.75,0.04,Y),cx,y+0.3,z,root);at(box(Math.min(3.8,w*0.5),0.08,0.04,Y),cx,y-0.18,z,root);at(box(Math.min(3.4,w*0.45),0.34,0.04,Y),cx,y-0.45,z,root)}
  else if(S.logo=="klein"){const onBody=root.userData.body,bw2=Math.min(3.4,w*0.45),pl=new THREE.Mesh(new THREE.ExtrudeGeometry(RR(bw2,1.2,0.55),{depth:0.06,bevelEnabled:false,curveSegments:8}),onBody?K:O);at(pl,cx,y,z,root);at(box(bw2*0.75,0.32,0.03,onBody?O:K),cx,y+0.2,z+0.08,root);at(box(bw2*0.6,0.26,0.03,onBody?W:K),cx,y-0.22,z+0.08,root)}
  else if(S.logo=="flex"){const l=at(box(Math.min(3.6,w*0.45),1.0,0.04,W),cx,y,z,root);l.rotation.z=-0.1;const t=at(box(Math.min(3.2,w*0.4),0.35,0.04,W),cx+0.2,y-0.85,z,root);t.rotation.z=-0.1}
  else if(S.logo=="tb"){const k=w>=30?2.0:w>12?1.75:1;at(box(3.3*k,0.68*k,0.04,W),cx,y,z,root);at(box(1.6*k,0.26*k,0.04,M(0xbfc3c6,0.5)),cx-0.75*k,y-0.58*k,z,root)}
  else if(S.logo=="ridgid"){const big=S.bigLogo&&root.userData.body&&w>15;const pw=big?w*0.38:Math.min(3.4,w*0.4),ph=big?2.6:0.9;at(box(pw,ph,0.05,M(0x111214,0.6)),cx,y,z,root);at(box(pw*0.8,ph*0.4,0.03,W),cx,y+ph*0.12,z+0.04,root);at(box(pw*0.8,ph*0.08,0.03,O),cx,y-ph*0.22,z+0.04,root)}
  else if(S.logo=="kobalt"){at(box(Math.min(4.2,w*0.45),1.1,0.05,K),cx,y,z,root);at(box(Math.min(3.4,w*0.38),0.5,0.03,W),cx,y,z+0.04,root)}
  else if(S.logo=="ryobi"){at(box(Math.min(2.6,w*0.3),1.0,0.05,M(0x1b1d1f,0.6)),cx,y,z,root);at(box(Math.min(2.0,w*0.24),0.4,0.03,W),cx,y+0.12,z+0.04,root);at(box(Math.min(1.2,w*0.14),0.2,0.03,M(0xc5e21b,0.5)),cx,y-0.28,z+0.04,root)}
  else if(S.logo=="craftsman"){at(box(Math.min(3.4,w*0.34),0.6,0.05,K),cx,y,z,root);at(box(Math.min(2.8,w*0.3),0.22,0.03,W),cx,y,z+0.04,root)}
  else if(S.logo=="tstak"){at(box(Math.min(3.0,w*0.3),0.55,0.06,M(0x9ea3a7,0.35,0.8)),cx,y,z,root)}}

function rblock(w,d,h,r,mat,inset=0){const s=RR(w,d,Math.min(r,w*0.45,d*0.45));
  if(inset)s.holes.push(new THREE.Path(RR(w-2*inset,d-2*inset,Math.max(0.2,r-inset)).getPoints(8)));
  const g=new THREE.ExtrudeGeometry(s,{depth:h,bevelEnabled:false,curveSegments:8});g.rotateX(-Math.PI/2);
  const m=new THREE.Mesh(g,mat);m.castShadow=m.receiveShadow=true;return m}
// clear organizer lid: low rim, thin top sheet and the molded cleat pads
const tints={};const tintClr=c=>tints[c]??=new THREE.MeshPhysicalMaterial({color:c,roughness:0.07,transparent:true,opacity:0.13,side:THREE.FrontSide,envMapIntensity:0.55,depthWrite:false});
const tintEdge=c=>tints['e'+c]??=M(c,0.2,0,{transparent:true,opacity:0.36,envMapIntensity:0.7,depthWrite:false});
function clearLid(par,lw,ld,LH,c,tint,edge,BL=block,studs=0){
  const sheet=tintClr(tint),rimM=tintEdge(edge??tint);
  at(BL(lw,ld,LH,c,0.05,rimM,0.42,{holeC:c*0.85}),0,0,0,par);
  at(BL(lw-0.7,ld-0.7,0.08,c*0.85,0,sheet),0,LH-0.12,0,par);
  const wide=lw>14,xs=wide?[-lw*0.24,lw*0.24]:[0],pw=wide?lw*0.34:lw*0.62;
  if(studs){const n=wide?3:2,r=Math.min(1.9,lw/(n*2.9));for(let i=0;i<n;i++)for(const z of [-1,1]){const s=new THREE.Mesh(new THREE.CylinderGeometry(r*0.94,r,0.34,8),rimM);s.rotation.y=Math.PI/8;at(s,(i-(n-1)/2)*lw/(n+0.35),LH-0.02,z*ld*0.22,par)}}
  else{for(const x of xs)for(const z of [-ld*0.27,ld*0.27]) at(block(pw,ld*0.16,0.12,0.25,0.03,rimM,0.16,{holeC:0.18}),x,LH-0.08,z,par);
    for(const x of xs) at(block(pw,ld*0.2,0.07,0.25,0.02,rimM,0.12,{holeC:0.18}),x,LH-0.08,0,par);
    if(wide) at(box(0.5,0.1,ld-1.6,rimM),0,LH-0.05,0,par)}
}
// underside of a lid: molded rib grid and the colored weather seal around the edge
function lidUnder(par,lw,ld,mat,seal){
  const nx=Math.max(2,Math.round(lw/3.6)),nz=3,w=lw-2.2,d=ld-2.2;
  for(let i=0;i<=nx;i++) at(box(0.13,0.3,d,mat),-w/2+i*w/nx,-0.13,0,par);for(let j=0;j<=nz;j++) at(box(w,0.3,0.13,mat),0,-0.13,-d/2+j*d/nz,par);
  if(seal) sealRing(par,lw-1.5,ld-1.5,-0.02,seal)}
function sealRing(par,w,d,y,c){const m=M(c,0.6);for(const s of [-1,1]){at(box(w,0.16,0.2,m),0,y,s*d/2,par);at(box(0.2,0.16,d,m),s*w/2,y,0,par)}}
// upright divider walls inside a drawer, tray or organizer
function dividers(par,w,d,h,y,z,cols,rows,m){for(let i=1;i<cols;i++) at(box(0.14,h,d,m),-w/2+i*w/cols,y+h/2,z,par);for(let j=1;j<rows;j++) at(box(w,h,0.14,m),0,y+h/2,z-d/2+j*d/rows,par)}
function trapezoid(wt,wb,h,dep,m){const s=new THREE.Shape();s.moveTo(-wb/2,0);s.lineTo(wb/2,0);s.lineTo(wt/2,h);s.lineTo(-wt/2,h);const g=new THREE.ExtrudeGeometry(s,{depth:dep,bevelEnabled:false});const q=new THREE.Mesh(g,m);q.castShadow=q.receiveShadow=true;return q}
function buildGen(sp){
  const S0=BRAND[sp.b],{W,D,H,kind}=sp,isOrg=kind=="org",solid=kind=="drawer"||kind=="cab",root=new THREE.Group();root.userData.body=1;
  const S={...S0,...(S0.boxLidOnly&&kind!="box"?{lid:0x2a2c2f}:{}),...(sp.o||{})};
  const BL=(w,d,h,c,e,m,ins=0,o={})=>S.round?rblock(w,d,h,c*1.8,m,ins):block(w,d,h,c,e,m,ins,o);
  const bodyM=M(S.body,0.58),lidM=M(S.lid,0.55),accM=S.acc?M(S.acc,0.45):null,faceM=M(S.face,0.55),blkM=M(0x141517,0.6);
  const LH=sp.LH??(isOrg?Math.min(1.0,H*0.24):kind=="drawer"&&S.drawerLH?S.drawerLH:Math.min(S.LH,H*0.34)),HB=H-LH,FT=isOrg?0.18:0.42;   // FT: feet
  const ov=S.lidOver&&!isOrg&&!sp.mb?S.lidOver:0,bw=W-0.4-2*ov,bd=D-0.4-2*ov,FZ=bd/2;
  const anim={open:0,goal:0},latches=[],btn=[],drawers=[],hs={up:0,goal:0},flaps=[];let pivot=null,door=null,fold=null,hUp=0;
  // ---------- body, feet, wall ribs ----------
  const CH=sp.cornerLat?1.7:S.ch||0.9;at(BL(bw,bd,HB-FT,CH,0.08,sp.clearBase?tintEdge(0xb9c0c4):bodyM,solid?0:0.3,{holeC:CH>1?CH*0.9:0.8}),0,FT,0,root);
  if(!solid) at(BL(bw-0.5,bd-0.5,0.15,0.7,0.02,sp.clearBase?tintEdge(0xb9c0c4):M(S.body,0.75)),0,FT+0.03,0,root);
  const lf=S.latchX&&W>=15?S.latchX:0.3,lx=S.latchCenter?[0]:kind=="box"||kind=="cab"||kind=="drawer"?(S.latchCenter?[0]:W>=15?[-W*lf,W*lf]:sp.latch2?[-W*0.27,W*0.27]:[0]):W>=9?[-(W/2-Math.min(4.2,W*0.2)),W/2-Math.min(4.2,W*0.2)]:[0];
  const footX=W>=15?[-(bw/2-2.2),bw/2-2.2]:[-(bw/2-1.6),bw/2-1.6];
  for(const x of footX)for(const z of [-1,1]) at(block(W>=15?3.0:2.0,1.7,FT+0.12,0.35,0.05,bodyM),x*(CH>1?0.86:1),0,z*(bd/2-0.95),root);
  if(S.pillars&&kind=="box"){const pw=(S.latch?.w??2)*0.95+0.7;for(const x of lx)for(const z of [-1,1]) at(block(pw,0.4,HB-FT-0.5,0.14,0.05,bodyM),x,FT+0.1,z*(bd/2+0.03),root)}
  if(!isOrg&&HB>4)for(const sx of [-1,1]){for(const z of [-0.36,0.36]) at(box(0.18,HB-FT-0.9,0.7,bodyM),sx*(bw/2+0.05),(HB+FT)/2-0.1,z*bd,root);
    if(HB>9)for(const z of [-0.12,0.12]) at(box(0.14,HB*0.42,0.28,bodyM),sx*(bw/2+0.04),FT+HB*0.24,z*bd,root)}
  if(S.rail){for(const sx of [-1,1]){at(box(0.1,0.34,bd*0.72,M(0x7a2c10,0.8)),sx*(bw/2+0.03),HB*(HB>9?0.55:0.72),0,root);for(let z=-bd*0.34;z<=bd*0.341;z+=0.62) at(box(0.16,0.42,0.22,bodyM),sx*(bw/2+0.06),HB*(HB>9?0.55:0.72),z,root)}}
  else for(const sx of [-1,1]){const gh=Math.min(1.35,HB*0.26),gd=Math.min(6.2,bd*0.42);at(box(0.05,gh,gd,dark),sx*(bw/2+0.015),HB*0.68,0,root);at(box(0.24,0.24,gd+0.4,bodyM),sx*(bw/2+0.09),HB*0.68+gh/2+0.08,0,root)}
  if(!isOrg) for(const sz of [-1,1]) at(box(bw-Math.max(1.9,2*CH+0.1),0.34,0.14,bodyM),0,HB-0.24,sz*(bd/2+0.03),root);   // rim under the lid
  if(S.corners=="flex"){const bk=M(0x111214,0.6);
    for(const sx of [-1,1])for(const sz of [-1,1]){at(block(1.5,1.5,Math.min(1.2,HB*0.22),0.4,0.08,bk),sx*(bw/2-0.62),0,sz*(bd/2-0.62),root);
      const p=new THREE.Group();p.position.set(sx*(bw/2-0.36),0,sz*(bd/2-0.36));p.rotation.y=Math.atan2(sx,sz);root.add(p);const ph=HB-Math.min(1.2,HB*0.22)-(HB>6?2.4:0.7),py=Math.min(1.2,HB*0.22)+ph/2;
      at(box(1.15,ph,0.1,alu),0,py,0.2,p);for(const f of HB>6?[-0.32,0,0.32]:[0]){const r=new THREE.Mesh(new THREE.CylinderGeometry(0.1,0.1,0.05,12),blkM);r.rotation.x=Math.PI/2;at(r,0,py+f*ph,0.26,p)}
      if(HB>6)for(let i=0;i<3;i++) at(box(1.5,0.16,0.18,bodyM),0,HB-0.7-i*0.5,0.18,p)}}
  if(S.vents){const ph=HB-FT-0.9,pm=M(0x4b4e52,0.42,0.35),n=Math.max(2,Math.floor((ph-0.8)/1.25)),scr=M(0x6b6f73,0.4,0.6);
    for(const sx of [-1,1])for(const sz of [-1,1]){const p=new THREE.Group();p.position.set(sx*(bw/2-CH/2),FT+0.4,sz*(bd/2-CH/2));p.rotation.y=Math.atan2(sx,sz);root.add(p);
      at(block(CH*1.414-0.12,0.16,ph,0.05,0.03,pm),0,0,0.05,p);if(sp.key&&sx>0&&sz>0){const k=new THREE.Mesh(new THREE.CylinderGeometry(0.42,0.42,0.16,20),steel);k.rotation.x=Math.PI/2;at(block(1.2,0.12,1.7,0.2,0.04,M(0xb9bdc0,0.35,0.5)),0,ph*0.6-0.85,0.2,p);at(k,0,ph*0.6,0.32,p)}
      for(let i=0;i<n;i++)for(const x of [-0.42,0.42]) at(box(0.34,0.76,0.03,M(0x060607,0.9)),x,ph/2+(i-(n-1)/2)*(ph-0.7)/n,0.15,p);
      for(const x of [-1,1])for(const y of [0.3,ph-0.3]){const s=new THREE.Mesh(new THREE.CylinderGeometry(0.1,0.1,0.05,10),scr);s.rotation.x=Math.PI/2;at(s,x*(CH*0.707-0.25),y,0.15,p)}}}
  if(S.lockTab){const dr=kind=="drawer",lx0=bw/2-CH-1.35,lh=dr?0.6:1.5;                               // stack lock: orange slide with a silver lever
    at(box(1.9,lh+0.5,0.05,dark),lx0,FT+0.35+lh/2,FZ+0.03,root);at(box(1.55,lh*0.82,0.14,M(S.lockTab,0.45)),lx0,FT+0.35+lh/2,FZ+0.08,root);at(block(0.42,0.34,lh+0.35,0.08,0.03,M(0xd4d7d9,0.35,0.4)),lx0+0.25,FT+0.18,FZ+0.24,root);
}
  if(S.trim&&kind=="box")for(const sz of [-1,1]){at(box(bw-1.4,0.16,0.08,accM),0,HB-0.06,sz*(bd/2+0.07),root);at(box(0.08,0.16,bd-1.4,accM),sz*(bw/2+0.07),HB-0.06,0,root)}
  if(sp.mb)for(const sx of [-1,1])for(const sz of [-1,1]) at(block(1.5,2.4,H-1.1-FT,0.5,0.1,bodyM),sx*(W/2-0.8),FT,sz*(bd/2-1.15),root);   // Klein: orange corner posts stand up beside the lid
  if(sp.mb)for(const sx of [-1,1]){const a=(W-3.1)/2-0.45,b=bw/2-0.2;at(box(b-a,0.3,bd-0.5,bodyM),sx*(a+b)/2,HB-0.15,0,root)}
  if(sp.mb)for(const sx of [-1,1]) at(box(0.6,HB>9?2.4:1.4,bd-4,bodyM),sx*(W/2-0.5),HB-(HB>9?1.3:0.8),0,root);
  // ---------- drawers ----------
  if(kind=="drawer"){
    const fr=sp.fr,n=fr.length,top=HB-0.5,bot=S.vents?1.45:S.bottomLock?1.15:0.85,gap=0.16,av=top-bot-gap*(n-1),tot=fr.reduce((a,b)=>a+b,0),fm=S.vents?CH+0.08:S.frame||0.8;
    const x0=-bw/2+fm,x1=S.strap?bw*0.27:bw/2-fm,fw=x1-x0,fc=(x0+x1)/2,pull=S.pull,pm=M(pull.c,0.45);let y=bot;
    if(S.strap){at(box(bw/2-x1-1.5,HB-FT-1.0,0.22,bodyM),(x1+bw/2-0.4)/2+0.35,(HB+FT)/2,FZ+0.1,root);for(const k of [0.3,0.85]) at(box(0.34,HB-FT-0.2,0.42,blkM),x1+k,(HB+FT)/2,FZ+0.3,root)}
    fr.forEach((f,i)=>{const fh=av*f/tot,topD=i==n-1;
      at(box(fw+0.12,fh+0.1,0.02,dark),fc,y+fh/2,FZ+0.01,root);
      const dr=new THREE.Group();dr.position.y=y;root.add(dr);
      at(block(fw,0.36,fh,0.14,0.06,faceM),fc,0,FZ+0.18,dr);
      if(S.faceLine){const fl=M(S.faceLine,0.45);at(box(fw-0.5,0.13,0.05,fl),fc,0.2,FZ+0.37,dr);at(box(fw-0.5,0.13,0.05,fl),fc,fh-0.2,FZ+0.37,dr);for(const s of [-1,1]) at(box(0.13,fh-0.4,0.05,fl),fc+s*(fw/2-0.25),fh/2,FZ+0.37,dr);
        for(const s of [-1,1])for(const k of [0.24,0.34]) at(box(0.1,fh-0.9,0.06,faceM),fc+s*fw*k,fh/2,FZ+0.38,dr)}
      if(S.facePanel)for(const s of [-1,1]) at(block(fw*0.3,0.16,fh-0.7,0.3,0.05,faceM),fc+s*fw*0.33,0.35,FZ+0.4,dr);
      if(S.pullStyle=="tstak"){const ph=Math.min(0.85,fh*0.34),ty=fh-ph-0.05;at(block(fw+0.5,0.42,ph,0.1,0.05,pm),fc,ty,FZ+0.42,dr);at(block(fw*0.42,0.5,ph*1.75,0.3,0.06,pm),fc,ty-ph*0.72,FZ+0.46,dr);at(box(fw*0.2,ph*0.7,0.04,M(0x3c4043,0.4)),fc,ty,FZ+0.73,dr)}
      else if(S.pullStyle=="tb"){const ph=Math.min(1.7,fh*0.56),pw=5.4,y0=Math.max(0.12,sp.fr.length==1&&fh>8?fh-ph-1.0:fh-ph-Math.min(0.55,fh*0.16));   // framed pocket, lip below, orange line
        at(trapezoid(pw+0.9,pw+0.1,ph+0.3,0.14,faceM),fc,y0-0.18,FZ+0.36,dr);at(trapezoid(pw,pw-0.7,ph-0.1,0.02,dark),fc,y0,FZ+0.51,dr);at(block(pw-0.6,0.5,0.42,0.14,0.05,faceM),fc,y0-0.1,FZ+0.62,dr);at(box(2.7,0.13,0.1,M(0xf7941d,0.4)),fc+0.2,y0+ph*0.62,FZ+0.55,dr)}
      else if(S.pullStyle=="kob"){const cw=fw*0.56,cx=fc-fw*0.02,lip=Math.min(0.62,fh*0.2);                                                              // sunken center panel under a full-width lip
        for(const [a,b] of [[x0,cx-cw/2],[cx+cw/2,x1]]) at(block(b-a-0.06,0.3,fh-0.1,0.08,0.04,faceM),(a+b)/2,0.05,FZ+0.44,dr);
        at(block(cw,0.42,lip,0.08,0.04,faceM),cx,fh-lip-0.05,FZ+0.5,dr);at(box(cw-0.3,0.2,0.04,dark),cx,fh-lip-0.16,FZ+0.38,dr);
        at(box(2.3,0.62,0.05,M(0xaab0b5,0.25,0.1,{transparent:true,opacity:0.75})),cx+cw/2-0.4,fh-0.42,FZ+0.73,dr);
        if(i==0) genLogo(dr,{logo:"plain"},cx+cw*0.24,Math.min(fh*0.32,2.2),FZ+0.4,8)}
      else if(S.pullStyle=="kl"){const pw=Math.min(6.4,fw*0.55),ph=Math.min(1.5,fh*0.36),low=i==0;                                                         // wedge-shaped grip along the bottom edge
        at(trapezoid(pw-1.5,pw,ph+0.22,0.1,M(0x4a4d50,0.5)),fc,0.02,FZ+0.36,dr);at(trapezoid(pw-1.9,pw-0.5,ph,0.03,dark),fc,0.02,FZ+0.46,dr);if(!low) at(block(pw-0.9,0.4,0.28,0.1,0.04,faceM),fc,0.02,FZ+0.6,dr);
        const ly=fh-Math.min(1.0,(fh-ph)*0.5+0.05),fit=Math.min(1,(fh-ph-0.25)/1.25),main=i==(sp.logoDrawer??n-1);
        if(main){const h=new THREE.Group();h.position.set(fc,ly,FZ+0.4);h.scale.set(fit,fit,1);dr.add(h);genLogo(h,S,0,0,0,fw)}
        if(n==1&&fh>8||!main&&sp.logoDrawer==null) at(block(1.25*Math.max(0.7,fit),0.05,0.72*Math.max(0.7,fit),0.12,0.01,M(0xd6d9db,0.5)),fc,n==1?fh-2.7:ly-0.35*fit,FZ+0.4,dr)}
      else if(S.pullStyle=="tsys"){const ph=Math.min(1.7,fh*0.5);at(box(5.0,ph,0.05,dark),fc,fh/2,FZ+0.38,dr);at(block(4.8,0.4,ph*0.52,0.14,0.05,pm),fc,fh/2-0.02,FZ+0.5,dr);at(box(3.0,ph*0.2,0.03,dark),fc,fh/2+ph*0.26,FZ+0.72,dr);at(box(4.2,0.22,0.36,blkM),fc,fh/2-ph*0.42,FZ+0.52,dr)}
      else{const pw=Math.min(pull.w,bw*0.4),ph=Math.min(pull.h,fh*0.3),py=S.pullTop?fh-ph/2-0.35:S.pullLow?Math.min(1.15,fh*0.3):S.logoOnPull?fh*0.55:fh>4?fh-1.3:fh*0.58,px=S.pullSide?fc+fw/2-pw/2-0.9:fc;
        if(pull.recess){at(block(pw+1.1,0.2,ph+0.75,0.2,0.05,faceM),px,py-ph/2-0.35,FZ+0.42,dr);at(box(pw+0.4,ph+0.3,0.04,dark),px,py,FZ+0.53,dr);at(box(pw,ph*0.45,0.14,pm),px,py+ph*0.12,FZ+0.57,dr)}
        else{if(S.logoOnPull){at(trapezoid(pw+0.5,pw-0.7,ph+0.3,0.2,faceM),px,py-ph/2-0.15,FZ+0.36,dr);at(trapezoid(pw,pw-1.1,ph,0.12,i==n-1?M(0x202224,0.6):pm),px,py-ph/2,FZ+0.52,dr);if(i==n-1) genLogo(dr,S,px,py+0.05,FZ+0.67,8)}
        else{at(block(pw+0.9,0.24,ph+0.6,0.25,0.05,faceM),px,py-ph/2-0.3,FZ+0.42,dr);at(block(pw,0.3,ph,0.1,0.05,pm),px,py-ph/2,FZ+0.6,dr)}}
        if(pull.stripe) at(box(pw*0.7,0.12,0.05,M(pull.stripe,0.45)),fc,py-ph/2-0.5,FZ+0.4,dr)}
      const th=Math.max(0.6,Math.min(fh-0.4,4.5)),tray=block(fw-0.8,bd-2.6,th,0.15,0.03,faceM,0.22);at(tray,fc,0.15,FZ-(bd-2.6)/2,dr);
      at(box(fw-1.2,0.08,bd-3.0,M(S.face,0.8)),fc,0.2,FZ-(bd-2.6)/2,dr);
      if(S.logoBottomDrawer&&i==0) genLogo(dr,S,x0+2.4,fh*0.5,FZ+0.4,8);
      if(S.drawerLogo&&i==(sp.logoDrawer??n-1)) genLogo(dr,S,S.drawerLogoLeft?x0+2.2:fc,S.drawerLogoLeft?fh-0.8:S.logo=="flex"?(fh>5.5?fh*0.62:fh-0.72):Math.max(0.75,Math.min(fh-1.9,fh*(S.logo=="flex"?0.3:0.5))),FZ+0.4,S.drawerLogoLeft?9:S.logo=="flex"&&fh<5?6:fw);
      if(sp.big&&i==0) genLogo(dr,S,fc,fh*0.48,FZ+0.4,30);
      if(sp.ribbed){for(let k=0;k<7;k++) at(box(8.2,0.1,0.08,dark),fc-fw*0.14,fh*0.16+k*0.34,FZ+0.38,dr)}
      {const iw=fw-1.2,id=bd-3.0,zc=FZ-(bd-2.6)/2,sl=S.slide??steel;for(const s of [-1,1]) at(box(0.07,Math.min(0.5,th*0.3),bd-3.2,sl),fc+s*(fw/2-0.36),th*0.45+0.15,zc,dr);   // slides and what sits in the drawer
        const D2=sp.div&&(typeof sp.div[0]=="number"?sp.div:sp.div[i]);if(D2){const g=new THREE.Group();g.position.x=fc;dr.add(g);dividers(g,iw,id,th*0.82,0.26,zc,D2[0],D2[1],M(sp.divC??0x17181a,0.6))}
        if(sp.cups){const g=new THREE.Group();g.position.set(fc,0,0);dr.add(g);for(let a=0;a<3;a++)for(let b=0;b<2;b++){const cw=iw/3-0.2,cd=id/2-0.2;at(block(cw,cd,th*0.86,0.3,0.03,M(0xf0a21a,0.5),0.1,{holeC:0.25}),-iw/2+(a+0.5)*iw/3,0.26,zc-id/2+(b+0.5)*id/2,g);at(block(cw,cd,0.1,0.3,0.02,tintEdge(0xf5e6cf)),-iw/2+(a+0.5)*iw/3,0.26+th*0.86,zc-id/2+(b+0.5)*id/2,g)}}}
      drawers.push({dr,t:0,goal:0});y+=fh+gap});
    if(S.kobTab)for(const s of [-1,1]) at(block(0.32,1.0,1.5,0.12,0.04,accM),s*(bw/2+0.05),HB-2.6,FZ-0.75,root);
    if(S.sideWires)for(const s of [-1,1]){const x=s*(bw/2-0.42),y0=HB*0.2,y1=HB-1.4;
      const c=new THREE.CatmullRomCurve3([[y0,0.15],[y0,0.62],[y0+0.35,0.78],[y1-0.35,0.78],[y1,0.62],[y1,0.15]].map(([yy,z])=>new THREE.Vector3(x,yy,FZ+z)),false,'catmullrom',0.12);
      const w=new THREE.Mesh(new THREE.TubeGeometry(c,40,0.13,8),steel);w.castShadow=true;root.add(w);at(block(0.95,0.5,HB*0.34,0.2,0.05,blkM),x,HB*0.36,FZ+0.35,root)}
    if(S.sideLatch){at(box(0.75,1.1,0.25,steel),bw/2-0.55,HB*0.42,FZ+0.13,root);at(box(0.3,0.5,0.1,dark),bw/2-0.55,HB*0.42,FZ+0.27,root)}
    if(S.bottomLock){at(box(3.0,0.85,0.5,blkM),0,FT+0.4,FZ+0.3,root);at(box(2.0,0.3,0.1,dark),0,FT+0.42,FZ+0.57,root);if(H>10&&!sp.bar) at(block(bw*0.62,0.24,0.42,0.1,0.04,M(0x5b6065,0.5)),0,FT-0.16,FZ+0.5,root)}
    const flap=(x,m,tw=0.42)=>{const f=new THREE.Group();f.position.set(x,FT+0.2,FZ+0.62);root.add(f);at(box(tw,HB-FT+0.2,0.24,m),0,(HB-FT+0.2)/2,0,f);at(box(tw+0.5,0.5,0.5,blkM),0,0,-0.05,f);at(box(tw+0.4,0.5,0.42,blkM),0,HB-FT+0.1,0,f);flaps.push(f)};   // locking bar: swings down before a drawer opens
    if(sp.bar) flap(-bw*0.33,M(0x5b6065,0.5),0.7);
    if(S.lockBar) flap(-bw*0.2,blkM,0.34);
    const nm={1:['Drawer'],2:['Bottom drawer','Top drawer'],3:['Bottom drawer','Middle drawer','Top drawer'],4:['Drawer 4','Drawer 3','Drawer 2','Drawer 1']}[n];
    drawers.forEach((d,i)=>btn.push({label:()=>nm[i],pressed:()=>!!d.goal,click:()=>{d.goal=d.goal?0:1}}));btn.reverse();
  }
  // ---------- organizer insides ----------
  const uHandle=(hw,hh,yb,z,armM,gripM)=>{at(box(hw+0.5,hh+0.35,0.05,dark),0,yb+hh/2+0.05,FZ+z+0.02,root);   // U-shaped front handle in its recess
    for(const s of [-1,1]) at(block(0.75,0.6,hh,0.16,0.05,armM),s*(hw/2),yb,FZ+z+0.32,root);
    const gg=new THREE.ExtrudeGeometry(RR(0.7,Math.min(0.75,hh*0.5),0.24),{depth:hw,bevelEnabled:true,bevelThickness:0.05,bevelSize:0.04,bevelSegments:2,curveSegments:6});gg.center();gg.rotateY(Math.PI/2);const g=new THREE.Mesh(gg,gripM);g.castShadow=true;at(g,0,yb+Math.min(0.38,hh*0.25),FZ+z+0.4,root)};
  if(isOrg){const cut=CH>1.4?1.3:0,rows=sp.rows??(D>14?[4,2,4]:[4,4]).map(k=>W>15?k:k==4?2:1),nz=rows.length,cd=(bd-0.9-cut)/nz,bh=Math.max(0.5,HB-FT-0.3),binM=M(S.bin,0.5),alt=S.binAlt!=null?M(S.binAlt,0.6):null;
    if(sp.walls){const [c,r]=sp.walls,ww=bw-0.9,wd=bd-0.9,a=M(sp.wallC??0x17181a,0.55),b=M(sp.wallC2??sp.wallC??0x17181a,0.55);           // loose dividers standing in the open tray
      for(let i=1;i<c;i++) at(box(0.14,bh,wd,a),-ww/2+i*ww/c,FT+0.2+bh/2,0,root);for(let j=1;j<r;j++)for(let i=0;i<c;i++) at(box(ww/c,bh,0.14,i>0&&i<c-1?a:b),-ww/2+(i+0.5)*ww/c,FT+0.2+bh/2,-wd/2+j*wd/r,root)}
    else rows.forEach((nx,j)=>{const cw=(bw-0.9-cut)/nx;for(let i=0;i<nx;i++) at(block(cw-0.14,cd-0.14,bh,0.22,0.03,(sp.frontAlt?j==0:alt&&!(i>0&&i<nx-1))?alt:binM,0.1,{holeC:0.2}),-(bw-0.9-cut)/2+(i+0.5)*cw,FT+0.15,-(bd-0.9-cut)/2+(nz-1-j+0.5)*cd,root)});
    const hc=M(S.orgHandleC??0x141517,0.6);if(!sp.noH) uHandle(Math.min(5.4,W*0.34),Math.min(2.0,HB*0.66),FT+0.12,0,S.logo=="ridgid"||sp.o?.body?bodyM:hc,hc)}
  if(isOrg&&S.seal) sealRing(root,bw-0.7,bd-0.7,HB+0.06,S.seal);
  // ---------- boxes: front details ----------
  if(kind=="box"){
    if(sp.wallsIn){const [c,r]=sp.wallsIn;dividers(root,bw-1.0,bd-1.0,HB*0.6,FT+0.2,0,c,r,M(sp.wallC??0x17181a,0.6))}
    if(sp.tray){const tw=(bw-1.1)*sp.tray,tm=M(sp.trayC??0x1b1c1e,0.6),th=Math.min(2.4,HB*0.34);const g=new THREE.Group();g.position.set(-(bw-1.1)/2+tw/2+0.05,HB-th-0.5,0);root.add(g);
      {const tc=sp.tray>0.9?(CH>1?1.9:S.round?1.8:0.7):0.6;at(block(tw,bd-1.3,th,tc,0.04,tm,0.14,{holeC:tc-0.08}),0,0,0,g);at(block(tw-0.2,bd-1.5,0.12,tc,0.02,tm),0,0,0,g)}at(box(0.3,th,bd-1.6,tm),0,th/2,0,g);at(box(tw-0.4,th*0.8,0.12,tm),0,th*0.4,bd*0.18,g)}
    if(sp.midH) uHandle(5.4,2.1,HB*0.5,S.panel?0.18:0.1,bodyM,M(0x17181a,0.6));
    if(sp.lowRibs){for(let k=0;k<4;k++) at(block(bw*0.34,0.22,0.42,0.06,0.03,bodyM),0,FT+0.35+k*0.62,FZ+0.08,root)}
    if(S.panel) at(box(bw*0.36,HB-FT-0.7,0.2,bodyM),0,(HB+FT)/2,FZ+0.08,root);
    if((sp.mb||sp.mbx)&&HB<7&&W>15) uHandle(4.8,Math.min(2.6,HB*0.55),FT+0.1,0.02,bodyM,blkM);
    else if(sp.mb||sp.mbx){at(trapezoid(2.6,3.6,1.3,0.05,dark),0,FT+0.1,FZ+0.03,root);at(box(2.8,0.42,0.42,blkM),0,FT+0.95,FZ+0.2,root)}
    else if(sp.bigFront){const hc=M(sp.fhC??S.frontHandleC??0x17181a,0.6);uHandle(bw*0.27,Math.min(3.4,HB*0.72),FT+0.05,S.panel?0.18:0,S.logo=="ridgid"?bodyM:hc,hc)}
    else if(sp.frontH) uHandle(6.2,H>9?HB*0.42:2.0,H>9?HB*0.3:FT+0.35,0,bodyM,M(0x2b2d30,0.55));
  }
  if(kind=="cab"){
    const dh=HB-FT-0.85,xr=S.strap?bw*0.29:bw/2-0.75,dw=xr+bw/2-0.75;at(box(dw,dh,0.02,dark),xr-dw/2,FT+0.4+dh/2,FZ+0.01,root);
    door=new THREE.Group();door.position.set(xr,FT+0.4+dh,FZ+0.2);root.add(door);const dc=new THREE.Group();dc.position.y=-dh;door.add(dc);const door0=door;door=dc;
    at(block(dw,0.36,dh,0.16,0.06,faceM),-dw/2,0,0,door);at(block(dw-2.4,0.14,dh-2.6,0.5,0.05,faceM),-dw/2,1.6,0.2,door);
    if(S.strap){at(box(bw/2-xr-1.5,HB-FT-1.0,0.22,bodyM),(xr+bw/2-0.4)/2+0.35,(HB+FT)/2,FZ+0.1,root);for(const k of [0.3,0.85]) at(box(0.34,HB-FT-0.2,0.42,blkM),xr+k,(HB+FT)/2,FZ+0.3,root)}
    at(block(4.8,0.2,1.7,0.2,0.05,faceM),-dw/2,0.25,0.24,door);at(box(3.8,0.9,0.04,dark),-dw/2,1.05,0.36,door);at(box(3.6,0.35,0.16,blkM),-dw/2,1.15,0.4,door);
    btn.push({label:()=>anim.goal?'Close door':'Open door',pressed:()=>!!anim.goal,click:()=>{anim.goal=anim.goal?0:1}})}
  // logo
  if(kind=="cab") genLogo(door,S,-(bw*0.79-0.75)/2,(HB-FT)*0.55,0.36,bw*0.8);
  else if(kind=="box"&&!(S.latchCenter&&HB<9)&&S.logo!="tstak"&&S.logo!="craftsman"){const small=sp.bigFront||(sp.mb||sp.mbx)&&HB<7&&W>15,ly=sp.midH?HB*0.27:sp.topL?HB*0.72:small?Math.min(HB-0.75,FT+0.05+Math.min(3.4,HB*0.72)+0.55):HB*0.6;
    if(!(S.latchCenter&&H>9&&sp.frontH)) if(!(small&&(S.logo=="dewalt"||S.logo=="klein"||HB<4.4))) genLogo(root,S,S.latchCenter?-bw*0.12:0,ly,FZ+(S.panel?0.2:0.05),small?8:bw)}
  else if(kind=="drawer"&&(S.logo=="ridgid"||S.logo=="ryobi"&&0)) {}
  // ---------- lid ----------
  const hinged=kind=="box"||isOrg,lw=sp.mb?W-3.1:W,ld=sp.mb?D-0.3:D,PZ=-(ld/2-0.1);
  pivot=new THREE.Group();pivot.position.set(0,HB+(hinged?0.2:0),hinged?PZ:0);root.add(pivot);
  const lid=new THREE.Group();lid.position.set(0,hinged?-0.2:0,hinged?-PZ:0);pivot.add(lid);
  if(isOrg){clearLid(lid,lw-0.2,ld-0.2,LH,0.9,S.tint??0xf2f7f9,S.orgEdge??S.tintE??0xdfe7ea,BL,S.studs);
    if(sp.handle){at(box(lw*0.42,LH*0.7,0.7,blkM),0,LH*0.4,ld/2+0.05,lid)}}
  else{
    const lidMat=sp.lidC?M(sp.lidC,0.5):lidM,e=S.lidE??0.32,TY=LH;
    const lc=S.round?1.5:sp.cornerLat?1.9:S.lidCh??1.1,hd=sp.handle,hC=S.handleC?M(S.handleC,0.5):M(0x1b1c1e,0.55);
    const HO=hd=="lift"?{lift:1.15,span:8.6,th:0.46,hg:1.55,bar:0.5,armM:M(0x17181a,0.6),gripM:M(0x3a3c40,0.5)}:hd=="tall"?{span:lw*0.84,hg:ld/2-1.4,aw:1.1,th:0.92,bar:0.95,tube:1,armM:lidM}
      :hd=="flex"?{span:lw*0.66,hg:5.6,aw:1.15,th:0.95,bar:0.95,tube:1,sleeve:M(0x141517,0.6),armM:M(0xa4aaaf,0.45,0.3)}
      :hd=="kl"?{span:lw+1.9,hg:6.1,aw:0.85,th:0.95,bar:0.95,tube:1,sleeve:M(0x141517,0.6),armM:blkM,out:1}
      :hd=="kh"?{span:lw+1.6,hg:6.1,aw:0.72,th:0.9,bar:0.9,armM:blkM,gripM:blkM,out:1}
      :hd?{span:lw<12?lw*0.56:Math.min(8.4,lw*0.4),hg:Math.min(2.7,ld/2-2),aw:0.85,th:0.78,bar:0.9,armM:hC,gripM:sp.gripC?M(sp.gripC,0.5):hC,well:1}:null;
    const grip=!HO&&(S.lidStyle=="tsys"&&lw>15||S.lidStyle=="ridgid"&&(kind=="drawer"||kind=="cab")),hdir=hd=="lift"?"d":"w",pk=HO?handleRects(HO,hdir):grip?[[-3.4,3.4,-1.5,1.4]]:[],PD=(HO?HO.th:0.8)+0.12;
    if(pk.length) pocketLid(lid,lw,ld,LH,lc,e,lidMat,pk,PD,M(new THREE.Color(sp.lidC??(S.lid)).multiplyScalar(0.4),0.8));
    else at(block(lw,ld,LH,lc,e,lidMat),0,0,0,lid);
    if(grip) at(block(6.7,0.95,0.62,0.12,0.05,lidMat),0,TY-0.69,-0.55,lid);                       // fixed grip bar, level with the lid
    if(hinged) lidUnder(lid,lw,ld,sp.lidC||S.logo=="craftsman"||S.logo=="ryobi"?lidMat:lidM,S.seal);
    const plate=(w,d,x,z,m,h=0.06,c=0.3)=>{const o=outline(w,d,c,x,z),L=cutPoly(o,pk);if(L.length==1&&L[0]===o) at(block(w,d,h,c,0.02,m),x,TY-0.02,z,lid);else if(L.length) lid.add(extrudePolys(L,TY-0.02,h,m))};
    if(S.lidStyle=="tstak"){                                                                 // three fields split by two front-to-back channels, handle well in the middle
      const inner=sp.lidC?lidM:lidMat;plate(lw*0.44,ld*0.86,0,0,inner,0.08,0.2);
      for(const s of [-1,1]){at(box(0.16,0.05,ld*0.9,dark),s*lw*0.235,TY+0.01,0,lid);for(const z of [-0.3,0.3]) plate(lw*0.16,ld*0.22,s*lw*0.36,z*ld,lidMat,0.1,0.3)}
      if(accM&&!S.noSideAcc||S.sideBlk)for(const s of [-1,1]) at(block(1.1,2.8,0.5,0.2,0.05,S.sideBlk?blkM:accM),s*(lw/2-0.42),TY-0.42,-ld*0.02,lid)}
    else if(S.lidStyle=="tsys"){for(const s of [-1,1]){plate(lw*0.2,ld*0.8,s*lw*0.32,0,lidMat,0.1,0.3);if(lw>15){at(block(0.5,ld*0.3,Math.min(1.7,LH*0.8),0.12,0.05,accM),s*(lw/2-0.1),TY-Math.min(1.75,LH*0.84),0,lid);at(box(0.05,0.55,ld*0.2,M(0x2a2b2d,0.6)),s*(lw/2+0.16),TY-0.55,0,lid)}for(const z of [-0.24,0.24]) at(box(lw*0.12,0.05,0.5,dark),s*lw*0.32,TY+0.08,z*ld,lid)}
      if(lw>15){plate(5.6,0.85,0,ld*0.27,accM,0.04,0.06);plate(4.8,0.32,0,ld*0.35,accM,0.04,0.05)}if(!sp.handle&&lw>15) at(block(1.2,0.95,0.6,0.12,0.03,accM),0,TY-0.68,0.92,lid);
      if(lw<15) at(block(4.2,0.7,1.9,0.16,0.06,accM),0,TY-1.95,ld/2+0.02,lid)}
    else if(S.lidStyle=="klein"){const n=lw>15?[-0.24,0.24]:[0],pw=lw>15?lw*0.3:lw*0.62;for(const x of n)for(const z of [-0.27,0.27]){plate(pw,1.5,x*lw,z*ld,lidMat,0.1,0.35);at(block(pw-0.5,1.05,0.05,0.25,0.01,dark),x*lw,TY+0.05,z*ld,lid)}
      if(kind=="drawer"){at(box(0.9,0.35,0.3,M(0xd3202b,0.45)),-lw*0.36,0.5,ld/2+0.05,lid);at(box(2.4,0.45,0.32,lidM),-lw*0.26,0.5,ld/2+0.05,lid)}}
    else if(S.lidStyle=="flex"){plate(lw*0.72,ld*0.72,0,0,lidMat,0.09,0.8);for(const s of [-1,1]){{const y=[[-lw*0.31,s*ld*0.31-0.06],[lw*0.31,s*ld*0.31-0.06],[lw*0.31,s*ld*0.31+0.06],[-lw*0.31,s*ld*0.31+0.06]],Q=cutPoly(y,pk);if(Q.length) lid.add(extrudePolys(Q,TY+0.065,0.05,M(0x8d9398,0.4)))}at(block(0.6,1.5,0.14,0.1,0.03,M(0xa9afb4,0.35,0.6)),s*1.0,TY+0.05,0,lid);
        for(const z of kind=="box"&&H<9?[0.24]:[0.22]) at(block(0.9,2.6,0.55,0.2,0.05,M(0x7c8287,0.5)),s*(lw/2-0.5),TY-0.35,z*ld,lid)}}
    else if(S.lidStyle=="ridgid"){for(const s of [-1,1]){plate(lw*0.27,ld*0.78,s*lw*0.33,0,lidMat,0.12,0.5);for(let i=0;i<4;i++) at(box(lw*0.2,0.05,0.12,dark),s*lw*0.33,TY+0.1,(i-1.5)*ld*0.17,lid)}
      }
    else if(S.lidStyle=="kob"){plate(lw*0.62,ld*0.62,0,0,lidMat,0.09,1.6);const a=Math.atan2(ld,lw*0.9);                                              // X-shaped ribs, four pockets, blue center button, blue side clips
      for(const sx of [-1,1])for(const sz of [-1,1])for(const o of [-0.35,0.35]){const r=at(box(3.6,0.13,0.26,lidMat),sx*lw*0.38+o*0.6,TY+0.06,sz*ld*0.36-sx*sz*o,lid);r.rotation.y=-sx*sz*a}
      for(const x of [-1,1])for(const k of kind=="box"&&!sp.handle?[0.13,0.27]:[0.3]) at(block(1.25,1.25,0.04,0.12,0.01,dark),x*lw*k,TY+0.08,0,lid);
      if(!sp.handle) at(block(1.5,1.3,0.12,0.12,0.03,accM),0,TY+0.06,0,lid);
      for(const s of [-1,1]){at(block(0.95,1.3,0.5,0.15,0.05,accM),s*(lw/2-0.5),TY-0.34,0,lid);for(const z of [-1,1]) at(block(0.75,1.1,0.6,0.15,0.05,accM),s*(lw/2-0.36),TY-0.36,z*1.25,lid)}
      if(kind=="box") at(box(4.6,0.62,0.07,M(0xaab2b8,0.25,0.1,{transparent:true,opacity:0.8})),0,LH*0.55,ld/2+0.03,lid)}
    else if(S.trayLid){at(block(lw,ld,0.55,2.1,0.1,lidMat,0.62,{holeC:1.75}),0,TY-0.06,0,lid);if(lw>15) at(box(lw*0.13,0.16,ld-1.4,lidMat),0,TY+0.02,0,lid);for(const s of lw>15?[-1,1]:[0]) at(block(2.8,0.9,0.42,0.15,0.05,M(0x1a1b1d,0.6)),s*lw*0.26,TY,-(ld/2-1.0),lid);if(lw>15) at(box(3.0,0.03,0.5,M(0x4a4d50,0.6)),-lw*0.26,TY+0.02,ld*0.05,lid)}
    else if(S.studs){const nx=lw<15?2:lw>21?5:3,r=lw>21?1.98:Math.min(2.1,lw/(nx*2.62)),sx=lw>21?lw/5.1:lw/(nx+0.15),sM=M(S.lid,0.48);for(let i=0;i<nx;i++)for(const j of [-1,1]){const edge=lw>21&&(i==0||i==nx-1),c=new THREE.Mesh(new THREE.CylinderGeometry(r*0.9,r,0.42,8),sM);c.rotation.y=Math.PI/8;c.castShadow=true;at(c,(i-(nx-1)/2)*sx,TY+(edge?-0.05:0.16),j*Math.min(3.0,ld*0.2),lid);if(edge)continue;
        const q=new THREE.Mesh(new THREE.CylinderGeometry(r*0.68,r*0.68,0.03,8),M(0xa9c216,0.6));q.rotation.y=Math.PI/8;at(q,(i-(nx-1)/2)*sx,TY+0.38,j*Math.min(3.0,ld*0.2),lid)}}
    else for(const s of [-1,1])for(const z of [-0.2,0.2]) plate(lw*0.27,0.9,s*lw*0.24,z*ld,lidMat,0.12,0.2);                    // Kobalt stacking ribs
    if(S.sideAcc&&!S.lidStyle)for(const sx of [-1,1]) at(block(1.0,3.0,0.45,0.2,0.05,accM),sx*(lw/2-0.4),TY-0.36,-ld*0.1,lid);
    if(S.label&&kind=="box"&&lw>15) at(box(Math.min(4.6,lw*0.34),0.5,0.06,accM),0,LH*0.52,ld/2+0.01,lid);
    if(S.topText){plate(5.0,0.8,0,ld*0.33,M(S.topText,0.5),0.04,0.06);at(box(3.6,0.55,0.05,M(0xb9bfc4,0.3,0.1,{transparent:true,opacity:0.8})),0,LH*0.55,ld/2+0.03,lid)}
    if(S.logo=="ridgid"&&kind=="drawer") genLogo(lid,{logo:"ridgid"},0,LH*0.5,ld/2+0.02,8);
    if((S.logo=="tstak"||S.logo=="craftsman")&&kind=="box") genLogo(lid,S,0,LH*0.5,ld/2+0.02,lw);
    if(HO){fold=foldHandle(lid,HO,TY,hdir);hUp=HO.hg-0.4;
      if(S.lidStyle=="kob")for(const x of [-0.85,0.85]) at(block(0.7,1.5,0.3,0.1,0.03,accM),x,TY-PD+0.02,-1.0,lid)}                  // blue release tabs in the well
  }
  // ---------- latches ----------
  if(sp.cornerLat)for(const s of [-1,1]) {const g=new THREE.Group(),lh=Math.min(1.7,HB*0.42);g.position.set(s*(bw/2-CH/2),HB-lh-0.1,bd/2-CH/2);g.rotation.y=s*Math.PI/4;root.add(g);at(block(CH*1.414+1.3,0.62,lh,0.4,0.1,blkM),0,0,0.06,g);at(box(1.5,lh*0.45,0.05,dark),0,lh*0.42,0.4,g)}
  if(isOrg&&S.orgClip){if(W<15&&S.logo=="dewalt") at(block(3.2,0.45,0.95,0.12,0.05,M(S.orgClip,0.45)),0,HB-0.15,FZ+0.24,root);else for(const s of [-1,1]) at(block(0.5,Math.min(4,bd*0.3),1.4,0.1,0.05,M(S.orgClip,0.45)),s*(bw/2+0.14),HB-0.5,0,root)}
  if(S.orgSideLat&&isOrg){for(const s of [-1,1]) at(block(0.5,bd*0.3,HB*0.7+LH*0.6,0.1,0.05,M(S.orgSideLat,0.5)),s*(bw/2+0.12),HB*0.3,0,root);if(!sp.noH)for(const s of [-1,1]) at(block(2.0,0.4,1.0,0.12,0.05,M(S.orgSideLat,0.5)),s*bw*0.33,HB-0.55,FZ+0.1,root)}
  else if(hinged&&S.latch&&!sp.cornerLat){const L=S.latchCenter&&W<15?{...S.latch,w:4.6}:S.latch,s=S.latchCenter?1:isOrg?Math.min(0.86,H/5.6):Math.min(1,H/6.5),zz=FZ+(kind=="box"&&(S.panel||S.pillars)?0.24:S.latchCenter?0.24:0.08);
    if(S.latchCenter&&kind=="box"&&!sp.frontH){at(trapezoid(L.w+1.0,L.w-0.4,1.9,0.12,bodyM),0,HB-L.h*(L.over??0.55)-1.75,FZ+0.02,root);at(trapezoid(L.w,L.w-1.0,1.5,0.03,dark),0,HB-L.h*(L.over??0.55)-1.5,FZ+0.13,root)}
    for(const x of lx) latches.push(genLatch(root,x,HB-L.h*s*(L.over??0.55),zz,L,s))}
  if(hinged&&S.latchCenter&&(isOrg||sp.frontH)&&latches[0]) genLogo(latches[0],S,0,S.latch.h*0.62,0.24,9);
  if(hinged)btn.push({label:()=>anim.goal?'Close lid':'Open lid',pressed:()=>!!anim.goal,click:()=>{anim.goal=anim.goal?0:1}});
  const FD=-Math.PI/2;if(fold){fold.rotation.x=FD;btn.push({label:()=>hs.goal?'Fold handle down':'Raise handle',pressed:()=>!!hs.goal,click:()=>{hs.goal=hs.goal?0:1}})}
  const top=H+hUp,R=Math.hypot(W,D,top)*1.65,u=[27,19,33].map(v=>v/46.7);
  return {root,target:top*0.42,dist:[R*0.35,R*2.4],
   views:{iso:u.map((v,i)=>v*R+(i==1?top*0.2:0)),front:[0,top*0.45,R],side:[R,top*0.45,0],top:[0,R*1.05,0.01],back:[-R*0.2,top*0.6,-R*0.9]},
   buttons:btn,
   tick(step){
     if(fold){hs.up=mv(hs.up,hs.goal,step*1.6);fold.rotation.x=FD*(1-sm(hs.up)*(hinged?1-sm(anim.open/0.3):1))}   // folded flat into its pocket by default, and while the lid is open
     if(drawers.length){const want=drawers.some(d=>d.goal||d.t>0.01);let ok=true;
       for(const f of flaps){f.userData.t=mv(f.userData.t||0,want?1:0,step*2.2);f.rotation.x=sm(f.userData.t)*1.75;if(f.userData.t<0.8)ok=false}
       for(const d of drawers){if(d.goal&&!ok)continue;d.t=mv(d.t,d.goal,step*1.1);d.dr.position.z=Math.min(bd*0.72,12)*sm(d.t)}return}
     anim.open=mv(anim.open,anim.goal,step*1.4);const o=anim.open;
     if(door){door.parent.rotation.x=-sm(o)*1.62;return}
     const k=sm(o/0.35);for(const g of latches)g.rotation.x=1.25*k;
     pivot.rotation.x=-sm((o-0.25)/0.75)*LID_MAX}}
}
/* ===== shared viewer ===== */
const BUILD={"48-22-8424":buildToolbox,"48-22-8442":()=>buildDrawer([1,1]),"48-22-8441":()=>buildDrawer([1]),"48-22-8443":()=>buildDrawer([1,1,1]),"48-22-8447":()=>buildDrawer([4.9,2.3,2.3]),"48-22-8444":()=>buildDrawer([1,1,1,1])},cache={};
for(const k in PACK)BUILD[k]=()=>buildPack(PACK[k]);
const GEN={"DWST08035":{"b":"tsys","W":10.04,"D":15.11,"H":13.94,"kind":"box","handle":"w","latch2":1,"wallsIn":[3,2],"wallC":15770138},"DWST08165":{"b":"tsys","W":21.26,"D":14.63,"H":7.02,"kind":"box","bigFront":1},"DWST08300":{"b":"tsys","W":21.26,"D":14.63,"H":12.29,"kind":"box","handle":"w"},"DWST08400":{"b":"tsys","W":21.65,"D":14.63,"H":16.19,"kind":"box","handle":"w"},"DWST08320":{"b":"tsys","W":21.8,"D":12.6,"H":13.65,"kind":"drawer","fr":[1,1]},"DWST08330":{"b":"tsys","W":21.3,"D":12.4,"H":12.7,"kind":"drawer","fr":[1,1,1]},"DWST08020":{"b":"tsys","W":10.47,"D":14.45,"H":5.2,"kind":"org","rows":[2,2,2]},"DWST08040":{"b":"tsys","W":21.13,"D":14.63,"H":5.13,"kind":"org","rows":[4,2,4]},"54824MB":{"b":"klein","W":10.9,"D":15.5,"H":14.4,"kind":"box","mb":1,"o":{"body":16089632},"handle":"kh"},"54804MB":{"b":"klein","W":22.0,"D":15.5,"H":6.6,"kind":"box","mb":1,"o":{"body":16089632}},"54300MBX":{"b":"klein","W":22.0,"D":16.1,"H":7.5,"kind":"box","mbx":1,"cornerLat":1},"54803MB":{"b":"klein","W":22.0,"D":15.5,"H":11.7,"kind":"box","mb":1,"o":{"body":16089632},"handle":"kl","topL":1},"54200MBX":{"b":"klein","W":22.0,"D":16.1,"H":12.1,"kind":"box","mbx":1,"cornerLat":1,"tray":0.46,"topL":1},"54843MB":{"b":"klein","W":10.75,"D":15.66,"H":7.5,"kind":"drawer","fr":[1],"div":[1,3],"divC":15885090},"54844MB":{"b":"klein","W":22.0,"D":15.66,"H":7.5,"kind":"drawer","fr":[1],"div":[3,2],"divC":15885090},"54821MB":{"b":"klein","W":22.3,"D":16.4,"H":14.4,"kind":"drawer","fr":[1],"div":[3,1],"divC":15885090},"54822MB":{"b":"klein","W":22.3,"D":16.4,"H":14.4,"kind":"drawer","fr":[1,1],"div":[3,2],"divC":15885090},"54823MB":{"b":"klein","W":22.3,"D":16.4,"H":14.4,"kind":"drawer","fr":[1,1,1],"div":[3,2],"divC":15885090},"54723MB":{"b":"klein","W":22.3,"D":16.4,"H":14.4,"kind":"drawer","fr":[2,1,1],"bar":1,"logoDrawer":0,"div":[3,2],"divC":15885090},"54809MB":{"b":"klein","W":10.9,"D":17.0,"H":2.9,"kind":"org","o":{"body":16089632,"orgHandleC":16089632}},"54807MB":{"b":"klein","W":22.0,"D":17.0,"H":2.9,"kind":"org","o":{"body":16089632,"orgHandleC":16089632}},"54808MB":{"b":"klein","W":10.9,"D":15.5,"H":5.2,"kind":"org","o":{"body":16089632}},"54500MBX":{"b":"klein","W":10.9,"D":15.5,"H":5.2,"kind":"org","cornerLat":1,"o":{"tint":15133163,"tintE":12172994,"bin":14242602}},"54806MB":{"b":"klein","W":22.0,"D":15.5,"H":5.2,"kind":"org","o":{"body":16089632}},"54400MBX":{"b":"klein","W":22.0,"D":15.7,"H":5.2,"kind":"org","cornerLat":1,"o":{"tint":15133163,"tintE":12172994,"bin":14242602}},"TB-B1-B-60C":{"b":"tb","W":10.4,"D":16.0,"H":13.5,"kind":"box","tray":0.98,"handle":"lift"},"TB-B1-B-30":{"b":"tb","W":21.0,"D":16.0,"H":7.2,"kind":"box","frontH":1},"TB-B1-B-50":{"b":"tb","W":21.0,"D":16.0,"H":11.7,"kind":"box","frontH":1,"tray":0.48},"TB-B1-B-70":{"b":"tb","W":21.0,"D":16.0,"H":15.6,"kind":"box","tray":0.48},"TB-B1-D-30-1":{"b":"tb","W":21.0,"D":16.0,"H":8.8,"kind":"drawer","fr":[1],"div":[3,1],"divC":15764002},"TB-B1-D-71":{"b":"tb","W":20.98,"D":15.98,"H":15.55,"kind":"drawer","fr":[1],"big":1,"key":1,"o":{"drawerLogo":0}},"TB-B1-D-72":{"b":"tb","W":20.98,"D":15.98,"H":15.55,"kind":"drawer","fr":[1,1],"key":1,"div":[3,2],"divC":15764002},"TB-B1-D-70-3":{"b":"tb","W":21.0,"D":16.0,"H":15.6,"kind":"drawer","fr":[1,1,1],"div":[3,2]},"TB-B1-D-73":{"b":"tb","W":20.98,"D":15.98,"H":15.55,"kind":"drawer","fr":[1.6,1,1],"key":1,"div":[4,2],"divC":15764002},"TB-B1-D-74":{"b":"tb","W":20.98,"D":15.98,"H":15.55,"kind":"drawer","fr":[1,1,1,1],"key":1,"div":[4,2],"divC":15764002},"TB-B1-O-30":{"b":"tb","W":21.0,"D":16.0,"H":7.2,"kind":"org","rows":[4,4,4],"frontAlt":1},"FS1103":{"b":"flex","W":22.0,"D":15.7,"H":8.0,"kind":"box","bigFront":1,"fhC":1513498},"FS1102":{"b":"flex","W":22.0,"D":15.7,"H":11.7,"kind":"box","handle":"flex","midH":1},"FS1107":{"b":"flex","W":22.0,"D":15.1,"H":16.3,"kind":"cab"},"FS1106":{"b":"flex","W":22.0,"D":15.1,"H":16.3,"kind":"drawer","fr":[1.5,1],"logoDrawer":0},"FS1105":{"b":"flex","W":22.0,"D":15.1,"H":16.3,"kind":"drawer","fr":[1,1,1],"div":[3,2]},"FS1302":{"b":"flex","W":10.8,"D":14.9,"H":5.7,"kind":"org","o":{"bin":2237479},"rows":[2,1,1]},"FS1301":{"b":"flex","W":22.0,"D":15.7,"H":5.7,"kind":"org","o":{"bin":2237479}},"FS1303":{"b":"flex","W":22.0,"D":15.6,"H":8.0,"kind":"org","walls":[4,2]},"DWST17807":{"b":"tstak","W":17.25,"D":13.0,"H":6.375,"kind":"box","handle":"w","bigFront":1},"DWST17808":{"b":"tstak","W":17.25,"D":13.0,"H":7.3,"kind":"box","handle":"tall","lidC":16628499,"bigFront":1},"DWST17806":{"b":"tstak","W":17.3,"D":13.0,"H":11.9,"kind":"box","handle":"w"},"DWST17814":{"b":"tstak","W":17.81,"D":13.31,"H":12.61,"kind":"box","handle":"tall","lidC":16628499},"DWST17803":{"b":"tstak","W":16.69,"D":12.24,"H":6.86,"kind":"drawer","fr":[1],"handle":"w","cups":1},"DWST17804":{"b":"tstak","W":17.3,"D":12.3,"H":6.9,"kind":"drawer","fr":[1,1],"handle":"w","div":[3,2]},"DWST17805":{"b":"tstak","W":17.3,"D":13.0,"H":5.6,"kind":"org","handle":1,"rows":[3,3,4]}};
for(const k in GEN)BUILD[k]=()=>buildGen(GEN[k]);
const GEN2={"254069":{"b":"ridgid","W":22.48,"D":13.82,"H":6.56,"kind":"box","bigFront":1,"fhC":16091694},"254067":{"b":"ridgid","W":22.48,"D":14.02,"H":12.44,"kind":"box","handle":"w","gripC":16091694,"tray":0.98,"trayC":15890978},"254073":{"b":"ridgid","W":22.4,"D":14.9,"H":16.1,"kind":"box","handle":"w"},"271383":{"b":"ridgid","W":22.3,"D":15.2,"H":16.3,"kind":"drawer","fr":[1],"ribbed":1},"257067":{"b":"ridgid","W":22.3,"D":15.2,"H":16.2,"kind":"drawer","fr":[1,1],"div":[3,1]},"255334":{"b":"ridgid","W":22.28,"D":15.16,"H":16.26,"kind":"drawer","fr":[1.9,1,1],"div":[3,1]},"257068":{"b":"ridgid","W":22.28,"D":15.16,"H":16.26,"kind":"drawer","fr":[1,1,1,1],"div":[3,1]},"254071":{"b":"ridgid","W":10.55,"D":13.7,"H":3.74,"kind":"org","rows":[2,2,2]},"238093":{"b":"ridgid","W":22.2,"D":13.58,"H":5.04,"kind":"org","rows":[4,2,4]},"KCS-SSBOX1-03":{"b":"kobalt","W":21.25,"D":14,"H":7,"kind":"box","bigFront":1},"KCS-MTBOX1-03":{"b":"kobalt","W":21.25,"D":14,"H":11,"kind":"box","handle":"w","lowRibs":1,"topL":0},"410-225-131":{"b":"kobalt","W":21,"D":13,"H":14,"kind":"drawer","fr":[1],"handle":"w"},"KCSA-2DRW1-03":{"b":"kobalt","W":21,"D":14.16,"H":13.5,"kind":"drawer","fr":[1,1],"handle":"w","div":[3,3]},"410-374-131":{"b":"kobalt","W":21,"D":13,"H":14,"kind":"drawer","fr":[2,1,1],"handle":"w","div":[null,[3,2],[3,2]]},"KCSA-HORG1-03":{"b":"kobalt","W":10.14,"D":13.4,"H":5,"kind":"org","rows":[3,3]},"KCSA-FORG1-03":{"b":"kobalt","W":21,"D":14,"H":5.1,"kind":"org","rows":[5,5,5]},"STM101":{"b":"ryobi","W":22.75,"D":17.25,"H":6.0,"kind":"box","bigFront":1},"STM102":{"b":"ryobi","W":22.75,"D":17.25,"H":9.25,"kind":"box","bigFront":1},"STM301":{"b":"ryobi","W":19.0,"D":16.0,"H":12.0,"kind":"drawer","fr":[1,1]},"STM302":{"b":"ryobi","W":19.0,"D":16.0,"H":12.0,"kind":"drawer","fr":[1,1,1]},"STM303":{"b":"ryobi","W":20.0,"D":18.0,"H":6.0,"kind":"org","rows":[3,3,3]},"STM304":{"b":"ryobi","W":10.5,"D":18.0,"H":6.0,"kind":"org","rows":[2,1,2]},"CMST17830":{"b":"craftsman","W":17.0,"D":13.0,"H":6.87,"kind":"box","handle":"w","bigFront":1},"CMST17825":{"b":"craftsman","W":17.0,"D":13.0,"H":11.87,"kind":"box","handle":"w"},"CMST17803":{"b":"craftsman","W":17.0,"D":12.5,"H":6.87,"kind":"drawer","fr":[1],"handle":"w"},"CMST17804":{"b":"craftsman","W":17.0,"D":12.5,"H":6.87,"kind":"drawer","fr":[1,1],"handle":"w","div":[3,2]},"CMST17817":{"b":"craftsman","W":17.16,"D":13.14,"H":4.66,"kind":"org","handle":1,"rows":[3,3,4]},"CMST17828":{"b":"craftsman","W":17.16,"D":9.75,"H":2.73,"kind":"org","o":{"binAlt":1842463,"orgSideLat":14168618,"orgHandleC":14168618},"walls":[5,4],"wallC":13901604,"wallC2":3816511},"CMST17827":{"b":"craftsman","W":10.37,"D":7.5,"H":2.76,"kind":"org","o":{"binAlt":1842463,"orgSideLat":14168618},"walls":[4,2],"wallC":13901604,"noH":1}};
for(const k in GEN2)BUILD[k]=()=>buildGen(GEN2[k]);
// every model, closed and with its handle folded, is trimmed to the listed width x depth x height
const SPEC={...PACK,...GEN,...GEN2,"48-22-8424":{W:22.1,D:16.2,H:6.5}};for(const k of ["48-22-8441","48-22-8442","48-22-8443","48-22-8447","48-22-8444"])SPEC[k]={W:22.2,D:16.3,H:14.3};
const fitCache={};
for(const k in BUILD){const make=BUILD[k],q=SPEC[k];if(!q)continue;BUILD[k]=()=>{const o=make();o.tick(99);
  const f=fitCache[k]??=(()=>{o.root.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(o.root,true),s=b.getSize(new THREE.Vector3());return {s:[q.W/s.x,q.H/s.y,q.D/s.z],p:[-(b.min.x+b.max.x)/2,-b.min.y,-(b.min.z+b.max.z)/2]}})();
  const g=new THREE.Group();o.root.scale.set(...f.s);o.root.position.set(...f.p.map((v,i)=>v*f.s[i]));g.add(o.root);g.userData=o.root.userData;o.root=g;o.fit=f.s;return o}}
export {BUILD};
