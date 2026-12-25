#define HK .03
#define EPS .02
#define TMIN .5
#define TMAX 900.
#define NSTEP 220
#define STEP 1.
#define SHN 10
#define CELL 44.
void camera(out vec3 ro,out vec3 ta,out float F,out float fo,out float ap){float z=T*17.;ro=vec3(3.*sin(T*.3),112.-T*4.4,z);ta=ro+vec3(.1*sin(T*.35+.4),-.30+.012*T,1.);F=1.9;fo=200.;ap=.0;}
float hgt(vec2 i){float h=h21(i+3.7);float H=20.+48.*h*h+44.*step(.86,h21(i*1.7+9.));if(abs(i.x+.5)<1.)H=min(H,58.);return H;}
vec2 map(vec3 p){vec2 i=floor(p.xz/CELL);vec2 q=p.xz-(i+.5)*CELL;float H=hgt(i);vec2 h=h22(i);vec2 b=vec2(12.+3.*h.x,12.+3.*h.y);
 float d=box(vec3(q.x,p.y-H*.5,q.y),vec3(b.x,H*.5,b.y),.4); d=min(d,box(vec3(q.x,p.y-H*.5-5.,q.y),vec3(b.x*.62,H*.5+4.,b.y*.6),.3)); d=min(d,length(q-b*.3)+max(p.y-H-22.*h.x-6.,0.)-.18);
 // tháp phía xa
 vec3 t=p-vec3(66,0,560);float tw=1e9;float k=floor(clamp(t.y/42.,0.,6.));tw=max(box(vec3(t.x,t.y-150.,t.z),vec3(24.-k*3.,150.,24.-k*3.),.5),-1e9);tw=min(tw,cap(t,vec3(0,300,0),vec3(0,350,0),1.));tw*=.8;
 vec2 r=vec2(d,2); vec2 e=CELL*.5-abs(q); float lim=min(e.x,e.y)+1.2; if(d>lim)r.x=lim; r=U(r,vec2(tw,3)); return U(r,vec2(p.y,1));}
vec3 orbi(int i,vec3 ro){float f=float(i);float zz=h11(f*3.1)*420.;float sp=(h11(f+7.)<.5?-1.:1.)*(26.+22.*h11(f*1.3));float lane=floor(h11(f*5.7)*3.)-1.;
 if(i%4==3){float x=mod(h11(f*9.1)*500.+T*sp,500.)-250.;return vec3(x,42.+20.*h11(f*2.),ceil(ro.z/CELL)*CELL+CELL*(1.+floor(h11(f*4.)*6.)));}
 float z=mod(zz+T*sp-ro.z,420.)+ro.z+12.;return vec3(lane*CELL+(sp>0.?3.:-3.)+2.*sin(z*.05+f),22.+50.*h11(f*2.3)+2.*sin(T+f),z);}
vec3 bg(vec3 ro,vec3 rd){float y=max(rd.y,0.);return mix(vec3(.16,.1,.16),vec3(.008,.016,.045),ss(0.,.28,y))+vec3(.28,.11,.06)*exp(-y*16.);}
Mt mat(vec3 p,vec3 n,float id){Mt m=Mt(vec3(.05,.06,.08),.4,.06,vec3(0));
 if(id<1.5){m.alb=vec3(.03);vec2 q=mod(p.xz+CELL*.5,CELL)-CELL*.5;vec2 a=abs(q);
  if(a.x<6.){float s=sign(q.x);float l=ss(.9,.3,abs(a.x-3.));float z=p.z*.09-s*T*2.2;float c=step(.62,h11(floor(z)+s*7.+floor(p.x/CELL+.5)*13.))*ss(.5,.1,abs(fract(z)-.5));m.em+=(s>0.?vec3(1.,.12,.05):vec3(1.,.8,.5))*l*c*5.;}
  if(a.y<6.){float s=sign(q.y);float l=ss(.9,.3,abs(a.y-3.));float z=p.x*.09+s*T*2.;float c=step(.6,h11(floor(z)+s*5.+floor(p.z/CELL+.5)*17.))*ss(.5,.1,abs(fract(z)-.5));m.em+=(s>0.?vec3(1.,.12,.05):vec3(1.,.8,.5))*l*c*5.;}
  m.em+=vec3(.5,.24,.1)*.35*exp(-min(a.x,a.y)*.12);}
 else {vec2 i=floor(p.xz/CELL);float u=abs(n.x)>.5?p.z:p.x;vec2 g=vec2(u/1.7,p.y/2.7);vec2 c=floor(g),f=fract(g);float h=h21(c+i*17.+n.xz*5.);float br=h21(i+1.);
  if(abs(n.y)<.5){float w=step(.93,max(abs(n.x),abs(n.z)))*step(.14,f.x)*step(f.x,.86)*step(.25,f.y)*step(f.y,.85);float tk=floor(T*1.5+h*20.);float on=step(id>2.5?.25:.56-.14*br,h21(c*1.3+i+floor(tk*.12)));vec3 hc=mix(vec3(1.,.6,.28),vec3(.45,.78,1.),step(.62,fract(br*7.3+h*.3)));if(id>2.5)hc=vec3(.5,.85,1.);m.em=hc*w*on*(.35+1.2*h*h)*1.1;
   float edge=0.; if(br>.72)edge=ss(.5,.1,abs(mod(p.y,26.)-13.));m.em+=vec3(.2,.8,1.)*edge*.9;}
  else m.em=vec3(1.,.1,.05)*step(.93,h)*.6;} return m;}
float refl(vec3 p,vec3 n,float id,Mt m){return 0.;}
vec3 light(vec3 p,vec3 n,vec3 v,Mt m,float id){float a=.3+.7*sat(p.y/40.);return m.alb*(vec3(.1,.14,.26)*(.6+.5*n.y)*a+vec3(.9,.45,.2)*.5*exp(-p.y*.06));}
vec3 vol(vec3 ro,vec3 rd,float t,vec3 c){float f=1.-exp(-t*.0034);float hy=ro.y+rd.y*min(t,400.)*.6;vec3 fc=mix(vec3(.24,.12,.12),vec3(.05,.07,.14),ss(0.,110.,hy));c=mix(c,fc,f);
 for(int i=0;i<52;i++){vec3 o=orbi(i,ro);vec3 q=o-ro;float tc=dot(q,rd);if(tc<2.)continue;float vis=ss(-1.,3.,t-tc);if(vis<=0.)continue;float d=length(q-rd*tc);float s=.38+tc*.0016;c+=vec3(.4,.85,1.)*vis*(9.*exp(-d*d/(s*s))+.35/(1.+d*d*.35))*exp(-tc*.0035);}
 return c;}
