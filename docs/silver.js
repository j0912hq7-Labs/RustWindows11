// One studio for the pool and the window trails.
window.SVStudio = `
float bell(float x,float c,float w){float v=(x-c)/w;return exp(-v*v);}
float boxLight(float x,float a,float b,float w){
  return smoothstep(a-w,a+w,x)*(1.-smoothstep(b-w,b+w,x));
}
vec3 castSilver(vec3 eye,vec3 normal,vec2 plane,float t,vec4 mixMetal,float ember) {
  vec3 ray=reflect(-eye,normal);
  float u=ray.x+.13*ray.y-.23*ray.z;
  float v=ray.y-.08*ray.x+.18*ray.z;
  float line=v+.043*sin(3.1*u+t*.28)+.073*plane.x;
  float rim=1.-max(0.,dot(eye,normal));
  float blur=clamp(.16*length(fwidth(ray)),0.,.1);
  vec3 steel=mixMetal.x*vec3(.865,.91,1.)+mixMetal.y*vec3(.96,.97,1.)
            +mixMetal.z*vec3(1.,.824,.625)+mixMetal.w*vec3(.76,.735,1.);
  float soft=.128+.166*ray.z*ray.z+.265*bell(u,.33,.64);
  float lamps=.84*boxLight(line,.25,.69,.17+blur)
             +.64*boxLight(line,-.91,-.65,.115+blur)
             +.68*boxLight(u,.6,.78,.065+blur)*smoothstep(-.9,.32,ray.z);
  float strip=.8*boxLight(line,.21,.29,.02+blur)
             +.98*boxLight(line,-.492,-.405,.022+blur)*smoothstep(-.82,.2,-u)
             +.85*boxLight(u,-.89,-.74,.053+blur)*smoothstep(-.64,.26,ray.z);
  float spec=1.18*bell(line,-.076,.025+blur)*(1.-smoothstep(-.35,.4,ray.z));
  float power=1.94-.51*mixMetal.y+.22*mixMetal.w;
  vec3 c=pow(steel*(soft+lamps*.79+strip*.78+spec*.94),vec3(power));
  c*=.91+.09*sin(ray.x*9.+ray.z*5.);
  c+=.43*steel*rim*rim;
  c+=vec3(1.,.405,.077)*(ember+.45)*(.86*bell(line,.845,.014+blur)*smoothstep(-.4,.7,ray.x)
      +.95*bell(line,-.564,.009+blur)*smoothstep(-.2,.76,-ray.z));
  c+=.19*bell(ray.z,.22,.06+blur)*steel;
  return min(c,vec3(.84))+.16*(1.-exp(-5.5*max(c-.84,vec3(0.))));
}
float filmGrain(vec2 xy) {
  return fract(52.982*fract(dot(xy,vec2(.06711,.005837))))-.5;
}
`;
