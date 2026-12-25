#define HK .4
#define EPS .01
#define TMIN .1
#define TMAX 10.
#define NSTEP 2
#define STEP 1.
#define SHN 1
void camera(out vec3 ro,out vec3 ta,out float F,out float fo,out float ap){ro=vec3(0,0,-5);ta=vec3(0);F=2.;fo=5.;ap=0.;}
vec2 map(vec3 p){return vec2(100.,0);}
vec3 bg(vec3 ro,vec3 rd){return vec3(0);}
Mt mat(vec3 p,vec3 n,float id){return Mt(vec3(0),1.,0.,vec3(0));}
float refl(vec3 p,vec3 n,float id,Mt m){return 0.;}
vec3 light(vec3 p,vec3 n,vec3 v,Mt m,float id){return vec3(0);}
vec3 vol(vec3 ro,vec3 rd,float t,vec3 c){vec3 o=vec3(0,1.05+.03*sin(T*1.4),0);float k=ss(.1,1.2,T)*ss(4.9,3.6,T);float d=length(cross(rd,o-ro));vec3 w=mix(vec3(.5,.88,1.),vec3(1.,.62,.3),ss(1.,3.2,T));return k*w*(8.*exp(-d*d/.0009)+scat(ro,rd,10.,o)*.018);}
