// Hậu kỳ: bóng tiếp xúc (AO) + độ sâu trường ảnh + bloom + màu phim.
import * as THREE from 'three';
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';

const VS = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
const DEPTH = `uniform sampler2D tD;uniform mat4 iP;
vec3 vp(vec2 q){float d=textureLod(tD,q,0.).r;vec4 p=iP*vec4(vec3(q,d)*2.-1.,1.);return p.xyz/p.w;}
float h12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}`;

export function makePost(R, weak) {
  const HF = THREE.HalfFloatType, sceneRT = new THREE.WebGLRenderTarget(4, 4, { type: HF, samples: weak ? 2 : 4 });
  sceneRT.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType);
  const ao = new THREE.WebGLRenderTarget(4, 4, { type: HF }), a = new THREE.WebGLRenderTarget(4, 4, { type: HF }), b = new THREE.WebGLRenderTarget(4, 4, { type: HF });
  const iP = { value: new THREE.Matrix4() }, tD = { value: sceneRT.depthTexture }, px = { value: new THREE.Vector2() }, foc = { value: 15 }, dof = { value: 0 }, t = { value: 0 }, fade = { value: 0 }, P = { value: new THREE.Matrix4() };
  const M = (u, f) => new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: f, depthTest: false, depthWrite: false }));
  const qAO = M({ tD, iP, P }, `varying vec2 u;uniform mat4 P;${DEPTH}
   void main(){vec3 p=vp(u);float z=-p.z;if(z>190.){gl_FragColor=vec4(1.);return;}
    vec2 e=1./vec2(textureSize(tD,0));vec3 r=vp(u+vec2(e.x,0.))-p,l=p-vp(u-vec2(e.x,0.)),up=vp(u+vec2(0.,e.y))-p,d=p-vp(u-vec2(0.,e.y));
    vec3 n=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(up.z)<abs(d.z)?up:d));
    float oc=0.,rot=h12(gl_FragCoord.xy)*6.283;const int N=14;
    for(int k=0;k<2;k++){float R=k==0?1.5:.38;float sr=R*P[1][1]*.5/z;if(sr<e.y)continue;float o=0.;
     for(int i=0;i<N;i++){float f=(float(i)+.5)/float(N),an=rot+f*15.08;vec2 q=u+vec2(cos(an)*P[0][0]/P[1][1],sin(an))*sr*sqrt(f);vec3 v=vp(q)-p;float d2=dot(v,v);
      o+=max(0.,dot(v,n)-.012*sqrt(z)*R)/(sqrt(d2)+.02)*max(0.,1.-d2/(R*R*1.6));}
     oc+=o/float(N)*(k==0?1.5:1.0);}
    float A=clamp(1.-oc*1.25,0.,1.);gl_FragColor=vec4(mix(A,1.,smoothstep(120.,190.,z)));}`);
  const qMix = M({ tS: { value: sceneRT.texture }, tA: { value: ao.texture }, tD, iP, px, foc }, `varying vec2 u;uniform sampler2D tS,tA;uniform vec2 px;uniform float foc;${DEPTH}
   void main(){vec3 c=min(texture2D(tS,u).rgb,vec3(24.));float z=-vp(u).z,A=0.,w=0.;
    for(int y=-2;y<=1;y++)for(int x=-2;x<=1;x++){vec2 q=u+(vec2(x,y)+.5)*px*2.;float k=1./(1.+abs(-vp(q).z-z)*6./(1.+z*.05));A+=textureLod(tA,q,0.).r*k;w+=k;}
    A/=w;float L=max(c.r,max(c.g,c.b));A=mix(A,1.,smoothstep(.85,1.8,L));c*=mix(vec3(A),vec3(1.),c*.25);
    float hz=1.-exp(-max(0.,z-25.)*.00135);c=mix(c,vec3(.115,.150,.142),hz*step(z,500.));
    gl_FragColor=vec4(c,z);}`);
  const qDof = M({ tS: { value: a.texture }, px, foc, dof }, `varying vec2 u;uniform sampler2D tS;uniform vec2 px;uniform float foc,dof;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
   float coc(float z){return clamp((abs(1./foc-1./z)*foc-.10)*1.15,0.,1.)*dof;}
   void main(){vec4 s=texture2D(tS,u);float c0=coc(s.a);vec3 A=s.rgb;float W=1.;float mx=dof;if(mx>.4){float r=h(gl_FragCoord.xy)*6.283;
    for(int i=0;i<36;i++){float f=(float(i)+.5)/36.,an=float(i)*2.39996+r;float rad=sqrt(f)*mx;vec4 q=textureLod(tS,u+vec2(cos(an),sin(an))*rad*px,0.);float c=coc(q.a);if(q.a>s.a)c=min(c,c0*1.4);q.rgb=min(q.rgb,vec3(3.));float w=smoothstep(rad-1.2,rad+.4,c)*(1.+min(4.,dot(q.rgb,vec3(.33)))*.35);A+=q.rgb*w;W+=w;}}
    gl_FragColor=vec4(A/W,1.);}`);
  const bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), .30, .7, 1.05);
  const qGrade = M({ tS: { value: b.texture }, t, f: fade, px }, `uniform sampler2D tS;uniform float t,f;uniform vec2 px;varying vec2 u;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
   vec3 ac(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
   void main(){vec2 d=u-.5;float r=dot(d,d);vec3 c=vec3(texture2D(tS,u+d*r*.003).r,texture2D(tS,u).g,texture2D(tS,u-d*r*.003).b);
    vec3 bl=(texture2D(tS,u+vec2(px.x,0.)).rgb+texture2D(tS,u-vec2(px.x,0.)).rgb+texture2D(tS,u+vec2(0.,px.y)).rgb+texture2D(tS,u-vec2(0.,px.y)).rgb)*.25;c=max(c+clamp(c-bl,-.12,.12)*.35,0.);
    c*=1.-r*.95;c=ac(c*.98);c=pow(c,vec3(1./2.2));float l=dot(c,vec3(.3,.59,.11));c=mix(c,c*c*(3.-2.*c),.16);
    c+=vec3(-.010,.010,.004)*(1.-smoothstep(0.,.45,l));c*=mix(vec3(1.),vec3(1.035,1.005,.94),smoothstep(.45,1.,l));c=mix(vec3(l),c,.97);
    c+=(h(gl_FragCoord.xy+fract(t)*91.)-.5)*.040*(1.-.5*l);c*=f;gl_FragColor=vec4(c,1.);}`);
  let H = 1;
  return {
    sceneRT, foc, t, fade,
    setSize(w, h) { H = h; for (const r of [sceneRT, a, b]) r.setSize(w, h); ao.setSize(w >> 1, h >> 1); bloom.setSize(w, h); px.value.set(1 / w, 1 / h); },
    render(scene, cam, blur) {
      R.setRenderTarget(sceneRT); R.clear(); R.render(scene, cam); iP.value.copy(cam.projectionMatrixInverse); P.value.copy(cam.projectionMatrix); dof.value = blur * H * .011;
      R.setRenderTarget(ao); qAO.render(R); R.setRenderTarget(a); qMix.render(R); R.setRenderTarget(b); qDof.render(R);
      bloom.render(R, null, b, 0, false); R.setRenderTarget(null); qGrade.render(R);
    },
  };
}
