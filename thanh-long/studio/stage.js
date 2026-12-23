import {THREE,G,at,box,C,mat} from './kit.js';
import {models,views,parts} from './models.js';
import {WebGLPathTracer,DenoiseMaterial} from 'three-gpu-pathtracer';
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
let R,PT;
export function studioEnv({top=3.4,key=7.5,rim=3.2,fill=.24,tint=[1,1,1]}={}){ // hộp đèn vẽ bằng toán, không dùng HDRI của bên thứ ba
  const w=512,h=256,d=new Float32Array(w*h*4);const soft=(v,a,b,s)=>{const f=(x,e0,e1)=>{const t=Math.min(1,Math.max(0,(x-e0)/(e1-e0)));return t*t*(3-2*t)};return f(v,a-s,a)*(1-f(v,b,b+s))};
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const el=90-j/h*180,az=i/w*360-180;// el: cao độ (hàng 0 = đỉnh sau khi lật)
    let L=fill*(.55+.45*Math.max(0,el/90))+(el<0?.12:0);L+=top*soft(el,58,90,8);L+=key*soft(az,-160,-95,8)*soft(el,12,62,8);L+=rim*soft(az,10,42,5)*soft(el,5,70,8);L+=1.6*soft(az,-60,-20,10)*soft(el,5,45,12);
    const k=((h-1-j)*w+i)*4;d[k]=L*tint[0];d[k+1]=L*tint[1];d[k+2]=L*tint[2];d[k+3]=1}
  const t=new THREE.DataTexture(d,w,h,THREE.RGBAFormat,THREE.FloatType);t.mapping=THREE.EquirectangularReflectionMapping;t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;return t}
export function ready(w,h){if(!R){R=new THREE.WebGLRenderer({antialias:false,alpha:true,preserveDrawingBuffer:true,premultipliedAlpha:false});document.body.append(R.domElement);R.toneMapping=THREE.ACESFilmicToneMapping;PT=new WebGLPathTracer(R);PT.renderToCanvas=false;PT.dynamicLowRes=false;PT.rasterizeScene=false;PT.filterGlossyFactor=.5}
  R.setPixelRatio(1);R.setSize(w,h,false);R.setClearColor(0,0)}
export async function shoot(scene,cam,{w,h,samples=250,exposure=1,bounces=6,tiles=1,sigma=2.2,threshold=.035,type='image/webp',q=.95}){
  ready(w,h);R.toneMappingExposure=exposure;PT.bounces=bounces;PT.transmissiveBounces=6;PT.tiles.set(tiles,tiles);PT.multipleImportanceSampling=true;
  scene.updateMatrixWorld(true);cam.updateMatrixWorld(true);PT.setScene(scene,cam);PT.reset();
  const t0=performance.now();let last=t0;while(PT.samples<samples){PT.renderSample();if(performance.now()-last>60){await new Promise(r=>setTimeout(r,0));last=performance.now()}if(performance.now()-t0>240000)break}
  const q2=new FullScreenQuad(new DenoiseMaterial({map:PT.target.texture,sigma,threshold,kSigma:1,transparent:false,blending:THREE.NoBlending}));R.setRenderTarget(null);R.autoClear=true;q2.render(R);
  const url=R.domElement.toDataURL('image/png');q2.dispose();scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){o.material.map?.dispose();o.material.dispose()}});scene.environment?.dispose();return {url,samples:PT.samples,ms:Math.round(performance.now()-t0)}}
export function frame(obj,[az,el],aspect=1,fov=22,pad=1.12){const cam=new THREE.PerspectiveCamera(fov,aspect,.05,800);obj.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(obj,true),c=b.getCenter(new THREE.Vector3());const a=az*Math.PI/180,e=el*Math.PI/180,dir=new THREE.Vector3(Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e));
  const pts=[];obj.traverse(o=>{if(o.isMesh){const p=o.geometry.attributes.position,s=Math.max(1,Math.floor(p.count/500));for(let i=0;i<p.count;i+=s)pts.push(new THREE.Vector3().fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld))}});
  let dist=60;for(let k=0;k<14;k++){cam.position.copy(c).addScaledVector(dir,dist);cam.lookAt(c);cam.updateMatrixWorld(true);cam.updateProjectionMatrix();let x0=9,x1=-9,y0=9,y1=-9;for(const p of pts){const v=p.clone().project(cam);x0=Math.min(x0,v.x);x1=Math.max(x1,v.x);y0=Math.min(y0,v.y);y1=Math.max(y1,v.y)}
    const right=new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld,0),up=new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld,1),hh=Math.tan(fov*Math.PI/360)*dist;c.addScaledVector(right,(x0+x1)/2*hh*aspect).addScaledVector(up,(y0+y1)/2*hh);dist*=Math.max((x1-x0)/2,(y1-y0)/2)*pad}
  return cam}
const sweep=(c)=>{const s=[];for(let i=0;i<=24;i++){const a=i/24*Math.PI/2;s.push([Math.sin(a)*14,14-Math.cos(a)*14])}const pts=[[-90,0],...s.map(([x,y])=>[x+16,y]),[30,120]];const g=new THREE.BufferGeometry(),v=[],ix=[];pts.forEach(([z,y])=>v.push(-200,y,-z,200,y,-z));for(let i=0;i<pts.length-1;i++)ix.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();return new THREE.Mesh(g,new THREE.MeshPhysicalMaterial({color:c,roughness:.9,side:THREE.DoubleSide}))};
export function ground(o){o.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(o,true);o.position.y-=b.min.y;return o}
export async function product(id,{cut=false,alt=false,size=900,samples=260}={}){const s=new THREE.Scene(),o=ground(G(models[id]()));s.add(o);const v=views[id]||[28,18];const vv=alt?[v[0]>0?v[0]-62:v[0]+62,Math.min(58,v[1]+16)]:v;const cam=frame(o,vv,1,22,cut?1.03:1.32);
  if(!cut){const ay=vv[0]*Math.PI/180;const f=sweep('#c4cfcd');f.rotation.y=ay;s.add(f)}s.environment=studioEnv();s.environmentRotation.y=vv[0]*Math.PI/180;s.background=null;return shoot(s,cam,{w:size,h:size,samples,exposure:cut?1.1:.98})}
export {G,at,THREE,box,C,mat,models,parts};
