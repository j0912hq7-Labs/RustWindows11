// A shallow liquid surface seen from above. A moving contact thins the
// meniscus between two bodies, followed by capillary rejoining on release.
window.IridiumSurface = function({canvas,physics,stateInfo,notifySubscribers,still}) {
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'default'});
  if(!gl||!window.SVStudio)return false;
  const vs=`#version 300 es
    void main(){vec2 a=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(a*2.-1.,0.,1.);}`;
  const fs=`#version 300 es
    precision highp float;
    uniform vec2 size;
    uniform float t;
    uniform vec4 alloy;
    uniform vec4 gesture;
    uniform vec4 axis;
    uniform float ember;
    out vec4 color;
    ${window.SVStudio}
    float meld(float a,float b,float k){
      float d=max(k-abs(a-b),0.);return min(a,b)-.25*d*d/k;
    }
    float folds(vec2 p,float clock){
      vec2 w=p+vec2(.01*cos(6.*p.y+clock),.017*sin(4.*p.x+.6*clock));
      float rad=sqrt(dot(w,w)+.003);
      vec2 k=w*mat2(.996,.089,-.089,.996);
      vec2 tile=sqrt(k*k+.0019)-vec2(.325,.3);
      float r=pow(pow(tile.x*tile.x,2.)+pow(tile.y*tile.y,2.)+.000018,.25);
      float panel=.36-sqrt(r*r+.001);
      float a=cos(19.6*rad-1.9*clock+.55*sin(5.*w.x+3.*w.y));
      float b=cos(10.*k.x+.19*sin(clock))*cos(10.*k.y+.25*cos(clock));
      float rip=cos(33.*r-clock*1.24);
      float veins=sin(34.*rad-clock*1.8+.68*b);
      return .012*a+.013*b+.010*rip+.009*veins+.059*panel+.017*sin(4.*w.y-.4*clock);
    }
    void main(){
      vec2 uv=gl_FragCoord.xy/size;
      vec2 p=uv*2.-1.;
      float narrow=1.-smoothstep(.84,1.6,size.x/size.y);
      p.y*=mix(1.,1.32,narrow);
      float cut=gesture.w,force=gesture.z;
      vec2 tip=gesture.xy*vec2(1.,1.+.32*narrow);
      vec2 a=normalize(axis.xy+vec2(.00001,.00003));
      vec2 ortho=vec2(-a.y,a.x);
      float along=dot(p,a),across=dot(p,ortho);
      float speed=axis.z;
      vec2 delta=p-tip;
      float hand=length(delta);
      vec2 q=p+cut*.276*a;
      q+=(.13+.14*speed)*force*(1.-cut)*delta*exp(-5.8*hand*hand);
      q+=.012*vec2(sin(q.y*5.+t),cos(q.x*5.-t*.86));
      q+=.004*sin(q.yx*8.6+q.xy*3.3+vec2(.76,-.9)*t);
      q+=cut*.37*dot(q,a)*a;
      float rad=length(q*vec2(1.,.989));
      float mainPool=rad-(.925-.275*cut);
      float h=folds(q,t);
      float metric=sqrt(delta.x*delta.x+delta.y*delta.y*.52+.0009);
      float contact=force*exp(-metric*metric*14.);
      h+=contact*(.14+.035*cos(27.*metric-t*4.));
      float foot=dot(tip,a);
      float radius=mix(.04,.243,smoothstep(.08,.72,cut));
      float other=length(delta)-radius;
      float d=meld(mainPool,other,.08+.13*(1.-cut));
      float s=clamp((along+.16)/max(.1,foot+.16),0.,1.);
      for(int j=0;j<3;j++){
        float i=float(j)-1.;
        float bend=(.06+.06*speed)*sin(3.14159*s)*sin(t*2.+i+.5);
        float neck=.018+.084*pow(abs(2.*s-1.),2.);
        float center=mix(i*.23,dot(tip,ortho)+i*radius*.37,s)+bend;
        float strand=length(vec2(across-center,max(max(-.16-along,along-foot),0.)))-neck*(1.-.43*abs(i));
        strand+=.6*(1.-smoothstep(.12,.3,cut))+.26*smoothstep(.67,.95,cut);
        d=meld(d,strand,.054);
        vec2 bead=p-(a*(.32+.088*i+.02*sin(2.*t+i))+ortho*(i*.146+.038*cos(i+t)));
        d=meld(d,length(bead)-(.008+.021*abs(i))*cut+.6*(1.-cut),.013);
      }
      float wet=smoothstep(.0,.14,-d);
      float z=.211*sqrt(max(0.,-d))+.052*(1.-exp(min(0.,d)*47.))+h*wet;
      z+=.007*bell(d,-.022,.017);
      vec2 slope=vec2(dFdx(z)*size.x,dFdy(z)*size.y);
      vec3 n=normalize(vec3(-slope*vec2(.49,.61),1.));
      vec3 eye=normalize(vec3(-.12*p.x,-.55-.07*p.y,.9));
      vec3 silver=castSilver(eye,n,p,t,alloy,ember);
      silver+=vec3(.85,.32,.05)*bell(d,-.011,.0034)*smoothstep(-.75,1.,p.y-.41*p.x);
      silver+=vec3(.6,.68,.76)*bell(d,-.003,.002);
      silver+=.037*filmGrain(gl_FragCoord.xy);
      float aa=max(.0011,.56*fwidth(d));
      color=vec4(silver*(1.-smoothstep(-aa,aa,d)),1.);
    }`;
  const program=gl.createProgram(),loc={};
  for(const [kind,source] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
    const shader=gl.createShader(kind);
    gl.shaderSource(shader,source);
    gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)){
      console.error(gl.getShaderInfoLog(shader));return false;
    }
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))return false;
  gl.useProgram(program);
  for(const key of ['size','gesture','axis','alloy','t','ember'])loc[key]=gl.getUniformLocation(program,key);
  const api=window.VenomEngine;
  const {cos,sin,abs,hypot,min,max,exp}=Math;
  const clamp=(x,a=0,b=1)=>max(a,min(b,x));
  const ramp=x=>{const u=clamp(x);return u*u*(3-2*u);};
  let t=1.19,x=.36,y=.16,goalX=x,goalY=y,vx=0,vy=0,heat=0,targetHeat=0;
  let pull=0,cut=0,extension=0,splitV=0,pointer=null,downX=0,downY=0;
  let nx=.89,ny=.46,inside=false,cooldown=0,paused=false,visible=false,previous=0,frame=0;
  let demoTime=-1,quality=1,stable=0,slow=0;
  const alloy=[1,0,0,0];
  function render(){
    gl.uniform1f(loc.t,t);
    gl.uniform2f(loc.size,canvas.width,canvas.height);
    gl.uniform4fv(loc.alloy,alloy);
    gl.uniform1f(loc.ember,physics.emberGlow);
    gl.uniform4f(loc.gesture,x,y,pull,cut);
    gl.uniform4f(loc.axis,nx,ny,heat,physics.tension);
    gl.drawArrays(gl.TRIANGLES,0,3);
    canvas.classList.add('live');canvas.parentElement.classList.add('ready');
    stateInfo.separation=cut;stateInfo.attraction=pull;
    stateInfo.phase=cut>.87?'separated':cut>.02?(pointer===null?'merging':'stretching'):pull>.1?'attracted':'flow';
  }
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    const factor=min(2,Math.sqrt(3600000/(w*h)),max(1.4,devicePixelRatio))*quality;
    const width=Math.round(w*factor),height=Math.round(h*factor);
    if(width!==canvas.width||height!==canvas.height){
      canvas.width=width;canvas.height=height;gl.viewport(0,0,width,height);
    }
  }
  function advance(dt){
    const k=physics.viscosity,stiff=physics.tension;
    t+=dt*(1.18-.66*k);
    cooldown=max(0,cooldown-dt);
    const follow=(1.-exp(-dt*(18.-10.*k)));
    if(demoTime>=0){
      demoTime+=dt;
      const f=ramp((demoTime-.25)/1.12);
      goalX=.18+.425*f;
      goalY=-.12+.55*f+.1*sin(demoTime*3.15);
      extension=.59*ramp((demoTime-.45)/1.23);
      if(demoTime>=2.18)release();
    }
    const hovering=inside&&cooldown<=0;
    const goal=pointer===null?0:ramp((extension-.045)/(.35+.18*physics.shearThreshold));
    // A damped capillary return keeps the larger mass moving after release.
    const spring=pointer===null?58+stiff*65:118+stiff*176;
    splitV+=(goal-cut)*spring*dt;
    splitV*=exp(-dt*((pointer===null?9:12)+6*k));
    cut=clamp(cut+splitV*dt);
    if(cut<.0005&&goal===0){cut=0;splitV=0;}
    const wanted=pointer!==null?1:max(hovering?1:0,ramp(cut*6));
    pull+=(wanted-pull)*follow;
    if(pull<.001&&wanted===0)pull=0;
    const s=pointer!==null?1:(hovering?1:ramp(cut*1.5));
    const tx=goalX*s,ty=goalY*s;
    vx+=(tx-x)*dt*(540+stiff*270);vy+=(ty-y)*dt*(540+stiff*270);
    const drag=exp(-dt*(23+9*k));
    vx*=drag;vy*=drag;
    x+=vx*dt;y+=vy*dt;
    if(hypot(x,y)>.005){
      const dir=Math.atan2(ny,nx),delta=Math.atan2(y,x)-dir;
      const rot=dir+Math.atan2(sin(delta),cos(delta))*(1-exp(-24*dt));
      nx=cos(rot);ny=sin(rot);
    }
    targetHeat*=exp(-dt*3.5);
    heat+=(targetHeat-heat)*follow;
    stateInfo.shear=heat;
  }
  function draw(now){
    frame=0;
    if(!visible||document.hidden||gl.isContextLost())return;
    const index=api.getState().presets.indexOf(stateInfo.preset);
    if(paused||still.matches){
      alloy.forEach((_,i)=>alloy[i]=+(index===i));render();return;
    }
    frame=requestAnimationFrame(draw);
    const elapsed=previous?now-previous:32;
    if(elapsed<(pointer!==null||inside||cut>.01?13:28))return;
    if(elapsed>62&&elapsed<260){
      stable=0;
      if(++slow>=12){quality=max(.64,quality-.12);resize();slow=0;}
    }else if(elapsed<45){
      slow=max(0,slow-1);
      if(quality<1&&++stable>=105){quality=min(1,quality+.12);resize();stable=0;}
    }
    previous=now;
    stateInfo.frameTimeMs=.15*elapsed+.85*stateInfo.frameTimeMs;
    const dt=min(elapsed*.001,.086),steps=Math.ceil(dt*120);
    for(let i=0;i<steps;i++)advance(dt/steps);
    alloy.forEach((a,i)=>alloy[i]=a+((index===i?1:0)-a)*(1-exp(-dt*9.)));
    render();
  }
  function wake(){if(!frame&&visible)frame=requestAnimationFrame(draw);}
  function move(e) {
    if(paused||still.matches||!visible||!e.isPrimary)return;
    if(pointer!==null&&e.pointerId!==pointer)return;
    const r=canvas.getBoundingClientRect();
    const a=(e.clientX-r.left)*2/r.width-1,b=1-(e.clientY-r.top)*2/r.height;
    const distance=hypot(a,b),held=pointer!==null;
    inside=held||distance<1.03;
    if(!inside)return;
    if(held)extension=hypot(a-downX,b-downY);
    const radius=held?.69:.885;
    const len=max(distance,.0001);
    const rawX=a*min(1,radius/len),rawY=b*min(1,radius/len);
    targetHeat=min(1,targetHeat+.6*hypot(rawX-goalX,rawY-goalY));
    goalX=rawX;goalY=rawY;
    if(held&&extension>.08) {
      const h=ramp((extension-.08)/.37);
      const dirX=distance>.09?a/len:(a-downX)/extension;
      const dirY=distance>.09?b/len:(b-downY)/extension;
      const extra=max(0,.325-distance)*h;
      goalX+=dirX*extra;goalY+=dirY*extra;
    }
    if(!held&&pull<.03){x=goalX*.56;y=goalY*.56;vx=vy=0;}
  }
  function release(e){
    if(e?.pointerId!=null&&pointer!==e.pointerId)return;
    pointer=null;inside=false;extension=0;cooldown=.91;
    demoTime=-1;
  }
  canvas.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||paused||still.matches)return;
    const r=canvas.getBoundingClientRect();
    downX=(e.clientX-r.left)*2/r.width-1;downY=1-(e.clientY-r.top)*2/r.height;
    demoTime=-1;pointer=e.pointerId;cooldown=0;targetHeat=1;
    move(e);canvas.setPointerCapture(pointer);
  });
  canvas.addEventListener('pointermove',move);
  canvas.addEventListener('pointerleave',()=>{if(pointer===null)inside=false;});
  for(const key of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(key,release);
  window.addEventListener('blur',release);
  api.demonstrate=()=>{
    if(still.matches||paused||!visible||pointer!==null)return;
    demoTime=0;pointer=-1;inside=true;cooldown=0;
    targetHeat=.7;wake();
  };
  api.strike=(u=0,v=0,power=1)=>{
    if(paused||still.matches)return;
    targetHeat=clamp(power);
    if(pointer===null){goalX=clamp(u,-.7,.7);goalY=clamp(v,-.7,.7);}
    notifySubscribers('strike');wake();
  };
  api.subscribe(s=>{if(s.reason==='preset')targetHeat=.9;wake();});
  stateInfo.mode='webgl2-surface';
  resize();
  new ResizeObserver(()=>{resize();wake();}).observe(canvas);
  new IntersectionObserver(([entry])=>{
    visible=stateInfo.visible=entry.isIntersecting;
    if(visible){resize();previous=0;wake();}else release();
  }).observe(canvas);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)release();previous=0;wake();});
  document.addEventListener('metal-pause',e=>{paused=stateInfo.paused=e.detail;if(paused)release();previous=0;wake();});
  still.addEventListener('change',wake);
  canvas.addEventListener('webglcontextlost',()=>{
    stateInfo.contextLost=true;stateInfo.mode='static';
    canvas.classList.remove('live');canvas.parentElement.classList.remove('ready');
  });
  return true;
};
