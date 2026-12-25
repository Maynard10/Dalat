#define HK .4
#define EPS .0025
#define TMIN .05
#define TMAX 30.
#define NSTEP 150
#define STEP .85
#define SHN 26
const vec3 SUN=normalize(vec3(-.55,.42,.75));
float lvl(){return .52+.1*sat(T/8.5);}
vec3 orbi(int i){float f=float(i);float a=T*(1.7+.35*f)+f*1.9;return vec3(-1.8+1.9*cos(a)*(1.-.1*f),1.35+.5*sin(a*1.3+f),5.6+1.5*sin(a));}
void camera(out vec3 ro,out vec3 ta,out float F,out float fo,out float ap){float k=T/8.5;ro=mix(vec3(1.5,1.35,-4.3),vec3(.9,1.25,-4.0),k);ta=vec3(-.75,.82,0);F=3.1;fo=4.45;ap=.085;}
float drip(vec3 p){float k=fract(T/1.05);float y=1.02-.0-k*k*1.6;float d=ell(p-vec3(0,max(y,lvl()),0),vec3(.022,.034,.022));return y<lvl()?1e3:d;}
vec2 map(vec3 p){vec2 r=vec2(p.y,1); float R=length(p.xz);
 r=U(r,vec2(cyl(p-vec3(0,lvl()*.5+.05,0),.33,lvl()*.5,.02),2));
 float ph=cyl(p-vec3(0,1.045,0),.56,.018,.012);
 vec3 q=p-vec3(0,1.33,0); ph=min(ph,cyl(q,.36+.02*q.y,.27,.02)); ph=min(ph,cyl(p-vec3(0,1.615,0),.4,.022,.018)); ph=min(ph,cyl(p-vec3(0,1.665,0),.05,.04,.02));
 vec3 h=p-vec3(.44,1.36,-.12); ph=min(ph,box(h,vec3(.09,.1,.02),.015));
 r=U(r,vec2(ph,3)); r=U(r,vec2(drip(p),4));
 r=U(r,vec2(cyl(p-vec3(0,.018,0),.62,.018,.015),5));
 // laptop phía sau
 vec3 l=p-vec3(-1.6,.08,5.6); r=U(r,vec2(box(l,vec3(1.7,.06,1.1),.04),6)); l=p-vec3(-1.6,1.25,6.9); l.yz*=rot(-.2); r=U(r,vec2(box(l,vec3(1.7,1.12,.04),.04),7));
 // giấy bay về chồng
 float pd=1e3; float st=.05+.045*floor(sat(T/7.)*12.); pd=box(p-vec3(1.75,st,4.2),vec3(.75,st,1.),.01);
 for(int i=0;i<7;i++){float f=float(i);float k=fract(T/2.4+f/7.);float e=k*k*(3.-2.*k);vec3 a=vec3(-3.2+2.*h11(f),1.2+1.6*h11(f+4.),6.+2.5*h11(f+9.)),b=vec3(1.75,st*2.+.04,4.2);vec3 c=mix(a,b,e);c.y+=sin(e*PI)*1.1;vec3 z=p-c;float w=(1.-e);z.xy*=rot(w*2.5*sin(f+T));z.yz*=rot(w*2.*cos(f*2.+T*1.3));z.y+=.12*w*z.x*z.x;pd=min(pd,box(z,vec3(.7,.012,.95),.01)*.75);}
 r=U(r,vec2(pd,8)); float o=1e3; for(int i=0;i<5;i++)o=min(o,length(p-orbi(i))-.06); if(gS<.5)r=U(r,vec2(o,40)); return r;}
vec3 bg(vec3 ro,vec3 rd){vec2 u=rd.xy/max(rd.z,.1);vec3 c=mix(vec3(.85,.46,.24),vec3(.42,.46,.52),ss(-.05,.6,u.y))*.75;
 for(int k=0;k<2;k++){float s=.12+.05*float(k);vec2 g=u/s+3.7*float(k)+vec2(.05*sin(T*.6),0);vec2 i=floor(g),f=fract(g)-.5;vec2 h=h22(i+9.*float(k));float d=length(f-(h-.5)*.4);c=mix(c,h.y>.5?vec3(.12,.2,.07):vec3(1.7,1.15,.55),ss(.42,.36,d)*step(.35,h.x)*.55);}
 float fr=ss(.03,.022,abs(u.x+.28))+ss(.03,.022,abs(u.x-.5));return mix(c,vec3(.06,.035,.02),sat(fr))*1.;}
Mt mat(vec3 p,vec3 n,float id){Mt m=Mt(vec3(.3),.6,.04,vec3(0));
 if(id<1.5){float w=woodT(p.zx*.28);m.alb=mix(vec3(.13,.06,.03),vec3(.34,.17,.08),w);m.ro=.45;}
 else if(id<2.5){float y=p.y+.012*sin(atan(p.z,p.x)*5.);m.alb=mix(vec3(.85,.72,.52),vec3(.06,.02,.008),ss(.17,.24,y));m.ro=.12;m.em=mix(vec3(.12,.08,.045),vec3(.035,.01,.002),ss(.17,.26,y));if(n.y>.7)m.alb=vec3(.12,.045,.015);}
 else if(id<3.5){m.alb=vec3(.6,.59,.58);m.ro=.26;m.f0=.75;} else if(id<4.5){m.alb=vec3(.1,.03,.01);m.ro=.1;m.em=vec3(.08,.03,.01);} else if(id<5.5){m.alb=vec3(.75,.72,.66);m.ro=.2;}
 else if(id<6.5){m.alb=vec3(.4);m.ro=.35;} else if(id<7.5){m.alb=vec3(.03);vec3 l=p-vec3(-1.6,1.25,6.9);if(p.z<6.95){float a=fract(p.y*5.+T*3.);m.em=vec3(.35,.6,.75)*(.5+step(.5,a)*step(h21(floor(vec2(p.x*3.,p.y*5.+T*3.))),.6)*1.5);}}
 else if(id<9.)m.alb=vec3(.8,.78,.73); else m.em=vec3(3.,5.,5.8)*2.; return m;}
float refl(vec3 p,vec3 n,float id,Mt m){return id<1.5?.3:(id>2.5&&id<3.5)?1.:(id>4.5&&id<5.5)?.8:0.;}
vec3 light(vec3 p,vec3 n,vec3 v,Mt m,float id){if(id>39.)return vec3(0);float a=ao(p,n,.4);
 vec3 c=dl(p,n,v,m,SUN,vec3(1.,.66,.38)*2.4,11.,9.); c+=pl(p,n,v,m,vec3(2.5,4.5,-4.),vec3(.7,.8,1.)*5.,0.);
 for(int i=0;i<3;i++)c+=pl(p,n,v,m,orbi(i),vec3(.5,.85,1.)*.5,0.);
 return c+m.alb*a*mix(vec3(.16,.1,.07),vec3(.2,.2,.23),n.y*.5+.5)*(m.f0>.5?.25:1.);}
vec3 vol(vec3 ro,vec3 rd,float t,vec3 c){
 // cốc thủy tinh: vỏ trụ, chỉ tính viền phản xạ
 vec2 o=ro.xz,d=rd.xz;float A=dot(d,d),B=dot(o,d),C=dot(o,o)-.39*.39,D=B*B-A*C;
 if(D>0.){D=sqrt(D);for(int s=0;s<2;s++){float tt=(-B+(s==0?-D:D))/A;vec3 p=ro+rd*tt;if(tt>0.&&tt<t+.08&&p.y>.03&&p.y<1.03){vec3 n=vec3(p.x,0,p.z)/.39;if(s==1)n=-n;float F=.04+.96*pow(1.-abs(dot(n,rd)),4.);vec3 r=reflect(rd,n);vec3 e=mix(vec3(.12,.07,.04),bg(p,normalize(vec3(r.x,r.y,abs(r.z)+.2))),.6);e+=vec3(8.,6.,4.)*pow(max(dot(r,SUN),0.),90.);e+=vec3(2.)*ss(.93,.97,dot(r,normalize(vec3(.5,.35,-.8))));c=c*(1.-F*.8)+e*F;}}}
 // hơi nước
 float s=0.;float j=rnd();for(int i=0;i<9;i++){float tt=3.6+(float(i)+j)/9.*2.;if(tt>t)break;vec3 p=ro+rd*tt;float y=p.y-1.6;if(y<0.||y>1.7)continue;vec2 q=p.xz-vec2(.12*sin(y*2.4+T*1.1),.1*cos(y*2.+T))*y;float w=.13+.2*y;s+=exp(-dot(q,q)/(w*w))*ss(.38,.75,fbm(vec3(p.x*3.4,p.y*1.8-T*1.1,p.z*3.4)))*ss(0.,.25,y)*ss(1.7,.4,y);}
 c+=vec3(1.,.82,.62)*s*.13;
 for(int i=0;i<5;i++)c+=vec3(.45,.85,1.)*scat(ro,rd,t,orbi(i))*.022; return c+vec3(1.,.6,.3)*.02;}
