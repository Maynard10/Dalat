vec3 render(vec3 ro,vec3 rd){
 float t=march(ro,rd,TMAX,NSTEP); vec3 col; float tt=t<0.?TMAX:t;
 if(t<0.)col=bg(ro,rd); else {
  vec3 p=ro+rd*t; vec3 n=nrm(p,EPS*2.+t*.0004); float id=map(p).x; id=map(p).y;
  Mt m=mat(p,n,id); float rf=refl(p,n,id,m);
  col=m.em+light(p,n,-rd,m,id);
  if(rf>.0){ float fr=m.f0+(1.-m.f0)*pow(1.-max(dot(n,-rd),0.),5.); fr*=rf;
   vec3 j=vec3(rnd(),rnd(),rnd())*2.-1.; vec3 r=normalize(reflect(rd,n)+j*m.ro*m.ro*.6); if(dot(r,n)<0.)r=reflect(r,n);
   vec3 o=p+n*EPS*6.; float t2=march(o,r,TMAX,NSTEP/2); vec3 c2; float tr=t2<0.?TMAX:t2;
   if(t2<0.)c2=bg(o,r); else {vec3 p2=o+r*t2,n2=nrm(p2,EPS*3.);float i2=map(p2).y;Mt m2=mat(p2,n2,i2);c2=m2.em+light(p2,n2,-r,m2,i2);}
   c2=min(vol(o,r,tr,c2),vec3(3.)); col+=c2*fr*(m.f0>.5?m.alb:vec3(1)); }
 }
 return vol(ro,rd,tt,col);}
void main(){
 uvec2 q=uvec2(gl_FragCoord.xy); rs=q.x*1973u+q.y*9277u*7u+uint(uFrame)*26699u+1u; rnd(); float ph=rnd()*6.2831;
 rs+=uint(uS)*7919u*131u; rnd();
 T=uT+(float(uS)+rnd())/float(uNS)*.5/24.;
 vec2 px=gl_FragCoord.xy-.5+vec2(rnd(),rnd()); vec2 uv=(2.*px-uRes)/uRes.y;
 vec3 ro,ta; float F,fo,ap; camera(ro,ta,F,fo,ap);
 vec3 w=normalize(ta-ro),u=normalize(cross(vec3(0,1,0),w)),v=cross(w,u);
 vec3 rd=normalize(uv.x*u+uv.y*v+F*w);
 vec3 fp=ro+rd*fo/dot(rd,w); float a=ph+2.39996*float(uS),r=ap*sqrt((float(uS)+.5)/float(uNS)); ro+=(u*cos(a)+v*sin(a))*r; rd=normalize(fp-ro);
 vec3 c=render(ro,rd); if(any(isnan(c))||any(isinf(c)))c=vec3(0); fragColor=vec4(clamp(c,0.,40.),1);
}
