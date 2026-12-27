// SV09 · moving free surface. Coordinates have the same scale on both axes.
(() => {
  'use strict';
  const vertex = `#version 300 es
    void main(){
      vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
      gl_Position=vec4(p*2.-1.,0.,1.);
    }`;
  const fragment = `#version 300 es
    precision highp float;
    out vec4 outColor;
    uniform vec2 size;
    uniform vec4 fluid; // clock, window pull, shear, finish
    uniform vec4 pane; // left top right bottom, Y positive up
    uniform vec4 pointer; // cursor + filtered window velocity
    uniform vec3 foil;
    float t;
    float saturate(float x){return clamp(x,0.,1.);}
    float meld(float a,float b,float k){
      float d=max(0.,k-abs(a-b));return min(a,b)-d*d*(.25/k);
    }
    float light(float x,float u,float w){float a=(x-u)/w;return exp(-a*a);}
    float gate(float x,float a,float b,float r){return smoothstep(a-r,a+r,x)*(1.-smoothstep(b-r,b+r,x));}
    vec3 studio(vec3 r,vec3 p,float rim){
      float u=r.x-.22*r.y+.21*r.z, v=r.y+.18*r.x+.13*r.z;
      float spread=clamp(.32*length(fwidth(r)),.0,.12);
      float line=v+sin(u*2.+p.y*3.+t*.28)*.093;
      vec3 silver=vec3(.85,.89,1.),iridium=vec3(.53,.41,.99);
      vec3 c=vec3(.016,.019,.033);
      c+=silver*(.36*light(line,.84,.29)+.23*light(line,-.64,.22)+.19*light(u,-.76,.29));
      c+=silver*(1.28*gate(line,.38,.56,.048+spread)*smoothstep(-.62,.47,r.z)+.83*light(v,.06,.027+spread)*(.027/(.027+spread))*smoothstep(-.3,.55,-u));
      c+=silver*(.84*gate(u,-.73,-.55,.036+spread)*smoothstep(-.15,.43,r.z)+.81*light(line,-.41,.017+spread)*(.017/(.017+spread)));
      c+=vec3(.99,.92,.87)*.78*gate(r.z,-.58,-.2,.083)*smoothstep(-.38,.84,v);
      c+=vec3(.92,.87,1.)*(.46*light(u,.68,.045)+.87*light(r.z,.11,.016+spread)*(.016/(.016+spread))*smoothstep(-.17,.45,-u));
      c+=iridium*(.46*light(r.z,.0,.1)+.85*light(r.z,-.85,.08))*smoothstep(-.2,.78,u);
      c+=.43*vec3(1.,.58,.28)*light(line,.29,.05)*smoothstep(.06,.7,u)*foil.z;
      float f=fluid.w;
      c=pow(c,vec3(1.64-(f==1.?.87:0.)));
      c+=.53*silver*rim*rim+.1*iridium*rim;
      c+=vec3(.066,.048,.108)*(.5+.5*sin(14.*rim+3.2*sin(8.*p.x+3.*p.y+t)));
      if(f==2.)c=c*vec3(1.28,.87,.57)+.023*vec3(1.,.61,.28);
      if(f==3.)c=c*vec3(.74,.69,1.36)+vec3(.016,.012,.045);
      return min(c,vec3(.76))+.24*(1.-exp(-4.*max(c-.76,vec3(0.))));
    }
    // Each wet contact has a thick foot, fine neck, and a retracting bead.
    float web(vec2 q,float span,float space,float velocity,float seed){
      float force=fluid.y,reach=min(.63,space*.94),d=1.;
      if(q.x<-.17||q.x>reach+.15||reach<.018)return d;
      float speed=abs(velocity);
      for(int i=0;i<5;i++){
        float n=float(i), a=n*7.21+seed;
        float f=smoothstep(.0,.9,force*(1.08-.032*n));
        float len=reach*(.50+.31*sin(a*2.14)+.095*speed);
        float root=len*(1.-f)-.009*f;
        float s=saturate((q.x-root)/max(.0001,len-root));
        float flow=.5+.5*cos(t*.94+a);
        float bend=(.075+.095*speed)*sin(a+.81*t);
        float center=(.38*sin(a*1.57+t*.28))*span;
        float arc=center+bend*s*(2.-s)+s*s*.064*cos(t+a)-.059*s*velocity;
        float radius=(.014+.014*flow)*(1.+.8*speed);
        float width=radius*(.12+1.96*pow(1.-s,5.)+.81*pow(s,6.));
        float ripple=.0032*sin(12.*s-2.1*t+a);
        width+=.0014+ripple*.25;
        float line=length(vec2(max(max(root-q.x,q.x-len),0.),q.y-arc))-width*f;
        float z=mix(root,len,.7+.21*sin(2.1*t+a));
        float drop=length(q-vec2(z,arc+ripple+.012*cos(2.*t+a)))-.008*f;
        d=meld(d,min(line,drop),.018);
      }
      return d+.6*(1.-smoothstep(-.17,-.012,q.x))+.085*(1.-smoothstep(.13,.68,force));
    }
    void main(){
      vec2 frame=size/min(size.x,size.y);
      vec2 uv=gl_FragCoord.xy/size,px=uv*frame;
      t=fluid.x;
      vec2 mid=frame*vec2(mix(.525,.601,smoothstep(1.,1.81,frame.x)),.492);
      vec2 v=px-mid;
      float brightness=light(length((v+vec2(.10,.26))*vec2(.71,1.)),0.,.57);
      vec3 bg=vec3(.013,.016,.031)+vec3(.063,.093,.208)*brightness;
      bg+=vec3(.117,.052,.221)*light(length(v-vec2(.38,-.15)),0.,.55);
      bg+=vec3(.053,.042,.103)*light(length(v+vec2(.12,-.21)),0.,.58);
      bg+=vec3(.026,.063,.13)*light(length(v+vec2(.54,.05)),0.,.37);
      vec2 p=v;
      vec2 h=px-pointer.xy;
      p-=.023*h/(.063+dot(h,h))*(1.-fluid.y);
      vec2 snap=clamp(px,vec2(pane.x,pane.w),vec2(pane.z,pane.y));
      vec2 tug=px-snap;
      p+=fluid.y*(.25*tug-.048*pointer.zw)*exp(-dot(tug,tug)*9.);
      p.x-=.037*sin(.73*t)-.088*p.y;
      p.y+=.037*cos(.93*t+3.*p.x)-.18*p.x;
      p*=mat2(.97,.24,-.24,.97);
      p.x*=mix(.91,.68,smoothstep(1.,1.9,frame.x));
      vec2 twist=sin(4.7*p.yx+vec2(.58*t,-.68*t)+vec2(.8,2.2));
      p+=.048*twist+.018*sin(p*9.4+twist*2.41+vec2(t,-t));
      float r=length(p), a=atan(p.y,p.x);
      float plume=.307+.067*sin(2.*a+.53*t)+.026*cos(3.*a-.67*t)+.009*sin(7.*a+.48*t);
      float w=.086+.052*sin(3.*a-.76*t+.4)+.033*sin(a+t*.6)+.015*cos(5.*a-.52*t);
      float ridge=r-plume;
      float d=abs(ridge)-w;
      float hgt=1.4*w*w-ridge*ridge;
      float ripple=.0016*sin(5.*a+t+19.*r)+.0027*cos(4.*a-1.26*t+13.*r);
      for(int i=1;i<4;i++){
        float j=float(i);
        float arc=a*2.+.44*t+.72*j;
        float away=r-(plume+.15*sin(arc)+.054*j*cos(a+.75*t+j));
        float width=.013+.009*cos(5.*a-j*t)+.015*cos(arc*2.+t);
        if(i==1)width+=.021;
        float secondary=abs(away)-width;
        d=meld(d,secondary,.046);
        hgt=-meld(-hgt,away*away-width*width,.003);
      }
      for(int i=0;i<10;i++){
        float fi=float(i);
        float ang=fi*2.41+t*(.12+.01*fi);
        float rad=.42+.127*sin(fi*7.+t*.58);
        float s=.015+.012*sin(fi*2.7+t)+.003*sin(fi*7.);
        vec2 k=p-rad*vec2(cos(ang),sin(ang));
        d=meld(d,length(k)-s,.023);
        hgt=-meld(-hgt,dot(k,k)-s*s,.0006);
      }
      float threads=1.;
      if(fluid.y>.001){
        vec2 m=.5*(pane.xy+pane.zw);
        float rh=pane.y-pane.w, rw=pane.z-pane.x;
        threads=web(vec2(px.x-pane.z,px.y-m.y),rh,frame.x-pane.z,pointer.w,2.1);
        threads=min(threads,web(vec2(pane.x-px.x,px.y-m.y),rh,pane.x,pointer.w,3.3));
        threads=min(threads,web(vec2(px.y-pane.y,px.x-m.x),rw,frame.y-pane.y,pointer.z,4.5));
        threads=min(threads,web(vec2(pane.w-px.y,px.x-m.x),rw,pane.w,pointer.z,1.5));
        d=meld(d,threads,.023);
      }
      float liquid=smoothstep(.005,.041,-d);
      float slope=mix(1.,.57,smoothstep(0.,.036,-d));
      float height=sqrt(max(.0,-d))*.203*slope+.46*sqrt(max(.0,hgt)+.00023)+liquid*ripple;
      height+=.0021*sin(29.*p.y+3.*sin(p.x*17.-t)+t)*liquid;
      float delta=min(size.x,size.y);
      vec3 N=normalize(vec3(-dFdx(height)*delta,-dFdy(height)*delta,.7));
      vec3 V=normalize(vec3(-v*.24,1.));
      float rim=saturate(1.-dot(V,N));
      vec3 M=studio(reflect(-V,N),vec3(p,height),rim);
      float shadow=1.-.6*light(d,.0,.022);
      vec3 backdrop=bg*shadow+vec3(.075,.059,.15)*exp(-abs(d)*16.);
      float aa=max(.65/delta,.48*fwidth(d));
      vec3 color=mix(backdrop,M,1.-smoothstep(-aa,aa,d));
      color*=.77+.23*mix(.5,1.,smoothstep(.04,.32,uv.x));
      color+=.009*(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))-.5);
      outColor=vec4(color,1.);
    }`;
  function compile(gl) {
    const program=gl.createProgram();
    for(const [stage,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
      const s=gl.createShader(stage);
      gl.shaderSource(s,source);gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
      gl.attachShader(program,s);gl.deleteShader(s);
    }
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const loc={};
    for(const id of ['size','fluid','pane','pointer','foil'])loc[id]=gl.getUniformLocation(program,id);
    return {program,loc};
  }
  window.SV09Alloy=function(canvas) {
    const gl=canvas.getContext('webgl2',{alpha:false,depth:false,antialias:false});
    let gpu;
    function init(){
      if(!gl)return;
      try{gpu=compile(gl);canvas.dataset.backend='metal';}
      catch(e){canvas.dataset.error=e.message;gpu=null;canvas.dataset.backend='poster';}
    }
    init();
    if(!gl)canvas.dataset.backend='poster';
    let x=.53,y=.47,gx=x,gy=y,vx=0,vy=0,held=false,force=0,velocity=0,quality=1;
    let box={x:0,y:0,w:0,h:0},time=1.49,slow=0,fast=0;
    const {min,max,exp}=Math;
    function attach(win) {
      if(held){
        vx+=.3*((win.x-box.x)/18-vx);vy+=.3*((box.y-win.y)/18-vy);
      }
      held=true;
      box={x:win.x,y:win.y,w:win.w,h:win.h};
      force=max(force,.48);
    }
    const reset=()=>{held=false;velocity=vx=vy=force=0;};
    function update(dt,mat) {
      const {viscosity:k,tension:s,emberGlow:e}=mat.physics;
      const w=canvas.clientWidth,h=canvas.clientHeight;
      if(!w||!h||!gpu||gl.isContextLost())return;
      if(dt>.055){
        fast=0;
        if(++slow>6){quality=max(.9,quality-.05);slow=0;}
      }else if(dt>0&&dt<.044){
        slow=max(0,slow-1);
        if(++fast>120){quality=min(1,quality+.08);fast=0;}
      }
      const density=min(1.65,Math.sqrt(3150000/(w*h)),max(1.34,devicePixelRatio))*quality;
      const width=Math.round(w*density), height=Math.round(h*density);
      if(canvas.width!==width||canvas.height!==height){
        canvas.width=width;canvas.height=height;gl.viewport(0,0,width,height);
      }
      time+=dt*(.68-.29*k);
      const follow=1-exp(-dt*(13-6*k));
      x+=(gx-x)*follow; y+=(gy-y)*follow;
      const steps=Math.ceil(dt*120);
      for(let i=0;i<steps;i++){
        const step=dt/steps;
        velocity+=((held?1:0)-force)*(held?390:62+s*46)*step;
        velocity*=exp(-step*(held?23:12+4*k));
        force=max(0,min(1,force+step*velocity));
      }
      if(force<.002&&!held)velocity=force=0;
      vx*=exp(-dt*4.7);vy*=exp(-dt*4.7);
      const {loc}=gpu,m=min(w,h),limit=v=>Math.tanh(v);
      const tone=['obsidian-symbiote','liquid-titanium','palladium-ember','iridium-obsidian'].indexOf(mat.preset);
      gl.uniform2f(loc.size,width,height);
      gl.uniform4f(loc.fluid,time,force,Math.hypot(vx,vy),tone);
      gl.uniform4f(loc.pane,box.x/m,(h-box.y)/m,(box.x+box.w)/m,(h-box.y-box.h)/m);
      gl.uniform4f(loc.pointer,x*w/m,(1-y)*h/m,limit(vx),limit(vy));
      gl.uniform3f(loc.foil,k,s,e);
      gl.drawArrays(gl.TRIANGLES,0,3);
      const phase=held?'attached':force?'returning':'flow';
      if(canvas.dataset.flow!==phase)canvas.dataset.flow=phase;
    }
    const lost=e=>{e.preventDefault();canvas.dataset.backend='poster';reset();};
    canvas.addEventListener('webglcontextlost',lost);
    canvas.addEventListener('webglcontextrestored',init);
    return {attach,reset,update,release(){held=false;},point(u,v){gx=u;gy=v;},
      active(){return held||force>0;},
      dispose(){
        canvas.removeEventListener('webglcontextlost',lost);
        canvas.removeEventListener('webglcontextrestored',init);
        if(gpu)gl.deleteProgram(gpu.program);
      }};
  };
})();
