#define HK .4
#define EPS .0025
#define TMIN .1
#define TMAX 40.
#define NSTEP 170
#define STEP .8
#define SHN 30
const vec3 LP=vec3(.6,6.2,1.2);
vec3 orb(){return vec3(-3.4,1.75+.05*sin(T*1.3),11.);}
void camera(out vec3 ro,out vec3 ta,out float F,out float fo,out float ap){float k=ss(-1.,9.,T);ro=mix(vec3(.9,3.2,-5.9),vec3(.35,2.45,-4.9),k);ta=mix(vec3(-.1,.45,.4),vec3(-.05,.5,.1),k);F=2.35;fo=mix(5.6,4.4,k);ap=.055;}
float bowl(vec3 p,float R,float H){float y=p.y;float r=length(p.xz);float prof=R*sqrt(sat(y/H*.93+.07));float d=max(abs(r-prof)*.62-.018,max(y-H,-y));d=min(d,cyl(p-vec3(0,.0,0),R*.4,.05,.01));return d-.008;}
vec2 bowlR(vec3 p,float R,float H){vec2 r=vec2(bowl(p,R,H),2);vec3 q=p-vec3(0,H*.72,0);float d=ell(q,vec3(R*.86,.27,R*.86));if(d<.12){float gr=0.;for(int k=0;k<2;k++){vec3 z=q;z.xz*=rot(.7+float(k)*1.3);z*=11.+4.*float(k);vec3 i=floor(z),f=fract(z)-.5;vec3 o=vec3(h31(i),h31(i+7.),h31(i+13.))-.5;f-=o*.45;f.xz*=rot(o.x*6.);gr=max(gr,ss(.42,.08,length(f*vec3(1.5,1.,.7))));}d-=.02*gr+.05*vn(q*5.);}d=max(d,H*.8-p.y);return U(r,vec2(d*.7,3));}
vec2 map(vec3 p){vec2 r=vec2(p.y+.006*sin(p.x*38.),1);float R=length(p.xz);
 float tr=cyl(p-vec3(0,.09,0),2.75,.04,.03);tr=min(tr,length(vec2(R-2.75,p.y-.17))-.07);r=U(r,vec2(tr,4));
 if(p.y<2.2&&R<3.6){r=U(r,bowlR(p-vec3(-1.25,.13,-1.35),.6,.55));r=U(r,bowlR(p-vec3(1.0,.13,-1.3),.6,.55));
  vec3 c=p-vec3(-.38,.2,-1.75);c.xz*=rot(.35);r=U(r,vec2(min(cap(c,vec3(-.05,0,-.75),vec3(0,0,.9),.028),cap(c,vec3(.07,0,-.75),vec3(.08,0,.9),.028)),5));
  c=p-vec3(1.83,.2,-1.0);c.xz*=rot(-.2);r=U(r,vec2(min(cap(c,vec3(-.05,0,-.75),vec3(0,0,.9),.028),cap(c,vec3(.07,0,-.75),vec3(.08,0,.9),.028)),5));
  // canh
  vec3 s=p-vec3(-1.05,.13,.85);r=U(r,vec2(bowl(s,.98,.72),2));r=U(r,vec2(cyl(s-vec3(0,.5,0),.86,.04,.0),6));float lv=1e3;for(int i=0;i<9;i++){float f=float(i);vec3 z=s-vec3(.62*sin(f*2.4)*h11(f+1.),.555,.62*cos(f*2.4)*h11(f+1.));z.xz*=rot(f);lv=min(lv,ell(z,vec3(.2,.035,.09)));}r=U(r,vec2(lv,7));
  // cá kho
  s=p-vec3(1.15,.16,.75);float pt=max(abs(s.y-.03-.13*dot(s.xz,s.xz)*.8)-.025,length(s.xz)-.98)*.8;r=U(r,vec2(pt,2));float fi=1e3;for(int i=0;i<3;i++){vec3 z=s-vec3(-.42+.42*float(i),.17,.05*sin(float(i)*3.));z.xz*=rot(.25+.2*float(i));z.y+=.25*z.z*z.z;fi=min(fi,box(z,vec3(.17,.1,.42),.09));}fi+=.02*vn(p*14.);r=U(r,vec2(fi*.8,8));
  // nước mắm
  s=p-vec3(.02,.13,-.35);r=U(r,vec2(bowl(s,.33,.22),2));r=U(r,vec2(cyl(s-vec3(0,.15,0),.27,.02,0.),9));float ch=1e3;for(int i=0;i<4;i++){float f=float(i);vec3 z=s-vec3(.15*sin(f*2.),.18,.15*cos(f*2.));ch=min(ch,length(vec2(length(z.xz)-.035,z.y))-.014);}r=U(r,vec2(ch,10));}
 // cửa phía sau
 float w=box(p-vec3(0,5,9.),vec3(20,8,.2),0.);w=max(w,-box(p-vec3(-3.2,3,9.),vec3(1.9,3.6,1.),0.));r=U(r,vec2(w,11));
 if(gS<.5)r=U(r,vec2(length(p-orb())-.1,40));return r;}
vec3 bg(vec3 ro,vec3 rd){return vec3(.02,.04,.1)+vec3(.05,.04,.05)*exp(-abs(rd.y)*6.);}
Mt mat(vec3 p,vec3 n,float id){Mt m=Mt(vec3(.4),.6,.04,vec3(0));
 if(id<1.5){float st=.8+.2*sin(p.x*38.);m.alb=vec3(.56,.4,.2)*st;float b=ss(.22,.18,abs(abs(p.z+.2)-3.6));m.alb=mix(m.alb,vec3(.42,.07,.05),b);m.ro=.7;}
 else if(id<2.5){m.alb=vec3(.78,.76,.7);m.ro=.18;float y=p.y;float b=ss(.02,.012,abs(y-.56))+ss(.012,.006,abs(y-.51));vec2 c=p.x<0.?vec2(-1.25,-1.35):vec2(1.0,-1.3);if(length(p.xz-c)<.75){float a=atan(p.z-c.y,p.x-c.x);b+=ss(.05,.03,length(vec2(fract(a*2.55)-.5,(y-.38)*3.2))-.13);m.alb=mix(m.alb,vec3(.07,.14,.42),sat(b)*.85);}}
 else if(id<3.5){m.alb=vec3(.86,.83,.76)*(.9+.15*vn(p*30.));m.ro=.55;m.em=vec3(.03,.026,.02);}
 else if(id<4.5){m.alb=vec3(.72,.7,.66);m.f0=.7;m.ro=.36+.05*vn(p*vec3(30.,1.,30.));}
 else if(id<5.5)m.alb=vec3(.3,.13,.05);else if(id<6.5){m.alb=vec3(.3,.33,.1);m.ro=.06;}else if(id<7.5)m.alb=vec3(.07,.24,.04);else if(id<8.5){m.alb=mix(vec3(.3,.1,.03),vec3(.12,.035,.012),vn(p*9.));m.ro=.22;}
 else if(id<9.5){m.alb=vec3(.4,.14,.02);m.ro=.05;}else if(id<10.5)m.alb=vec3(.7,.04,.02);else if(id<12.)m.alb=vec3(.34,.27,.17);else m.em=vec3(3.,4.8,5.5)*1.;return m;}
float refl(vec3 p,vec3 n,float id,Mt m){return (id>1.5&&id<2.5)||(id>3.5&&id<4.5)||(id>5.5&&id<6.5)||(id>7.5&&id<9.5)?.8:0.;}
vec3 light(vec3 p,vec3 n,vec3 v,Mt m,float id){if(id>39.)return vec3(0);float a=ao(p,n,.35);vec3 c=pl(p,n,v,m,LP,vec3(1.,.62,.32)*92.,9.);c+=pl(p,n,v,m,vec3(-3.,3.,8.),vec3(.3,.5,.9)*7.,0.);return c+m.alb*a*vec3(.2,.115,.06)*(m.f0>.5?.4:1.);}
vec3 vol(vec3 ro,vec3 rd,float t,vec3 c){float s=0.,j=rnd();for(int i=0;i<16;i++){float tt=3.2+(float(i)+j)/16.*6.;if(tt>t)break;vec3 p=ro+rd*tt;for(int k=0;k<3;k++){vec3 b=k==0?vec3(-1.25,.7,-1.35):k==1?vec3(1.0,.7,-1.3):vec3(-1.05,.8,.85);float y=p.y-b.y;if(y<0.||y>2.4)continue;vec2 q=p.xz-b.xz-vec2(.13*sin(y*2.+T+float(k)*2.),.1*cos(y*1.7+T*.8))*y;float w=.26+.17*y;float e=dot(q,q)/(w*w);if(e<5.)s+=exp(-e)*ss(.4,.78,fbm(vec3(p.x*2.6,p.y*1.4-T*.75+float(k)*9.,p.z*2.6)))*ss(0.,.3,y)*ss(2.4,.6,y);}}
 c+=vec3(1.,.76,.5)*s*.16;c+=vec3(1.,.6,.3)*scat(ro,rd,t,LP)*.05;return c+vec3(.45,.85,1.)*scat(ro,rd,t,orb())*.045;}
