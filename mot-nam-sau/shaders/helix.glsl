#define HK .4
#define EPS .003
#define TMIN .1
#define TMAX 26.
#define NSTEP 170
#define STEP .62
#define SHN 16
#define HIT 5.4
#define K 1.05
float en(float x){return T<HIT?0.:ss(0.,1.2,(T-HIT)*3.6-abs(x));}
float ang(float x){return x*K+T*.32;}
vec3 lock(){return vec3(0,0,0);}
vec3 orbi(int i){float f=float(i);float a=T*(1.1+.17*f)+f*2.4;vec3 w=vec3(1.7*sin(a*.7+f),1.25*cos(a),1.25*sin(a*1.1)-.3);if(i==0){return mix(vec3(1.9*cos(T*1.3),1.3*sin(T*1.7),-1.4),lock(),ss(HIT-1.5,HIT,T));}
 float out_=ss(HIT-.6,HIT+1.2,T);return w*(1.+out_*2.5);}
void camera(out vec3 ro,out vec3 ta,out float F,out float fo,out float ap){float k=ss(0.,9.,T);ro=mix(vec3(-2.4,.8,-4.6),vec3(1.5,.5,-6.3),k);ta=mix(vec3(-.2,0,0),vec3(.4,0,0),k);F=2.5;fo=length(ro)-.45;ap=.07;}
vec2 map(vec3 p){float a=ang(p.x);vec3 q=p;q.yz*=rot(-a);float s=min(length(q.yz-vec2(1.,0)),length(q.yz+vec2(1.,0)))-.085;vec2 r=vec2(s,1);
 float sp=.42;float i=floor(p.x/sp+.5);for(float o=-1.;o<=1.;o++){float c=(i+o)*sp;vec3 z=p-vec3(c,0,0);z.yz*=rot(-ang(c));float ay=abs(z.y);
  r=U(r,vec2(length(vec3(z.x,ay-1.,z.z))-.17,2)); bool ms=abs(c)<.01;
  if(!ms)r=U(r,vec2(cap(z,vec3(0,-.95,0),vec3(0,-.07,0),.055),3)),r=U(r,vec2(cap(z,vec3(0,.07,0),vec3(0,.95,0),.055),4)); else r=U(r,vec2(cap(vec3(z.x,ay,z.z),vec3(0,.42,0),vec3(0,.95,0),.055),3));}
 float g=1e3;for(int k=0;k<6;k++)g=min(g,length(p-orbi(k))-(k==0?.09:.05));if(gS<.5)r=U(r,vec2(g,40));return r;}
vec3 bg(vec3 ro,vec3 rd){float e=T<HIT?0.:ss(0.,2.5,T-HIT);vec3 a=mix(vec3(.05,.008,.018),vec3(.008,.05,.065),e);float g=exp(-3.*length(rd.xy-vec2(.05,0)));float n=fbm(rd*4.+T*.05);return a*(.25+1.6*g*n*1.7);}
Mt mat(vec3 p,vec3 n,float id){float e=en(p.x);Mt m=Mt(vec3(.2,.04,.05),.32,.05,vec3(0));vec3 lit=id<2.5?vec3(.1,.75,.85):id<3.5?vec3(1.,.62,.22):vec3(.3,.9,.6);
 m.alb=mix(id<2.5?vec3(.24,.035,.05):vec3(.17,.05,.08),lit*.5,e);float fl=T<HIT?0.:exp(-abs((T-HIT)*3.6-abs(p.x)-.6)*2.5);
 m.em=lit*(e*.32+fl*3.);if(id>39.)m.em=vec3(3.,5.,5.6)*2.2;return m;}
float refl(vec3 p,vec3 n,float id,Mt m){return 0.;}
vec3 light(vec3 p,vec3 n,vec3 v,Mt m,float id){if(id>39.)return vec3(0);float e=en(p.x);float rim=pow(1.-max(dot(n,v),0.),2.5);
 vec3 c=dl(p,n,v,m,normalize(vec3(.4,.8,-.35)),mix(vec3(1.3,.5,.5),vec3(1.6,1.8,1.9),e)*1.4,8.,3.);c+=rim*mix(vec3(.75,.1,.12),vec3(.25,.85,1.),e)*.8;
 for(int i=0;i<6;i++)c+=pl(p,n,v,m,orbi(i),vec3(.5,.9,1.)*(i==0?1.1:.5),0.);return c+m.alb*.05;}
vec3 vol(vec3 ro,vec3 rd,float t,vec3 c){float e=T<HIT?0.:ss(0.,2.5,T-HIT);c=mix(c,bg(ro,rd),1.-exp(-max(t-4.,0.)*.13));for(int i=0;i<6;i++)c+=vec3(.4,.85,1.)*scat(ro,rd,t,orbi(i))*(i==0?.03:.006);
 if(T>HIT)c+=vec3(.6,.95,1.)*scat(ro,rd,t,vec3(0))*.17*exp(-(T-HIT)*2.2);
 for(int i=0;i<34;i++){float f=float(i);vec3 o=(vec3(h11(f),h11(f+50.),h11(f+90.))-.5)*vec3(11,6,6);o+=.4*sin(T*.3+f*vec3(1,2,3));vec3 q=o-ro;float tc=dot(q,rd);if(tc<.5||tc>t)continue;float d=length(q-rd*tc);c+=mix(vec3(1.,.3,.3),vec3(.5,.95,1.),e)*.5*exp(-d*d/.0005);}return c;}
