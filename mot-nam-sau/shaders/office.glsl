#define HK .4
#define EPS .002
#define TMIN .05
#define TMAX 40.
#define NSTEP 170
#define STEP .9
#define SHN 16
#define DZ 2.7
float on(float r){float k=10.-r;float t0=2.1+k*.36;if(T<t0)return 1.;float d=T-t0;return d<.09?.15:d<.15?.8:0.;}  // hàng r tắt: từ xa về gần
void camera(out vec3 ro,out vec3 ta,out float F,out float fo,out float ap){float k=T/8.;ro=mix(vec3(.45,1.32,-3.1),vec3(.3,1.36,-2.5),k);ta=vec3(0,1.3,8.);F=2.15;fo=mix(4.7,4.1,k);ap=.018;}
vec2 map(vec3 p){vec2 r=vec2(p.y,1);r=U(r,vec2(2.9-p.y,2));r=U(r,vec2(7.6-p.x,3));r=U(r,vec2(p.x+7.6,4));r=U(r,vec2(29.-p.z,3));
 float iz=clamp(floor(p.z/DZ+.5),0.,9.);vec3 q=vec3(abs(p.x)-1.15,p.y,p.z-iz*DZ);float ix=clamp(floor(q.x/2.1),0.,2.);q.x-=(ix+.5)*2.1-.12;
 r=U(r,vec2(box(q-vec3(0,.73,0),vec3(.82,.02,.4),.01),5));r=U(r,vec2(box(vec3(abs(q.x)-.76,q.y-.36,q.z),vec3(.02,.36,.36),.01),6));
 r=U(r,vec2(box(q-vec3(0,1.12,.12),vec3(.34,.2,.015),.01),7));r=U(r,vec2(min(box(q-vec3(0,.85,.14),vec3(.03,.1,.015),.005),box(q-vec3(0,.76,.12),vec3(.13,.008,.09),.005)),6));
 vec3 c=q-vec3(.12*sin(iz*3.+ix),0,-.62);c.xz*=rot(.5*sin(iz*5.+ix*3.));r=U(r,vec2(min(box(c-vec3(0,.86,-.2),vec3(.21,.27,.025),.03),min(box(c-vec3(0,.47,0),vec3(.23,.035,.22),.03),min(cyl(c-vec3(0,.25,0),.025,.2,.0),cyl(c-vec3(0,.04,0),.24,.015,.0)))),6));
 vec2 e=vec2(1.05-abs(q.x+.12),DZ*.5-abs(q.z)); if(p.z<9.5*DZ&&abs(p.x)>1.15&&r.y>4.5||p.y<1.6)r.x=min(r.x,max(min(e.x,e.y),0.)+.09);
 // người ôm thùng, đi ra lối giữa
 hE=vec3(.265,1.1,.06);hH=vec3(.2,1.04,.32);hW=.0;vec3 h=p-vec3(-.12,0,1.55);vec2 hu=human(h);r=U(r,vec2(hu.x,20.+hu.y));
 r=U(r,vec2(box(h-vec3(0,1.1,.36),vec3(.235,.14,.16),.006),8));
 return r;}
vec3 bg(vec3 ro,vec3 rd){return vec3(0);}
Mt mat(vec3 p,vec3 n,float id){Mt m=Mt(vec3(.5),.7,.04,vec3(0));
 if(id<1.5){vec2 g=abs(fract(p.xz/1.2)-.5);m.alb=vec3(.2,.21,.22)*(1.-.35*ss(.49,.498,max(g.x,g.y)));m.ro=.3;}
 else if(id<2.5){m.alb=vec3(.55);float r=floor(p.z/DZ+.5);vec2 q=vec2(mod(p.x+1.2,2.4)-1.2,p.z-r*DZ);if(abs(q.x)<.62&&abs(q.y)<.16&&r>=0.&&r<=10.)m.em=vec3(.9,1.,1.02)*4.2*on(r);}
 else if(id<3.5)m.alb=vec3(.42,.44,.46); else if(id<4.5){m.alb=vec3(.02);m.ro=.2;float mu=ss(.04,.03,abs(mod(p.z,1.8)-.9));vec2 g=vec2(p.z*1.4,p.y*2.6);vec2 i=floor(g);if(p.y>.5)m.em=mix(vec3(.05,.08,.16)+vec3(1.,.6,.3)*step(.78,h21(i))*ss(.4,.2,length(fract(g)-.5))*.7,vec3(.01),mu);}
 else if(id<5.5)m.alb=vec3(.5,.46,.4); else if(id<6.5){m.alb=vec3(.07);m.ro=.5;} else if(id<7.5){m.alb=vec3(.02);m.ro=.25;if(n.z<-.5){float iz=floor(p.z/DZ+.5);vec2 g=vec2(p.x*9.,p.y*30.+T*2.*(1.+h11(iz)));m.em=vec3(.12,.3,.38)*.7+vec3(.4,.85,1.)*step(.5,fract(g.y))*step(h21(floor(g)),.5)*.9;}}
 else if(id<9.){m.alb=vec3(.42,.28,.16);} else if(id<21.5){m.alb=vec3(.42,.45,.5);m.ro=.9;} else if(id<22.5)m.alb=vec3(.5,.3,.2); else if(id<23.5)m.alb=vec3(.06,.07,.1); else if(id<24.5)m.alb=vec3(.04); else {m.alb=vec3(.02);m.ro=.4;}
 return m;}
float refl(vec3 p,vec3 n,float id,Mt m){return id<1.5?1.:0.;}
vec3 light(vec3 p,vec3 n,vec3 v,Mt m,float id){float a=ao(p,n,.3);vec3 c=vec3(0);float r0=floor(p.z/DZ+.5);
 for(float k=-1.;k<=1.;k++){float r=r0+k;if(r<0.||r>10.)continue;float o=on(r);if(o<=0.)continue;float x0=floor((p.x+1.2)/2.4)*2.4;for(float j=-1.;j<=1.;j++)c+=pl(p,n,v,m,vec3(x0+j*2.4,2.8,r*DZ),vec3(.92,1.,1.03)*1.7*o,(k==0.&&j==0.)?5.:0.);}
 float tot=0.;for(float r=0.;r<=10.;r++)tot+=on(r)/11.;c+=m.alb*a*(vec3(.13,.14,.145)*tot+vec3(.010,.016,.03));
 // màn hình + đốm sáng AI trên bàn
 vec3 q=vec3(abs(p.x)-1.15,p.y,p.z-clamp(r0,0.,9.)*DZ);float ix=clamp(floor(q.x/2.1),0.,2.);vec3 lp=vec3(sign(p.x)*(1.15+(ix+.5)*2.1-.12),1.45,clamp(r0,0.,9.)*DZ-.1);c+=pl(p,n,v,m,lp,vec3(.35,.8,1.)*.12,0.);
 c+=dl(p,n,v,m,normalize(vec3(-.9,.25,-.1)),vec3(.1,.16,.32)*.35,0.,1.);
 c+=pl(p,n,v,m,vec3(0,1.9,9.),vec3(.4,.8,1.)*1.6,6.);return c;}
vec3 vol(vec3 ro,vec3 rd,float t,vec3 c){float dk=ss(3.,6.5,T);for(int i=0;i<10;i++)for(int j=0;j<4;j++){float s=j<2?-1.:1.;float x=s*(1.15+(float(j%2)+.5)*2.1-.12);vec3 o=vec3(x,1.47+.03*sin(T*1.6+float(i*3+j)),float(i)*DZ-.1);vec3 q=o-ro;float tc=dot(q,rd);if(tc<.1)continue;float vis=ss(-.05,.1,t-tc);if(vis<=0.)continue;float d=length(q-rd*tc);c+=vec3(.4,.85,1.)*vis*(5.*exp(-d*d/.0011)+.0025/(d*d+.004));}
 float hz=1.-exp(-t*.012);return c+hz*mix(vec3(.12,.13,.14),vec3(.012,.03,.045),dk);}
