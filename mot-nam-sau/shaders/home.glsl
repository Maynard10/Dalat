#define HK .4
#define EPS .006
#define TMIN .3
#define TMAX 160.
#define NSTEP 230
#define STEP .8
#define SHN 22
#define HZ 27.
float wz(){return 4.2+T*.98;}
vec3 fig(){return vec3(.25,.03+.012*abs(sin(T*5.4)),wz());}
vec3 orb(){float z=min(wz()+.1,10.3);return vec3(-1.0+.04*sin(T),1.95+.05*sin(T*1.6),z);}
float orbI(){return mix(1.,.25,ss(6.,8.8,T));}
void camera(out vec3 ro,out vec3 ta,out float F,out float fo,out float ap){float k=T/9.;ro=mix(vec3(-.7,1.55,-1.6),vec3(-.5,1.75,.9),k);ta=vec3(1.0,2.35,HZ);F=2.45;fo=wz()-ro.z;ap=.014;}
float palm(vec3 p,float H,float s){vec3 b=p;b.x-=.012*s*b.y*b.y;float d=max(length(b.xz)-.13+.004*b.y,b.y-H);d=max(d,-b.y);vec3 q=b-vec3(0,H,0);float R=length(q);if(R>4.5)return min(d,R-3.6);float a=atan(q.z,q.x)+s;float n=11.;float c=floor(a/(2.*PI)*n+.5);float da=a-c*2.*PI/n;float r=length(q.xz);vec3 l=vec3(r*cos(da),q.y,r*sin(da));float dr=.75+.5*h11(c+s*7.);float y=.55*l.x*dr-.24*dr*l.x*l.x;y+=.03*sin(T*1.2+c);float wd=.36*ss(0.,.5,l.x)*ss(3.4,1.4,l.x);float st=abs(fract(l.x*7.)-.5)*.05;float f=max(abs(l.y-y+abs(l.z)*.7)-.02,max(abs(l.z)-wd+st*2.,l.x-3.2));return min(d,f*.5);}
vec2 map(vec3 p){float path=abs(p.x-.2)-1.05+.12*sin(p.z*1.7);float gr=ss(0.,.35,path);
 float hf=.34*gr*ss(24.,20.5,p.z);float g=p.y-hf*(.55+.45*vn(vec3(p.x*9.,p.z*7.,T*.7))*1.)-.10*gr*vn(vec3(p.x*30.,p.z*30.,0))-.02*vn(vec3(p.xz*6.,1.));vec2 r=vec2(g*.55,1);
 vec3 h=p-vec3(1.6,0,HZ+3.);float hb=length(h)-9.;if(hb>2.)r=U(r,vec2(hb,2));else{
  float b=box(h-vec3(0,1.45,0),vec3(4.6,1.45,2.6),.02);b=max(b,-box(h-vec3(-1.1,1.1,-2.6),vec3(.72,1.12,.5),.0));b=max(b,-box(h-vec3(2.2,1.45,-2.6),vec3(.72,.6,.5),0.));r=U(r,vec2(b,2));
  vec3 q=h-vec3(0,2.75,-.5);float sl=abs(q.z);float ro=(q.y+sl*.52-1.95)*.88+.03*sin(q.x*19.)*.5-.02*abs(sin(q.z*9.));ro=max(abs(ro)-.09,max(abs(q.x)-5.2,sl-4.));r=U(r,vec2(ro*.8,3));
  float gb=max(max(abs(abs(h.x)-4.5)-.08,(h.y-2.6)+(abs(h.z+.5))*.52-1.6),2.6-h.y);r=U(r,vec2(gb,2));
  vec3 c=h-vec3(0,1.3,-4.1);c.x=abs(abs(c.x)-2.6)-1.5;r=U(r,vec2(box(c,vec3(.07,1.35,.07),.02),4));r=U(r,vec2(box(h-vec3(0,.1,-3.2),vec3(4.9,.13,1.3),.03),5));
  r=U(r,vec2(box(h-vec3(2.2,1.45,-2.55),vec3(.03,.6,.03),0.),4));r=U(r,vec2(box(h-vec3(2.2,1.45,-2.55),vec3(.72,.03,.03),0.),4));r=U(r,vec2(box(h-vec3(0,1.4,-1.9),vec3(4.4,1.4,.04),0.),6));
  // mẹ đứng ở cửa
  hE=vec3(.262,1.1,.0);hH=vec3(.12,1.0,.17);hW=0.;vec3 m=h-vec3(-.95,.2,-3.);m.xz=-m.xz;m/=.92;vec2 hu=human(m);r=U(r,vec2(hu.x*.92,30.+hu.y));}
 // cổng
 vec3 c=p-vec3(.2,0,11.);c.x=abs(c.x)-1.55;r=U(r,vec2(min(box(c-vec3(0,.85,0),vec3(.17,.85,.17),.02),box(c-vec3(0,1.75,0),vec3(.22,.06,.22),.02)),5));
 vec3 w=p-vec3(.2,0,11.);w.x=abs(w.x)-6.6;r=U(r,vec2(box(w-vec3(0,.35,0),vec3(4.9,.42,.09),.02),5));
 r=U(r,vec2(palm(p-vec3(-5.6,0,23.),7.6,.6),7));r=U(r,vec2(palm(p-vec3(-8.2,0,29.),9.2,-.5),7));r=U(r,vec2(palm(p-vec3(9.6,0,25.),8.3,-.8),7));
 float bd=ell(p-vec3(-9,1,36),vec3(7,3.6,3))*.8;bd=min(bd,ell(p-vec3(12,1,38),vec3(8,4.6,3))*.8);if(bd<1.5)bd+=.7*fbm(p*1.6)-.3;r=U(r,vec2(bd*.6,8));
 hE=vec3(.262,1.1,-.02);hH=vec3(.25,.86,.06);hW=sin(T*5.4);vec3 f=p-fig();vec2 hu=human(f);r=U(r,vec2(hu.x,20.+hu.y));vec3 bp=f-vec3(0,1.2,-.19);r=U(r,vec2(box(bp,vec3(.14,.2,.075),.06),9));hW=0.;
 if(gS<.5)r=U(r,vec2(length(p-orb())-.05,40));return r;}
vec3 bg(vec3 ro,vec3 rd){float y=max(rd.y,0.);vec3 c=mix(vec3(.30,.20,.22),vec3(.035,.075,.18),ss(0.,.2,y));c=mix(c,vec3(.010,.022,.075),ss(.15,.6,y));float cl=ss(.45,.8,fbm(vec3(rd.xz/(rd.y+.12)*.8,3.+T*.01)));c=mix(c,c*.6+vec3(.05,.035,.05),cl*.7);
 vec2 u=rd.xy/rd.z*95.;vec2 i=floor(u);vec2 h=h22(i);float d=length(fract(u)-.2-.6*h);c+=vec3(.8,.9,1.)*step(.9,h21(i+5.))*ss(.16,.0,d)*(.5+.5*sin(T*3.*h.x+h.y*9.))*ss(.06,.3,y)*(1.-cl)*.9;return c;}
Mt mat(vec3 p,vec3 n,float id){Mt m=Mt(vec3(.3),.8,.04,vec3(0));
 if(id<1.5){float path=abs(p.x-.2)-1.05+.12*sin(p.z*1.7);m.alb=mix(vec3(.2,.15,.11)*(.7+.6*vn(p*9.)),vec3(.06,.13,.035)*(.5+vn(vec3(p.x*25.,1,p.z*18.))),ss(-.05,.2,path));if(p.z>23.)m.alb=vec3(.25,.2,.16);m.ro=.9;}
 else if(id<2.5)m.alb=vec3(.62,.5,.3);else if(id<3.5)m.alb=vec3(.32,.1,.06)*(.7+.6*vn(vec3(floor(p.x*3.),floor(p.z*4.),1.)));else if(id<4.5)m.alb=vec3(.12,.07,.04);else if(id<5.5)m.alb=vec3(.3,.27,.24);else if(id<6.5){m.alb=vec3(.8,.6,.35);m.em=vec3(1.,.58,.22)*(1.5+.5*sin(p.x*2.)*.3);}
 else if(id<8.5){m.alb=vec3(.035,.07,.035);}else if(id<10.)m.alb=vec3(.1,.13,.16);else if(id<21.5){m.alb=vec3(.17,.2,.27);m.ro=.9;}else if(id<22.5)m.alb=vec3(.5,.3,.2);else if(id<23.5)m.alb=vec3(.05,.055,.08);else if(id<26.)m.alb=vec3(.02);else if(id<31.5)m.alb=vec3(.4,.14,.16);else if(id<32.5)m.alb=vec3(.5,.32,.22);else if(id<34.)m.alb=vec3(.07,.05,.06);else if(id<36.)m.alb=vec3(.06);else m.em=vec3(3.,4.8,5.4)*2.*orbI();return m;}
float refl(vec3 p,vec3 n,float id,Mt m){return 0.;}
vec3 light(vec3 p,vec3 n,vec3 v,Mt m,float id){if(id>39.)return vec3(0);float a=ao(p,n,.4);vec3 c=m.alb*a*mix(vec3(.07,.06,.07),vec3(.12,.17,.32),.5+.5*n.y);
 c+=pl(p,n,v,m,vec3(.5,2.35,HZ-.5),vec3(1.,.5,.18)*15.,9.);c+=pl(p,n,v,m,vec3(.5,1.2,HZ+.3),vec3(1.,.5,.18)*9.,0.)*step(p.z,HZ+.4);c+=pl(p,n,v,m,orb(),vec3(.5,.85,1.)*.55*orbI(),0.);
 c+=pow(1.-max(dot(n,v),0.),3.)*(id>19.&&id<26.||id>8.5&&id<10.?1.:0.)*vec3(.5,.28,.14)*.55*sat(n.z+.5);return c;}
vec3 vol(vec3 ro,vec3 rd,float t,vec3 c){float f=1.-exp(-t*.008);c=mix(c,vec3(.13,.12,.18),f*step(t,TMAX-1.)*.9);c+=vec3(1.,.5,.18)*scat(ro,rd,t,vec3(.5,2.35,HZ-.5))*.16;c+=vec3(.45,.85,1.)*scat(ro,rd,t,orb())*.035*orbI();
 for(int i=0;i<22;i++){float g=float(i);vec3 o=vec3((h11(g)-.5)*13.,.5+1.1*h11(g+20.),5.+15.*h11(g+40.));o+=.5*sin(T*.5*vec3(1,1.4,.8)+g*vec3(3,5,7));vec3 q=o-ro;float tc=dot(q,rd);if(tc<.5||tc>t)continue;float d=length(q-rd*tc);c+=vec3(.85,1.,.3)*2.*exp(-d*d/.0007)*pow(.5+.5*sin(T*1.6+g*4.),3.);}return c;}
