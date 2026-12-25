#define HK .4
#define EPS .003
#define TMIN .1
#define TMAX 60.
#define NSTEP 140
#define STEP .9
#define SHN 20
const vec3 SC=vec3(5.,42.,150.); const float SR=52.;
void camera(out vec3 ro,out vec3 ta,out float F,out float fo,out float ap){float k=ss(-1.,10.5,T);ro=mix(vec3(-.5,1.25,-3.2),vec3(-.9,1.75,-7.4),k);ta=ro+vec3(.03,mix(.13,.12,k),1.);F=1.75;fo=mix(4.,8.2,k);ap=.006;}
vec2 map(vec3 p){float d=box(p-vec3(0,-3,-14.),vec3(40,3,15.6),0.);vec2 r=vec2(d,1);r=U(r,vec2(box(p-vec3(0,.2,1.45),vec3(40,.24,.14),.02),2));
 hE=vec3(.262,1.1,-.02);hH=vec3(.25,.86,.05);vec2 h=human(p-vec3(0,0,.75));r=U(r,vec2(h.x,20.+h.y));
 vec3 q=p-vec3(-5.6,0,-.6);r=U(r,vec2(box(q-vec3(0,.55,0),vec3(.7,.55,.5),.03),3));r=U(r,vec2(cap(p,vec3(5.2,0,.9),vec3(5.2,3.4,.9),.03),3));r=U(r,vec2(cap(p,vec3(4.6,2.7,.9),vec3(5.8,2.7,.9),.018),3));r=U(r,vec2(cap(p,vec3(4.8,3.1,.9),vec3(5.6,3.1,.9),.018),3));return r;}
float lat(vec3 n,float back){n.xz*=rot(T*.07+back);n.xy*=rot(.35);float la=asin(clamp(n.y,-1.,1.));float N=34.;float r=floor(la/PI*N);float lc=(r+.5)*PI/N;float cnt=max(floor(cos(lc)*2.*N),3.);float lo=atan(n.z,n.x);float g=lo/(2.*PI)*cnt+h11(r)*.5;float c=floor(g);vec2 d=vec2((fract(g)-.5)*2.*PI/cnt*cos(lc),la-lc);float h=h21(vec2(c,r));float pu=.5+.5*sin(T*(1.+2.*h)+h*40.);float wv=pow(.5+.5*sin(la*7.-T*1.6+lo*2.),6.);
 float s=.006+.008*h;float dd=dot(d,d);return exp(-dd/(s*s))*(.35+1.3*pu*h+2.2*wv)+.10*ss(.0035,.0,abs(d.y))*step(.5,h21(vec2(floor(lo*4.+T*.3),r)));}
vec3 sky(vec3 ro,vec3 rd){float y=rd.y;vec3 c=mix(vec3(.055,.085,.15),vec3(.006,.011,.03),ss(-.05,.6,y));
 vec3 q=ro-SC;float b=dot(q,rd),h2=dot(q,q)-b*b,D=SR*SR-h2;float dist=sqrt(h2);
 float cl=fbm(vec3(rd.xy/max(rd.z,.2)*vec2(2.,5.),T*.04));c+=vec3(.12,.3,.4)*exp(-max(dist-SR,0.)*.035)*(.35+.9*cl);
 if(D>0.){D=sqrt(D);vec3 a=normalize(q+rd*(-b-D)),e=normalize(q+rd*(-b+D));c*=.55;c+=vec3(.5,.88,1.)*(lat(a,0.)*1.7+lat(e,.0)*.5);float ed=1.-D/SR;c+=vec3(.3,.75,1.)*pow(ed,5.)*.55;c+=vec3(1.,.82,.6)*exp(-dist*dist/170.)*2.6+vec3(.4,.75,1.)*exp(-dist*.09)*.42;}
 // đường chân trời thành phố
 vec2 u=rd.xy/max(rd.z,.05);for(int k=0;k<3;k++){float s=.028+.022*float(k);float i=floor(u.x/s+float(k)*9.);float hh=.035-.034*float(k)+.075*pow(h11(i+float(k)*40.),2.)*(1.+.3*float(k));if(u.y<hh){vec3 f=mix(vec3(.05,.1,.15),vec3(.008,.013,.022),float(k)/2.);vec2 g=vec2(u.x/s*6.,u.y*170.);float w=step(.83,h21(floor(g)+float(k)*7.))*step(.25,fract(g.x))*step(.35,fract(g.y));f+=mix(vec3(1.,.6,.3),vec3(.5,.85,1.),step(.6,h11(i*3.)))*w*.4*(.4+.3*float(k));c=f;}}
 c+=vec3(.08,.18,.24)*exp(-abs(u.y+.02)*14.);return c;}
vec3 bg(vec3 ro,vec3 rd){return sky(ro,rd);}
Mt mat(vec3 p,vec3 n,float id){Mt m=Mt(vec3(.1),.6,.04,vec3(0));if(id<1.5){float w=ss(.42,.56,fbm(vec3(p.xz*.55,2.)));m.alb=vec3(.07)*(1.-.5*w)*(.7+.6*vn(p*22.));m.ro=mix(.62,.05,w);}else if(id<3.5)m.alb=vec3(.12);else if(id<21.5){m.alb=vec3(.14,.16,.2);m.ro=.85;}else if(id<22.5)m.alb=vec3(.45,.28,.2);else if(id<23.5)m.alb=vec3(.04,.045,.06);else{m.alb=vec3(.02);m.ro=.35;}return m;}
float refl(vec3 p,vec3 n,float id,Mt m){return id<1.5?1.4:0.;}
vec3 light(vec3 p,vec3 n,vec3 v,Mt m,float id){vec3 l=normalize(SC-p);float a=ao(p,n,.3);return dl(p,n,v,m,l,vec3(.5,.85,1.)*1.5,7.,9.)+m.alb*a*vec3(.05,.08,.12)*(.6+.4*n.y)+pow(1.-max(dot(n,v),0.),3.)*sat(n.z+.35)*vec3(.18,.42,.55)*(id>19.?.9:0.);}
vec3 vol(vec3 ro,vec3 rd,float t,vec3 c){for(int i=0;i<44;i++){float f=float(i);float k=fract(h11(f*3.3)+T*(.035+.05*h11(f)));vec3 a=vec3((h11(f*7.1)-.5)*110.,-12.,18.+90.*h11(f*1.9));vec3 o=mix(a,SC,k*k*.9);o.y+=22.*sin(k*PI)*.6;o.x+=2.*sin(T*.7+f);vec3 q=o-ro;float tc=dot(q,rd);if(tc<1.||tc>(t>=TMAX?1e5:t))continue;float d=length(q-rd*tc);float s=.10+tc*.0018;c+=vec3(.5,.9,1.)*3.*exp(-d*d/(s*s))*ss(0.,.12,k)*ss(1.,.75,k);}return c;}
