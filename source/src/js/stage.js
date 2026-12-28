// 3D view of the truck and service body for the side pack configurator.
// Units are inches. x runs along the body from its front (0) to its rear (L), y is up from the
// ground, z is across: the street (driver) side is +z, the curb side is -z.
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {TRUCK as TIRE} from './trucks/tire.js';
import {BUILD} from './boxes3d.js';
export let stage=null;
{
const st=document.getElementById("stage");
if(st){
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const sm=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
const mv=(v,g,s)=>v+Math.sign(g-v)*Math.min(s,Math.abs(g-v));
const M=(c,r=0.55,m=0,x={})=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,envMapIntensity:0.6,...x});
const paint=M(0xf2f4f5,0.38,0,{envMapIntensity:0.9}),paintIn=M(0xdfe4e7,0.7),liner=M(0xc4cacd,0.45,0.5),cav=M(0xe3e7ea,0.75),cav2=M(0x0e1012,0.9),
 dark=M(0x26292c,0.7),frameM=M(0x3a3f43,0.6,0.3),tread=M(0xb9bfc3,0.35,0.8,{envMapIntensity:1.1}),glass=M(0x2b3a44,0.12,0.2,{envMapIntensity:1.4,side:THREE.DoubleSide}),
 tire=M(0x1b1d1f,0.92),rimM=M(0xc5cbcf,0.3,0.8,{envMapIntensity:1.2}),chrome=M(0xd9dde0,0.2,1,{envMapIntensity:1.3}),lamp=M(0xeef3f6,0.1,0.1),tail=M(0xb3121c,0.35);
const B=(w,h,d,mat)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.castShadow=m.receiveShadow=true;return m};
const at=(m,x,y,z,p)=>{m.position.set(x,y,z);p.add(m);return m};
const GROUND=21;                                   // body bottom above the ground, as in the side views

/* ---- Knapheide compartment doors and frames, modelled from Knapheide's own photos and replacement parts ----
   Every door is built lying in x (away from the hinge, 0 = hinge edge) and y (along the hinge, centred); z=0 is the
   body skin, +z is outside, -z is into the compartment. Side groups are mirrored for the curb side. */
const PANZ=0.79,LIPZ=0.28,LAP=1,INS=0.85,COVER=1.1;            // inner pan depth, outer skin thickness, lap over the opening, visible lip, latch cover above the pan
const doorM=M(0xf7f8f9,0.32,0,{envMapIntensity:0.9}),hingeM=M(0xe3e6e8,0.32,0.45,{envMapIntensity:1.1}),rubber=M(0x141516,0.85),slotM=M(0x3b4045,0.8),zinc=M(0xd3d8db,0.28,0.75,{envMapIntensity:1.3}),
 latchBlk=M(0x1b1c1e,0.5),coverM=M(0x232527,0.62),pocket=M(0x0c0d0e,0.9),mirror=M(0xf4f7f9,0.16,0.62,{envMapIntensity:1.7,side:THREE.DoubleSide}),gapM=M(0x8b9297,0.9);
const rrS=(w,h,r,cx=0,cy=0,S=THREE.Shape)=>{const a=w/2,b=h/2,s=new S();s.moveTo(cx-a+r,cy-b);s.lineTo(cx+a-r,cy-b);s.quadraticCurveTo(cx+a,cy-b,cx+a,cy-b+r);s.lineTo(cx+a,cy+b-r);s.quadraticCurveTo(cx+a,cy+b,cx+a-r,cy+b);
  s.lineTo(cx-a+r,cy+b);s.quadraticCurveTo(cx-a,cy+b,cx-a,cy+b-r);s.lineTo(cx-a,cy-b+r);s.quadraticCurveTo(cx-a,cy-b,cx-a+r,cy-b);return s};
const poly=p=>{const s=new THREE.Shape();p.forEach(([a,b],i)=>i?s.lineTo(a,b):s.moveTo(a,b));s.closePath();return s};
const exG=(s,dp,b=0,seg=1)=>{const g=new THREE.ExtrudeGeometry(s,{depth:Math.max(dp-2*b,0.005),bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelOffset:-b,bevelSegments:seg,curveSegments:6});g.translate(0,0,b);return g};
const mk=(g,mat)=>{const m=new THREE.Mesh(g,mat);m.castShadow=m.receiveShadow=true;return m};
const cyl=(r,h,mat,n=18)=>mk(new THREE.CylinderGeometry(r,r,h,n),mat);
const rod=(r,h,mat,n)=>{const m=cyl(r,h,mat,n);m.rotation.x=Math.PI/2;return m};      // cylinder facing out of the door

/* outside: black housing 4.2" x 5.9" with tapered foot, domed chrome paddle over a pocket, key cylinder below it. Top of the latch is +y */
const G_HOUSE=exG((()=>{const s=new THREE.Shape();s.moveTo(-1.35,-2.95);s.lineTo(1.35,-2.95);s.quadraticCurveTo(1.62,-2.95,1.72,-2.68);s.lineTo(2.08,-1.7);s.lineTo(2.08,2.4);s.quadraticCurveTo(2.08,2.95,1.53,2.95);s.lineTo(-1.53,2.95);s.quadraticCurveTo(-2.08,2.95,-2.08,2.4);s.lineTo(-2.08,-1.7);s.lineTo(-1.72,-2.68);s.quadraticCurveTo(-1.62,-2.95,-1.35,-2.95);return s})(),0.42,0.14,2);
const G_PADDLE=(()=>{const g=new THREE.PlaneGeometry(1,1,14,14),p=g.attributes.position,hw=y=>y<-0.42?1.06+(y+0.72)/0.3*0.37:1.43-(y+0.42)/2.07*0.23;
  for(let i=0;i<p.count;i++){const s=p.getX(i)*2,t=p.getY(i)+0.5,y=-0.72+2.37*t;p.setXYZ(i,s*hw(y),y+(t>0.9?0.12*(1-s*s):0),0.4+0.34*Math.sin(Math.PI*(0.14+0.8*(1-t)*0.75))-0.13*s*s)}g.computeVertexNormals();return g})();
const G_POCK=exG(poly([[-1.5,-2.15],[1.5,-2.15],[1.5,-0.5],[1.28,1.8],[-1.28,1.8],[-1.5,-0.5]]),0.03),G_BAND=exG(poly([[-1.18,1.92],[1.18,1.92],[1.12,2.74],[-1.12,2.74]]),0.06,0.03);
function latch(){const l=new THREE.Group();l.add(mk(G_HOUSE,latchBlk));at(mk(G_POCK,pocket),0,0,0.41,l);at(mk(G_BAND,latchBlk),0,0,0.4,l);l.add(mk(G_PADDLE,mirror));
  at(rod(0.66,0.16,latchBlk,28),0,-1.44,0.47,l);at(rod(0.4,0.2,zinc,24),0,-1.44,0.49,l);at(B(0.07,0.34,0.03,pocket),0,-1.44,0.6,l);return l}
/* inside: black latch cover 4" x 5.65" with a notch for the rotary catch and four screws. +y is the catch end, +z faces into the compartment */
const G_COVER=exG((()=>{const w=2,h=2.82,r=0.32,n=0.65,k=1.25,s=new THREE.Shape();s.moveTo(-w+r,-h);s.lineTo(w-r,-h);s.quadraticCurveTo(w,-h,w,-h+r);s.lineTo(w,h-r);s.quadraticCurveTo(w,h,w-r,h);s.lineTo(n,h);s.lineTo(n,h-k);s.lineTo(-n,h-k);s.lineTo(-n,h);s.lineTo(-w+r,h);s.quadraticCurveTo(-w,h,-w,h-r);s.lineTo(-w,-h+r);s.quadraticCurveTo(-w,-h,-w+r,-h);return s})(),PANZ+COVER,0.13,2);
const G_CLAW=(()=>{const s=new THREE.Shape();s.absarc(0,0,0.56,Math.PI*0.62,Math.PI*2.38,false);s.lineTo(0.13,0.05);s.absarc(0,-0.02,0.14,0,Math.PI,true);s.closePath();const g=exG(s,0.3,0.04);g.translate(0,0,-0.15);g.rotateY(Math.PI/2);g.rotateX(Math.PI/2-0.35);return g})();
function latchInside(){const l=new THREE.Group();l.add(mk(G_COVER,coverM));at(B(1.28,1.2,0.5,pocket),0,2.18,0.3,l);
  at(mk(G_CLAW,zinc),0,2.12,PANZ+0.42,l);for(const s of [-1,1])at(B(0.08,1.05,0.95,zinc),s*0.42,2.18,PANZ+0.25,l);at(cyl(0.11,1.2,zinc,10),0,1.72,PANZ+0.42,l).rotation.z=Math.PI/2;
  for(const [x,y,m] of [[-1.42,1.95,latchBlk],[1.42,1.95,latchBlk],[-1.2,-1.1,zinc],[1.2,-1.1,zinc]]){at(rod(0.23,0.05,pocket,16),x,y,PANZ+COVER,l);at(rod(0.15,0.1,m,6),x,y,PANZ+COVER+0.02,l)}
  for(const [w,y] of [[1.5,0.55],[1.9,-0.25],[1.9,-0.5]])at(B(w,0.09,0.02,latchBlk),0,y,PANZ+COVER+0.005,l);return l}

/* a row of the same small part along a door: knuckle slots, holes */
const row=(geo,mat,pts,p)=>{const m=new THREE.InstancedMesh(geo,mat,pts.length),o=new THREE.Object3D();pts.forEach((q,i)=>{o.position.set(...q);o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.receiveShadow=true;p.add(m);return m};
const G_KNUCK=new THREE.BoxGeometry(0.075,0.95,0.03),G_TICK=new THREE.BoxGeometry(0.2,0.05,0.03),G_HOLE=(()=>{const g=new THREE.CylinderGeometry(0.085,0.085,0.02,10);g.rotateX(Math.PI/2);return g})(),G_RIVET=(()=>{const g=new THREE.SphereGeometry(0.11,10,6);g.scale(1,1,0.45);return g})();
const knuckles=(len,z,p,x)=>{const n=Math.max(1,Math.floor((len-0.6)/2)),y0=-(n-1);const Y=[...Array(n)].map((_,i)=>y0+i*2);row(G_KNUCK,slotM,Y.map(y=>[x,y,z]),p);row(G_TICK,slotM,Y.flatMap(y=>[[x+0.08,y+0.475,z],[x+0.08,y-0.475,z]]),p)};
let WARN=null;const warnTex=()=>{if(WARN)return WARN;const c=document.createElement('canvas');c.width=192;c.height=148;const x=c.getContext('2d');x.fillStyle='#f4f5f5';x.fillRect(0,0,192,148);x.fillStyle='#e8742c';x.fillRect(0,0,192,40);x.fillStyle='#1b1b1b';x.font='bold 25px sans-serif';x.textAlign='center';x.fillText('WARNING',104,29);
  x.beginPath();x.moveTo(24,31);x.lineTo(36,9);x.lineTo(48,31);x.closePath();x.fill();x.fillStyle='#8d9194';for(let i=0;i<8;i++)x.fillRect(48,50+i*11,[132,120,128,96,132,124,110,70][i],4);x.fillStyle='#55595c';x.fillRect(10,50,28,34);x.fillRect(10,92,28,40);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return WARN=t};

function fuse(g){g.updateMatrixWorld(true);const inv=g.matrixWorld.clone().invert(),by=new Map(),m4=new THREE.Matrix4(),n3=new THREE.Matrix3(),dead=[];
  g.traverse(m=>{if(!m.isMesh||m.isInstancedMesh||m.material.map||m.userData.live)return;const ge=m.geometry.index?m.geometry.toNonIndexed():m.geometry,p=ge.attributes.position,q=ge.attributes.normal;m4.multiplyMatrices(inv,m.matrixWorld);n3.getNormalMatrix(m4);
    const P=new Float32Array(p.count*3),N=new Float32Array(p.count*3),v=new THREE.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m4).toArray(P,i*3);v.fromBufferAttribute(q,i).applyMatrix3(n3).normalize().toArray(N,i*3)}
    if(!by.has(m.material))by.set(m.material,[]);by.get(m.material).push([P,N]);dead.push(m)});
  for(const m of dead)m.removeFromParent();
  for(const [mat,L] of by){const n=L.reduce((s,a)=>s+a[0].length,0),P=new Float32Array(n),N=new Float32Array(n);let o=0;for(const [a,b] of L){P.set(a,o);N.set(b,o);o+=a.length}
    const ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.BufferAttribute(P,3));ge.setAttribute('normal',new THREE.BufferAttribute(N,3));g.add(mk(ge,mat))}
  return g}
/* the door: flat outer skin with a lip all round, raised inner pan, full-length hinge, latches through it */
function doorLeaf(U,V,latchAt,o={}){const g=new THREE.Group(),h2=V/2;
  g.add(mk(exG(rrS(U-0.72,V,0.12,0.72+(U-0.72)/2,0),LIPZ,0.06,2),doorM));                                 // outer skin
  // full-length hinge: folded leaf flush with the skin, knuckles showing as a row of slots inside and out
  g.add(mk(exG(rrS(0.66,V,0.05,0.35,0),LIPZ-0.03,0.07,2),doorM));at(cyl(0.15,V-0.06,hingeM,14),0.03,0,0.12,g);knuckles(V,LIPZ-0.03,g,0.3);knuckles(V,-0.005,g,0.42);
  // inner pan, cut out around each latch
  const x0=0.95,x1=U-INS,ok=x1-x0>9,s=rrS(x1-x0,V-2*INS,0.12,(x0+x1)/2,0);
  if(ok)for(const v of latchAt)s.holes.push(rrS(5.45,4.75,0.05,x1-2.725-0.16,v,THREE.Path));
  const pan=mk(exG(s,PANZ+0.17,0.15),doorM);at(pan,0,0,-PANZ,g);
  for(const v of latchAt){if(ok)at(B(5.43,4.73,PANZ-0.22,pocket),x1-2.885,v,-(PANZ-0.22)/2,g);
    const a=latch();a.rotation.z=-Math.PI/2;at(a,U-5.1,v,LIPZ-0.03,g);
    const c=latchInside();c.rotation.set(Math.PI,0,-Math.PI/2);at(c,U-1.12-2.82,v,0,g)}
  const pz=-PANZ-0.01,E=h2-1.85;
  for(const v of [-1,1]){const k=v*(h2-(o.flat?5:4.4));at(rod(0.64,0.1,rubber,24),o.flat?2.5:3.4,k,pz,g);at(rod(0.4,0.13,rubber,20),o.flat?2.5:3.4,k,pz,g)}  // button plugs
  const H=[[U-2.6,h2-2.5],[U-2.6,2.5-h2]];
  if(!o.flat){at(B(2.1,0.1,0.02,pocket),3,-E,pz,g);H.push([1.8,-E-0.55],[4.2,-E-0.55],[2.3,-E+0.7],[2.95,-E+0.36],[3.6,-E+0.7])}   // spare bracket slot at the bottom
  row(G_HOLE,pocket,H.map(([a,b])=>[a,b,pz]),g);
  if(o.spring){                                                                                              // spring bracket: riveted plate with a tab that the rod drops into
    at(mk(exG(rrS(1.95,1.5,0.25),0.07,0.02),zinc),3,E-0.1,-PANZ-0.07,g);row(G_RIVET,zinc,[[2.25,E+0.42,pz-0.07],[3.75,E+0.42,pz-0.07],[2.25,E-0.62,pz-0.07],[3.75,E-0.62,pz-0.07]],g);
    const t=mk(exG(poly([[-0.72,0],[0.72,0],[0.46,1.3],[-0.46,1.3]]),0.09,0.02),zinc);t.rotation.x=-Math.PI/2;at(t,3,E-0.05,-PANZ,g);g.userData.pin=new THREE.Vector3(3,E+0.16,-PANZ-0.92)}
  if(o.warn){const m=new THREE.Mesh(new THREE.PlaneGeometry(3.2,2.47),new THREE.MeshStandardMaterial({map:warnTex(),roughness:0.6}));m.rotation.y=Math.PI;m.scale.x=o.warn;at(m,7.4,h2-3.1,-PANZ-0.006,g);m.receiveShadow=true;m.material.side=THREE.DoubleSide}
  return fuse(g)}

/* the opening: bulb seal in a rebate, hinge leaf on the frame, ring striker(s) where the latch lands. Same axes as the door it belongs to */
function doorFrame(U,V,latchAt){const g=new THREE.Group(),w=U-2*LAP,h=V-2*LAP,cx=U/2;
  const s=rrS(w+0.56,h+0.56,0.3,cx,0);s.holes.push(rrS(w-0.3,h-0.3,0.22,cx,0,THREE.Path));at(mk(exG(s,0.5,0.19,3),rubber),0,0,-0.86,g);
  at(B(0.6,V-0.1,0.03,hingeM),0.38,0,0.015,g);knuckles(V,0.032,g,0.34);row(G_RIVET,hingeM,[...Array(Math.max(2,Math.floor(V/6)))].map((_,i,a)=>[0.55,(i-(a.length-1)/2)*(V-3)/(a.length-1),0.03]),g);
  {const q=rrS(U+0.16,V+0.16,0.1,cx,0);q.holes.push(rrS(U-0.1,V-0.1,0.1,cx,0,THREE.Path));const m=new THREE.Mesh(new THREE.ShapeGeometry(q),gapM);at(m,0,0,0.012,g)}   // shadow line round the closed door
  const xe=U-LAP;for(const v of latchAt){const r=new THREE.Group();at(r,xe,v,-PANZ-0.42,g);
    at(B(0.12,2.3,1.1,zinc),0.02,0,-0.3,r);at(B(0.9,2.3,0.1,zinc),-0.2,0,-0.85,r);
    const c=new THREE.CatmullRomCurve3([[0,-0.4],[-0.55,-0.4],[-0.82,-0.28],[-0.9,0],[-0.82,0.28],[-0.55,0.4],[0,0.4]].map(([a,b])=>new THREE.Vector3(a,b,0)));r.add(mk(new THREE.TubeGeometry(c,24,0.13,8),zinc))}
  return fuse(g)}

/* double-spring over-centre retainer: a hooked rod pinned to the door slides through a swivel guide on the header */
const G_COIL=(()=>{const g=new THREE.TorusGeometry(0.2,0.048,6,16);g.rotateY(Math.PI/2);g.rotateZ(0.16);return g})();
const X1=new THREE.Vector3(1,0,0),rodM=M(0x8e9498,0.4,0.6);
function springRod(){const g=new THREE.Group(),c=cyl(0.115,11.1,rodM,10);c.rotation.z=Math.PI/2;at(c,5.55,0,0,g);at(cyl(0.125,0.75,zinc,10),0,-0.32,0,g);at(new THREE.Mesh(new THREE.SphereGeometry(0.125,10,8),zinc),0,0,0,g);
  const st=cyl(0.21,0.14,zinc,12);st.rotation.z=Math.PI/2;at(st,2.65,0,0,g);const e=st.clone();at(e,11,0,0,g);
  const coil=n=>{const m=new THREE.InstancedMesh(G_COIL,zinc,n),o=new THREE.Object3D();m.castShadow=true;m.frustumCulled=false;m.lay=(x0,x1)=>{for(let i=0;i<n;i++){o.position.set(x0+(x1-x0)*(i+0.5)/n,0,0);o.updateMatrix();m.setMatrixAt(i,o.matrix)}m.instanceMatrix.needsUpdate=true};return m};
  const a=coil(25),b=coil(17),gd=new THREE.Group();g.add(a,b,gd);at(B(0.5,0.62,0.12,zinc),0,0.05,0.3,gd);at(B(0.5,0.62,0.12,zinc),0,0.05,-0.3,gd);at(B(0.5,0.12,0.72,zinc),0,0.36,0,gd);
  fuse(gd);{const s=new THREE.Group();for(const m of [...g.children])if(m!==a&&m!==b&&m!==gd)s.add(m);g.add(fuse(s))}
  return {g,set(pin,guide){const v=guide.clone().sub(pin),D=v.length();g.position.copy(pin);g.quaternion.setFromUnitVectors(X1,v.divideScalar(D));a.lay(2.72,D-0.27);b.lay(D+0.27,10.93);gd.position.x=D}}}

/* door chain in a black braided sleeve, hooked at both ends. Hangs slack until the door is flat */
let NET=null;const netTex=()=>{if(NET)return NET;const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.strokeStyle='#17181a';x.lineWidth=6.6;for(let i=-64;i<=128;i+=16){x.beginPath();x.moveTo(i,0);x.lineTo(i+64,64);x.moveTo(i+64,0);x.lineTo(i,64);x.stroke()}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return NET=t};
const G_LINK=(()=>{const g=new THREE.TorusGeometry(0.24,0.075,6,14);g.scale(1.75,1,1);return g})();
function doorChain(len){const g=new THREE.Group(),NR=44,NS=8,n=(NR+1)*(NS+1),geo=new THREE.BufferGeometry(),P=new Float32Array(n*3),UV=new Float32Array(n*2),I=[];
  for(let i=0;i<=NR;i++)for(let j=0;j<=NS;j++){const k=i*(NS+1)+j;UV[k*2]=j/NS*2;UV[k*2+1]=i/NR*len/1.3;if(i<NR&&j<NS){const a=k,b=k+1,c=k+NS+1,d=c+1;I.push(a,c,b,b,c,d)}}
  geo.setAttribute('position',new THREE.BufferAttribute(P,3));geo.setAttribute('uv',new THREE.BufferAttribute(UV,2));geo.setIndex(I);
  const sl=mk(geo,new THREE.MeshStandardMaterial({map:netTex(),alphaTest:0.4,roughness:0.6,side:THREE.DoubleSide}));sl.frustumCulled=false;g.add(sl);
  const L=Math.max(4,Math.round(len/0.78)),lk=new THREE.InstancedMesh(G_LINK,zinc,L);lk.castShadow=true;lk.frustumCulled=false;g.add(lk);
  const hooks=[0,1].map(()=>{const h=mk(new THREE.TorusGeometry(0.34,0.085,8,18,Math.PI*1.6),zinc);g.add(h);return h});
  const o=new THREE.Object3D(),S=64,Q=[...Array(S+1)].map(()=>new THREE.Vector3()),ac=new Float32Array(S+1),q2=new THREE.Quaternion();
  return {g,set(A,B2,floor,keep){const D=A.distanceTo(B2);let lo=0,hi=len;
    const lay=s=>{let l=0;for(let i=0;i<=S;i++){const t=i/S;Q[i].lerpVectors(A,B2,t);Q[i].y-=4*s*t*(1-t);if(i)l+=Q[i].distanceTo(Q[i-1]);ac[i]=l}return l};
    if(D<len-0.02){for(let i=0;i<18;i++){const m=(lo+hi)/2;if(lay(m)<len)lo=m;else hi=m}lay(lo);for(let i=1;i<S;i++){Q[i].y=Math.max(Q[i].y,floor);keep(Q[i])}for(let i=1;i<=S;i++)ac[i]=ac[i-1]+Q[i].distanceTo(Q[i-1])}else lay(0);
    const T=ac[S],pt=new THREE.Vector3(),tn=new THREE.Vector3(),n1=new THREE.Vector3(),n2=new THREE.Vector3();
    const samp=s=>{s=Math.min(T-1e-4,Math.max(0,s));let i=1;while(ac[i]<s)i++;const f=(s-ac[i-1])/((ac[i]-ac[i-1])||1);pt.lerpVectors(Q[i-1],Q[i],f);tn.subVectors(Q[i],Q[i-1]).normalize()};
    for(let i=0;i<=NR;i++){samp(T*(0.05+0.86*i/NR));n1.copy(X1).addScaledVector(tn,-tn.x).normalize();n2.crossVectors(tn,n1);const w=Math.sin(i/NR*len*1.15),a=0.31+0.075*w,b=0.31-0.075*w,pin=i<2||i>NR-2?0.8:1;
      for(let j=0;j<=NS;j++){const an=j/NS*Math.PI*2,k=(i*(NS+1)+j)*3,c=Math.cos(an)*a*pin,s=Math.sin(an)*b*pin;P[k]=pt.x+n1.x*c+n2.x*s;P[k+1]=pt.y+n1.y*c+n2.y*s;P[k+2]=pt.z+n1.z*c+n2.z*s}}
    geo.attributes.position.needsUpdate=true;geo.computeVertexNormals();
    for(let i=0;i<L;i++){samp(T*(i+0.5)/L);o.position.copy(pt);o.quaternion.setFromUnitVectors(X1,tn);q2.setFromAxisAngle(X1,i%2?Math.PI/2+0.4:0.4);o.quaternion.multiply(q2);o.updateMatrix();lk.setMatrixAt(i,o.matrix)}lk.instanceMatrix.needsUpdate=true;
    hooks[0].position.copy(A);hooks[0].rotation.set(0,Math.PI/2,Math.PI*0.2);hooks[1].position.copy(B2);hooks[1].rotation.set(0,Math.PI/2,-Math.PI*0.6)}}}

/* drip rail: the foot of the top rail curls out into a thin lip over the doors, full length */
function dripRail(L){const s=new THREE.Shape();s.moveTo(0.02,0);s.lineTo(-0.5,0);s.quadraticCurveTo(-0.58,0,-0.58,0.08);s.quadraticCurveTo(-0.58,0.15,-0.5,0.16);s.quadraticCurveTo(-0.12,0.2,0,0.78);s.lineTo(0.02,0.78);s.closePath();
  const g=new THREE.ExtrudeGeometry(s,{depth:L,bevelEnabled:false,curveSegments:10});g.rotateY(Math.PI/2);return mk(g,paint)}
const G_BUMP=new THREE.LatheGeometry([[0.46,0],[0.46,0.22],[0.38,0.28],[0.38,0.5],[0.33,0.78],[0.2,0.92],[0,0.95]].map(([a,b])=>new THREE.Vector2(a,b)),20);

/* side pack: the side profile with its openings and wheel arch, extruded across the pack depth */
/* ---- Knapheide universal fuel fill: 6.5" black nylon cup and bezel with a spring-detent door. Built facing +z, hinge on the left (front of the truck) ---- */
const FUEL=6.5,nylon=M(0x1f2123,0.5,0,{envMapIntensity:0.9}),nylonD=M(0x131415,0.7);
const arcP=(cx,cy,r,a,b,n=16)=>[...Array(n+1)].map((_,i)=>{const t=a+(b-a)*i/n;return [cx+Math.cos(t)*r,cy+Math.sin(t)*r]});
/* door outline: rounded square with a hinge tab on the left and a finger tab on the right; g grows it evenly for the gap in the bezel */
function fuelOutline(g=0){const w=2.52+g,h=2.75+g,r=2.2+g,x=w-r,y=h-r,L=1.2+g,T=0.95+g,al=Math.asin((L-y)/r),at2=Math.asin((T-y)/r),P=Math.PI;
  return [[-3-g*0.6,-L],[-3-g*0.6,L],...arcP(-x,y,r,P-al,P/2).slice(0),...arcP(x,y,r,P/2,at2),[3.05+g*0.6,0.72+g],[3.05+g*0.6,-0.72-g],...arcP(x,-y,r,-at2,-P/2),...arcP(-x,-y,r,-P/2,-P+al)].reverse()}
const rrPts=(w,h,r,n=14)=>{const x=w/2-r,y=h/2-r,P=Math.PI;return [...arcP(x,y,r,0,P/2,n),...arcP(-x,y,r,P/2,P,n),...arcP(-x,-y,r,P,1.5*P,n),...arcP(x,-y,r,1.5*P,2*P,n)]},ptPath=p=>{const h=new THREE.Path();p.forEach(([a,b],i)=>i?h.lineTo(a,b):h.moveTo(a,b));h.closePath();return h};
const flat3=T=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(T.flat(2)),3));g.computeVertexNormals();return g};
function fuelFill(){const g=new THREE.Group(),k=new THREE.Group(),pv=new THREE.Group(),lf=new THREE.Group(),H=FUEL/2;g.userData.fuel=1;
  // bezel, four screws in the corners
  {const s=poly(rrPts(FUEL,FUEL,2.1));s.holes.push(ptPath(fuelOutline(0.07)));k.add(mk(exG(s,0.42,0.12,3),nylon));
   for(const [x,y] of [[-1,1],[1,1],[1,-1],[-1,-1]]){at(rod(0.3,0.04,pocket,18),x*2.33,y*2.28,0.41,k);at(rod(0.17,0.05,zinc,14),x*2.33,y*2.28,0.42,k);at(rod(0.08,0.03,pocket,6),x*2.33,y*2.28,0.45,k)}}
  // cup behind the door: ledge, funnel, slotted neck plate, filler cap
  {const s=poly(rrPts(6.2,6.2,2));s.holes.push(ptPath(arcP(0,0,2.36,Math.PI*2,0,48).slice(1)));at(mk(exG(s,0.08),nylonD),0,0,0.02,k);
   const c=new THREE.Mesh(new THREE.LatheGeometry([[2.36,0.06],[2.36,-0.35],[2.3,-0.5],[2.22,-3.3]].map(([a,b])=>new THREE.Vector2(a,b)),40),M(0x1b1c1e,0.6,0,{side:THREE.DoubleSide}));c.rotation.x=Math.PI/2;c.receiveShadow=true;g.add(c);
   const b=new THREE.Group();b.rotation.x=0.2;at(b,0,0,-2.55,k);b.add(rod(2.6,0.1,nylonD,40));{const t=mk(new THREE.TorusGeometry(1.95,0.07,8,40),nylon);at(t,0,0,0.06,b)}
   for(let i=0;i<10;i++){const a=i/10*Math.PI*2+0.2;at(rod(0.1,0.03,pocket,10),Math.cos(a)*1.72,Math.sin(a)*1.72,0.06,b)}
   at(rod(1.42,0.5,latchBlk,32),0,0,0.25,b);for(let i=0;i<20;i++){const a=i/20*Math.PI*2,q=B(0.12,0.16,0.44,latchBlk);q.rotation.z=a;at(q,Math.cos(a)*1.42,Math.sin(a)*1.42,0.26,b)}
   const gr=mk(exG(rrS(2.35,0.62,0.28),0.55,0.1,2),nylon);gr.rotation.z=0.35;at(gr,0,0,0.48,b)}
  // door: molded step, tapered pull rising to the finger tab, hinge barrel
  {const s=poly(fuelOutline());lf.add(mk(exG(s,0.3,0.07,2),nylon));
   at(mk(exG(poly([[-2.15,1.6],[-0.1,1.6],[0.42,1.05],[2.2,1.2],[2.2,-1.2],[0.42,-1.05],[-0.1,-1.6],[-2.15,-1.6]].reverse()),0.07,0.03),nylon),0,0,0.27,lf);
   const z0=0.33,A=[-2.1,0.55,z0],Bp=[-2.1,-0.55,z0],C=[1.42,-0.88,0.78],D=[1.42,0.88,0.78],E1=[1.86,-0.98,z0],F=[1.86,0.98,z0],G=[1.12,1.28,z0],Hh=[1.12,-1.28,z0];
   lf.add(mk(flat3([[A,Bp,C],[A,C,D],[A,D,G],[D,F,G],[D,C,E1],[D,E1,F],[Bp,Hh,C],[C,Hh,E1]]),nylon));
   at(cyl(0.15,2.3,nylon,14),-3.02,0,0.17,lf);at(cyl(0.07,2.42,zinc,10),-3.02,0,0.17,lf);
   at(B(0.5,0.9,0.12,nylonD),2.35,0,-0.04,lf)}
  fuse(k);fuse(lf);lf.position.x=3.02;pv.position.set(-3.02,0,0.13);pv.add(lf);g.add(k,pv);return {g,pv}}
/* centre of the fuel fill, in body inches from the front and from the bottom */
const fuelAt=d=>[d.LE+d.FW+LAP+0.45+FUEL/2,d.H-d.CT-d.CH-LAP-0.35-FUEL/2];

const latchXs=d=>d.CW>=66?[-24,24]:[0];                                 // two latches 48" apart, or one in the middle of a short door
/* rubber stops for the open top door: outboard of the wheel arch, beside the lower doors, about halfway from the top door's hinge to the bottom of the body, as in Knapheide's photos */
const bumpXY=d=>{const E1=d.LE+d.FW+1,E2=d.L-d.LE-d.RW-1,uy=d.H-d.CT-d.CH-1,a=d.WC-d.WW/2,A=[];
 for(let i=0;i<=60;i++){const t=i/60,u=1-t,x=u*u*u*a+3*u*u*t*a+3*u*t*t*(a+d.WW*.12)+t*t*t*d.WC,y=3*u*u*t*d.WH*.72+3*u*t*t*d.WH+t*t*t*d.WH,l=Math.hypot(x-d.WC,y-d.WH*.35)||1;A.push([x+2.25*(x-d.WC)/l,y+2.25*(y-d.WH*.35)/l])}
 const at=y=>A.reduce((m,p)=>Math.abs(p[1]-y)<Math.abs(m[1]-y)?p:m)[0],g=y=>{const x=at(y);return[x-E1,E2-(2*d.WC-x)]};
 let y=uy*.52;while(y<uy-2&&Math.min(...g(y))<2)y+=.5;const[p,q]=g(y);return{y,x:[E1+Math.max(.6,Math.min(1,p/2)),E2-Math.max(.6,Math.min(1,q/2))]}};
/* louvers in the front wall of the lower front compartment, facing the cab: stamped hoods outside, their openings inside.
   One column, three high, at the top of the wall. The spacing (P), in inches, is an estimate. */
const VENT={cols:1,rows:3,W:4.5,P:1.55,gap:1.3},LOWER=10;   // LOWER: depth of the lower compartments; the truck frame and leaf springs sit behind them
let ventTex=null;
function ventMat(){if(!ventTex){const c=document.createElement('canvas');c.width=512;c.height=96;const x=c.getContext('2d'),shape=()=>{x.beginPath();x.moveTo(6,86);x.quadraticCurveTo(10,8,84,8);x.lineTo(428,8);x.quadraticCurveTo(502,8,506,86);x.closePath()};
    let q=x.createLinearGradient(0,8,0,86);q.addColorStop(0,'#d3d8db');q.addColorStop(.3,'#a9b0b5');q.addColorStop(.56,'#5b6267');q.addColorStop(.62,'#14171a');q.addColorStop(1,'#0b0d0f');shape();x.fillStyle=q;x.fill();
    x.fillStyle='#fbfcfc';x.fillRect(6,86,500,5);ventTex=new THREE.CanvasTexture(c);ventTex.colorSpace=THREE.SRGBColorSpace;ventTex.anisotropy=8}
  return new THREE.MeshStandardMaterial({map:ventTex,alphaTest:.45,roughness:.6,metalness:0})}
function vents(d,sign,zo,SP,g){const v=VENT,dp=Math.min(LOWER,SP-1.5),zc=zo-sign*(dp+.6)/2,y0=GROUND+d.LB+d.FH-1.7,out=[],inn=[],mouth=[];
  for(let c=0;c<v.cols;c++)for(let r=0;r<v.rows;r++){const z=zc+(c-(v.cols-1)/2)*(v.W+v.gap),y=y0-r*v.P;out.push([0,y-.38,z]);mouth.push([-.13,y-.4,z]);inn.push([d.LE+.015,y,z])}
  const hood=new THREE.SphereGeometry(1,20,8,0,Math.PI*2,0,Math.PI/2);hood.scale(.34,.78,v.W/2);row(hood,paint,out,g).castShadow=true;
  const m=new THREE.BoxGeometry(.3,.03,v.W-.5);row(m,cav2,mouth,g);
  const f=new THREE.PlaneGeometry(v.W,1.05);f.rotateY(Math.PI/2);row(f,ventMat(),inn,g)}
function sidePack(d,sign,parent,doorsOut){
  const L=d.L,H=d.H,SP=(d.BW-d.FL)/2,zo=sign*d.BW/2;          // outer skin at zo, inner wall at zo - sign*SP
  const g=new THREE.Group();parent.add(g);
  const s=new THREE.Shape(),a=d.WC-d.WW/2,b=d.WC+d.WW/2;
  s.moveTo(0,0);s.lineTo(a,0);
  // Knapheide-style arch: steep sides, flat-ish top
  s.bezierCurveTo(a,d.WH*0.72,a+d.WW*0.12,d.WH,d.WC,d.WH);s.bezierCurveTo(b-d.WW*0.12,d.WH,b,d.WH*0.72,b,0);
  s.lineTo(L,0);s.lineTo(L,H);s.lineTo(0,H);s.lineTo(0,0);
  const rect=(x,y,w,h)=>{const p=new THREE.Path();p.moveTo(x,y);p.lineTo(x,y+h);p.lineTo(x+w,y+h);p.lineTo(x+w,y);p.lineTo(x,y);return p};
  const ux=(L-d.CW)/2,uy=H-d.CT-d.CH,fy=d.LB,ry=d.LB,rx=L-d.LE-d.RW;
  const holes=[[ux,uy,d.CW,d.CH],[d.LE,fy,d.FW,d.FH],[rx,ry,d.RW,d.RH]];
  // outer 0.85" is cut 0.3" larger round each opening: the rebate that the door pan and seal sit in
  const RB=0.85,s2=s.clone();holes.forEach(h=>s.holes.push(rect(...h)));holes.forEach(([x,y,w,h])=>s2.holes.push(rect(x-0.3,y-0.3,w+0.6,h+0.6)));
  const [fx,fz]=fuelAt(d),cup=sign>0&&fz-2.65>d.LB+0.3&&(fz-2.65>d.WH+0.3||fx+2.65<d.WC-d.WW/2-0.3);if(cup)for(const q of [s,s2])q.holes.push(rrS(5.2,5.2,2.1,fx,fz,THREE.Path));
  for(const [sh,dp,zi] of [[s,SP-RB,RB],[s2,RB,0]]){const m=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:dp,bevelEnabled:false,curveSegments:16}),paint);m.castShadow=m.receiveShadow=true;
    m.position.set(0,GROUND,sign>0?zo-zi-dp:zo+zi);g.add(m)}
  // compartment backs: upper compartment is DP deep, lower ones are LOWER deep
  const back=(x,y,w,h,depth)=>{depth=Math.min(depth,SP-0.6);const zb=zo-sign*depth;at(B(w,h,0.4,cav),x+w/2,GROUND+y+h/2,zb,g);
    at(B(w,0.3,depth-0.9,liner),x+w/2,GROUND+y+0.15,zo-sign*(depth+0.9)/2,g)};      // floor liner
  at(B(L,H,0.4,paint),L/2,GROUND+H/2,zo-sign*(SP-0.2),g);                    // smooth, flat inner cargo-bed wall
  back(ux,uy,d.CW,d.CH,d.DP);back(d.LE,fy,d.FW,d.FH,Math.min(LOWER,SP-1.5));back(rx,ry,d.RW,d.RH,Math.min(LOWER,SP-1.5));
  vents(d,sign,zo,SP,g);
  // treadplate cap on top of the pack
  {const ml=new THREE.Mesh(new THREE.CylinderGeometry(0.55,0.55,0.4,16),M(0xd01622,0.25,0,{emissive:0x420006}));ml.rotation.x=Math.PI/2;at(ml,L-2.5,GROUND+H-Math.max(0.9,(d.CT-LAP-0.95)/2),zo+sign*0.2,g)} // rear side marker on the top rail
  // molded fender flare around the wheel arch
  {const a2=d.WC-d.WW/2,b2=d.WC+d.WW/2,pts=[],c1=new THREE.CubicBezierCurve(new THREE.Vector2(a2,0),new THREE.Vector2(a2,d.WH*0.72),new THREE.Vector2(a2+d.WW*0.12,d.WH),new THREE.Vector2(d.WC,d.WH)),
     c2=new THREE.CubicBezierCurve(new THREE.Vector2(d.WC,d.WH),new THREE.Vector2(b2-d.WW*0.12,d.WH),new THREE.Vector2(b2,d.WH*0.72),new THREE.Vector2(b2,0));
   for(const c of [c1,c2])c.getPoints(24).forEach((p,i)=>{if(c===c2&&i==0)return;const n=p.clone().sub(new THREE.Vector2(d.WC,d.WH*0.35)).normalize().multiplyScalar(1.1);pts.push(new THREE.Vector3(p.x+n.x,GROUND+p.y+n.y,zo+sign*0.55))});
   const fl=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),80,1.15,12,false),paint);fl.castShadow=true;g.add(fl)}
  // doors: each is 2" bigger than its opening (1" lap all round) and closes over the outside of the skin
  const doors=[],fg=new THREE.Group();fg.position.z=zo;fg.scale.z=sign;g.add(fg);                              // frame parts, mirrored for the curb side
  const hang=(U,V,L2,o,pos,flat)=>{const pv=new THREE.Group(),lf=doorLeaf(U,V,L2,{...o,flat}),fr=doorFrame(U,V,L2);pv.position.set(...pos,zo);
    pv.userData.door={side:sign>0?'street':'curb',i:doors.length};const mir=new THREE.Group();mir.scale.z=sign;pv.add(mir);mir.add(lf);g.add(pv);const fh=new THREE.Group();fh.position.set(...pos,0);fh.add(fr);fg.add(fh);
    if(flat){lf.rotation.z=Math.PI/2;fr.rotation.z=Math.PI/2}
    const v=new THREE.Vector3();return {pv,lf,toFrame:p=>{lf.updateMatrix();mir.updateMatrix();pv.updateMatrix();v.copy(p).applyMatrix4(lf.matrix).applyMatrix4(mir.matrix).applyMatrix4(pv.matrix);return new THREE.Vector3(v.x,v.y,(v.z-zo)*sign)}}};
  at(dripRail(L-0.12),0,GROUND+uy+d.CH+LAP+0.14,0,fg);
  // horizontal door: hinged along the bottom, held flat by a chain at each end
  {const U=d.CH+2*LAP,V=d.CW+2*LAP,la=latchXs(d),h=hang(U,V,la,{},[ux+d.CW/2,GROUND+uy-LAP],true),ch=[];
   for(const s of [-1,1]){const A=new THREE.Vector3(ux+d.CW/2+s*(d.CW/2-0.62),GROUND+uy+d.CH-0.85,-1.75),Bl=new THREE.Vector3(U*0.62,-s*(V/2-1.95),-PANZ-0.3);
     const eye=mk(new THREE.TorusGeometry(0.26,0.08,8,14,Math.PI),zinc);eye.rotation.set(-Math.PI/2,0,0);at(eye,Bl.x,Bl.y,-PANZ,h.lf);at(B(0.9,0.12,0.8,zinc),A.x+s*0.2,A.y+0.78,A.z,fg);
     h.pv.rotation.x=sign*Math.PI/2;const c=doorChain(A.distanceTo(h.toFrame(Bl)));h.pv.rotation.x=0;c.g.userData.soft=1;fg.add(c.g);ch.push({c,A,Bl})}
   doors.push({pv:h.pv,axis:'x',ang:sign*Math.PI/2,t:0,upd(){const a=Math.abs(h.pv.rotation.x),sn=Math.sin(a),cs=Math.cos(a),y0=GROUND+uy-LAP,
     keep=p=>{const k=PANZ+0.4-((p.y-y0)*sn-p.z*cs);if(k>0){p.y+=k*sn;p.z-=k*cs}};for(const {c,A,Bl} of ch)c.set(A,h.toFrame(Bl),GROUND+uy+0.6,keep)}})}
  // lower doors: hinged at the front edge, over-centre spring at the top
  for(const [i,[x,y,w,h]] of [[d.LE,fy,d.FW,d.FH],[rx,ry,d.RW,d.RH]].entries()){
   const D=hang(w+2*LAP,h+2*LAP,[0],{spring:h>10&&w>11,warn:i==0&&h>10&&w>14?sign:0},[x-LAP,GROUND+y+h/2],false),pin=D.lf.userData.pin;let sr=null,G=null;
   if(pin){sr=springRod();sr.g.userData.soft=1;fg.add(sr.g);G=new THREE.Vector3(x+7.4,GROUND+y+h/2+pin.y,-2.5);at(B(1.9,0.1,1.5,zinc),G.x,GROUND+y+h-0.05,G.z,fg);at(B(0.45,h/2-pin.y-0.3,0.3,zinc),G.x,GROUND+y+h-(h/2-pin.y-0.3)/2,G.z,fg)}
   doors.push({pv:D.pv,axis:'y',ang:-sign*1.7,t:0,upd(){if(sr)sr.set(D.toFrame(pin),G)}})}
  // rubber bumpers under the horizontal door
  {const q=bumpXY(d);for(const x of q.x){const m=mk(G_BUMP,rubber);m.rotation.x=Math.PI/2;at(m,x,GROUND+q.y,0,fg)}}
  // fuel fill on the street side, on the fender ahead of the wheel. Tap its door to open it
  let fuel=null;if(sign>0){fuel=fuelFill();fuel.cup=cup;at(fuel.g,fx,GROUND+fz,0.01,fg)}
  return {doors,fuel}}

/* ---- rear bumper, receiver hitch and plate bracket. Bumper sizes are Knapheide's 78" flat-back hitch-recess bumper drawing (77.62" wide,
   8.88" deep, 13" tall); the hitch is their bolt-on GM hitch for a recessed bumper. Built facing the rear: x runs street (-) to curb (+), z out ---- */
const BUMP={out:8.88,end:2.8,cut:3.5,rec:4.9,ri:9.5,ro:11.85,shelf:4,top:13};
let LINER=null;const linerM=()=>{if(LINER)return LINER;const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#232527';x.fillRect(0,0,256,256);let s=7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
  for(let i=0;i<5200;i++){const v=rnd(),r=0.5+rnd()*1.3;x.fillStyle=v>0.94?'#4a4f52':v>0.5?'#2f3235':'#17181a';x.beginPath();x.arc(rnd()*256,rnd()*256,r,0,7);x.fill()}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1/7,1/7);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return LINER=new THREE.MeshStandardMaterial({map:t,bumpMap:t,bumpScale:0.8,roughness:0.62,envMapIntensity:0.9})};
const hitchM=M(0x202225,0.34,0.25,{envMapIntensity:1.1});
const slab=(pts,y,h,mat,b=0.05,holes=[])=>{const s=poly(pts.map(([a,z])=>[a,-z]));for(const [x,z,w,l] of holes)s.holes.push(rrS(w,l,0.25,x,-z,THREE.Path));const g=exG(s,h,b,2);g.rotateX(-Math.PI/2);g.translate(0,y,0);return mk(g,mat)};
/* shrink an outline evenly, for sheet-metal walls */
const inset=(P,t)=>P.map((p,i)=>{const n=P.length,a=P[(i+n-1)%n],b=P[(i+1)%n],e=(q,r)=>{const l=Math.hypot(r[0]-q[0],r[1]-q[1]);return [-(r[1]-q[1])/l,(r[0]-q[0])/l]},u=e(a,p),v=e(p,b),k=t/(1+u[0]*v[0]+u[1]*v[1]);return [p[0]+(u[0]+v[0])*k,p[1]+(u[1]+v[1])*k]});
const G_BUTTON=(()=>{const g=new THREE.CylinderGeometry(0.27,0.46,0.13,14,1,true);g.translate(0,0.065,0);return g})(),G_BHOLE=(()=>{const g=new THREE.CircleGeometry(0.27,14);g.rotateX(-Math.PI/2);g.translate(0,0.128,0);return g})();
let HTAG=null;const hitchTag=()=>{if(HTAG)return HTAG;const c=document.createElement('canvas');c.width=192;c.height=136;const x=c.getContext('2d');x.fillStyle='#f2f3f3';x.fillRect(0,0,192,136);x.fillStyle='#b3342b';x.fillRect(4,4,184,34);x.fillStyle='#fff';x.font='bold 24px sans-serif';x.textAlign='center';x.fillText('WARNING',96,30);x.fillStyle='#8b9094';for(let i=0;i<8;i++)x.fillRect(10,47+i*10.5,[172,160,168,120,172,150,166,90][i],4);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return HTAG=t};
function rearEnd(d,TY){const g=new THREE.Group(),k=new THREE.Group(),hw=(d.BW-0.38)/2,b=BUMP,liner=linerM(),top=Math.min(b.top,TY-0.3);
  const o=[[-hw,0],[-hw,b.end],[b.cut-hw,b.out],[-b.ro,b.out],[-b.ri,b.rec],[b.ri,b.rec],[b.ro,b.out],[hw-b.cut,b.out],[hw,b.end],[hw,0]];
  // back plate with clipped corners, treaded shelf, and the skirt folded down from it (open underneath)
  if(top>b.shelf)g.add(mk(exG(poly([[-hw,0.2],[hw,0.2],[hw,top-0.5],[hw-0.5,top],[0.5-hw,top],[-hw,top-0.5]]),0.2,0.04),liner));
  g.add(slab(o,b.shelf-0.24,0.24,liner,0.09));
  {const s=poly(o.map(([a,z])=>[a,-z])),i=inset(o,0.2).map(([a,z])=>[a,-z]),h=new THREE.Path();i.forEach(([a,z],n)=>n?h.lineTo(a,z):h.moveTo(a,z));h.closePath();s.holes.push(h);const e=exG(s,b.shelf-0.18);e.rotateX(-Math.PI/2);g.add(mk(e,liner))}
  // Galva-Grip tread: raised, pierced buttons in three staggered rows on each side of the recess
  {const P=[];for(const s of [-1,1])for(const [z,x0,i] of [[2.2,11.5,0],[4.65,12.75,1.25],[7.1,14,2.5]])for(let x=x0;x<=hw-2.2-i;x+=2.5)P.push([s*x,b.shelf-0.01,z]);
   row(G_BUTTON,liner.userData.btn||(liner.userData.btn=M(0x3c4043,0.42,0.15,{envMapIntensity:1.1})),P,g).castShadow=false;row(G_BHOLE,liner.userData.hole||(liner.userData.hole=M(0x7f878c,0.9)),P,g)}
  // camera in the white end rail, where Knapheide's 2025 Chevy has it
  if(TY-top>1.4){const y=top+0.62;at(mk(exG(rrS(2.7,1.15,0.15),0.07,0.02),paintIn),0,y,0,k);at(mk(exG(rrS(0.72,0.85,0.12),0.34,0.05),rubber),0,y,0,k);for(const s of [-1,1])at(rod(0.09,0.05,zinc,10),s*0.95,y,0.08,k)}
  // hitch: 46" cross tube bolted between two frame plates, receiver through the middle, chain plates either side
  const Y=-2.9,TB=-3,H2=1.75,F=TB+H2;
  {const s=rrS(H2*2,H2*2,0.3);s.holes.push(rrS(3,3,0.15,0,0,THREE.Path));const e=exG(s,46);e.translate(0,0,-23);e.rotateY(Math.PI/2);at(mk(e,hitchM),0,Y,TB,k)}
  for(const s of [-1,1]){const e=exG(poly([[-6.4,-5.4],[-1.9,-5.4],[-0.7,-4.6],[-0.7,0.9],[-1.1,1.6],[-2.6,2.2],[-3,3],[-3,9.5],[-8.4,9.5],[-8.4,2],[-7,-2]]),0.38,0.05);e.rotateY(-Math.PI/2);e.translate(s*18.9+0.19,0,0);k.add(mk(e,hitchM));
    for(const [z,y] of [[-1.7,0.2],[-4.6,1.4],[-4.6,4.6]]){const c=cyl(0.42,0.95,zinc,6);c.rotation.z=Math.PI/2;at(c,s*19,y,z,k)}
    for(const z of [-2,2]) at(B(0.25,3.9,0.25,hitchM),s*18.6,Y,TB+z*0.95,k)}
  const tube=(w,r,l,z,bv)=>{const s=rrS(w,w,r);s.holes.push(rrS(2.06,2.06,0.18,0,0,THREE.Path));return at(mk(exG(s,l,bv,2),hitchM),0,Y,z,k)};
  tube(2.62,0.25,9.6,F-3.6,0);tube(3.35,0.42,0.75,4.55,0.13);at(B(2.1,2.1,0.1,pocket),0,Y,2.3,k);
  k.add(slab([[-4.6,F-3.4],[4.6,F-3.4],[4.6,F+0.4],[1.75,3.4],[-1.75,3.4],[-4.6,F+0.4]],Y+1.31,0.32,hitchM,0.06));                               // gusset over the receiver
  for(const s of [-1,1]){const P=[[1.3,-1.2],[1.3,4.3],[4.5,4.3],[6.1,2.9],[6.1,-0.2],[5.6,-1.2]].map(([a,z])=>[s*a,z]);k.add(slab(s>0?P:P.reverse(),Y-1.72,0.38,hitchM,0.07,[[s*3.3,3,1.75,1.65],[s*4.2,0.6,1.5,1.4]]))}  // safety-chain plates
  {const p=cyl(0.3,4.6,zinc,14);p.rotation.z=Math.PI/2;at(p,0,Y,2.4,k);const c=new THREE.CatmullRomCurve3([[-2.3,0,0],[-2.75,0.05,0.1],[-3,0.4,0.45],[-3.05,1.2,1.1]].map(q=>new THREE.Vector3(...q)));at(mk(new THREE.TubeGeometry(c,16,0.3,10),zinc),0,Y,2.4,k);at(mk(new THREE.SphereGeometry(0.3,12,8),zinc),-3.05,Y+1.2,3.5,k);
   const q=mk(new THREE.TorusGeometry(0.36,0.06,8,18,Math.PI*1.7),zinc);q.rotation.y=0.5;at(q,2.05,Y-0.35,2.4,k);const w=cyl(0.055,1.3,zinc,8);w.rotation.x=0.4;at(w,2.05,Y+0.3,2.5,k)}                               // hitch pin and clip
  {const m=new THREE.Mesh(new THREE.PlaneGeometry(2.7,1.9),new THREE.MeshStandardMaterial({map:hitchTag(),roughness:0.5}));m.receiveShadow=true;at(m,8,Y,F+0.012,g)}
  // seven-way trailer plug on a bracket off the cross tube, street side
  {const x=-8.6,zf=F+4.1;at(B(2.9,0.2,zf-F+0.4,hitchM),x,-1.05,(F+zf)/2-0.1,k);at(B(2.9,3.7,0.2,hitchM),x,-2.8,zf,k);at(rod(1.3,2.6,latchBlk,28),x,-2.85,zf-0.7,k);
   const lid=mk(exG(rrS(2.5,2.6,0.55),0.42,0.13,3),latchBlk);lid.rotation.x=-0.1;at(lid,x,-2.95,zf+0.55,k);at(B(1.2,0.5,0.7,latchBlk),x,-1.52,zf+0.45,k);at(cyl(0.12,1.7,zinc,10),x,-1.45,zf+0.8,k).rotation.z=Math.PI/2;
   for(const [a,b] of [[-1.15,-1.35],[1.15,-1.35],[-1.15,-4.3],[1.15,-4.3]])at(rod(0.17,0.12,zinc,6),x+a,b,zf+0.12,k)}
  // plate bracket with its lamp, street side
  {const x=-(d.BW/2-9),y=d.H-23.4,s=new THREE.Shape();s.moveTo(-3.9,0);s.lineTo(3.9,0);s.quadraticCurveTo(4.2,0,4.2,0.3);s.lineTo(4.2,1);s.quadraticCurveTo(4.2,1.3,3.9,1.3);s.lineTo(3.1,1.35);s.quadraticCurveTo(2.2,1.5,2.05,2.4);s.quadraticCurveTo(1.95,3.7,1,3.75);s.lineTo(-1,3.75);s.quadraticCurveTo(-1.95,3.7,-2.05,2.4);s.quadraticCurveTo(-2.2,1.5,-3.1,1.35);s.lineTo(-3.9,1.3);s.quadraticCurveTo(-4.2,1.3,-4.2,1);s.lineTo(-4.2,0.3);s.quadraticCurveTo(-4.2,0,-3.9,0);
   at(mk(exG(s,0.16,0.04),rubber),x,y,0,k);at(mk(exG(rrS(2.9,1.35,0.6),1.9,0.22,3),latchBlk),x,y+2.75,0.1,k);
   for(const s2 of [-1,1]){at(B(0.75,0.75,0.05,zinc),x+s2*3.4,y+0.66,0.17,k);at(rod(0.24,0.2,zinc,12),x+s2*3.4,y+0.66,0.22,k);at(rod(0.15,0.1,zinc,10),x+s2*1.55,y+1.75,0.18,k)}}
  g.add(fuse(k));return g}

/* ---- tailgate: 12" double-panel gate that folds down flat on two pivot bolts, held by a coated chain each side. Built facing the rear like rearEnd ---- */
function tailGate(d,TY){const g=new THREE.Group(),pv=new THREE.Group(),lf=new THREE.Group(),k=new THREE.Group(),TG=d.TG,W=d.FL+2.5,PY=0.6,PZ=0.8;
  // fixed end plates with the pivot bolts, one each side
  for(const s of [-1,1]){const x=s*(W/2+0.22),p=exG(poly([[0,-0.7],[-1.7,-0.7],[-2.6,0.25],[-2.6,TG-0.4],[-2.2,TG],[0,TG]]),0.14,0.03);p.rotateY(Math.PI/2);p.translate(x-0.07,TY,0);k.add(mk(p,paint));
    const b=cyl(0.36,0.24,zinc,6);b.rotation.z=Math.PI/2;at(b,x+s*0.2,TY+PY,PZ,k);const w=cyl(0.46,0.06,zinc,18);w.rotation.z=Math.PI/2;at(w,x+s*0.1,TY+PY,PZ,k);
    const c=cyl(0.3,0.2,zinc,14);c.rotation.z=Math.PI/2;at(c,x-s*0.16,TY+TG-1.1,1.2,k)}                       // latch striker near the top
  // gate: flat inside, stiffened outside by a top rail and a flared foot
  {const P=TG>=7?[[0.1,0],[2.25,0],[2.25,1.15],[1.1,2.5],[1.1,TG-2.75],[2.35,TG-1.75],[2.35,TG],[0.1,TG]]:[[0.1,0],[2.2,0],[2.2,TG],[0.1,TG]];
   const e=exG(poly(P.map(([z,y])=>[-z,y]).reverse()),W);e.rotateY(Math.PI/2);e.translate(-W/2,0,0);lf.add(mk(e,paint));
   for(const s of [-1,1])at(B(0.12,TG,2.25,paint),s*(W/2-0.06),TG/2,1.22,lf)}
  // centre release: pocket cut in the slope under the top rail, with the pull across it
  if(TG>=7){at(B(6.4,1.05,0.5,pocket),0,TG-2.2,1.75,lf).rotation.x=0.65;const h=mk(exG(poly([[-3.1,0.5],[3.1,0.5],[2.7,-0.42],[-2.7,-0.42]].reverse()),0.16,0.05),paint);h.rotation.x=-0.3;at(h,0,TG-2.55,1.95,lf);at(B(5.2,0.12,0.45,paint),0,TG-2.96,1.95,lf)}
  // inside face: bolted latch covers at the ends
  for(const s of [-1,1]){at(mk(exG(rrS(2.1,TG-2,0.2),0.07,0.02),paintIn),s*(W/2-1.9),TG/2,0.03,lf);for(const y of [1.9,TG-1.9])at(rod(0.17,0.06,zinc,8),s*(W/2-1.9),y,0.03,lf)}
  fuse(lf);lf.position.set(0,-PY,-PZ);pv.position.set(0,TY+PY,PZ);pv.add(lf);pv.userData.gate=1;k.userData.gate=1;g.add(fuse(k),pv);
  // no chains: the gate holds itself level on its end plates when open
  return {g,pv,t:0,upd(){}}}

function bodyGroup(d){
  const g=new THREE.Group(),L=d.L,H=d.H,FY=H-d.FT,iw=d.FL/2;
  const left=sidePack(d,1,g),right=sidePack(d,-1,g);
  at(B(L,0.4,d.FL,tread),L/2,GROUND+FY-0.2,0,g);                               // floor
  at(B(L-2,3,d.FL,frameM),L/2-1,GROUND+FY-1.9,0,g);                                // floor understructure
  at(B(1.5,d.FT,d.FL,paint),0.75,GROUND+FY+d.FT/2,0,g);                         // front bulkhead
  const TY=FY-1,gate=tailGate(d,TY);gate.g.rotation.y=Math.PI/2;at(gate.g,L,GROUND,0,g);             // tailgate hangs on the back, 1" below the floor
  {const y0=Math.min(FY-4,BUMP.top-1);if(y0>0)at(B(1.8,FY-y0,d.FL+0.4,paint),L-0.9,GROUND+(FY+y0)/2,0,g).receiveShadow=false}   // white end rail joining the side packs, showing between tailgate and bumper
  {const r=rearEnd(d,TY);r.rotation.y=Math.PI/2;at(r,L,GROUND,0,g)}                                 // bumper, hitch, plate bracket
  // Knapheide surface-mount LED S/T/T + B/U light: 6" x 10.5" x 0.75", clipped corners, clear backup strip in the centre
  {const W=6,Ht=10.5,c=1.1,sh=new THREE.Shape();sh.moveTo(-W/2+c,-Ht/2);sh.lineTo(W/2-c,-Ht/2);sh.lineTo(W/2,-Ht/2+c);sh.lineTo(W/2,Ht/2-c);sh.lineTo(W/2-c,Ht/2);sh.lineTo(-W/2+c,Ht/2);sh.lineTo(-W/2,Ht/2-c);sh.lineTo(-W/2,-Ht/2+c);sh.closePath();
   const hg=new THREE.ExtrudeGeometry(sh,{depth:0.75,bevelEnabled:true,bevelThickness:0.12,bevelSize:0.12,bevelSegments:2});
   const ring=M(0xd01622,0.25,0,{emissive:0x420006}),field=M(0x7d0a12,0.3,0,{emissive:0x1a0002}),clear=M(0xf4f6f7,0.1,0,{emissive:0x2a2a2a});
   for(const s of [-1,1]){const zc=s*(d.BW/2-9),yc=GROUND+H-3.5-Ht/2;
    const m=new THREE.Mesh(hg,ring);m.rotation.y=Math.PI/2;at(m,L,yc,zc,g);
    at(B(0.1,Ht-2.2,W-2,field),L+0.9,yc,zc,g);at(B(0.1,5,1.8,clear),L+0.95,yc,zc,g);}}
  return {g,doors:[...left.doors,...right.doors],sides:{street:left.doors,curb:right.doors},fuel:left.fuel,gate}}

/* ---- crew cab: cab, doors, front end and wheels come from truck.js (see the credit there). Mirrors, handles, lamp details, seats, dash,
   door trim, seals, frame and the shelving behind the front seats are added here. x=0 is the front of the service body, fx is the front axle. ---- */
/* Trucks to choose from. The shapes load from their own files; the numbers place the parts added here, in inches from the front axle and the ground. */
const CARS={
  gm:{name:'Silverado HD',seat:0.6,dash:[0.8,2],head:[1.6,0.4],shelf:0,wall:114.4,lampY:76,sill:0,
    doors:[{hx:25.2,hz:37.2,ang:-1.17,handle:[64.2,48.4,39.95],x:[26.8,69.1],y:[22.4,72.5]},{hx:72.3,hz:37.4,ang:-1.2,handle:[105.2,48.4,39.75],x:[75.1,109.5],y:[23,73.2]}],mir:[32.8,58.5,37]},
  ford:{name:'F-250',seat:3.2,dash:[3.6,2.2],head:[6.3,0.5],shelf:3.2,wall:117.6,lampY:75.3,sill:0.9,
    doors:[{hx:29.6,hz:37.3,ang:-1.17,handle:[67.2,48,39.85],x:[30.5,73],y:[24,73.4]},{hx:77,hz:37.4,ang:-1.2,handle:[106.4,47.8,39.85],x:[79.6,111],y:[24,73.6]}],mir:[36.2,57.5,37]},
  ram:{name:'Ram 2500',seat:-4.7,dash:[-3.6,5.2],head:[-3,2.6],shelf:-6.1,wall:108.4,lampY:76.6,lampX:-2.6,sill:0,lift:3.3,
    doors:[{hx:21.4,hz:37.4,ang:-1.17,handle:[56.4,50,39.95],x:[22.6,64.2],y:[25.6,76]},{hx:66.6,hz:37.6,ang:-1.2,handle:[97.6,50.7,39.6],x:[67.6,103.6],y:[26,76.6]}],mir:[29.8,58.5,37]}};
const LOADED={tire:{TRUCK:TIRE,geo:{}}};let TR=null,CAR=CARS.gm;
function useCar(k){CAR=CARS[k];TR=LOADED[k].TRUCK}
/* pick a truck; its shape file loads the first time it is chosen */
let wantCar='';
async function setCar(k){wantCar=k;if(!LOADED[k]){try{const m=await {gm:()=>import('./trucks/gm.js'),ford:()=>import('./trucks/ford.js'),ram:()=>import('./trucks/ram.js')}[k]();LOADED[k]={TRUCK:m.TRUCK,geo:{}}}catch(e){if(wantCar===k)wantCar='';throw e}}if(wantCar===k&&(CARS[k]!==CAR||!TR)){useCar(k);dirty=true}}
function tgeo(k,T=TR){const truckGeo=(Object.values(LOADED).find(l=>l.TRUCK===T)).geo;if(truckGeo[k])return truckGeo[k];const o=T.parts[k],by=s=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a.buffer};
  const q=new Int16Array(by(o.p)),P=new Float32Array(q.length);for(let i=0;i<q.length;i++)P[i]=q[i]*T.q;
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(new Int8Array(by(o.n)),3,true));
  g.setIndex(new THREE.BufferAttribute(new Uint16Array(by(o.i)),1));g.computeBoundingSphere();return truckGeo[k]=g}
const DS={side:THREE.DoubleSide};
const TM={grilleB:M(0x474c50,0.5,0.12,{envMapIntensity:1.0,...DS}),plast:M(0x33373a,0.62,0,{envMapIntensity:1.0,...DS}),paint:M(0xf2f4f5,0.3,0,{envMapIntensity:0.95,...DS}),chrome:M(0xdfe4e8,0.2,0.72,{envMapIntensity:1.6,...DS}),trim:M(0x25282b,0.7,0,{envMapIntensity:0.8,...DS}),grille:M(0x2a2e32,0.42,0.25,{envMapIntensity:1.0,...DS}),
  lamp:M(0xdfe6ea,0.08,0.35,{envMapIntensity:1.5,transparent:true,opacity:0.55,...DS}),glass:M(0x1c262c,0.06,0.1,{envMapIntensity:1.3,transparent:true,opacity:0.4,depthWrite:false,...DS}),
  blk:M(0x17191b,0.85,0,DS),seat:M(0x3a3f44,0.95,0,DS),seat2:M(0x2b2f33,0.8,0,DS),tire:M(0x1b1d1f,0.9,0,DS),wheel:M(0xb4babf,0.32,0.75,{envMapIntensity:1.2,...DS}),
  bucket:M(0x202428,0.5,0.3),reflect:M(0xe8edf0,0.12,0.95,{envMapIntensity:1.5,...DS}),bulb:M(0xffffff,0.1,0,{emissive:0xfff6e6,emissiveIntensity:0.9}),mirror:M(0xaebbc4,0.03,1,{envMapIntensity:1.3}),stop:M(0xa3111a,0.3,0,{emissive:0x2a0003}),
  carpet:M(0x1d1f21,1,0,DS),pil:M(0x767d82,0.85,0,DS),head:M(0xb4b9bc,0.95,0,DS),dashU:M(0x222528,0.75),dashL:M(0x45494d,0.8),dtrim:M(0x2a2d30,0.75),dtrim2:M(0x4b5055,0.85),screen:M(0x0c1217,0.12,0.1,{emissive:0x142430,envMapIntensity:1.2})};
const amberM=M(0xf08a1c,0.3,0,{emissive:0x3a1c00,...DS});TM.amber=amberM;TM.blkGloss=M(0x101214,0.16,0.1,{envMapIntensity:1.2,...DS});TM.gloss=M(0x15171a,0.55,0,{envMapIntensity:0.6,...DS});TM.refl=M(0xe6ebee,0.16,0.55,{envMapIntensity:1.5,...DS});TM.steel=M(0xc3c8cc,0.36,0.45,{envMapIntensity:1.1,...DS});TM.drl=M(0xcfd6da,0.2,0.35,{envMapIntensity:1.35,...DS});
/* rounded parts shade as curves: average the normals of faces that meet at less than about 40 degrees */
const soften=g0=>{const g=g0.index?g0.toNonIndexed():g0,p=g.attributes.position,n=p.count,F=new Float32Array(n),a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3(),fn=[],by=new Map(),N=new Float32Array(n*3);
  for(let i=0;i<n;i+=3){a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1).sub(a);c.fromBufferAttribute(p,i+2).sub(a);const v=b.clone().cross(c);fn.push(v);
    for(let k=0;k<3;k++){const key=Math.round(p.getX(i+k)*200)+','+Math.round(p.getY(i+k)*200)+','+Math.round(p.getZ(i+k)*200);(by.get(key)||by.set(key,[]).get(key)).push(i+k)}}
  const u=fn.map(v=>v.clone().normalize());for(const L of by.values())for(const i of L){const f=i/3|0;a.set(0,0,0);for(const j of L){const q=j/3|0;if(u[q].dot(u[f])>0.76)a.add(fn[q])}a.normalize();N[i*3]=a.x;N[i*3+1]=a.y;N[i*3+2]=a.z}
  g.setAttribute('normal',new THREE.BufferAttribute(N,3));return g};
/* box with rounded edges all round: w across x, h up, dp along z */
const rbox=(w,h,dp,r,mat,n=3)=>{const s=new THREE.Shape(),a=w/2-r,b=h/2-r;s.moveTo(-a,-b);s.lineTo(a,-b);s.lineTo(a,b);s.lineTo(-a,b);s.closePath();const z=Math.max(0.01,dp-2*r);
  const ge=new THREE.ExtrudeGeometry(s,{depth:z,bevelEnabled:true,bevelThickness:r,bevelSize:r,bevelSegments:n});ge.translate(0,0,-z/2);return mk(soften(ge),mat)};
/* a side profile (x,y points) swept across the cab, w wide, edges rounded by r */
const sweep=(pts,w,r,mat,curved=true)=>{const c=pts.map(([a,b])=>new THREE.Vector2(a,b)),s=curved?new THREE.Shape(new THREE.CatmullRomCurve3(c.map(p=>new THREE.Vector3(p.x,p.y,0)),true,'centripetal').getPoints(44).map(p=>new THREE.Vector2(p.x,p.y))):poly(pts);
  const g=new THREE.ExtrudeGeometry(s,{depth:Math.max(0.01,w-2*r),bevelEnabled:true,bevelThickness:r,bevelSize:r,bevelOffset:-r,bevelSegments:4});g.translate(0,0,-Math.max(0.01,w-2*r)/2);return mk(soften(g),mat)};

/* front bench, 40/20/40: two buckets and a middle section with the armrest folded down */
function frontSeats(){const g=new THREE.Group();
  const cush=[[42.6,33.2],[42.4,36.4],[44.4,38.6],[49,39.1],[56,37.7],[62.5,37],[63,33],[56,32],[47,31.6]],back=[[57.6,37.2],[59.6,44],[62.7,53],[65.2,60.4],[67.6,62.3],[70.2,61],[69.8,54],[67.4,44.5],[65.2,36.6],[60.8,34.8]];
  for(const s of [-1,1]){const k=new THREE.Group();k.position.z=s*17.4;g.add(k);
    k.add(sweep(cush,20.4,1.5,TM.seat));k.add(sweep(back,20,1.6,TM.seat));
    for(const t of [-1,1]){const a=sweep(cush.map(([x,y])=>[x+0.4,y+0.9]),4.2,1.4,TM.seat2);a.position.z=t*8.2;k.add(a);const b=sweep(back.map(([x,y])=>[x-1,y-1.2]),4,1.4,TM.seat2);b.position.z=t*7.9;k.add(b)}
    const hr=sweep([[67.4,64.6],[66.8,68],[67.6,71.2],[69.4,71.9],[70.9,70.8],[71.2,67.4],[70.6,64.4],[69,63.9]],10.6,1.3,TM.seat);k.add(hr);for(const t of [-1,1]){const p=cyl(0.24,5,TM.chrome,10);p.rotation.z=-0.2;at(p,68.2,63,t*2.6,k)}
    const bk=rbox(0.5,17,15,0.2,TM.seat2);bk.rotation.z=-0.24;at(bk,69,49.5,0,k);                                                     // hard panel on the back of the seat
    at(rbox(17,1.4,17.6,0.5,TM.trim),54,31.4,0,k);for(const t of [-1,1]){at(B(19,1.1,1.7,TM.trim),54,26.6,t*8,k);for(const x of [47,61.5])at(B(2.2,5.5,1.3,TM.trim),x,29,t*8,k)}}
  g.add(sweep(cush,13.6,1.4,TM.seat));const bk=sweep(back.map(([x,y])=>[x,37+(y-37)*0.2]),0.1,0.05,TM.seat);
  at(rbox(15,5.4,12.6,1.2,TM.seat2),55,41,0,g);at(rbox(13,0.7,11,0.3,TM.dtrim2),55,43.9,0,g);for(const z of [-2.6,2.6]){at(cyl(1.7,0.1,TM.blk,24),49.6,44.3,z,g);const r=mk(new THREE.TorusGeometry(1.7,0.12,8,28),TM.chrome);r.rotation.x=Math.PI/2;at(r,49.6,44.33,z,g)}
  at(B(12,7,12,TM.trim),54,29.5,0,g);
  return fuse(g)}

function dash(){const g=new THREE.Group();
  g.add(sweep([[15.5,46],[15.5,51.4],[20,52.8],[28,53.5],[33.6,53.2],[36.6,51.7],[37.3,49.6],[36.2,47.6],[28,45.5]],61,0.8,TM.dashU));
  g.add(sweep([[18,37],[17,46],[26,49],[35.2,48.6],[36.3,46],[35.4,42.4],[33.4,38.4],[30.4,35.6],[24,34.6]],60,0.9,TM.dashL));
  // instrument hood and dials in front of the driver
  {const s=new THREE.Shape();s.moveTo(-8.2,51);s.lineTo(8.2,51);s.quadraticCurveTo(8.3,56.4,4.4,57);s.lineTo(-4.4,57);s.quadraticCurveTo(-8.3,56.4,-8.2,51);const h=new THREE.Path();h.moveTo(-7.3,51.2);h.lineTo(7.3,51.2);h.quadraticCurveTo(7.3,55.6,4,56.1);h.lineTo(-4,56.1);h.quadraticCurveTo(-7.3,55.6,-7.3,51.2);s.holes.push(h);
   const m=mk(exG(s,9,0.3,2),TM.dashU);m.rotation.y=Math.PI/2;at(m,29.2,0,16.7,g);
   const f=mk(exG(poly([[-7.4,51.2],[7.4,51.2],[6.6,54.6],[4,56.2],[-4,56.2],[-6.6,54.6]]),0.3),TM.screen);f.rotation.y=Math.PI/2;at(f,33.4,0,16.7,g);
   for(const z of [-3.7,3.7]){const r=mk(new THREE.TorusGeometry(2.05,0.11,8,32),TM.chrome);r.rotation.y=Math.PI/2;at(r,33.8,53.6,16.7+z,g);const n=B(0.08,1.7,0.12,TM.stop);n.rotation.x=0.7*Math.sign(z);at(n,33.85,53.9,16.7+z,g)}}
  // centre stack: screen, knobs, climate row, side vents, glove box
  const c=new THREE.Group();c.position.set(36.1,46,0);c.rotation.z=0.16;g.add(c);
  at(rbox(1.6,13.6,15.6,0.6,TM.dashU),0,-0.6,0,c);at(rbox(0.5,5,8.6,0.2,TM.screen),0.75,2.4,0,c);for(const z of [-5.9,5.9]){const k=cyl(0.85,0.9,TM.dtrim2,24);k.rotation.z=Math.PI/2;at(k,1.1,1,z,c);
    at(rbox(0.5,3.2,2.2,0.2,TM.blk),0.75,4,z,c);for(let i=0;i<4;i++)at(B(0.14,0.1,1.9,TM.dtrim2),1.02,3+i*0.65,z,c)}
  at(rbox(0.5,2.4,12.4,0.2,TM.blk),0.75,-2.9,0,c);for(const z of [-4.4,0,4.4]){const k=cyl(0.95,0.8,TM.chrome,24);k.rotation.z=Math.PI/2;at(k,1.1,-2.9,z,c)}
  at(rbox(0.5,1.7,11,0.2,TM.blk),0.7,-5.6,0,c);
  for(const z of [-27,27]){at(rbox(0.6,3.2,4.4,0.24,TM.blk),37,50,z,g);for(let i=0;i<4;i++)at(B(0.14,0.1,4,TM.dtrim2),37.32,49+i*0.65,z,g)}
  {const b=rbox(0.7,6.2,17.4,0.26,TM.dashU);b.rotation.z=0.36;at(b,35.1,41.8,-18.4,g);const l=rbox(0.4,0.8,3,0.15,TM.blk);l.rotation.z=0.36;at(l,35.9,43.6,-18.4,g)}
  return fuse(g)}

function overhead(){const g=new THREE.Group();
  // sun visors and inside mirror
  for(const s of [-1,1]){const v=rbox(6.6,0.8,17.6,0.34,TM.head);v.rotation.z=0.24;at(v,50.4,73.2,s*14.4,g)}
  {const m=rbox(0.9,2.7,10,0.4,TM.trim);m.rotation.z=-0.2;at(m,45.4,67.6,0,g);const f=rbox(0.1,2.1,9.2,0.04,TM.mirror);f.rotation.z=-0.2;at(f,45.9,67.5,0,g);const a=cyl(0.3,4,TM.trim,10);a.rotation.z=0.5;at(a,44,69.8,0,g)}
  return fuse(g)}

/* moulded panel on the inside of a door. k: 0 front, 1 rear; built on the left side, facing the cab (-z) */
function doorTrim(k){const g=new THREE.Group(),P=TR.trim[k],xs=P.map(p=>p[0]),x0=Math.min(...xs),x1=Math.max(...xs),W=x1-x0,zi=32.7;
  const s=poly(P);g.add(at(mk(exG(s,1.7,0.5,3),TM.dtrim),0,0,zi,new THREE.Group()).parent);
  const L=(m,x,y,z)=>at(m,x,y+(CAR.lift||0),z,g),a=k?x0+W*0.13:x0+W*0.14,b=k?x0+W*0.8:x0+W*0.93;
  L(rbox(b-a,5.6,0.8,0.35,TM.dtrim2),(a+b)/2,44.4,zi-0.05);                                           // padded insert
  {const r=rbox(b-a-2,2.4,3,0.9,TM.dtrim2);L(r,(a+b)/2+1,39,zi-0.9)}                                   // armrest
  {const h=rbox(6.4,1.1,1,0.4,TM.blk);L(h,a+7.6,40.3,zi-2);L(rbox(k?4:7.2,0.3,1.7,0.12,TM.blk),a+(k?15:16.4),40.35,zi-1.1)}   // pull cup and window switches
  {L(rbox(5.4,2.4,0.5,0.2,TM.blk),a+4.2,45.4,zi-0.4);const h=rbox(4.2,0.9,0.7,0.3,TM.chrome);L(h,a+4.6,45.5,zi-0.95)}          // inside handle
  L(rbox((b-a)*0.72,5.6,1.8,0.7,TM.dtrim),a+(b-a)*0.6,29,zi-0.4);L(rbox((b-a)*0.68,0.5,1.2,0.2,TM.blk),a+(b-a)*0.6,31.7,zi-0.45);   // map pocket
  const c=k?[x0+W*0.17,31.5]:[x0+W*0.15,30.6];L(rod(3.1,0.5,TM.blk,36),c[0],c[1],zi-0.1);{const r=mk(new THREE.TorusGeometry(3.1,0.16,8,36),TM.dtrim2);L(r,c[0],c[1],zi-0.35)}     // speaker
  return g}

/* Knapheide truck cab shelving, crew cab version, from their renders and installed photos: galvanized steel, two tiers. Knapheide lists no
   dimensions for it, so it is scaled to this cab. The back seat is out; it stands on the rear floor behind the front seats. */
const galv=M(0xc6ccd0,0.36,0.62,{envMapIntensity:1.15,...DS}),galvD=M(0x8f969b,0.45,0.55,{...DS}),mat3=M(0x1c1d1f,0.95);
const SH={w:28.4,front:74.6,deck:32.1,top:54.6,x0:80.2,x1:111.4,high:69.6,step:104.6,stepY:36.4};
/* honeycomb cut-outs: long six-sided holes with points front and back, every other column half a step up */
function hexes(s,a0,a1,b0,b1,w=4.1,h=1.5,ph=1.78){const px=w*0.75+0.32,n=Math.floor((a1-a0-w)/px)+1,m=Math.floor((b1-b0-h)/ph),oa=(a0+a1-(n-1)*px)/2,ob=(b0+b1-m*ph)/2;
  for(let i=0;i<n;i++)for(let j=0;j<=m-(i%2);j++){const x=oa+i*px,y=ob+j*ph+(i%2)*ph/2,p=new THREE.Path();[[-w/2,0],[-w/4,-h/2],[w/4,-h/2],[w/2,0],[w/4,h/2],[-w/4,h/2]].forEach(([u,v],q)=>q?p.lineTo(x+u,y+v):p.moveTo(x+u,y+v));p.closePath();s.holes.push(p)}return s}
let SHELF=null;
function cabShelving(){if(SHELF)return SHELF.clone();const g=new THREE.Group(),{w,front,deck,top,x0,x1,high,step,stepY}=SH,t=0.14,L=1.9,
    face=(s,x,p=g,mat=galv)=>{const m=mk(exG(s,t),mat);m.rotation.y=Math.PI/2;return at(m,x,0,0,p)},                     // sheet facing front and back; shape x runs to the right side (-z)
    side=(pts,z,mat=galv)=>at(mk(exG(poly(pts),t),mat),0,0,z-t/2,g),bolt=(x,y,z,r=0.3)=>{const b=rod(r,0.24,zinc,6);at(b,x,y,z,g)},boltX=(x,y,z)=>{const b=cyl(0.27,0.3,zinc,6);b.rotation.z=Math.PI/2;at(b,x,y,z,g)};
  // kick plate along the front, notched over the floor hump, with a raised lip above the deck, and the deck with its black liner
  face(poly([[-w,24.3],[-7.4,24.3],[-6.2,26.9],[6.2,26.9],[7.4,24.3],[w,24.3],[w,deck+1],[-w,deck+1]]),front);
  for(const s of [-1,1]){side([[front,24.3],[front+1.3,24.3],[front+1.3,deck-1.2],[step+0.4,deck-1.2],[step+0.4,deck],[front,deck]],s*w);at(B(1.6,0.14,1.6,galv),step-2,deck-1.3,s*(w-0.9),g);at(B(2.6,0.12,2,galv),front+1.4,24.3,s*(w-1.1),g)}
  at(B(step-front,0.14,2*w-0.1,galv),(front+step)/2,deck-0.07,0,g);at(B(step-front-1.6,0.16,2*w-0.5,mat3),(front+step)/2+0.5,deck+0.08,0,g);
  // step over the raised rear floor, then the back panel up to the shelf
  face(rrS(2*w,stepY-deck,0.05,0,(stepY+deck)/2),step);at(B(x1-step+1,0.14,2*w,galv),(step+x1+1)/2,stepY-0.07,0,g);
  for(const s of [-1,1])side([[step,32.6],[x1+1,32.6],[x1+1,stepY+1.4],[x1-0.6,stepY],[step,stepY]],s*w);
  face(poly([[-w,stepY],[w,stepY],[w,top],[-w,top]]),x1+0.9);for(const s of [-1,1]){side([[x1-0.5,stepY],[x1+1,stepY],[x1+1,top],[x1-0.5,top]],s*w);for(const y of [40,46.4,51.6])boltX(x1+0.8,y,s*(w-3.4));for(const z of [6,16])boltX(step-0.05,34.2,s*z)}
  // sloping panel behind the seats
  {const h=Math.hypot(x0-front-1.2,top-deck),a=Math.atan2(x0-front-1.2,top-deck),k=new THREE.Group();k.position.set(front+1.2,deck,0);k.rotation.z=-a;g.add(k);
   const m=mk(exG(rrS(2*w-0.4,h,0.06,0,h/2),t),galv);m.rotation.y=Math.PI/2;k.add(m);for(const s of [-1,1])at(B(1.35,h,0.14,galv),0.7,h/2,s*(w-0.27),k);
   for(const y of [3.4,h/2,h-2.6]){const b=cyl(0.3,0.26,zinc,6);b.rotation.z=Math.PI/2;at(b,-0.1,y,0,k)}}
  // middle divider below the shelf, with its honeycomb window
  {const s=poly([[front+1.6,deck+0.2],[step,deck+0.2],[step,stepY],[x1+0.9,stepY],[x1+0.9,top-0.1],[x0+0.2,top-0.1]]);hexes(s,82.6,98.6,36.6,52.6);const m=mk(exG(s,t),galv);at(m,0,0,-t/2,g)}
  // upper shelf: tray with a bolted lip, black liner, honeycomb panels front and back with clipped corners, divider between them
  const X0=x0-0.1,X1=x1+1;at(B(X1-X0,0.14,2*w,galv),(X0+X1)/2,top+0.07,0,g);at(B(X1-X0-0.5,0.16,2*w-0.5,mat3),(X0+X1)/2,top+0.24,0,g);
  for(const s of [-1,1]){at(B(X1-X0,L,0.14,galv),(X0+X1)/2,top+L/2-0.1,s*w,g);for(const x of [X0+1,X0+2.9,X1-2.9,X1-1])bolt(x,top+L/2-0.1,s*(w+0.12),0.32)}
  const up=()=>hexes(poly([[-w,top],[w,top],[w,high-3.4],[w-3,high],[-w+3,high],[-w,high-3.4]]),-w+2.2,w-2.2,top+1.7,high-1.1);
  for(const [x,q] of [[X0,1],[X1-t,-1]]){face(up(),x);at(B(0.2,L,2*w,galv),x+(q>0?-0.03:t+0.03),top+L/2-0.1,0,g);
    // side wings of the panel: narrow at the top, running out into a triangle on the shelf, black liner strip on the slope
    for(const s of [-1,1]){const xx=x+(q>0?t:0);side([[xx,top+0.2],[xx+q*5.2,top+0.2],[xx+q*5.2,top+1.8],[xx+q*1.2,top+6],[xx+q*1.1,high-3.6],[xx,high-3.4]],s*(w-0.1));
      const l=rbox(5.9,0.16,1.4,0.07,mat3);l.rotation.z=-q*Math.atan2(4.2,4);at(l,xx+q*3.2,top+4,s*(w-0.8),g)}}
  {const s=hexes(poly([[X0+0.1,top+0.2],[X1-0.1,top+0.2],[X1-0.1,high-0.3],[X0+0.1,high-0.3]]),X0+1.6,X1-1.6,top+1.7,high-1.1);at(mk(exG(s,t),galv),0,0,-t/2,g);for(const x of [X0+0.1,X1-0.1])at(cyl(0.14,0.5,zinc,8),x,high+0.1,0,g)}
  // the utility hooks that come in the kit, on the lower divider
  for(const x of [84.5,89,93.5]){for(const s of [-1,1]){at(B(1.3,1.5,0.2,TM.blk),x,51.2,s*0.2,g);at(B(1,0.2,1.7,TM.blk),x,50.5,s*1,g);at(B(1,1,0.2,TM.blk),x,50.9,s*1.8,g)}}
  SHELF=fuse(g);return SHELF.clone()}

/* the four doors: parts of each, front then rear. Street side is the left side, the other side is mirrored */
const DP=[['dfPL','dfIL','dfBL','dfGL','dfTL'],['drPL','drIL','drBL','drGL','drTL']],DMAT=['paint','paint','trim','glass','gloss'];
const FM={fPaint:'paint',fChrome:'chrome',fTrim:'trim',fGr:'grilleB',fPl:'plast',fBlk:'blk',fDrl:'drl',fRefl:'refl',fAmb:'amber',fLamp:'lamp',fBulb:'bulb',fGloss:'blkGloss'};
function truckGroup(d){
  if(!TR){const g=new THREE.Group();g.userData.doors=[];return g}
  const g=new THREE.Group(),parts=TR.parts,L=LOADED[Object.keys(CARS).find(k=>CARS[k]===CAR)],fx=-(TR.back+2),tr=17.05,UP=CAR.lift||0,add=new THREE.Group();
  const cab=new THREE.Group();cab.position.x=fx;g.add(cab);cab.add(add);
  const T=(k,mat,p=cab)=>{const m=new THREE.Mesh(tgeo(k),TM[mat]);m.castShadow=mat!='glass'&&mat!='lamp';m.receiveShadow=mat!='glass';if(mat=='glass')m.renderOrder=2;if(mat=='lamp')m.renderOrder=1;m.userData.live=1;p.add(m);return m};
  for(const [k,m] of [['paint','paint'],['roof','paint'],['chrome','chrome'],['trim','trim'],['grille','grille'],['blk','blk'],['dash','blk'],['floor','carpet'],['wheelS','trim'],['lamp','lamp'],['glass','glass']])if(parts[k])T(k,m);
  for(const k in parts)if(k[0]=='f'&&FM[k])T(k,FM[k]);                                                                  // front end built from photos: whole-width pieces
  {const h=T('roof','head');h.position.y=-1.5;h.scale.z=0.93;h.castShadow=false}                                       // headliner
  at(rbox(0.9,25,60,0.4,TM.carpet),CAR.wall,43.5+UP,0,add);                                                                   // trim on the back wall, below the window
  at(B(50,0.6,62,TM.blk),43+(UP?-4:0),20.6+UP,0,add);                                                                                // closes the openings in the floor pan
  for(const s of [-1,1]){const k=mk(exG(poly([[16.5,23],[28.2,23],[27.6,38],[25.6,47],[16.5,47]]),0.8,0.2),TM.dtrim);at(k,UP?-3.6:0,UP,s*30.6-(s>0?0:0.8),add)}
  g.userData.doors=[];
  if(!L.seal)L.seal=TR.seal.map(P=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map(p=>new THREE.Vector3(...p)),true),150,0.36,7,true));
  for(const [side,sg] of [['street',1],['curb',-1]]){const S=new THREE.Group();S.scale.z=sg;cab.add(S);T('sideL','paint',S);T('pilL','pil',S);
    for(const k in parts)if(k[0]=='f'&&k.endsWith('L')&&FM[k.slice(0,-1)])T(k,FM[k.slice(0,-1)],S);
    for(const q of L.seal){const m=mk(q,rubber);S.add(m)}
    for(const [i,D] of CAR.doors.entries()){at(rbox(D.x[1]-D.x[0]-8,0.4,4.4,0.18,TM.trim),(D.x[0]+D.x[1])/2,D.y[0]-0.15,30.6,S);          // sill plate
      const pv=new THREE.Group(),c=new THREE.Group(),x=new THREE.Group();pv.position.set(D.hx,0,D.hz);c.position.set(-D.hx,0,-D.hz);pv.add(c);S.add(pv);DP[i].forEach((k,j)=>parts[k]&&T(k,DMAT[j],c));
      pv.userData.cab={side,i};x.add(doorTrim(i));const [hx,hy,hz]=D.handle;at(rbox(7,1.25,0.8,0.38,TM.trim),hx,hy,hz+0.15,x);at(rbox(8.4,2.1,0.3,0.14,TM.trim),hx,hy,hz-0.4,x);
      if(!i){ // tow mirror: base on the door corner, two arms, head with glass and amber signal
        const m=new THREE.Group();m.position.set(...CAR.mir);x.add(m);for(const y of [-1.6,3.6]){const a=rbox(8.5,1.1,1.5,0.45,TM.trim);a.rotation.y=Math.PI/2;at(a,0,y,3.4,m)}
        at(rbox(5.2,7.5,1.6,0.6,TM.trim),0.6,0.6,-0.6,m);const q=Math.PI/2+0.1,R=(o,X,Y,Z)=>{o.rotation.y=q;at(o,X,Y,Z,m)};
        R(rbox(9.6,14.6,4.4,1.7,TM.trim,4),-0.4,2.4,11);R(rbox(8,9,0.3,0.14,TM.mirror),1.95,4.2,11);R(rbox(8,3.1,0.3,0.14,TM.mirror),1.95,-2.6,11);R(rbox(4.4,1,0.3,0.12,amberM),-2.65,-1.2,13)}
      {const Q=TR.belt[i];for(let j=1;j<Q.length;j++){const [a,b]=[Q[j-1],Q[j]],L=Math.hypot(b[0]-a[0],b[1]-a[1])+0.12,o=B(L,0.62,0.42,rubber),q=B(L,0.7,0.5,rubber),r=Math.atan2(b[1]-a[1],b[0]-a[0]);
        o.rotation.z=q.rotation.z=r;at(o,(a[0]+b[0])/2,(a[1]+b[1])/2+0.02,(a[2]+b[2])/2-0.1,x);at(q,(a[0]+b[0])/2,(a[1]+b[1])/2+0.05,(a[2]+b[2])/2-1.5,x)}}
      c.add(fuse(x));g.userData.doors.push({side,i,pv,ang:D.ang,t:0})}}
  {const a=frontSeats(),b=dash(),c=cabShelving(),o=overhead();o.position.set(CAR.head[0],CAR.head[1],0);a.position.set(CAR.seat,UP,0);b.position.set(CAR.dash[0],CAR.dash[1],0);c.position.set(CAR.shelf,UP,0);cab.add(a,b,c,o)}
  // wheels: same wheel front and rear, turned around for the curb side
  for(const x of [fx,d.WC])for(const sg of [1,-1]){const w=new THREE.Group();w.position.set(x,tr,sg*(x<0?34:33.3));if(sg<0)w.rotation.y=Math.PI;
    const wh=[['tire','tire',LOADED.tire.TRUCK],['w_wheel','steel'],['w_hub','chrome'],['w_nut','chrome'],['w_dark','blk']];
    for(const [k,mt,src] of wh){const m=new THREE.Mesh(tgeo(k,src),TM[mt]);m.castShadow=m.receiveShadow=true;w.add(m)}
    const drum=new THREE.Mesh(new THREE.CylinderGeometry(7.4,7.4,2.5,32),frameM);drum.rotation.x=Math.PI/2;at(drum,0,0,-2.6,w);g.add(w)}
  // engine bay, seen through the wheel openings
  at(B(40,23,50,TM.blk),-2,32.5,0,add);
  // high-mounted brake lamp in the roof edge above the rear window
  at(rbox(0.8,3.6,19.4,0.3,TM.trim),TR.back-5+(CAR.lampX||0),CAR.lampY-0.1,0,add);{const l=rbox(1.1,2.1,16.6,0.5,TM.stop);l.rotation.z=0.25;at(l,TR.back-4.2+(CAR.lampX||0),CAR.lampY,0,add)}
  // frame rails and front axle
  {const xr=Math.min(d.WC+12,d.L-20),xe=d.L-5.5;for(const s of [-1,1]){at(B(xr-fx+20,8,3,frameM),(xr+fx-20)/2,GROUND-3.5,s*17,g);at(B(xe-xr,4.8,3,frameM),(xe+xr)/2,GROUND-1.9,s*17,g)}}
  at(B(5,5,60,frameM),fx,tr-1,0,g);fuse(add);
  return g}

/* boxes placed in the upper compartments, same layout rules as the 2D side views */
const lbl=b=>{try{return String(b.label())}catch(e){return''}};
function kindOf(mdl){const bs=mdl?.buttons||[];if(bs.some(b=>/drawer/i.test(lbl(b))))return'drawer';if(bs.some(b=>/lid|door/i.test(lbl(b))))return'lid';return'plain'}
function boxesGroup(d,api){
  const g=new THREE.Group();g.userData.stacks=[];const B3=BUILD;if(!api)return g;
  const uy=d.H-d.CT-d.CH;
  for(const [side,sign] of [["street",1],["curb",-1]]){
    const p=api.cfg[side],ws=p.map(api.wid),blank=ws.filter(w=>!w).length,free=Math.max(0,d.CW-api.used(side)),
      ew=blank?Math.min(d.CW/p.length,free/blank):0,gap=Math.max(0,free-ew*blank)/(p.length+1);
    let x0=(d.L-d.CW)/2+gap;
    p.forEach((stack,i)=>{const w=ws[i]||ew;let up=0;const S={side,sign,i,items:[],d,cx:x0+w/2};
      for(const b of api.items(stack)){const n=api.qty(b),bx=x0+(w-api.bw(b))/2;
        for(let q=0;q<n;q++){const make=B3[b.m];let m,mdl=null;
          if(make){mdl=make();m=mdl.root}
          else{m=new THREE.Group();const c=b.c||['#6b7378','#42484c'];at(B(b.w,b.h,b.d||14,M(new THREE.Color(c[0]).getHex(),0.55)),0,b.h/2,0,m)}
          const dz=Math.min(b.d||14,d.DP);
          const back=Math.max(1.2,Math.min(PANZ+COVER+0.2,d.DP-0.4-dz));                 // keep clear of the latch covers when the depth allows
          m.position.set(bx+q*b.w+b.w/2,GROUND+uy+0.35+up,sign*(d.BW/2-back-dz/2));m.rotation.y=sign>0?0:Math.PI;g.add(m);
          m.userData.stack=S;S.items.push({node:m,mdl,kind:mdl?kindOf(mdl):'plain',home:m.position.clone(),w:b.w,h:b.h,dz,D:b.d||dz,up})}
        up+=b.h}
      if(S.items.length)g.userData.stacks.push(S);
      x0+=w+gap})}
  return g}

/* boxes on the cab shelving: each side has a lower bay behind the seats and an upper shelf, loaded from its rear door */
function cabBoxesGroup(api){const g=new THREE.Group();g.userData.items=[];if(!TR||!api)return g;
  const fx=-(TR.back+2)+CAR.shelf,up=CAR.lift||0;
  for(const [side,sign] of [['street',1],['curb',-1]])for(const [bay,B] of Object.entries(api.bays)){const stack=api.cfg.cab[side][bay];let h=0;
    for(const b of api.items(stack)){const n=api.cabQty(b,B);
      for(let q=0;q<n;q++){const mdl=BUILD[b.m](),m=mdl.root;m.position.set(fx+(B.x0+B.x1)/2+(q-(n-1)/2)*b.w,up+B.y+h,sign*(B.z-b.d/2));m.rotation.y=sign>0?0:Math.PI;m.userData.bay={side,bay};m.userData.size=[b.h,b.d];g.add(m);g.userData.items.push(mdl)}
      h+=b.h}}
  return g}

/* ---- taking a stack out: drawer units stay and pull their drawers; boxes with lids come out onto the drop-down door ---- */
const MOVE=1.5,STAG=0.95,SETTLE=0.6,SLIDE=1.8;
/* the stack slides out of the compartment as one unit and sets down on the door,
   then unstacks top-first into a row beside the bottom box */
function planStack(S){const d=S.d,uy=d.H-d.CT-d.CH,zo=S.sign*d.BW/2,sg=S.sign;
  const movers=S.items.filter(it=>it.kind!=='drawer').sort((a,b)=>b.up-a.up||a.home.x-b.home.x);   // top of the stack first
  const stay=S.items.filter(it=>it.kind==='drawer');
  let lv=0;const levels=[...new Set(stay.map(i=>i.up))].sort((a,b)=>a-b),hAt={};
  for(const u of levels){hAt[u]=lv;lv+=Math.max(...stay.filter(i=>i.up===u).map(i=>i.h))}
  for(const it of stay)it.settle=new THREE.Vector3(it.home.x,GROUND+uy+0.35+hAt[it.up],it.home.z);
  S.movers=movers;S.stay=stay;S.T=0;S.goal=1;S.opened=false;S.wait=0;
  if(!movers.length){S.Tout=stay.length?0.01:0;return}
  // open door: (CW+2) wide x (CH+2) deep shelf; its inner pan sits just below the compartment floor
  const DW=d.CW+2,cx=d.L/2,shelfY=GROUND+uy-LAP+PANZ+0.03,LX=latchXs(d).map(x=>cx+x);
  // how far the unit slides: far enough that every lid clears the body at 100 degrees
  let dz=0;for(const it of movers){const D=it.D||it.dz,clr=it.kind==='lid'?D*Math.sin(10*Math.PI/180)+1.25:0.75;
    dz=Math.max(dz,Math.abs(zo+sg*(clr+D/2)-it.home.z))}
  S.dz=sg*dz;S.drop=Math.min(...movers.map(i=>i.home.y))-shelfY;
  // usable stretch of door (kept clear in front of drawer units that stay)
  let lo=cx-DW/2+2.4,hi=cx+DW/2-2.4,iv=[[lo,hi]];
  for(const s of stay){const a=s.home.x-s.w/2-1.5,b=s.home.x+s.w/2+1.5;iv=iv.flatMap(([p,q])=>b<=p||a>=q?[[p,q]]:[[p,a],[b,q]].filter(([u,v])=>v-u>0.1))}
  const minUp=Math.min(...movers.map(i=>i.up)),anchor=movers.filter(i=>i.up===minUp),others=movers.filter(i=>i.up!==minUp);
  for(const it of movers)it.anchor=anchor.includes(it);
  const aL=Math.min(...anchor.map(i=>i.home.x-i.w/2)),aR=Math.max(...anchor.map(i=>i.home.x+i.w/2)),sumO=others.reduce((s,i)=>s+i.w,0),need=aR-aL+sumO;
  const fits=iv.filter(([p,q])=>q-p>=need+0.25*others.length).sort((A,B2)=>(B2[1]-B2[0])-(A[1]-A[0]));
  const [L0,R0]=fits[0]||[lo,hi],gap=others.length?Math.max(0.25,Math.min(3,(R0-L0-need)/others.length)):0,row=aR-aL+sumO+gap*others.length;
  // others go on the side of the bottom box with more room; shift the whole unit sideways if the row would run off the door
  const goRight=(R0-aR)>=(aL-L0);let shift=0;
  if(goRight){if(aL+row>R0)shift=R0-(aL+row);if(aL+shift<L0)shift=L0-aL}else{if(aR-row<L0)shift=L0-(aR-row);if(aR+shift>R0)shift=R0-aR}
  S.shift=shift;
  // nearest slot goes to the last box out, farthest to the first, so nothing crosses
  let x=goRight?aR+shift+gap:aL+shift-gap;
  for(const it of [...others].reverse()){if(goRight){it.sx=x+it.w/2;x+=it.w+gap}else{it.sx=x-it.w/2;x-=it.w+gap}}
  others.forEach((it,k)=>{it.t0=SLIDE+k*STAG});
  // the latch covers stand 1.1" above the door, so a box that lands on one rests on it
  const onCover=(it,x)=>{const D=it.D||it.dz,z=Math.abs(it.home.z+S.dz-zo);return z+D/2>d.CH+2*LAP-6.8&&LX.some(l=>Math.abs(l-x)<it.w/2+2.05)?COVER+0.06:0};
  S.lift=Math.max(...anchor.map(i=>onCover(i,i.home.x+shift)));for(const it of others)it.lift=onCover(it,it.sx);S.rise=Math.max(0,S.lift-S.drop);
  S.slideY=shelfY;S.Tout=SLIDE+(others.length?(others.length-1)*STAG+MOVE:0)+(stay.length?SETTLE:0)}
function poseStack(S){
  if(S.movers.length){const a=sm(Math.min(1,S.T/(SLIDE*0.75))),b=sm(Math.max(0,(S.T-SLIDE*0.75)/(SLIDE*0.25))),c=sm(Math.min(1,S.T/(SLIDE*0.2)));
    for(const it of S.movers){const bx=it.home.x+S.shift*a,by=it.home.y+S.rise*c-(S.drop-S.lift+S.rise)*b,bz=it.home.z+S.dz*a;
      if(it.anchor){it.node.position.set(bx,by,bz);continue}
      const p=Math.min(1,Math.max(0,(S.T-it.t0)/MOVE)),h=sm(p/0.6),v=sm((p-0.45)/0.55);
      it.node.position.set(bx+(it.sx-bx)*h,by+(S.slideY+it.lift-by)*v,bz)}}
  const k=S.movers.length?sm((S.T-(S.Tout-SETTLE))/SETTLE):1;
  for(const it of S.stay)it.node.position.lerpVectors(it.home,it.settle,S.stay.length&&S.movers.length?k:0)}
function setOpen(S,on){for(const it of S.items){if(!it.mdl)continue;
  for(const b of it.mdl.buttons||[]){const L=lbl(b),pr=!!b.pressed?.();
    if(it.kind==='drawer'&&/drawer/i.test(L)&&pr!==on)b.click();
    if(it.kind==='lid'&&/lid|door/i.test(L)&&pr!==on)b.click();
    if(!on&&it.kind==='drawer'&&/bar/i.test(L)&&pr)b.click()}}}
function stepStack(S,dt){
  if(S.goal){if(S.T<S.Tout)S.T=Math.min(S.Tout,S.T+dt);else if(!S.opened){setOpen(S,true);S.opened=true}}
  else{if(S.opened){setOpen(S,false);S.opened=false;S.wait=1.3}
    else if(S.wait>0)S.wait-=dt;
    else if(S.T>0)S.T=Math.max(0,S.T-dt);
    else return true}
  poseStack(S);return false}

let ready=false,cabs=null,firstView='overview',reaim=true,renderer,scene,camera,controls,body=null,boxes=null,truck=null,doorSet=[],tw=null,last=performance.now(),dirty=true,camSet=false;
const want={street:[0,0,0],curb:[0,0,0],gate:0,fuel:0,cab:{street:[0,0],curb:[0,0]}},cabOpen=()=>Object.values(want.cab).flat().some(Boolean),anyOpen=s=>want[s].some(Boolean);let active=null,pending=null;
function init(){
  renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=0.95;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;st.appendChild(renderer.domElement);
  scene=new THREE.Scene();scene.environment=new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(),0.04).texture;
  camera=new THREE.PerspectiveCamera(30,1,2,2000);
  controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.maxPolarAngle=Math.PI/2-0.02;
  controls.minDistance=30;controls.maxDistance=700;controls.autoRotateSpeed=0.8;
  controls.touches={ONE:THREE.TOUCH.ROTATE,TWO:THREE.TOUCH.DOLLY_PAN};controls.rotateSpeed=0.9;
  controls.addEventListener('start',()=>{tw=null;if(curView){curView='';bar()}});
  scene.add(new THREE.HemisphereLight(0xffffff,0x7c8288,0.3));
  const up=new THREE.DirectionalLight(0xf1f0ec,0.75);up.position.set(0,-100,18);scene.add(up);                       // light bounced off the ground, for the underside of the open door
  const fill=new THREE.DirectionalLight(0xf3f6fa,0.9);fill.position.set(-120,90,-100);scene.add(fill);
  const sun=new THREE.DirectionalLight(0xfff6ea,1.75);sun.position.set(60,180,140);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
  Object.assign(sun.shadow.camera,{left:-215,right:215,top:215,bottom:-215,near:10,far:520});sun.shadow.bias=-0.0006;scene.add(sun);sun.target.position.set(-36,0,0);scene.add(sun.target);
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(1200,1200),new THREE.ShadowMaterial({opacity:0.3}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
  new ResizeObserver(()=>{const w=st.clientWidth,h=st.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=w<520?42:30;camera.updateProjectionMatrix()}).observe(st);
  for(const ev of ['gesturestart','gesturechange','gestureend'])st.addEventListener(ev,e=>e.preventDefault(),{passive:false});
  renderer.domElement.addEventListener('touchstart',e=>{if(e.touches.length>1)e.preventDefault()},{passive:false});
  renderer.domElement.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});
  document.getElementById('stagemsg')?.remove();ready=true;rebuild();requestAnimationFrame(frame)}
function rebuild(){const api=window.cfgAPI;if(!api)return;const d=api.cfg.dims,tk=CARS[api.cfg.truck]?api.cfg.truck:'gm';
  if(tk!==wantCar){reaim=true;const p=setCar(tk);if(!LOADED[tk]){carMsg='Loading the '+CARS[tk].name+'…';p.then(()=>carMsg='',()=>{carMsg='The '+CARS[tk].name+' did not load. Check the connection and pick it again.'}).finally(hint)}}
  for(const o of [body?.g,boxes,truck])if(o)scene.remove(o);
  const was=body;body=bodyGroup(d);
  if(was){for(const s of ['street','curb'])body.sides[s].forEach((dr,i)=>{dr.t=was.sides[s][i].t});body.gate.t=was.gate.t;body.fuel.t=was.fuel.t}   // doors stay as they were
  const td=truck?.userData.doors;truck=truckGroup(d);if(td)truck.userData.doors.forEach((q,i)=>{q.t=td[i]?.t||0});boxes=boxesGroup(d,api);active=pending=later=null;hint();
  scene.add(body.g,truck,boxes);
  // center the scene on the body
  const cx=d.L/2-40;for(const o of [body.g,truck,boxes])o.position.x=-cx;
  if(!camSet){go(firstView,true);camSet=true}
  if(cabs)scene.remove(cabs);cabs=cabBoxesGroup(api);cabs.position.x=-cx;scene.add(cabs);
  if(TR&&reaim){reaim=false;if(curView)go(curView,true)}
  dirty=false}
const VIEW={
  overview:()=>({t:[-34,42,0],d:[150,105,300],w:262,h:112}),front:()=>({t:[-50,42,0],d:[-300,95,215],w:225,h:112}),rear:()=>({t:[60,40,0],d:[300,95,70],w:128,h:92}),
  comp:s=>({t:[40,49,s*34],d:[10,30,s*100],w:112,h:58}),
  cab:s=>{const D=CAR.doors[1],x=-(TR?TR.back+2:116)+(D.x[0]+D.x[1])/2-(body?-body.g.position.x:9);return {t:[x+4,47,s*20],d:[48,19,s*100],w:64,h:64}}};
function aim(v){const [k,sd]=v.split(':'),q=(VIEW[k]||VIEW.overview)(sd=='curb'?-1:1),t=new THREE.Vector3(...q.t),dir=new THREE.Vector3(...q.d).normalize(),f=Math.tan(camera.fov*Math.PI/360),dist=Math.max(q.w/2/(f*camera.aspect),q.h/2/f)+14;
  return {t,p:t.clone().addScaledVector(dir,dist)}}
function go(v,now){if(!ready)return;const {t,p}=aim(v);curView=v;
  if(now||reduce){camera.position.copy(p);controls.target.copy(t);tw=null}else tw={from:camera.position.clone(),to:p,tf:controls.target.clone(),tt:t,t0:performance.now()};bar()}
function frame(now){requestAnimationFrame(frame);const dt=Math.min(0.05,(now-last)/1000);last=now;
  if(st.hidden||!st.offsetParent)return;
  if(dirty)rebuild();
  if(tw){const k=sm((now-tw.t0)/800);camera.position.lerpVectors(tw.from,tw.to,k);controls.target.lerpVectors(tw.tf,tw.tt,k);if(k>=1)tw=null}
  if(active){const S=active;if(stepStack(S,reduce?99:dt)){active=null;if(pending&&want[pending.side][0]){active=pending;planStack(active)}pending=null;hint()}}
  if(later&&topOpen(later.side)){const S=later;later=null;if(active!==S||!S.goal)tapStack(S)}
  if(boxes)for(const S of boxes.userData.stacks)for(const it of S.items)it.mdl?.tick?.(reduce?99:dt);
  if(cabs)for(const m of cabs.userData.items)m.tick?.(reduce?99:dt);
  if(body)for(const s of ['street','curb'])for(const [i,dr] of body.sides[s].entries()){const to=want[s][i]||(!i&&active&&active.side===s)?1:0;dr.t=mv(dr.t,to,reduce?1:dt*1.3);const a=dr.ang*sm(dr.t);dr.axis=='x'?dr.pv.rotation.x=a:dr.pv.rotation.y=a;
    if(dr.was!==dr.t){dr.was=dr.t;dr.upd?.()}}
  if(body){const f=body.gate;f.t=mv(f.t,want.gate,reduce?1:dt*1.3);f.pv.rotation.x=Math.PI/2*sm(f.t);if(f.was!==f.t){f.was=f.t;f.upd()}}
  if(truck)for(const q of truck.userData.doors){q.t=mv(q.t,want.cab[q.side][q.i],reduce?1:dt*1.25);q.pv.rotation.y=q.ang*sm(q.t)}
  if(body?.fuel){const f=body.fuel;f.t=mv(f.t??0,want.fuel,reduce?1:dt*1.8);f.pv.rotation.y=-1.65*sm(f.t)}
  controls.update();renderer.render(scene,camera)}
let curView='overview',listener=null;
const state=()=>({view:curView,ready,loading:carMsg,cab:cabOpen(),gate:!!want.gate,street:anyOpen('street'),curb:anyOpen('curb'),top:{street:!!want.street[0],curb:!!want.curb[0]},out:active&&active.goal?active.side:'',outAt:active&&active.goal?active.i:-1,spin:!!controls?.autoRotate});
function bar(){listener?.(state())}
/* open or close one door (i = 0 top, 1 front lower, 2 rear lower), or a whole side when i is left out. Boxes go back in before the top door closes */
function setDoor(s,on,i){if(i==null)want[s].fill(on);else want[s][i]=on;if(!want[s][0]&&active?.side===s){active.goal=0;pending=null}if(!want[s][0]&&pending?.side===s)pending=null;hint();bar()}
let carMsg='';const hint=bar;
const ray=new THREE.Raycaster(),ndc=new THREE.Vector2();let down=null;
/* what is under the pointer: a stack of boxes, a door, the tailgate or the fuel door. Chains and springs are looked through,
   and tapping into an open compartment (or the bed, with the gate down) counts as its door, since an open door is thin seen edge-on */
function pick(e,quick){if(!body)return null;const r=renderer.domElement.getBoundingClientRect(),d=window.cfgAPI.cfg.dims;ndc.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(ndc,camera);
  for(const h of ray.intersectObjects(quick?[body.g,boxes,cabs,...truck.userData.doors.map(q=>q.pv)]:[body.g,truck,boxes,cabs],true)){let u=null,soft=false;for(let o=h.object;o;o=o.parent){const q=o.userData;if(q.soft)soft=true;if(!u&&(q.stack||q.door||q.gate||q.fuel||q.cab||q.bay))u=q}
    if(soft)continue;if(u)return u.stack?{stack:u.stack}:u.bay?{bay:u.bay}:u.cab?{cab:u.cab}:u.door?{door:u.door}:u.gate?{gate:1}:body.fuel.cup?{fuel:1}:null;
    const x=h.point.x-body.g.position.x,y=h.point.y-GROUND,z=h.point.z,s=z>0?'street':'curb',a=Math.abs(z);
    if(want.gate&&x<d.L+0.1&&a<d.FL/2-0.05&&y>d.H-d.FT-1)return {gate:1,inside:1};
    if(a<d.BW/2+0.1&&a>d.BW/2-d.DP-1){const m=1.1,O=[[(d.L-d.CW)/2,d.H-d.CT-d.CH,d.CW,d.CH],[d.LE,d.LB,d.FW,d.FH],[d.L-d.LE-d.RW,d.LB,d.RW,d.RH]],i=O.findIndex(([p,q,w,k])=>x>p-m&&x<p+w+m&&y>q-m&&y<q+k+m);
      if(i>=0&&want[s][i])return {door:{side:s,i},inside:1}}
    if(x<0&&TR){const sd=ray.ray.origin.z>0?'street':'curb',k=((sd=='street'?33:-33)-ray.ray.origin.z)/ray.ray.direction.z,p=ray.ray.at(k,new THREE.Vector3()),X=p.x-truck.position.x+TR.back+2,i=k>0?CAR.doors.findIndex(q=>X>q.x[0]&&X<q.x[1]&&p.y>q.y[0]&&p.y<q.y[1]):-1;
      if(i>=0&&want.cab[sd][i])return {cab:{side:sd,i},inside:1}}
    return null}
  return null}
const topOpen=s=>body.sides[s][0].t>0.97;
function onTap(e){if(!ready)return;const h=pick(e);if(!h)return;
  if(h.fuel){want.fuel=1-want.fuel;onAct?.('door');return}
  if(h.bay){onAct?.('bay');onBay?.(h.bay);return}
  if(h.cab){const w=want.cab[h.cab.side];w[h.cab.i]=1-w[h.cab.i];onAct?.('cab');bar();return}
  if(h.gate){want.gate=1-want.gate;onAct?.('door');bar();return}
  if(h.door){const {side,i}=h.door;if(h.inside&&!i&&active?.side===side)return;onAct?.('door');setDoor(side,1-want[side][i],i);return}
  if(active===h.stack||topOpen(h.stack.side))tapStack(h.stack);else if(want[h.stack.side][0])later=h.stack}      // door still on its way down: go when it is open
/* one stack out onto the open door, or back in */
function tapStack(S){
  if(active===S){S.goal=S.goal?0:1;if(S.goal){pending=null;want[S.side][0]=1}onAct?.(S.goal?'out':'back');bar();return}
  if(active){active.goal=0;pending=S}else{active=S;planStack(S)}
  onAct?.('out');bar()}
const drawersOnly=S=>S.items.every(it=>it.kind==='drawer');
/* what a tap would do here, for the label that follows the mouse */
function told(h){if(!h||h.stack&&active!==h.stack&&!want[h.stack.side][0]||h.inside&&h.door&&!h.door.i&&active?.side===h.door.side)return null;
  if(h.stack)return {what:drawersOnly(h.stack)?'drawers':'boxes',on:active===h.stack&&!!h.stack.goal};
  if(h.door)return {what:'door',on:!!want[h.door.side][h.door.i]};if(h.cab)return {what:'door',on:!!want.cab[h.cab.side][h.cab.i]};
  return h.gate?{what:'gate',on:!!want.gate}:h.fuel?{what:'fuel',on:!!want.fuel}:{what:'bay'}}
/* where on the stage a tip should point: the stack nearest the middle, the stack that is out, a door or a cab shelf */
function anchor(k,s){if(!ready||!body||!boxes)return null;const g=s=='street'?1:-1,d=window.cfgAPI.cfg.dims,p=new THREE.Vector3(),z=g*(d.BW/2+0.5);let on=true,kind='';
  const own=()=>boxes.userData.stacks.filter(S=>S.side===s);
  if(k=='stack'||k=='back'){const S=k=='back'?active:own().sort((a,b)=>Math.abs(a.cx-d.L/2)-Math.abs(b.cx-d.L/2))[0];if(!S||S.side!==s)return null;kind=drawersOnly(S)?'drawers':'boxes';
    const it=S.items.find(q=>q.anchor)||S.items[0];p.copy(it.node.position);p.x+=boxes.position.x;p.y+=it.h*0.55;p.z+=g*it.dz/2}
  else if(k=='door')p.set(d.LE+d.FW*0.42+body.g.position.x,GROUND+d.LB+d.FH*0.55,z);
  else if(k=='top')p.set(d.L/2+body.g.position.x,GROUND+d.H-d.CT-d.CH/2,z);
  else if(!TR||!truck)return null;
  else if(k=='cab'){const q=truck.userData.doors.find(q=>q.side===s&&q.i===1),D=CAR.doors[1];if(!q)return null;q.pv.updateWorldMatrix(true,false);q.pv.localToWorld(p.set((D.x[0]+D.x[1])/2-D.hx,44,-1))}
  else{const m=cabs?.children.find(m=>m.userData.bay?.side===s);if(!m)return null;p.copy(m.position);p.x+=cabs.position.x;p.y+=m.userData.size[0]*0.5;p.z+=g*m.userData.size[1]/2}
  if((camera.position.z-p.z)*g<4)on=false;p.project(camera);const c=renderer.domElement;
  return {x:(p.x+1)/2*c.clientWidth,y:(1-p.y)/2*c.clientHeight,on:on&&p.z<1,kind}}
st.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY,t:performance.now()}});
st.addEventListener('pointerup',e=>{if(down&&Math.hypot(e.clientX-down.x,e.clientY-down.y)<7&&performance.now()-down.t<600)onTap(e);down=null});
st.addEventListener('pointerdown',()=>onHover?.(null));st.addEventListener('pointerleave',()=>onHover?.(null));
let hov=0;st.addEventListener('pointermove',e=>{if(!ready||e.pointerType!=='mouse'||e.buttons||performance.now()-hov<70)return;hov=performance.now();const t=told(pick(e,true)),r=st.getBoundingClientRect();st.style.cursor=t?'pointer':'';onHover?.(t,e.clientX-r.left,e.clientY-r.top)});
/* what the page uses: update after a change, aim the camera, open and close, and listen for state */
let onBay=null,onAct=null,onHover=null,later=null;
stage={update(){dirty=true},view:go,start(v){firstView=v||firstView;if(!ready)init();else go(firstView)},listen(f){listener=f;bar()},onBay(f){onBay=f},onAct(f){onAct=f},onHover(f){onHover=f},anchor,
  /* what stands at one position, and taking it out or putting it back from a button */
  holds(side,i){const S=boxes?.userData.stacks.find(S=>S.side===side&&S.i===i);return S?drawersOnly(S)?'drawers':'boxes':''},
  take(side,i){const S=boxes?.userData.stacks.find(S=>S.side===side&&S.i===i);if(!S)return;if(topOpen(side)||active===S)tapStack(S);else{later=S;setDoor(side,1,0)}},
  doors(side,on){setDoor(side,on?1:0)},top(side,on){setDoor(side,on?1:0,0)},gate(on){want.gate=on?1:0;bar()},cab(side,on){want.cab[side][1]=on?1:0;bar()},cabAll(on){for(const k in want.cab)want.cab[k].fill(on?1:0);bar()},
  closeAll(){for(const k of ['street','curb'])setDoor(k,0);for(const k in want.cab)want.cab[k].fill(0);want.gate=want.fuel=0;bar()},
  putBack(){if(active){active.goal=0;pending=null;bar()}},spin(on){if(ready){controls.autoRotate=on;bar()}},state};
}}
