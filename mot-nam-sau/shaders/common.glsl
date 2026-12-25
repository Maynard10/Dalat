#version 330
out vec4 fragColor;
uniform vec2 uRes; uniform float uT; uniform float uDur; uniform int uS; uniform int uNS; uniform int uFrame;
uniform sampler2D uTex;
#define PI 3.14159265
float T; float gS=0.; // gS=1: bỏ đốm sáng AI khỏi phép tính bóng đổ
uint rs;
float rnd(){ rs=rs*747796405u+2891336453u; uint w=((rs>>((rs>>28u)+4u))^rs)*277803737u; return float((w>>22u)^w)/4294967296.0; }
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+7.1;a*=.5;}return s;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float sat(float x){return clamp(x,0.,1.);}
float ss(float a,float b,float x){return smoothstep(a,b,x);}
float box(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float cap(vec3 p,vec3 a,vec3 b,float r){vec3 pa=p-a,ba=b-a;return length(pa-ba*sat(dot(pa,ba)/dot(ba,ba)))-r;}
float cap2(vec3 p,vec3 a,vec3 b,float r,float r2){vec3 pa=p-a,ba=b-a;float h=sat(dot(pa,ba)/dot(ba,ba));return length(pa-ba*h)-mix(r,r2,h);}
float cyl(vec3 p,float r,float h,float e){vec2 d=vec2(length(p.xz)-r,abs(p.y)-h)+e;return min(max(d.x,d.y),0.)+length(max(d,0.))-e;}
float ell(vec3 p,vec3 r){float k0=length(p/r),k1=length(p/(r*r));return k0*(k0-1.)/k1;}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
vec2 U(vec2 a,vec2 b){return a.x<b.x?a:b;}
// tán xạ thể tích giải tích của đèn điểm dọc tia nhìn
float scat(vec3 ro,vec3 rd,float t,vec3 c){vec3 q=ro-c;float b=dot(rd,q),h=sqrt(max(dot(q,q)-b*b,1e-5));return (atan((t+b)/h)-atan(b/h))/h;}
// người: cao 1.7, chân ở gốc, mặt hướng +z. trả (d, 1=áo 2=da/tóc 3=quần 4=giày)
vec3 hE=vec3(.27,1.1,-.02),hH=vec3(.27,.84,.06); float hW=0.; float hSit=0.;
vec2 human(vec3 p){
 float bd=length(p-vec3(0,.9,0))-1.15; if(bd>.6)return vec2(bd,1);
 vec3 q=vec3(abs(p.x),p.yz); float sw=hW*sign(p.x);
 float head=ell(p-vec3(0,1.585,.02),vec3(.078,.115,.096));
 float hair=ell(p-vec3(0,1.615,-.005),vec3(.092,.112,.108))+.004*sin(p.x*160.)*sin(p.y*30.+p.z*90.);
 hair=max(hair,-(p.y-1.53+(p.z)*.9)*.75);
 hair=smin(hair,ell(p-vec3(0,1.53,-.045),vec3(.066,.06,.058)),.03);
 float neck=cap(p,vec3(0,1.4,-.01),vec3(0,1.52,.0),.05);
 float ear=ell(q-vec3(.084,1.575,.0),vec3(.014,.032,.02));
 float sk=min(smin(head,neck,.03),ear);
 float t=cap2(q,vec3(.0,1.385,-.012),vec3(.165,1.355,-.01),.068,.062);
 t=smin(t,ell(p-vec3(0,1.2,0),vec3(.172,.26,.118)),.09);
 t=smin(t,ell(p-vec3(0,.97,0),vec3(.158,.17,.118)),.09);
 vec3 el=hE,ha=hH; el.z-=sw*.09; ha.z-=sw*.2;
 float arm=cap2(q,vec3(.19,1.345,-.01),el,.056,.045); arm=min(arm,cap2(q,el,ha,.045,.034));
 t=smin(t,arm,.035);
 t+=.0035*sin(p.y*42.+sin(p.x*13.)*2.)*ss(1.4,1.1,p.y);
 t=smin(t,cap(p,vec3(0,1.425,-.015),vec3(0,1.44,-.01),.058),.03);
 float hand=ell(q-ha-normalize(ha-el)*.055,vec3(.034,.05,.04));
 vec2 r=vec2(t,p.y<.95&&t<arm-.02?3:1); r=U(r,vec2(min(sk,hand),2)); r=U(r,vec2(hair,5));
 if(hSit<.5){
  vec3 k=vec3(.092,.5,.03+sw*.14),a=vec3(.094,.09,-.02+sw*.24);
  float l=cap2(q,vec3(.082,.92,0),k,.085,.06); l=smin(l,cap2(q,k,a,.06,.046),.03);
  r=U(r,vec2(l,3)); r=U(r,vec2(box(q-a-vec3(0,-.045,.05),vec3(.042,.042,.125),.035),4));
 }
 return r;}
float woodT(vec2 p){float g=vn(vec3(p.x*1.2,p.y*22.,3.));float r=vn(vec3(p.x*.5,p.y*5.+vn(vec3(p*1.3,1.))*2.5,8.));return g*.45+r*.55;}
