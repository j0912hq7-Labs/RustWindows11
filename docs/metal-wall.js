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
    uniform vec4 wake; // previous drag vector, release progress and stored energy
    ${window.SVStudio}
    // Local x points away from the edge. The longest threads form in its wake.
    float web(vec2 q,float span,float space,vec2 velocity,vec2 history,float seed){
      if(q.x<-.16||space<.012||q.x>.89)return 1.;
      float d=1., force=fluid.y;
      float speed=fluid.z;
      float trail=max(0.,-velocity.x);
      float shear=abs(velocity.y);
      float pressure=max(0.,velocity.x);
      float inverse=saturate(-history.x);
      float reach=min(.81,space*.94);
      for(int i=0;i<5;i++){
        float fi=float(i),a=fi*7.21+seed;
        float f=smoothstep(.0,.86,force*(1.06-.028*fi));
        float bias=.56+.33*sin(a*2.14);
        float wet=.24+.59*trail+.18*shear-.17*pressure;
        wet+=.21*inverse*(.5+.5*sin(a));
        float len=reach*min(1.,(.38+bias)*wet);
        float retraction=smoothstep(.07+.025*fi,.98,wake.z);
        len*=1.-retraction*(.93-.12*sin(a));
        float root=-.008;
        float s=saturate((q.x-root)/max(.0001,len-root));
        float wave=.5+.5*cos(t*.94+a);
        float center=.375*sin(a*1.57+t*.23)*span;
        float sway=.058*sin(a+.9*t)*s*(2.-s);
        float slide=mix(velocity.y,history.y,s);
        float arc=center+sway-.235*s*slide+.013*sin(7.*s+t+a)*speed;
        float radius=(.013+.013*wave)*(1.+.42*pressure+.32*trail);
        float width=radius*(.16-.095*speed+2.62*pow(1.-s,5.)+.63*pow(s,6.));
        width+=.0016+.0008*sin(11.*s-2.1*t+a);
        float line=length(vec2(max(max(root-q.x,q.x-len),0.),q.y-arc))-width*f;
        float beadPos=mix(root,len,.62+.26*sin(t*1.4+a));
        float drop=length(q-vec2(beadPos,arc+.01*cos(t+a)))-.011*f;
        d=meld(d,min(line,drop),.018);
      }
      return d+.55*(1.-smoothstep(-.16,-.01,q.x))+.075*(1.-smoothstep(.05,.42,force));
    }
    void main(){
      vec2 frame=size/min(size.x,size.y);
      vec2 uv=gl_FragCoord.xy/size,px=uv*frame;
      t=fluid.x;
      vec2 mid=frame*vec2(.55,.48);
      vec2 v=px-mid;
      vec3 bg=vec3(.018,.021,.026)+vec3(.063,.071,.085)*bell(length(v+vec2(.2,-.3)),0.,.68);
      vec2 p=v;
      vec2 h=px-pointer.xy;
      p-=.018*h/(.053+dot(h,h))*(1.-fluid.y);
      vec2 snap=clamp(px,vec2(pane.x,pane.w),vec2(pane.z,pane.y));
      vec2 tug=px-snap;
      float wt=fluid.y*exp(-dot(tug,tug)*10.);
      p+=wt*(.28*tug-.098*pointer.zw-.034*wake.xy);
      p*=mat2(.916,-.401,.401,.916);
      p.x-=.068*sin(.52*t);
      p.y+=.089*sin(.67*t+3.5*p.x)-.078*p.x;
      p.x*=mix(.94,.69,smoothstep(1.,1.85,frame.x));
      vec2 twist=sin(4.7*p.yx+vec2(.58*t,-.68*t)+vec2(.8,2.2));
      p+=.043*twist+.017*sin(p*9.4+twist*2.41+vec2(t,-t));
      float r=length(p), a=atan(p.y,p.x);
      float plume=.305+.055*sin(2.*a+.53*t)+.023*cos(3.*a-.67*t)+.012*sin(5.*a+.48*t);
      float w=.119+.062*sin(3.*a-.76*t+.4)+.054*sin(a+t*.6)+.019*cos(5.*a-.52*t);
      float calm=smoothstep(.028,.148,r);
      plume=mix(.275,plume,calm);w=mix(.086,w,calm);
      float ridge=r-plume;
      float d=sqrt(ridge*ridge+.00045)-w;
      float hgt=1.43*w*w-ridge*ridge;
      float ripple=.007*sin(3.*a+t+28.*r)+.006*cos(4.*a-1.26*t+13.*r)
        +.003*sin(33.*p.y+4.*sin(6.*p.x+t));
      for(int i=1;i<3;i++){
        float j=float(i);
        float arc=a*2.+.44*t+.72*j;
        float away=r-plume-calm*(.126*sin(arc)+.054*j*cos(a+.75*t+j));
        float width=.013+.009*cos(5.*a-j*t)+.015*cos(arc*2.+t);
        if(i==1)width+=.021;
        float secondary=sqrt(away*away+.000047)-width;
        d=meld(d,secondary,.046);
        hgt=-meld(-hgt,away*away-width*width,.003);
      }
      for(int i=0;i<7;i++){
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
        threads=web(vec2(px.x-pane.z,px.y-m.y),rh,frame.x-pane.z,pointer.zw,wake.xy,2.1);
        threads=min(threads,web(vec2(pane.x-px.x,px.y-m.y),rh,pane.x,pointer.zw*vec2(-1.,1.),wake.xy*vec2(-1.,1.),3.3));
        threads=min(threads,web(vec2(px.y-pane.y,px.x-m.x),rw,frame.y-pane.y,pointer.wz,wake.yx,4.5));
        threads=min(threads,web(vec2(pane.w-px.y,px.x-m.x),rw,pane.w,pointer.wz*vec2(-1.,1.),wake.yx*vec2(-1.,1.),1.5));
        d=meld(d,threads,.023);
      }
      float liquid=smoothstep(.005,.041,-d);
      float slope=mix(1.,.57,smoothstep(0.,.036,-d));
      float height=sqrt(max(.0,-d))*.139*slope+.39*sqrt(.5*(hgt+sqrt(hgt*hgt+.000006))+.00013)+liquid*ripple;
      height+=.0021*sin(29.*p.y+3.*sin(p.x*17.-t)+t)*liquid;
      float delta=min(size.x,size.y);
      vec3 N=normalize(vec3(-dFdx(height)*delta,-dFdy(height)*delta,.7));
      vec3 V=normalize(vec3(-v*.24+vec2(.0,-.29),1.));
      vec4 finish=vec4(equal(ivec4(0,1,2,3),ivec4(int(fluid.w))));
      vec3 M=castSilver(V,N,p,t,finish,foil.z);
      float shadow=1.-.62*bell(d,.0,.025);
      vec3 backdrop=bg*shadow+vec3(.062,.066,.074)*exp(-abs(d)*16.);
      float aa=max(.65/delta,.48*fwidth(d));
      vec3 color=mix(backdrop,M,1.-smoothstep(-aa,aa,d));
      color*=.56+.39*smoothstep(-.16,.34,uv.x);
      color+=.016*filmGrain(gl_FragCoord.xy);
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
    for(const id of ['size','fluid','pane','pointer','foil','wake'])loc[id]=gl.getUniformLocation(program,id);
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
    let x=.53,y=.47,gx=x,gy=y,vx=0,vy=0,held=false,force=0,quality=1;
    let box={x:0,y:0,w:0,h:0},time=1.49,slow=0,fast=0;
    const {min,max,exp}=Math;
    let last=0,sx=0,sy=0,mx=0,my=0,energy=0,age=0,returnTime=.42,progress=1;
    function attach(win,pt,stamp=performance.now()) {
      const px=pt?.x??win.x,py=pt?.y??win.y;
      if(held){
        const elapsed=(stamp-last)*.001;
        if(elapsed>0&&(px!==sx||py!==sy)){
          const dt=max(.004,elapsed);
          const follow=1-exp(-dt*26);
          const rate=max(470,min(canvas.clientWidth,canvas.clientHeight)*1.13)*dt;
          // Two response times preserve the previous motion through a reversal.
          const dx=(px-sx)/rate,dy=(sy-py)/rate;
          const norm=max(1,Math.hypot(dx,dy)/3);
          vx+=(dx/norm-vx)*follow;
          vy+=(dy/norm-vy)*follow;
          mx+=(vx-mx)*(1-exp(-dt*6));
          my+=(vy-my)*(1-exp(-dt*6));
          energy=max(energy,Math.tanh(Math.hypot(vx,vy)));
          last=stamp;sx=px;sy=py;
        }
      }else{
        sx=px;sy=py;last=stamp;
        vx=vy=0;mx*=.36;my*=.36;energy*=.38;
      }
      held=true;age=progress=0;
      box={x:win.x,y:win.y,w:win.w,h:win.h};
      force=max(force,.64);
    }
    function release(){
      if(!held)return;
      held=false;
      age=0;returnTime=.36+.61*energy;
    }
    function reset(){
      held=false;force=vx=vy=mx=my=energy=age=0;progress=1;
    }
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
      if(held){
        force+=(1-force)*(1-exp(-dt*18));
        if(performance.now()-last>55){
          vx*=exp(-dt*8);vy*=exp(-dt*8);
          mx*=exp(-dt*4);my*=exp(-dt*4);
        }
        energy*=exp(-dt*1.5);
      }else if(force){
        age+=dt;
        progress=min(1,age/(returnTime*(.94+.38*k-.21*s)));
        const f=1-progress*progress*(3-2*progress);
        force=f*(1+.085*energy*Math.sin(progress*13));
        if(progress===1)reset();
      }
      const fade=1-progress;
      const inertia=fade*(1-.87*Math.sin(progress*3.1416));
      const {loc}=gpu,m=min(w,h),limit=v=>Math.tanh(v);
      gl.uniform4f(loc.wake,limit(mx)*fade,limit(my)*fade,progress,energy);
      const tone=['obsidian-symbiote','liquid-titanium','palladium-ember','iridium-obsidian'].indexOf(mat.preset);
      gl.uniform2f(loc.size,width,height);
      gl.uniform4f(loc.fluid,time,force,energy*fade,tone);
      gl.uniform4f(loc.pane,box.x/m,(h-box.y)/m,(box.x+box.w)/m,(h-box.y-box.h)/m);
      gl.uniform4f(loc.pointer,x*w/m,(1-y)*h/m,limit(vx)*inertia,limit(vy)*inertia);
      gl.uniform3f(loc.foil,k,s,e);
      gl.drawArrays(gl.TRIANGLES,0,3);
      const phase=held?'attached':force?'returning':'flow';
      if(canvas.dataset.flow!==phase)canvas.dataset.flow=phase;
    }
    const lost=e=>{e.preventDefault();canvas.dataset.backend='poster';reset();};
    canvas.addEventListener('webglcontextlost',lost);
    canvas.addEventListener('webglcontextrestored',init);
    return {attach,reset,update,release,point(u,v){gx=u;gy=v;},
      active(){return held||force>0;},
      dispose(){
        canvas.removeEventListener('webglcontextlost',lost);
        canvas.removeEventListener('webglcontextrestored',init);
        if(gpu)gl.deleteProgram(gpu.program);
      }};
  };
})();
