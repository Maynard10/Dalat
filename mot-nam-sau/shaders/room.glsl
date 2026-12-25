#define HK .4
#define EPS .0008
#define TMIN .02
#define TMAX 9.
#define NSTEP 150
#define STEP .85
#define SHN 28
vec3 orb(){return vec3(.47+.02*sin(T*.9),1.12+.025*sin(T*1.5),.78+.02*cos(T*.7));}
void camera(out vec3 ro,out vec3 ta,out float F,out float fo,out float ap){float k=ss(0.,10.5,T);ro=mix(vec3(.62,1.36,-1.55),vec3(.46,1.29,-.95),k);ta=mix(vec3(.12,1.2,1.),vec3(.2,1.17,1.),k);F=2.3;fo=length(orb()-ro);ap=.016;}
vec2 map(vec3 p){
 vec2 r=vec2(p.y,1);
 float w=box(p-vec3(0,1.5,1.6),vec3(9,1.6,.1),0.); w=max(w,-box(p-vec3(.15,1.6,1.6),vec3(1.35,.68,.3),.01)); r=U(r,vec2(w,2));
 vec3 q=p-vec3(.15,1.6,1.56); float fr=min(box(q-vec3(.45,0,0),vec3(.018,.68,.025),.004),box(q+vec3(.45,0,0),vec3(.018,.68,.025),.004)); r=U(r,vec2(fr,3));
 vec3 c=p-vec3(-1.38,1.5,1.4); c.z+=.035*sin(c.x*42.+sin(c.y*2.)); r=U(r,vec2(box(c,vec3(.3,1.49,.03),.02)*.6,4));
 c=p-vec3(1.72,1.5,1.4); c.z+=.035*sin(c.x*42.+sin(c.y*2.)); r=U(r,vec2(box(c,vec3(.3,1.49,.03),.02)*.6,4));
 r=U(r,vec2(box(p-vec3(.1,.74,.95),vec3(1.15,.02,.4),.008),5));
 vec3 l=p-vec3(0,.767,.8); r=U(r,vec2(box(l,vec3(.17,.008,.12),.005),6));
 l=p-vec3(0,.775,.925); l.yz*=rot(-.28); r=U(r,vec2(box(l-vec3(0,.115,0),vec3(.17,.115,.005),.004),7));
 // sách, cốc, cây
 r=U(r,vec2(box(p-vec3(-.62,.785,.95),vec3(.13,.022,.09),.004),8));
 vec3 b=p-vec3(-.6,.825,.95); b.xz*=rot(.25); r=U(r,vec2(box(b,vec3(.12,.017,.085),.004),9));
 b=p-vec3(-.63,.858,.94); b.xz*=rot(-.18); r=U(r,vec2(box(b,vec3(.11,.015,.08),.004),10));
 b=p-vec3(.72,.81,.83); float mug=max(cyl(b,.04,.048,.006),-cyl(b-vec3(0,.02,0),.034,.05,.004)); vec3 h=b-vec3(.045,0,0); mug=min(mug,length(vec2(length(h.xy)-.026,h.z))-.006); r=U(r,vec2(mug,11));
 b=p-vec3(-.95,.82,1.12); r=U(r,vec2(cyl(b,.065,.065,.01),12));
 float lf=1e3; for(int i=0;i<7;i++){float a=float(i)*.9+.4;vec3 e=b-vec3(0,.05,0);e.xz*=rot(a);float s=.2+.12*h11(float(i)+3.);vec3 tip=vec3(s*.55,s*1.2,0);vec3 z=e-tip*.62;z.xy*=rot(-.45-.25*h11(float(i)));lf=min(lf,min(ell(z,vec3(.032,.1,.008)),cap(e,vec3(0),tip*.6,.003)));} r=U(r,vec2(lf*.7,13));
 // ghế + người
 b=p-vec3(-.02,.78,.03); b.z+=b.x*b.x*.5; r=U(r,vec2(box(b,vec3(.2,.24,.022),.02)*.9,14));
 hSit=1.; hE=vec3(.265,1.12,.12); hH=vec3(.15,1.14,.38); vec3 hp=p-vec3(-.02,-.36,.27); hp.yz*=rot(.05); vec2 hu=human(hp); r=U(r,vec2(hu.x,20.+hu.y));
 if(gS<.5)r=U(r,vec2(length(p-orb())-.026,40)); return r;}
vec3 cityb(vec2 u){vec3 c=mix(vec3(.035,.05,.085),vec3(.012,.02,.045),ss(-.1,.5,u.y));
 for(int k=0;k<3;k++){float s=.052+.02*float(k);vec2 g=u/s+float(k)*7.3;vec2 i=floor(g),f=fract(g)-.5;vec2 h=h22(i+float(k)*31.);float bh=.02+.34*h11(floor(i.x/3.)+float(k)*5.);
  if(i.y*s-float(k)*7.3*s<bh&&h.x>.66){float d=length(f-(h-.5)*.3);float ring=ss(.36,.33,d)*(.85+.2*ss(.25,.36,d));vec3 hc=h.y<.55?vec3(1.,.55,.22):h.y<.78?vec3(1.,.8,.55):h.y<.92?vec3(.3,.7,1.):vec3(1.,.15,.12);c+=hc*ring*.2*(.5+h.x)*(.8+.2*sin(T*2.+h.y*90.));}}
 return c;}
vec3 bg(vec3 ro,vec3 rd){vec3 g=ro+rd*((1.6-ro.z)/max(rd.z,.01)); vec2 u=vec2(rd.x+ro.x*.02,rd.y)/max(rd.z,.1);
 float hl=0.; for(int k=0;k<2;k++){float s=k==0?.05:.028;vec2 q=g.xy/s;q.y+=k==0?T*(.25+h11(floor(q.x))*.9):0.;vec2 i=floor(q),f=fract(q)-.5;vec2 h=h22(i+float(k)*17.);vec2 d=f-(h-.5)*.5;d.y*=.75;float rr=.12+.2*h.y;float m=ss(rr,rr*.7,length(d))*step(k==0?.8:.62,h21(i+3.3+float(k)));u-=d*m*(k==0?.6:.3);hl+=m*ss(.12,.0,length(d-vec2(-.05,.08)))*.14;}
 return cityb(u)+hl*vec3(.5,.65,.8);}
Mt mat(vec3 p,vec3 n,float id){Mt m=Mt(vec3(.3),.7,.04,vec3(0));
 if(id<1.5)m.alb=vec3(.08,.06,.05); else if(id<2.5)m.alb=vec3(.2,.21,.24); else if(id<3.5)m.alb=vec3(.05); else if(id<4.5){m.alb=vec3(.16,.2,.26);m.ro=.95;}
 else if(id<5.5){float w=woodT(p.xz*2.);m.alb=mix(vec3(.16,.08,.04),vec3(.36,.2,.1),w);m.ro=.42;}
 else if(id<6.5){m.alb=vec3(.35);m.ro=.35;}
 else if(id<7.5){m.alb=vec3(.03);m.ro=.3;vec3 l=p-vec3(0,.775,.925);l.yz*=rot(-.28);vec2 u=vec2(l.x/.16,(l.y-.115)/.105);if(l.z<-.003&&abs(u.x)<1.&&abs(u.y)<1.){float ln=floor((u.y+1.)*9.);float on=step(fract((u.y+1.)*9.),.45)*step(.25,fract((u.y+1.)*9.)+.2);float sd=mod(floor(ln/3.),2.);float len=.35+.55*h11(ln+2.);float x=sd<.5?u.x+.9:.9-u.x;float shw=step(ln*-.6+9.5,T*1.6+3.);m.em=vec3(.09,.13,.2)*1.3+on*step(x,len*1.5)*step(0.,x)*(sd<.5?vec3(.8,.9,1.):vec3(1.,.72,.4))*1.7*shw;}}
 else if(id<8.5)m.alb=vec3(.35,.09,.07); else if(id<9.5)m.alb=vec3(.12,.2,.28); else if(id<10.5)m.alb=vec3(.5,.42,.28); else if(id<11.5){m.alb=vec3(.55,.5,.44);m.ro=.25;}
 else if(id<12.5)m.alb=vec3(.4,.18,.1); else if(id<13.5){m.alb=vec3(.06,.17,.07);m.ro=.5;} else if(id<14.5){m.alb=vec3(.05,.05,.06);m.ro=.6;}
 else if(id<21.5){m.alb=vec3(.17,.2,.27)*(.85+.3*vn(p*90.));m.ro=.95;} else if(id<22.5){m.alb=vec3(.5,.3,.2);m.ro=.5;} else if(id<26.){m.alb=vec3(.022,.018,.016);m.ro=.38;}
 else {m.em=vec3(3.2,4.6,5.2)*2.4;} return m;}
float refl(vec3 p,vec3 n,float id,Mt m){return (id>4.5&&id<6.5&&n.y>.5)||id==11.?1.:0.;}
vec3 light(vec3 p,vec3 n,vec3 v,Mt m,float id){if(id>39.)return vec3(0);float a=ao(p,n,.12);
 vec3 c=pl(p,n,v,m,orb(),vec3(.55,.85,1.)*.42,14.);
 c+=pl(p,n,v,m,vec3(0,.93,.78),vec3(.6,.8,1.)*.1,6.);
 c+=pl(p,n,v,m,vec3(.2,1.9,1.35),vec3(.3,.45,.8)*.5,3.);
 c+=pl(p,n,v,m,vec3(-2.1,1.9,-.6),vec3(1.,.48,.18)*1.5,5.);
 return c+m.alb*a*vec3(.022,.028,.045);}
vec3 vol(vec3 ro,vec3 rd,float t,vec3 c){vec3 o=orb();c+=vec3(.5,.85,1.)*scat(ro,rd,t,o)*.011;c+=vec3(1.,.5,.2)*scat(ro,rd,t,vec3(-2.1,1.9,-.6))*.006;return c;}
