import {THREE,C,mat,G,at,box,cyl,lathe,tube,bend,hollow,torus,sphere,shape,ext,circle,rnd,reseed,label} from './kit.js';
import {models,parts as p} from './models.js';
import {shoot,studioEnv,ground} from './stage.js';
const P=Math.PI,H=P/2,V=(x,y,z)=>new THREE.Vector3(x,y,z);
const tex=(w,h,draw,rx=1,ry=1)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);return t};
const plane=(w,h,m)=>new THREE.Mesh(new THREE.PlaneGeometry(w,h),Object.assign(m,{side:THREE.DoubleSide}));
const floorMat=(t,r=.4)=>new THREE.MeshPhysicalMaterial({map:t,roughness:r});
const planks=(a='#b98a5e')=>tex(1024,1024,(x,w,h)=>{reseed(5);const c=new THREE.Color(a);for(let i=0;i<8;i++){let y=-rnd(0,500);while(y<h){const l=rnd(380,620),k=rnd(.86,1.08);x.fillStyle='#'+c.clone().multiplyScalar(k).getHexString();x.fillRect(i*128,y,126,l-3);x.globalAlpha=.07;x.fillStyle='#3a2010';for(let g=0;g<14;g++)x.fillRect(i*128+rnd(0,124),y,rnd(1,2.5),l-3);x.globalAlpha=1;y+=l}}},3,3);
const tiles=(a,g,n=1,rx=1,ry=1,v=.05,ratio=1)=>tex(512,512,(x,w,h)=>{reseed(3);x.fillStyle=g;x.fillRect(0,0,w,h);const c=new THREE.Color(a),nx=n,ny=n*ratio;for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){x.fillStyle='#'+c.clone().multiplyScalar(rnd(1-v,1+v)).getHexString();x.fillRect(i*w/nx+1.5,j*h/ny+1.5,w/nx-3,h/ny-3)}},rx,ry);
const bricks=()=>tex(1024,1024,(x,w,h)=>{reseed(8);x.fillStyle='#b9aea2';x.fillRect(0,0,w,h);const c=new THREE.Color('#b4553a');for(let j=0;j<16;j++)for(let i=-1;i<8;i++){x.fillStyle='#'+c.clone().multiplyScalar(rnd(.75,1.15)).getHexString();x.fillRect(i*128+(j%2)*64+3,j*64+3,122,57)}},5,3.4);
const room=({w=40,h=27,d=30,floor,wall='#e9e6dc',side='#dcd9cf',back,ceil=true})=>G(at(plane(w,d+20,floor),0,0,10,-H),at(plane(w,h,back||mat.matte(wall,.9)),0,h/2,-d/2),at(plane(d+20,h,mat.matte(side,.9)),-w/2,h/2,10,0,H),at(plane(d+20,h,mat.matte(side,.9)),w/2,h/2,10,0,-H),ceil&&at(plane(w,d,mat.matte('#f7f6f1',.9)),0,h,0,H),at(box(w,.9,.15,mat.matte('#f6f4ee',.6),.03),0,.45,-d/2+.1));
const plant=(s=1,pot='#cf6a43',n=16,seed=3)=>{reseed(seed);const g=G(lathe([[0,0],[1.1,0],[1.5,2.2],[1.55,2.4],[1.35,2.4],[1.3,2.1],[0,2.1]],mat.matte(pot,.7)));for(let i=0;i<n;i++){const a=i*2.4,t=rnd(.35,1.05),L=rnd(3.2,5.2);const lf=new THREE.Mesh(new THREE.SphereGeometry(1,20,14),mat.plastic(['#2f6b47','#3f8156','#25573a'][i%3],.5));lf.scale.set(.62,L*.33,.07);const e=V(Math.cos(a)*Math.sin(t)*L,2.1+Math.cos(t)*L,Math.sin(a)*Math.sin(t)*L);lf.position.copy(e);lf.lookAt(e.clone().add(V(Math.cos(a),.9,Math.sin(a))));lf.rotateZ(rnd(-.4,.4));g.add(lf,tube([[0,2,0],[e.x*.45,2+(e.y-2)*.7,e.z*.45],[e.x,e.y,e.z]],.05,mat.matte('#356b46'),{seg:12,rs:6}))}g.scale.setScalar(s);return g};
const cushion=(w,h,d,c)=>box(w,h,d,mat.matte(c,.95),Math.min(w,h,d)*.42);
const lamp=(x,y,z,I=30,w=3,h=w,c='#ffdba6')=>{const l=new THREE.RectAreaLight(c,I,w,h);l.position.set(x,y,z);l.lookAt(x,y-1,z);return l};
const pt=(x,y,z,I,c='#ffcf8f')=>{const l=new THREE.PointLight(c,I,0,2);l.position.set(x,y,z);return l};
const onWall=(o,x,y,z,s=1)=>{o.rotation.set(0,0,0);o.position.set(x,y,z);o.scale.setScalar(s);return o};
const sceneOf=(build,cam)=>async({night=false,mobile=false,size,samples=300}={})=>{
  const s=new THREE.Scene(),hot=[];const k=build(s,{night,mark:(slug,x,y,z)=>hot.push([slug,V(x,y,z)])});if(cam.win&&!night){const l=new THREE.RectAreaLight('#fff4e2',cam.win,34,24);l.position.set(-6,24,26);l.lookAt(2,6,-12);s.add(l)}const c=mobile&&cam.m?{...cam,...cam.m}:cam;const w=size||Math.min(c.w||1440,2000),h=Math.round(w*(c.h||1000)/(c.w||1600));
  const cm=new THREE.PerspectiveCamera(c.fov||34,w/h,.1,800);cm.position.set(...c.pos);cm.lookAt(...c.look);cm.updateMatrixWorld();
  if(!s.environment)s.environment=studioEnv(night?{top:.10,key:.22,rim:.05,fill:.05,tint:[.55,.75,1.15]}:{top:3.2,key:3.6,rim:2.6,fill:1.25,tint:[1.04,1,.94]});
  s.environmentRotation.y=c.er||0;if(!s.background)s.background=new THREE.Color(night?'#0b1a22':'#dfeaf0');
  const r=await shoot(s,cm,{w,h,samples,exposure:(night?c.xn||1.15:c.x||.72),bounces:7,sigma:2.6,threshold:.05,tiles:2});
  r.meta={hot:hot.map(([slug,v])=>{const q=v.clone().project(cm);return{slug,x:+((q.x+1)*50).toFixed(1),y:+((1-q.y)*50).toFixed(1)}})};return r};
const downs=(s,night,mark,ps,y)=>{ps.forEach(([x,z],i)=>{const d=at(p.downlight(night?3:1.1),x,y-.02,z,P,0,0,1.7);s.add(d);if(night)s.add(lamp(x,y-.35,z,70,2.6))});mark('den-led-am-tran',ps[0][0],y-.1,ps[0][1])};

const living=sceneOf((s,{night,mark})=>{s.add(room({floor:floorMat(planks('#b88a60'),.35),wall:'#d9ddd6'}),at(box(16.5,20,.25,mat.matte(C.petrol,.75),.02),-7,12,-14.8));
  s.add(at(box(24,.1,15,mat.matte('#e6dfcf',1),.05),-3,.06,-2));const f='#e2d9c6';
  s.add(at(G(box(19,2.4,7.4,mat.matte(f,1),.5),at(box(19,5.4,2,mat.matte(f,1),.7),0,2.7,-3),at(box(2,3.8,7.4,mat.matte(f,1),.7),-9.4,1,0),at(box(2,3.8,7.4,mat.matte(f,1),.7),9.4,1,0),...[-1,0,1].map(i=>at(cushion(5.7,1.6,5.6,'#eae2d1'),i*5.75,1.7,.7)),at(cushion(4,4,1.3,'#ffb80a'),-6.4,3.9,-1,-.25,.2,.1),at(cushion(4,4,1.3,'#b5543a'),6.2,3.9,-1,-.25,-.25,-.1),at(cushion(3.6,3.4,1.2,'#0b5a70'),3.4,3.7,-.6,-.25,-.1,.15)),-6,2.2,-10));
  s.add(at(G(at(cyl(4.2,.35,mat.wood('#8d5f3b')),0,3.4,0),...[0,1,2].map(i=>at(cyl(.2,3.3,mat.dark()),Math.cos(i*2.1)*2.8,1.65,Math.sin(i*2.1)*2.8)),at(cyl(.7,1.6,mat.plastic('#f0ece1')),.8,4.4,-.6),at(box(3,.35,2.2,mat.matte('#0b5a70'),.05),-1.4,3.75,.6,0,.3)),-5,0,-1));
  s.add(at(G(at(cyl(1.7,.25,mat.dark()),0,.12,0),at(cyl(.11,15,mat.brass()),0,7.6,0),lathe([[1.1,15.6],[2.5,12.2],[2.42,12.2],[1.02,15.6]],new THREE.MeshPhysicalMaterial({color:'#f4ead2',roughness:.8,emissive:'#ffcf8a',emissiveIntensity:night?.9:.12})),at(p.bulb(night?8:2),0,11.6,0,0,0,0,1.3)),6.4,0,-10));if(night)s.add(pt(6.4,11.0,-8.2,620));mark('bong-den-led-tron',6.4,12.6,-9);
  s.add(at(plant(1.7,'#c76742',20),15.2,0,-10));
  s.add(at(G(box(6,7.6,.3,mat.wood('#9b6b43'),.05),at(box(5.5,7.1,.1,mat.matte('#f1ece0'),.02),0,0,.15),at(cyl(1.6,.05,mat.matte('#e89f1c')),.4,.9,.22,H),at(box(3.6,2,.05,mat.matte('#b5543a'),.02),-.3,-1.8,.22)),-11,16,-14.5),at(G(box(5,6.2,.3,mat.wood('#9b6b43'),.05),at(box(4.5,5.7,.1,mat.matte('#f1ece0'),.02),0,0,.15),at(torus(1.3,.32,mat.matte('#0b5a70')),0,0,.24)),-4.4,16.6,-14.5));
  const sw=onWall(p.switch3(),11,11.5,-14.8,1.25);s.add(sw);mark('cong-tac-ba',11,11.5,-14.7);s.add(onWall(p.socket2(),9.2,3.2,-14.8,1.25));mark('o-cam-doi',9.2,3.2,-14.7);
  s.add(at(p.strip(),10.8,.05,-4,0,.5,0,1.35));mark('o-cam-keo-dai',10.6,.5,-4);
  downs(s,night,mark,[[-9,-6],[0,-6],[9,-6]],27)},{pos:[7,12.5,40],look:[-1.2,10.8,-8],fov:34,win:5,x:1.0,xn:1.7});

const kitchen=sceneOf((s,{night,mark})=>{s.add(room({floor:floorMat(tiles('#cfc7b8','#a89f90',4,5,6),.3),wall:'#ece8dd'}));const z=-15;
  s.add(at(plane(40,9,floorMat(tiles('#0b5a70','#d8dfdd',6,5,1.15,.12,1),.15)),0,13,z+.06));
  const cab=mat.matte('#0a4657',.55),wd=mat.wood('#b3824f');for(let i=0;i<7;i++){if(i===3){s.add(at(box(.2,7.6,6,cab,.03),-2.65,4.4,z+3.2),at(box(.2,7.6,6,cab,.03),2.65,4.4,z+3.2),at(plane(5.4,7.6,mat.matte('#c9c2b2')),0,4.4,z+.3),at(box(5.2,7.2,.25,cab,.06),-2.6-2.5,4.4,z+8.5,0,H*.98));continue}
    const x=(i-3)*5.4;s.add(at(box(5.3,7.6,6,cab,.05),x,4.4,z+3.1),at(box(3,.14,.25,mat.brass(),.05),x,7.4,z+6.3))}
  s.add(at(box(38.4,.5,1.8,mat.dark(),.02),0,.4,z+5));
  const top=mat.plastic('#efe9dc',.25);s.add(at(box(17,.45,6.9,top,.08),-10.9,8.5,z+3.4),at(box(17,.45,6.9,top,.08),10.9,8.5,z+3.4),at(box(4.8,.45,1.6,top,.05),0,8.5,z+.8),at(box(4.8,.45,1.1,top,.05),0,8.5,z+6.3),
    at(G(at(box(4.8,.1,3.8,mat.steel(.3),.03),0,-1.6,0),at(box(.12,1.7,3.8,mat.steel(.3),.03),-2.4,-.8,0),at(box(.12,1.7,3.8,mat.steel(.3),.03),2.4,-.8,0),at(box(4.8,1.7,.12,mat.steel(.3),.03),0,-.8,-1.9),at(box(4.8,1.7,.12,mat.steel(.3),.03),0,-.8,1.9)),0,8.6,z+3.7));
  s.add(at(p.tapKitchen(),0,8.7,z+1.3,0,0,0,1.35));mark('voi-rua-bep',.3,12.4,z+2.2);s.add(at(ground(models['xi-phong']()),-.6,2.6,z+3.3,0,0,0,1.6));mark('xi-phong',0,5,z+4.4);
  for(let i=0;i<4;i++){const x=[-16.2,-10.8,10.8,16.2][i];s.add(at(box(5.3,7.2,3.6,wd,.05),x,21.4,z+1.9))}s.add(at(box(16,.45,3,wd,.05),0,19.6,z+1.6));
  reseed(4);[['#f0ece1',.8,1.6],['#cf6a43',.7,1.2],['#0b5a70',.8,2],['#f0b21a',.55,1.4],['#f0ece1',.9,1.1],['#8fae9b',.7,1.8]].forEach(([c,r,h],i)=>s.add(at(cyl(r,h,mat.plastic(c),r*.9),-6.4+i*2.5,19.85+h/2,z+1.7)));
  const t=at(p.batten(10),13.5,17.6,z+2.2,P);t.scale.set(1,1.6,1.6);const t2=t.clone();t2.position.x=-13.5;s.add(t,t2);mark('den-led-ban-nguyet',12,17.3,z+2.4);if(night){for(const x of[-13.5,13.5]){const l=lamp(x,17.2,z+2.6,22,10,.8,'#fff1d8');s.add(l)}}
  s.add(onWall(p.socket2(),7.4,12.6,z+.12,1.35));mark('o-cam-doi',7.4,12.6,z+.2);s.add(onWall(p.switch3(),-7.4,12.6,z+.12,1.35));mark('cong-tac-ba',-7.4,12.6,z+.2);
  s.add(at(G(cyl(1.5,1.9,mat.plastic(C.yellow)),at(cyl(1.55,.2,mat.plastic(C.yellow)),0,1.05,0),at(sphere(.22,mat.brass()),0,1.3,0),at(torus(.4,.1,mat.brass()),1.7,.4,0),at(torus(.4,.1,mat.brass()),-1.7,.4,0)),12.6,9.7,z+3.6),at(box(5,.12,4.4,mat.rubber('#15191b'),.05),12.6,8.78,z+3.6),at(box(4.6,.3,3.2,mat.wood('#a0713f'),.12),-11,8.9,z+3.6,0,.2),at(sphere(.65,mat.plastic('#e8742c')),-10.6,9.7,z+3.3),at(sphere(.6,mat.plastic('#d9a014')),-11.8,9.6,z+3.8),at(plant(.72,'#f0ece1',14,6),-16.2,8.7,z+3));
  downs(s,night,mark,[[-8,-5],[1.5,-5],[10,-5]],27)},{pos:[6,14.5,33],look:[-.2,11.7,-12],fov:34,win:5.5,x:1.05,xn:1.7});

const bath=sceneOf((s,{night,mark})=>{s.add(room({w:34,floor:floorMat(tiles('#b9b3a6','#8d887c',3,4,5,.04),.28),back:floorMat(tiles('#e9e6dc','#c9c5b8',4,4.2,1.7,.03,2),.18),side:'#0e5266'}));const z=-15;
  s.add(at(box(10.6,27,.2,floorMat(tiles('#0b5a70','#0a3d4b',8,2,5,.16,1),.15),.01),10.6,13.5,z+.1));
  s.add(at(box(.14,20,11,mat.glass('#e8f5f4',.0),.03),4.6,10.2,z+6),at(box(.25,20.4,.25,mat.steel(),.03),4.6,10.2,z+11.5));
  const sh=p.shower();s.add(at(sh,11,6.8,z+.5,0,0,0,2.0));mark('sen-cay-tam',11,17,z+1.5);
  s.add(at(p.drain(),0,0,0));const dr=G(at(box(1.2,.09,1.2,mat.steel(.22),.02)));s.children.pop();for(let i=0;i<8;i++)dr.add(at(box(.93,.05,.055,mat.rubber(),.01),0,.05,-.42+i*.12));s.add(at(dr,11,.05,z+7,0,0,0,2));mark('pheu-thoat-san',11,.1,z+7);
  s.add(at(p.toilet(),-1.2,0,z+3.1,0,0,0,.98));mark('bon-cau',-1.2,4.5,z+4);
  const bd=models['voi-xit']();s.add(at(G(at(box(.5,.7,.5,mat.chrome(),.1),0,0,0),at(cyl(.24,1.6,mat.chrome(),.3),0,.6,.45,.35),at(cyl(.36,.2,mat.plastic('#e9ecec')),0,1.35,.75,.35+H*.35),tube([[0,-.2,.35],[.1,-2.2,.5],[.9,-3.6,.5],[1.5,-2.4,.3],[1.5,-1.4,.1]],.11,mat.steel(.25)),at(cyl(.3,.4,mat.chrome()),1.5,-1.3,.15,H)),2.5,7.4,z+.4));mark('voi-xit-ve-sinh',2.6,8,z+1);
  s.add(at(box(10,.6,5.6,mat.wood('#a87445'),.08),-10.8,7.9,z+2.9),at(box(9.4,3.2,5.2,mat.wood('#8f6038'),.08),-10.8,5.6,z+2.7),at(p.basin(),-10.8,8.2,z+3.1,0,0,0,1.25),at(p.tapBasin(),-10.8,8.2,z+.9,0,0,0,1.0));const tb=s.children[s.children.length-1];tb.scale.set(1.35,1.75,1.35);mark('voi-lavabo',-10.8,10.8,z+1.5);mark('chau-lavabo',-9.2,9.4,z+4.6);
  s.add(at(cyl(4,.2,mat.dark()),-10.8,17,z+.2,H),at(cyl(3.85,.1,new THREE.MeshPhysicalMaterial({color:'#e6eceb',metalness:1,roughness:.02})),-10.8,17,z+.33,H),at(torus(4.05,.12,mat.glow('#fff0d2',night?7:1.6)),-10.8,17,z+.25));if(night)s.add(pt(-10.8,17,z+3,120));
  s.add(at(plant(.7,'#f0ece1',12,5),-14.6,8.2,z+2.6),at(cyl(.4,1.5,mat.plastic(C.yellow)),-7.2,8.95,z+3.4),at(cushion(4,.8,2.6,'#e9e2d3'),-10.8,1.0,z+3),at(box(9,.18,5,mat.matte('#e4b04a',1),.08),-10,.1,z+9,0,.1));
  downs(s,night,mark,[[-9,-6],[0,-6],[10,-7]],27)},{pos:[-1,13,33],look:[-.6,11.2,-12],fov:35,win:6.5,x:1.1,xn:1.7});

const bed=sceneOf((s,{night,mark})=>{s.add(room({floor:floorMat(planks('#a87c55'),.4),wall:'#e4ded0',side:'#d9d3c5'}));const z=-15;
  for(let i=0;i<30;i++)s.add(at(box(.95,11,.4,mat.wood('#a4744a'),.08),-14.5+i,6,z+.3));
  s.add(at(box(18.4,2.2,21,mat.wood('#8f6038'),.15),0,1.8,-3.6),at(box(18,2.6,20.4,mat.matte('#f6f2e8',1),.8),0,4,-3.6),at(box(18.8,1.3,13.4,mat.matte('#0b5a70',1),.6),0,5.1,.3),at(box(19,1.1,3.4,mat.matte('#ede4d0',1),.5),0,5.5,-6),at(cushion(8,2.2,5,'#fbf8f0'),-4.4,6.5,-11.2,-.5),at(cushion(8,2.2,5,'#fbf8f0'),4.4,6.5,-11.2,-.5),at(cushion(6.4,3.8,1.8,'#ffb80a'),0,7.3,-9,-.4),at(box(30,.12,20,mat.matte('#d9cfba',1),.05),0,.08,2));
  for(const x of[-13,13]){s.add(at(box(5,4.4,4.4,mat.wood('#8f6038'),.12),x,2.4,z+3),at(box(4.6,.08,.1,mat.brass()),x,2.6,z+5.25));s.add(at(G(at(cyl(.05,9,mat.rubber()),0,6.8,0),lathe([[.25,2.6],[.5,2.4],[1.9,.4],[1.82,.4],[.45,2.3],[.2,2.5]],mat.plastic(C.petrol,.4)),at(p.bulb(night?9:2.4),0,2.7,0,P,0,0,1.6)),x,13,z+3.4));if(night)s.add(pt(x,12.0,z+3.4,230))}
  mark('bong-den-led-tron',13,11.6,z+3.6);s.add(at(cyl(.5,1.6,mat.glass('#dff0ee')),-13.8,5.4,z+3.6),at(box(2.4,.4,1.7,mat.matte('#cf6a43'),.05),12.6,4.8,z+3.4,0,.3),at(plant(1.6,'#e9e2d3',20,9),-16.6,0,-6));
  s.add(onWall(p.switch3(),9.6,8.4,z+.55,1.2));mark('cong-tac-ba',9.6,8.4,z+.6);s.add(onWall(p.socket2(),-9.6,8.4,z+.55,1.2));mark('o-cam-doi',-9.6,8.4,z+.6);
  s.add(at(G(box(9,6,.3,mat.wood('#9b6b43'),.05),at(box(8.4,5.4,.1,mat.matte('#f1ece0'),.02),0,0,.15),at(box(8.4,2.2,.04,mat.matte('#0b5a70'),.01),0,-1.6,.21),at(cyl(1.1,.04,mat.matte('#e89f1c')),1.6,.9,.21,H),at(box(8.4,1.1,.05,mat.matte('#b5543a'),.01),0,-2.1,.22)),0,17.6,z+.2));
  downs(s,night,mark,[[-8,-3],[8,-3]],27)},{pos:[5,13,40],look:[0,10,-8],fov:34,win:5,x:1.0,xn:1.7});

const grass=(n,x0,x1,z0,z1)=>{reseed(13);const cs=['#3f7d2c','#548f38','#2f6626','#6d9f42'];return G(...cs.map((k)=>{const pos=[];for(let i=0;i<n/4;i++){const x=rnd(x0,x1),z=rnd(z0,z1),h=rnd(.5,1.3),a=rnd(0,6.3),w=.09,lx=rnd(-.4,.4),lz=rnd(-.4,.4);pos.push(x-w*Math.cos(a),0,z-w*Math.sin(a),x+w*Math.cos(a),0,z+w*Math.sin(a),x+lx,h,z+lz)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(pos.map((_,i)=>i%3===1?1:0),3));return new THREE.Mesh(g,new THREE.MeshPhysicalMaterial({color:k,roughness:.8,side:THREE.DoubleSide}))}))};
const garden=sceneOf((s,{night,mark})=>{const z=-14;s.add(at(plane(120,90,mat.matte('#8a4a2e',1)),0,-.05,10,-H),at(plane(60,30,mat.matte('#2f5a22',1)),0,.02,10,-H),grass(44000,-24,24,-4,24),at(box(60,24,1,mat.matte('#e6dfce',.95),.05),0,12,z),at(box(60,3,1.3,mat.matte('#0a4657',.8),.05),0,1.5,z),at(box(60,.6,2,mat.matte('#cfc6b3'),.05),0,24,z));
  for(let i=0;i<9;i++)s.add(at(box(5.6,.4,6.6,mat.matte(i%2?'#bfb8a8':'#c9c2b3',.9),.12),-24+i*6,.1,z+5));
  s.add(at(p.tapGarden(),-5.5,8.2,z+1.5,0,0,0,1.9));mark('voi-san-vuon',-5.5,9.2,z+2.6);s.add(at(cyl(.4,8.4,mat.plastic('#9aa7ad')),-5.5,4.2,z+.8));
  s.add(at(G(at(cyl(.9,1.6,mat.dark()),0,0,.2,H),at(p.hose(),0,0,.9,H,0,0,1)),1.2,9.4,z+.9));s.children[s.children.length-1].scale.setScalar(2.3);mark('ong-tuoi-vuon',1.2,9,z+3.4);
  s.add(at(p.sprinkler(),7.5,0,5,0,.6,0,2.4));mark('bec-tuoi',7.6,6,5);
  s.add(at(ground(p.pump()),0,0,0));const pu=s.children.pop();s.add(at(G(pu),-14.5,.3,z+4.6,0,.9,0,2.1));mark('may-bom-nuoc',-14.5,3,z+5);s.add(bend([[-14.9,5.3,z+6],[-14.9,14,z+1.4],[-14.9,24,z+1.4]],.4,mat.plastic('#9aa7ad'),{fil:1}));
  s.add(at(p.spray(),-1.5,.4,7,-H*.9,0,.8,1.7));mark('voi-xit-tuoi',-1.2,1,6.6);
  s.add(at(p.flood(),11,17.4,z+1.6,.35,0,0,1.8));mark('den-pha-led',11,19.2,z+2);if(night){const l=new THREE.RectAreaLight('#ffe3b5',150,3,2);l.position.set(11,18.6,z+2.8);l.lookAt(4,0,6);s.add(l);s.add(pt(-9,16.6,z+7,420))}
  s.add(at(plant(2.3,'#cf6a43',26,3),16.5,0,z+5),at(plant(1.7,'#0b5a70',22,8),11.2,0,z+4.6),at(plant(1.5,'#cf6a43',20,5),20.5,0,z+8),at(plant(2,'#e9e2d3',24,12),-21.5,0,z+6));
  s.add(at(G(box(3.4,4.2,3,mat.dark(),.1),at(box(2.8,3.4,.1,mat.glow('#ffd9a0',night?5:.4),.05),0,0,1.5)),-9,17,z+1.8,0,0,0,.6))},{pos:[-2,12,37],look:[-.6,9.2,-9],fov:35,x:.8,xn:1.3});

const site=sceneOf((s,{night,mark})=>{const z=-14;const conc=mat.matte('#a5a29a',.95);s.add(at(plane(120,90,mat.matte('#9a968c',.95)),0,0,10,-H),at(plane(46,27,floorMat(bricks(),.95)),0,13.5,z),at(plane(50,27,mat.matte('#bab6ab')),-20,13.5,10,0,H),at(box(2.4,27,2.4,conc,.05),-19,13.5,z+.6),at(box(2.4,27,2.4,conc,.05),19,13.5,z+.6),at(box(46,2.6,2.6,conc,.05),0,25.6,z+.6));
  const gr=mat.plastic('#e9842f',.5);for(const x of[-9.4,-8.4,-7.4])s.add(bend([[x,24.4,z+.4],[x,15,z+.4]],.24,gr));s.add(at(p.dbox(),-8.4,10.4,z+.8,0,0,0,2.2));mark('tu-dien-am-tuong',-8.4,12.4,z+2);s.add(bend([[-8.4,10.6,z+.4],[-8.4,4.4,z+.4],[1,4.4,z+.4]],.24,gr,{fil:.8}),at(box(1.7,1.7,.7,mat.plastic('#e9842f'),.1),1.4,4.4,z+.4));
  const gp=mat.plastic('#2fa063',.4),up=mat.plastic('#9aa7ad',.4);s.add(bend([[6,24,z+.8],[6,8.6,z+.8],[13,8.6,z+.8]],.36,gp,{fil:.05}),bend([[7.6,24,z+.8],[7.6,10.2,z+.8],[13,10.2,z+.8]],.36,gp,{fil:.05}),bend([[14.6,24,z+1.2],[14.6,.4,z+1.2]],.85,up),at(p.ballvalve(),6,15,z+1.0,0,0,H,1.4));for(const [x,y] of[[6,8.6],[7.6,10.2]])s.add(at(sphere(.55,gp),x,y,z+.8));mark('ong-ppr',10.6,8.6,z+1);mark('van-bi',6,15,z+1.8);mark('ong-upvc',14.6,13,z+2);
  s.add(at(p.ladder(),-1.6,0,z+5,0,.35,0,1.28));mark('thang-nhom',-1.6,12,z+7);
  s.add(at(ground(p.pipes()),0,0,0));const pp=s.children.pop();s.add(at(G(pp),12.6,0,-1,0,-.5,0,2.5));
  s.add(at(p.paint(),-13.4,0,-1.5,0,.2,0,2.2),at(p.paint(),-16.6,0,-5,0,-.3,0,2.2));mark('son-nuoc-noi-that',-13.4,3,.4);s.add(at(p.roller(),-9.8,.05,1.4,0,-.7,0,2));mark('con-lan-son',-9.6,.8,2);
  s.add(at(box(9,.5,4,mat.wood('#b98d5c'),.05),2.6,4.6,1),at(box(.6,4.4,3.4,mat.wood('#a37848'),.05),-.9,2.2,1),at(box(.6,4.4,3.4,mat.wood('#a37848'),.05),6.1,2.2,1),at(ground(p.drill()),0,0,0));const dl=s.children.pop();s.add(at(G(dl),1.6,4.85,1,0,.35,0,1.35));mark('may-khoan',1.6,8,1);
  s.add(at(p.coil('#1565a8',.72,.034,9,5,8),5,4.9,1.2,0,0,0,1.7),at(p.coil('#c9281d',.72,.034,9,5,4),5,5.95,1.2,0,.6,0,1.7));mark('day-dien-don',5,6.6,2);s.add(at(p.conduit(),4.2,0,5.4,0,0,0,2.1));mark('ong-luon-ruot-ga',4.2,1.6,7);
  reseed(2);for(let i=0;i<4;i++)s.add(at(box(6.4,1.5,4,mat.matte(i%2?'#cfc7b4':'#c5bca8',1),.65),-16+rnd(-.3,.3),.8+i*1.4,-9.6+rnd(-.2,.2),0,rnd(-.08,.08)));
  if(night){s.add(at(G(at(cyl(.05,5,mat.rubber()),0,2.8,0),at(p.bulb(10),0,1.3,0,P,0,0,1.6)),2,21,-4),pt(2,19.6,-3,2300),pt(-10,16,8,900))}},{pos:[4,12.5,38],look:[-.6,10.3,-8],fov:34,x:.85,xn:1.2});

/* ---------- Cảnh quảng cáo ---------- */
const stageEnv=(s,o)=>{s.environment=studioEnv(o)};
const put=(o,x,y,z,ry=0,k=1)=>{const g=G(ground(G(o)));return at(g,x,y,z,0,ry,0,k)};
const heroMain=sceneOf((s)=>{const pc=mat.matte('#0a566b',.62),pg=mat.plastic('#0b5f76',.3);s.background=new THREE.Color('#063f4f');stageEnv(s,{top:3.6,key:7,rim:5.5,fill:.32});
  s.add(at(plane(400,200,mat.matte('#074a5c',.7)),0,0,0,-H),at(plane(400,120,mat.matte('#074a5c',.8)),0,60,-9));
  // mạng ống phía sau: hình khối nhận diện "tê – co"
  const R=.85,pipe=(q,m=pg)=>bend(q,R,m,{fil:1.7,rs:40});s.add(pipe([[-60,13.6,-5],[4.5,13.6,-5],[4.5,0,-5]]),pipe([[4.5,8.2,-5],[17.6,8.2,-5],[17.6,40,-5]]),pipe([[9.6,40,-6.6],[9.6,11.8,-6.6],[60,11.8,-6.6]],mat.plastic('#0a566b',.35)));
  const yl=mat.plastic(C.yellow,.35);for(const [x,y,h] of[[4.5,10.8,0],[4.5,5.2,0],[17.6,14,0]])s.add(at(cyl(R*1.22,1.5,yl),x,y,-5));s.add(at(cyl(R*1.22,1.5,yl),-2,13.6,-5,0,0,H),at(cyl(R*1.22,1.7,mat.brass()),11,8.2,-5,0,0,H));s.add(at(p.ballvalve(),13.6,8.2,-4.6,-.4,0,0,1.95));
  s.add(at(box(9.4,2.2,6.4,pc,.12),1.6,1.1,1.0),at(box(7.4,4.2,6,pc,.12),10.2,2.1,-.6),at(box(6.6,1.1,6,pc,.12),17.4,.55,1.6));
  s.add(put(p.drill(),1.0,2.2,1.2,.42,1.95));s.add(put(p.tapKitchen(),10.4,4.2,-1.2,-.9,1.9));s.add(put(p.wires(),16.8,1.1,1.6,.2,1.55));
  s.add(put(models['son-nuoc'](),5.9,0,5.0,-.28,1.35));s.add(put(p.tee('#ffb80a',.3),10.9,0,5.4,.5,1.3),put(p.elbow('#dfe5e3',.3),8.75,0,6.3,-.6,1.2),put(p.measure(),13.6,0,6.6,.15,1.3));
  s.add(at(G(at(cyl(.05,30,mat.rubber()),0,16.4,0),at(cyl(.24,.6,mat.brass()),0,1.6,0),at(p.bulb(7),0,1.6,0,P,0,0,1.75)),14.4,15.2,1.6),pt(14.4,13.8,2.4,190));
  s.add(at(p.mcb1(0),7.9,4.2,1.4,0,-.2,0,1.3),at(p.mcb1(0),8.42,4.2,1.5,0,-.2,0,1.3))},{w:2000,h:1000,pos:[3.4,9.5,40],look:[1.9,8.1,0],fov:27,x:1.0,m:{w:1000,h:1000,pos:[9.6,11,42],look:[9.6,7.4,0],fov:27.5}});
const heroLight=sceneOf((s)=>{s.background=new THREE.Color('#04252f');stageEnv(s,{top:.35,key:.9,rim:.5,fill:.05,tint:[.7,.9,1.1]});s.add(at(plane(200,120,mat.matte('#0a4a5c',.85)),0,20,-6));
  [[-6.4,8.2,0,2.3,7],[0,4.6,1.4,3.0,8],[6.6,7.4,-.6,2.4,7],[11.8,10.4,-2,1.9,6]].forEach(([x,y,z,k,e],i)=>{const b=i===2?at(p.bulbTru(),0,0,0,P,0,0,.8):at(p.bulb(e),0,0,0,P);s.add(at(G(at(cyl(.035,40,mat.rubber()),0,20.3,0),at(cyl(.17,.4,mat.brass()),0,.1,0),b),x,y,z,0,0,0,k),pt(x,y-1.6*k/1.5,z+1.2,i===1?110:60))})},{w:1100,h:900,pos:[1,4,34],look:[1,4.2,0],fov:26,x:1.05});
const heroTrade=sceneOf((s)=>{s.background=new THREE.Color('#f2ab06');stageEnv(s,{top:3,key:6.5,rim:3.5,fill:.5});s.add(at(plane(200,120,mat.matte('#f0a800',.8)),0,0,0,-H),at(plane(200,120,mat.matte('#f0a800',.8)),0,50,-16));
  reseed(6);const g=G(),r=1.55;for(let row=0;row<4;row++)for(let i=0;i<5-row;i++){const m=mat.plastic(['#93a1a7','#0b5f76','#93a1a7','#2c9659'][(row*2+i)%4],.36);g.add(at(hollow(r,r*.86,16,m),(i+row*.5)*r*2-6.2,r+row*r*1.732,rnd(-1,1),H))}s.add(at(g,2.5,0,-4,0,-.42));
  s.add(put(p.tee('#dfe5e3',.3),-5.6,0,8.4,.5,1.6),put(p.elbow('#93a1a7',.3),-2.6,0,9.6,.2,1.35),put(p.ballvalve(),1.4,0,10,-.3,1.5))},{w:1100,h:900,pos:[-3,9,40],look:[.6,5.3,0],fov:25,x:.95});
const bnBath=sceneOf((s)=>{s.background=new THREE.Color('#d9e2df');stageEnv(s,{top:3,key:6.5,rim:4,fill:.5});s.add(at(plane(300,120,mat.matte('#cfdcd9',.6)),0,0,0,-H),at(plane(300,18,floorMat(tiles('#dfe8e5','#b6c6c3',4,16,1,.03),.2)),0,9,-7),at(plane(300,80,mat.matte('#0b5a70',.7)),0,58,-7));
  s.add(at(box(17,6,8,mat.matte('#0b5a70',.6),.12),10,3,-2),at(p.basin(),9,6,-1.6,0,0,0,1.55),at(p.shower(),18,4,-6.6,0,0,0,1.75));const t=at(p.tapBasin(),9,6,-4.4);t.scale.set(1.9,2.7,1.9);s.add(t,put(p.bidet?models['voi-xit']():G(),1.6,0,3.5,.3,1.9),put(models['pheu-thoat-san'](),15.6,0,4.4,-.2,1.9))},{w:2000,h:1000,pos:[4.4,10,42],look:[3.4,7.4,0],fov:27,x:.88,m:{w:1000,h:1000,pos:[10.4,11,44],look:[10.4,7.4,0],fov:26}});
const bnDry=sceneOf((s)=>{s.background=new THREE.Color('#c9603a');stageEnv(s,{top:3,key:7,rim:3.5,fill:.4,tint:[1.08,1,.88]});s.add(at(plane(300,160,mat.matte('#a9472a',.95)),0,0,0,-H),at(plane(300,120,mat.matte('#c9603a',.95)),0,50,-14));
  s.add(put(p.pump(),8,0,0,.75,3.1),put(p.hose(),16.4,0,3.4,.4,2.3),put(models['bec-tuoi'](),2.4,0,3.5,.4,2.7),put(models['voi-xit-vuon'](),12.9,0,7.2,-.5,1.5),at(plant(1.6,'#0b5a70',24,3),20.5,0,-5),at(plant(1.2,'#f0b21a',20,7),1.2,0,-5.5))},{w:2000,h:1000,pos:[4.2,9.5,42],look:[3.2,6.8,0],fov:27,x:.95,m:{w:1000,h:1000,pos:[10.6,11,45],look:[10.6,5.8,0],fov:26}});
const bnPaint=sceneOf((s)=>{s.background=new THREE.Color('#ece5d5');stageEnv(s,{top:3,key:6.5,rim:3.5,fill:.5});s.add(at(plane(300,160,mat.matte('#e6decb',.8)),0,0,0,-H),at(plane(300,120,mat.matte('#e9e1cf',.9)),0,50,-9),at(box(5.2,70,.1,mat.matte('#0b5a70',.6),.02),6,24,-8.9),at(box(5.2,58,.1,mat.matte('#ffb80a',.6),.02),11.4,40,-8.9),at(box(5.2,64,.1,mat.matte('#c5522f',.6),.02),16.8,33,-8.9));
  s.add(put(models['son-nuoc'](),6.4,0,-1,-.1,3.0),put(models['son-nuoc'](),13.4,0,-2.6,.3,2.3),put(models['con-lan'](),10.4,0,4.6,.4,2.0),put(models['co-son'](),2.2,0,4,.5,1.7),put(p.ladder(),20.5,0,-4.5,-.4,1.05))},{w:2000,h:1000,pos:[4.6,10,42],look:[3.6,7.2,0],fov:27,x:.88,m:{w:1000,h:1000,pos:[10.4,11,45],look:[10.4,7.2,0],fov:26}});
const bnTools=sceneOf((s)=>{s.background=new THREE.Color('#063f4f');stageEnv(s,{top:4,key:7,rim:4,fill:.35});s.add(at(plane(300,200,mat.matte('#074a5c',.75)),0,0,0,-H));
  const L=(o,x,z,r,k)=>s.add(put(o,x,0,z,r,k));L(p.pliers(),3,-3,.1,1.9);L(p.wrench(),7.4,-2.5,-.3,1.75);L(p.hammer(),12.5,-3.8,.5,1.7);L(p.drivers(),14.5,2.2,-.2,1.7);L(p.measure(),6.6,4,.2,1.8);L(models['oc-vit'](),2,4.4,0,1.5);L(models['but-thu-dien'](),11,5.8,.2,1.6);L(models['o-khoa'](),18.4,-2,.1,1.3)},{w:2000,h:1000,pos:[4.6,25,12],look:[4.2,0,.5],fov:27,x:.62,m:{w:1000,h:1000,pos:[10,37,16],look:[10,0,.6],fov:26}});
const N=f=>o=>f({...o,night:true}),Mb=f=>o=>f({...o,mobile:true});
export const scenes={'phong-khach':living,'nha-bep':kitchen,'phong-tam':bath,'phong-ngu':bed,'san-vuon':garden,'cong-trinh':site,
 'phong-khach-toi':N(living),'nha-bep-toi':N(kitchen),'phong-tam-toi':N(bath),'phong-ngu-toi':N(bed),'san-vuon-toi':N(garden),'cong-trinh-toi':N(site),
 'hero-chinh':heroMain,'hero-chinh-m':Mb(heroMain),'hero-den':heroLight,'hero-tho':heroTrade,'bn-phong-tam':bnBath,'bn-phong-tam-m':Mb(bnBath),'bn-mua-kho':bnDry,'bn-mua-kho-m':Mb(bnDry),'bn-son':bnPaint,'bn-son-m':Mb(bnPaint),'bn-dung-cu':bnTools,'bn-dung-cu-m':Mb(bnTools)};
