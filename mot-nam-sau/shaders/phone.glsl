#define HK .4
#define EPS .002
#define TMIN .1
#define TMAX 24.
#define NSTEP 130
#define STEP .85
#define SHN 26
uniform float uScr; uniform vec4 uFing; // sáng màn hình; ngón tay x,z,cao,hiện
vec3 orb(){vec3 far=vec3(-1.25,1.0,1.55),near=vec3(-.62,.42,.45),away=vec3(-1.75,1.15,2.5);float a=ss(2.4,4.,T),b=ss(5.2,7.4,T);vec3 p=mix(mix(far,near,a),away,b);return p+vec3(.03*sin(T*1.1),.035*sin(T*1.7),0);}
float orbI(){return mix(1.,.38,ss(5.2,8.,T));}
vec2 shk(){float b=(T>1.2&&T<1.75)||(T>1.95&&T<2.4)?1.:0.;return b*.012*vec2(sin(T*150.),cos(T*131.));}
void camera(out vec3 ro,out vec3 ta,out float F,out float fo,out float ap){float k=ss(0.,13.,T);ro=mix(vec3(.55,3.3,-3.35),vec3(.22,2.95,-2.35),k);ta=mix(vec3(-.12,0,.2),vec3(.02,0,-.12),k);F=2.9;fo=length(ta-ro);ap=.045;}
vec2 map(vec3 p){vec2 r=vec2(p.y,1);vec3 q=p;q.xz+=shk();q.xz*=rot(.09);vec2 a=abs(q.xz)-vec2(.74,1.5)+.17;float d=length(max(a,0.))+min(max(a.x,a.y),0.)-.17;vec2 w=vec2(d,abs(q.y-.06)-.05);r=U(r,vec2(length(max(w+.02,0.))+min(max(w.x,w.y),0.)-.02,2));
 // sổ, bút, cốc ngoài nét
 vec3 b=p-vec3(2.2,.09,1.3);b.xz*=rot(-.3);r=U(r,vec2(box(b,vec3(.95,.09,1.3),.03),3));r=U(r,vec2(cap(b,vec3(-.5,.24,-.8),vec3(.35,.24,.7),.045),4));
 b=p-vec3(-1.9,.5,3.);r=U(r,vec2(max(cyl(b,.42,.5,.04),-cyl(b-vec3(0,.15,0),.36,.5,.02)),5));
 if(uFing.w>.01){vec3 tip=vec3(uFing.x,.17+uFing.z,uFing.y);vec3 k=tip+vec3(.2,.32,-.42),k2=k+vec3(.32,.12,-.75);float f=cap2(p,tip,k,.075,.095);f=smin(f,cap2(p,k,k2,.095,.125),.06);f=smin(f,ell(p-k2-vec3(.3,-.05,-.5),vec3(.42,.24,.55)),.2);r=U(r,vec2(f,6));}
 if(gS<.5)r=U(r,vec2(length(p-orb())-.055,40));return r;}
vec3 bg(vec3 ro,vec3 rd){return vec3(.01,.015,.025);}
Mt mat(vec3 p,vec3 n,float id){Mt m=Mt(vec3(.3),.6,.04,vec3(0));if(id<1.5){float w=woodT(p.zx*.3+4.);m.alb=mix(vec3(.12,.06,.035),vec3(.34,.18,.095),w);m.ro=.4;}
 else if(id<2.5){m.alb=vec3(.02);m.ro=.16;vec3 q=p;q.xz+=shk();q.xz*=rot(.09);if(n.y>.8){vec2 u=vec2(q.x/.70,q.z/1.46);if(abs(u.x)<1.&&abs(u.y)<1.){vec3 t=texture(uTex,u*.5+.5).rgb;m.em=t*t*1.25*uScr;}}else{m.alb=vec3(.25);m.f0=.6;m.ro=.3;}}
 else if(id<3.5)m.alb=vec3(.1,.13,.17);else if(id<4.5){m.alb=vec3(.6,.45,.2);m.f0=.6;m.ro=.3;}else if(id<5.5){m.alb=vec3(.6,.55,.48);m.ro=.25;}else if(id<7.){m.alb=vec3(.55,.32,.22)*(.92+.12*vn(p*40.));m.ro=.55;}else m.em=vec3(3.,4.7,5.4)*2.4*orbI();return m;}
float refl(vec3 p,vec3 n,float id,Mt m){return id<2.5?.9:0.;}
vec3 light(vec3 p,vec3 n,vec3 v,Mt m,float id){if(id>39.)return vec3(0);float a=ao(p,n,.35);vec3 c=pl(p,n,v,m,orb(),vec3(.5,.85,1.)*1.5*orbI(),10.);
 if(uScr>0.&&!(id>1.5&&id<2.5)){for(int i=0;i<3;i++)c+=pl(p,n,v,m,vec3(0,.3,-.9+.9*float(i)),vec3(1.,.86,.7)*.17*uScr,0.);}
 c+=pl(p,n,v,m,vec3(-3.,5.5,5.5),vec3(.25,.4,.75)*9.,8.);float wr=ss(5.5,11.,T);c+=pl(p,n,v,m,vec3(4.,4.,-1.),vec3(1.,.5,.2)*(2.2+7.*wr),7.);
 if(id>5.5&&id<7.)c+=m.alb*vec3(.25,.07,.03)*.25;return c+m.alb*a*vec3(.025,.03,.045);}
vec3 vol(vec3 ro,vec3 rd,float t,vec3 c){return c+vec3(.45,.85,1.)*scat(ro,rd,t,orb())*.03*orbI();}
