// Bộ dựng hình cho ảnh minh hoạ. Đơn vị: 1 = 10 cm.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export { THREE };
const M = (o) => new THREE.MeshPhysicalMaterial(o);
export const C = { petrol:'#06485a', petrolDk:'#04303d', yellow:'#ffb80a', ivory:'#f3f0e6', red:'#cf2318', grey:'#8d979b', green:'#2b9a5b' };
export const mat = {
  plastic:(c,r=.32)=>M({color:c,roughness:r,clearcoat:.35,clearcoatRoughness:.25}),
  matte:(c,r=.8)=>M({color:c,roughness:r}),
  rubber:(c='#1b1d1f')=>M({color:c,roughness:.62}),
  chrome:()=>M({color:'#e9ecee',metalness:1,roughness:.09}),
  steel:(r=.28)=>M({color:'#b9bec2',metalness:1,roughness:r}),
  dark:()=>M({color:'#3b4145',metalness:1,roughness:.35}),
  brass:()=>M({color:'#d9a441',metalness:1,roughness:.24}),
  copper:()=>M({color:'#d87a4a',metalness:1,roughness:.25}),
  glass:(c='#ffffff',r=.02)=>M({color:c,roughness:r,transmission:1,ior:1.45,thickness:.1}),
  glow:(c='#fff1d6',i=2)=>M({color:'#ffffff',emissive:c,emissiveIntensity:i,roughness:.5}),
  wood:(c='#b98553')=>M({color:c,roughness:.55}),
};
export const G=(...k)=>{const g=new THREE.Group();k.flat().forEach(c=>c&&g.add(c));return g};
export const at=(o,x=0,y=0,z=0,rx=0,ry=0,rz=0,s=1)=>{o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.scale.setScalar(s);return o};
const me=(g,m)=>new THREE.Mesh(g,m);
export const box=(w,h,d,m,r=.05)=>me(new RoundedBoxGeometry(w,h,d,4,Math.min(r,w/2.02,h/2.02,d/2.02)),m);
export const cyl=(r,h,m,r2=r,seg=72)=>{const b=Math.min(.03,h/5,Math.max(r,r2)/5);
  return lathe([[0,-h/2],[r-b,-h/2],[r,-h/2+b],[r2,h/2-b],[r2-b,h/2],[0,h/2]],m,seg)};
export const lathe=(p,m,seg=96)=>{const g=new THREE.LatheGeometry(p.map(q=>new THREE.Vector2(Math.max(q[0],0),q[1])),seg);
  return me(crease(g),Object.assign(m.clone(),{side:THREE.DoubleSide}))};
function crease(g,deg=38){ // làm sắc cạnh, giữ mặt cong mượt
  const n=g.toNonIndexed(),p=n.attributes.position,fn=[],map=new Map();const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();
  for(let i=0;i<p.count;i+=3){a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1);c.fromBufferAttribute(p,i+2);
    const f=b.clone().sub(a).cross(c.clone().sub(a));fn.push(f);
    for(let k=0;k<3;k++){const key=[p.getX(i+k),p.getY(i+k),p.getZ(i+k)].map(v=>Math.round(v*1e4)).join();(map.get(key)||map.set(key,[]).get(key)).push(f)}}
  const N=new Float32Array(p.count*3),cos=Math.cos(deg*Math.PI/180);
  for(let i=0;i<p.count;i++){const f=fn[i/3|0],fu=f.clone().normalize(),s=new THREE.Vector3();
    const key=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>Math.round(v*1e4)).join();
    for(const o of map.get(key)) if(o.lengthSq()>1e-14&&o.clone().normalize().dot(fu)>cos) s.add(o);
    if(s.lengthSq()<1e-14)s.copy(fu.lengthSq()?fu:new THREE.Vector3(0,1,0));s.normalize();N.set([s.x,s.y,s.z],i*3)}
  n.setAttribute('normal',new THREE.BufferAttribute(N,3));return n}
export const curve=(pts,closed=false,t=.5)=>new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p)),closed,'catmullrom',t);
export const tube=(pts,r,m,{closed=false,seg=120,rs=20,t=.5}={})=>me(new THREE.TubeGeometry(curve(pts,closed,t),seg,r,rs,closed),m);
// đường ống gấp khúc với góc bo
export const bend=(pts,r,m,{fil=.4,seg=200,rs=28}={})=>{const V=pts.map(p=>new THREE.Vector3(...p)),cp=new THREE.CurvePath();let last=V[0];
  for(let i=1;i<V.length-1;i++){const d1=V[i-1].clone().sub(V[i]).normalize(),d2=V[i+1].clone().sub(V[i]).normalize();
    const a=V[i].clone().addScaledVector(d1,fil),b=V[i].clone().addScaledVector(d2,fil);cp.add(new THREE.LineCurve3(last,a));cp.add(new THREE.QuadraticBezierCurve3(a,V[i],b));last=b}
  cp.add(new THREE.LineCurve3(last,V[V.length-1]));return me(new THREE.TubeGeometry(cp,seg,r,rs,false),m)};
export const hollow=(ro,ri,l,m)=>lathe([[ri,-l/2],[ro-.012,-l/2],[ro,-l/2+.012],[ro,l/2-.012],[ro-.012,l/2],[ri,l/2],[ri,-l/2]],m);
export const torus=(R,r,m,arc=Math.PI*2)=>me(new THREE.TorusGeometry(R,r,24,120,arc),m);
export const sphere=(r,m)=>me(new THREE.SphereGeometry(r,64,40),m);
export const shape=(pts)=>{const s=new THREE.Shape();pts.forEach((p,i)=>p.length===2?(i?s.lineTo(...p):s.moveTo(...p)):p.length===4?s.quadraticCurveTo(...p):s.bezierCurveTo(...p));s.closePath();return s};
export const ext=(s,d,m,b=.03,seg=4)=>{const g=new THREE.ExtrudeGeometry(s,{depth:Math.max(d-2*b,.001),bevelThickness:b,bevelSize:b,bevelOffset:-b,bevelSegments:seg,curveSegments:32});g.translate(0,0,-d/2+b);return me(g,m)};
export const circle=(x,y,r)=>{const p=new THREE.Path();p.absarc(x,y,r,0,Math.PI*2,true);return p};
export const hex=(r,h,m,hole=0)=>{const s=new THREE.Shape();for(let i=0;i<6;i++){const a=i*Math.PI/3;i?s.lineTo(r*Math.cos(a),r*Math.sin(a)):s.moveTo(r,0)}if(hole)s.holes.push(circle(0,0,hole));const e=ext(s,h,m,.015);e.rotation.x=Math.PI/2;return G(e)};
export const thread=(r,h,m,pitch=.07,depth=.025)=>{const p=[[0,-h/2]];const n=Math.max(3,Math.round(h/pitch));for(let i=0;i<n;i++){const y=-h/2+i*h/n;p.push([r-depth,y+.001],[r,y+h/n*.5])}p.push([r-depth,h/2],[0,h/2]);return lathe(p,m,64)};
export let seed=7;export const rnd=(a=0,b=1)=>{seed=(seed*16807)%2147483647;return a+(b-a)*seed/2147483647};
export const reseed=(s=7)=>{seed=s};
export const label=(w,h,draw,o={})=>{const c=document.createElement('canvas');c.width=1024;c.height=Math.round(1024*h/w);const x=c.getContext('2d');draw(x,c.width,c.height);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
  return me(new THREE.PlaneGeometry(w,h),M({map:t,roughness:.45,...o}))};
export const wrapLabel=(r,h,arc,draw)=>{const c=document.createElement('canvas');c.width=2048;c.height=Math.round(2048*h/(r*arc));const x=c.getContext('2d');draw(x,c.width,c.height);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
  return me(new THREE.CylinderGeometry(r,r,h,96,1,true,-arc/2,arc),M({map:t,roughness:.5}))};
