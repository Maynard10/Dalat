vec3 nrm(vec3 p,float e){vec2 k=vec2(1,-1);return normalize(k.xyy*map(p+k.xyy*e).x+k.yyx*map(p+k.yyx*e).x+k.yxy*map(p+k.yxy*e).x+k.xxx*map(p+k.xxx*e).x);}
float march(vec3 ro,vec3 rd,float tm,int n){float t=TMIN;for(int i=0;i<n;i++){float d=map(ro+rd*t).x;if(d<EPS*(1.+t*HK))return t;t+=d*STEP;if(t>tm)break;}return -1.;}
float shad(vec3 p,vec3 l,float d,float k){gS=1.;float r=1.,t=EPS*(8.+8.*rnd());for(int i=0;i<SHN;i++){float h=map(p+l*t).x;r=min(r,k*h/t);t+=clamp(h,EPS*6.,d*.2);if(r<.01||t>d)break;}gS=0.;r=sat(r);return r*r*(3.-2.*r);}
float ao(vec3 p,vec3 n,float s){gS=1.;float o=0.,w=1.;for(int i=1;i<=4;i++){float h=s*float(i)/4.;o+=(h-map(p+n*h).x)*w;w*=.65;}gS=0.;return sat(1.-1.1*o/s);}
struct Mt{vec3 alb;float ro;float f0;vec3 em;};
vec3 brdf(vec3 n,vec3 v,vec3 l,Mt m){float nl=max(dot(n,l),0.);vec3 h=normalize(l+v);float nh=max(dot(n,h),0.),a=m.ro*m.ro,a2=a*a,d=nh*nh*(a2-1.)+1.;
 float D=a2/(PI*d*d),F=m.f0+(1.-m.f0)*pow(1.-max(dot(h,v),0.),5.),nv=max(dot(n,v),.05),k=a*.5+.01;
 float sp=D*F/(4.*(nl*(1.-k)+k)*(nv*(1.-k)+k));return (m.alb*(m.f0>.5?0.:1.)+(m.f0>.5?m.alb:vec3(1))*sp)*nl;}
vec3 pl(vec3 p,vec3 n,vec3 v,Mt m,vec3 lp,vec3 lc,float k){vec3 l=lp-p;float d=length(l);l/=d;if(dot(n,l)<=0.)return vec3(0);float s=k>0.?shad(p+n*EPS*4.,l,d*.95,k):1.;return brdf(n,v,l,m)*lc*s/(d*d+.0004);}
vec3 dl(vec3 p,vec3 n,vec3 v,Mt m,vec3 l,vec3 lc,float k,float dist){if(dot(n,l)<=0.)return vec3(0);float s=k>0.?shad(p+n*EPS*4.,l,dist,k):1.;return brdf(n,v,l,m)*lc*s;}
