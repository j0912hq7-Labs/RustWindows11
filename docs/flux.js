// Four liquid panes with traveling surface waves and a shared meniscus.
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
    uniform vec3 tide;
    uniform float ember;
    out vec4 color;
    ${window.SVStudio}
    float meld(float a,float b,float k){
      float d=max(k-abs(a-b),0.);return min(a,b)-.25*d*d/k;
    }
    vec2 liquidPane(vec2 p,vec2 center,float seed,float pullAway) {
      float drift=t*.48+seed;
      vec2 q=p-center;
      q+=vec2(.054*sin(3.7*q.y+1.1*drift)+.033*sin(5.1*q.x-.81*drift),
              .050*sin(4.6*q.x-drift)+.025*cos(4.7*q.y+1.24*drift));
      float slant=.17*sin(drift)+.09*cos(1.7*seed);
      q=vec2(q.x+slant*q.y,q.y-.63*slant*q.x);
      vec2 span=vec2(.335+.035*sin(.77*drift),.305+.028*cos(.93*drift));
      span-=pullAway*vec2(.012,.017);
      vec2 u=q/span;
      vec2 u2=u*u;
      float d=.295*(sqrt(sqrt(dot(u2,u2)+.00012))-1.);
      return vec2(d,q.x*.055-q.y*.105);
    }
    float weld(vec2 p,vec2 start,vec2 end,float bend,float waist,float ends) {
      vec2 tangent=end-start;
      float len=length(tangent);
      tangent/=max(len,.001);
      vec2 other=vec2(-tangent.y,tangent.x);
      float along=dot(p-start,tangent);
      float u=clamp(along/max(len,.001),0.,1.);
      float bow=4.*u*(1.-u);
      float across=dot(p-start,other)-bend*bow;
      float past=max(max(-along,along-len),0.);
      return length(vec2(across,past))-waist-ends*(1.-bow);
    }
    float travelingDrop(vec2 p,vec2 source,float swell) {
      vec2 heading=normalize(vec2(tide.x,.64+.19*tide.y));
      vec2 wing=vec2(-heading.y,heading.x);
      float slide=.010*sin(.91*t);
      float departure=smoothstep(.04,1.,swell);
      vec2 center=source+heading*mix(.105,.55,departure)+wing*slide;
      vec2 delta=p-center;
      float drop=length(vec2(dot(delta,heading)*mix(.82,.99,departure),
                             dot(delta,wing)*mix(1.25,.99,departure)));
      drop-=.079+.015*swell;
      float pinch=smoothstep(.55,.87,swell);
      float neck=mix(.067,.007,smoothstep(.15,.60,swell))-.060*pinch;
      float strand=weld(p,source,center,.042*sin(t*.94)+.032,neck,.055);
      strand+=.065*pinch;
      float pearl=length(p-(center-heading*.135+wing*(.017+slide)))-.017;
      pearl+=.087*(1.-bell(swell,.82,.17));
      return meld(meld(drop,strand,.026),pearl,.013);
    }
    float surfaceWaves(vec2 p) {
      vec2 q=p+vec2(.075*sin(3.8*p.y-.71*t),.083*cos(3.4*p.x+.57*t));
      float bend=sin(4.4*q.y+2.15*q.x-.61*t);
      float surge=5.4*q.x-4.7*q.y+1.14*bend+.74*t;
      float basin=6.1*q.y+3.7*q.x+.85*cos(5.2*q.x+.58*t);
      float curl=length(q*vec2(1.08,.91)+vec2(.17*sin(.68*t),.18*cos(.45*t)));
      return .038*cos(surge)+.028*cos(basin-.64*t)
           +.012*cos(13.2*curl-1.28*t+1.3*bend)
           +.0031*sin(25.1*curl-1.15*t+.82*sin(surge));
    }
    vec3 reflectAlloy(vec3 eye,vec3 normal,vec2 p,float d,float aa) {
      vec3 ray=reflect(-eye,normal);
      float u=ray.x+.19*ray.y-.19*ray.z;
      float v=ray.y-.19*ray.x+.17*ray.z;
      float horizon=v-.09*sin(2.4*u+.27)+.045*p.y;
      float key=boxLight(horizon,.19,.75,.16)*boxLight(u,-.93,.54,.25);
      float keyEdge=boxLight(horizon,.27,.49,.060)*boxLight(u,-.76,.17,.23);
      float bounce=boxLight(horizon,-.94,-.56,.13)*(.42+.58*bell(u,.17,.62));
      float card=boxLight(u,.55,.78,.102)*bell(horizon,-.26,.48);
      float bounceLine=bell(horizon,-.50,.095)*bell(u,-.32,.51);
      float topLine=bell(horizon,.79+.049*u,.057)*bell(u,-.26,.60);
      float dark=.034+.085*bell(horizon,-.19,.34)+.108*bell(u+.29*ray.z,-.43,.38);
      dark+=.060*bell(horizon+.62*u,.035,.14)*smoothstep(.12,.68,ray.z);
      dark+=.032*bell(ray.z,.13,.23);
      dark+=.059*bell(horizon-.042*sin(3.7*u),-.30,.105)*bell(u,.13,.62);
      dark+=.035*bell(horizon+.34*u,.10,.066)*bell(ray.z,.70,.30);
      vec3 steel=vec3(.934,.960,1.)*alloy.x+vec3(.989,.991,1.)*alloy.y
                +vec3(1.,.941,.837)*alloy.z+vec3(.918,.941,1.)*alloy.w;
      float stripe=boxLight(horizon+.11*u,.015,.083,.042)*bell(u,-.19,.66);
      float stage=dark+.70*key+.39*keyEdge+.50*bounce+.80*card+.21*bounceLine+.39*topLine+.22*stripe;
      float exposure=1.+.18*alloy.y+.03*alloy.z-.09*alloy.w;
      vec3 reflected=steel*pow(stage*exposure,1.11-.13*alloy.y+.10*alloy.w);
      float grazing=1.-clamp(dot(eye,normal),0.,1.);
      reflected+=.087*steel*grazing*grazing;
      float seam=exp(-pow(d/max(.012,2.1*aa),2.));
      float edgeLight=.022+.22*bell(horizon,.30,.36)*bell(u,-.24,.80)+.21*bell(u,-.62,.24);
      reflected+=steel*seam*edgeLight;
      float warm=alloy.z*ember*.18*bell(horizon,-.43,.066)*bell(u,.31,.51);
      reflected+=warm*vec3(1.,.55,.27);
      return reflected/(.88+.27*reflected);
    }
    vec2 sampleLiquid(vec2 p,vec2 stageScale){
      float cut=gesture.w,force=gesture.z;
      vec2 tip=gesture.xy*stageScale;
      vec2 a=normalize(axis.xy*stageScale+vec2(.00001,.00003));
      vec2 ortho=vec2(-a.y,a.x);
      float speed=axis.z;
      vec2 delta=p-tip;
      float hand=length(delta);
      float idle=1.-smoothstep(.10,.61,cut);
      float swell=tide.z;
      vec2 q=p+cut*.27*a;
      q+=(.15+.15*speed)*force*(1.-cut)*delta*exp(-5.8*hand*hand);
      q+=idle*(.042*swell*tide.xy+vec2(.020*sin(t*.67),.021*cos(t*.81)));
      q+=cut*.38*dot(q,a)*a;
      vec2 panel=vec2(q.x+.10*q.y-.028,q.y-.245*q.x);
      float breath=sin(.71*t-.88);
      float sweep=sin(.46*t+.39);
      float opening=.039*cos(.82*t-1.23);
      vec2 upperLeft=vec2(-.397-.047*breath-opening,.325+.030*sweep+opening);
      vec2 upperRight=vec2(.361+.043*breath+opening,.385-.030*sweep+opening);
      vec2 lowerLeft=vec2(-.364+.043*breath-opening,-.359-.023*sweep-opening);
      vec2 lowerRight=vec2(.386-.036*breath+opening,-.350+.029*sweep-opening);
      vec2 paneA=liquidPane(panel,upperLeft,.8,swell);
      vec2 paneB=liquidPane(panel,upperRight,3.2,swell);
      vec2 paneC=liquidPane(panel,lowerLeft,4.4,swell);
      vec2 paneD=liquidPane(panel,lowerRight,6.4,swell);
      float upper=meld(paneA.x,paneB.x,.085);
      float lower=meld(paneC.x,paneD.x,.085);
      float panes=meld(upper,lower,.086);
      vec2 source=mix(upperLeft,upperRight,smoothstep(-.43,.43,tide.x));
      vec2 gathering=q+vec2(.064*cos(4.9*q.y+.57*t),.042*sin(5.6*q.x-.79*t));
      float body=sqrt(dot(gathering,gathering*vec2(1.,1.10))+.031)-.637;
      float d=mix(body,meld(panes,travelingDrop(panel,source,swell),.033),idle);
      float lightTilt=mix(mix(paneA.y,paneB.y,(1.-smoothstep(-.048,.048,paneB.x-paneA.x))),
                          mix(paneC.y,paneD.y,(1.-smoothstep(-.048,.048,paneD.x-paneC.x))),
                          (1.-smoothstep(-.048,.048,lower-upper)));
      float h=surfaceWaves(q)+lightTilt*idle;
      if(force>.001||cut>.001){
        float metric=sqrt(delta.x*delta.x+delta.y*delta.y*.52+.0009);
        float contact=force*exp(-metric*metric*14.);
        h+=contact*(.11+.019*cos(20.*metric-t*3.));
        float radius=mix(.038,.224,smoothstep(.08,.72,cut));
        vec2 drop=vec2(dot(delta,a),dot(delta,ortho));
        drop.y+=cut*(.022*sin(11.*drop.x+.81*t)+.042*drop.x);
        drop*=vec2(mix(.85,.96,cut),1.07);
        d=meld(d,sqrt(dot(drop,drop)+.0013)-radius,.092+.102*(1.-cut));
        if(cut>.09){
          float take=smoothstep(.16,.38,cut);
          float thinning=1.-.64*smoothstep(.31,.73,cut);
          float pinch=smoothstep(.66,.94,cut);
          for(int j=0;j<3;j++){
            float i=float(j)-1.;
            float bend=.044*i+(.052+.041*speed)*sin(1.38*t+1.49*i);
            vec2 root=a*(.13-.28*cut)+ortho*(.157*i);
            vec2 end=tip-a*(radius*.67)+ortho*(i*radius*.48);
            float gauge=(.034+.012*speed)*thinning*(1.-.29*abs(i));
            float strand=weld(p,root,end,bend,gauge,.036);
            strand+=.40*(1.-take)+.21*pinch;
            d=meld(d,strand,.048);
            vec2 bead=p-(a*(.32+.088*i+.02*sin(2.*t+i))+ortho*(i*.146+.038*cos(i+t)));
            d=meld(d,length(bead)-(.009+.016*abs(i))*cut+.6*(1.-cut),.015);
          }
        }
      }
      float depth=max(0.,-d);
      // Extend the meniscus a little outside the silhouette so that fragments
      // underneath its antialiased edge see the same normal as the surface.
      float curved=clamp(-d,-.027,.50);
      float metal=.226*(sqrt(curved+.048)-sqrt(.048))+.025*(1.-exp(-13.*curved));
      metal+=h*smoothstep(-.014,.135,depth);
      return vec2(d,metal);
    }
    void main(){
      float aspect=size.x/size.y;
      // Leave room above the panes for the rising droplets at any aspect.
      vec2 stageScale=vec2(max(1.,aspect/1.55),1.18+.14*(1.-smoothstep(.75,1.32,aspect)));
      vec2 p=(gl_FragCoord.xy/size*2.-1.)*stageScale;
      float d=sampleLiquid(p,stageScale).x;
      float aa=max(.0015,.94*length(vec2(dFdx(d),dFdy(d))));
      if(d>aa) {
        color=vec4(0.,0.,0.,1.);
        return;
      }
      // A small, centered sample triangle keeps the bevel reflections
      // continuous across pixels even when the silhouette is moving.
      float e=clamp(2.2/min(size.x,size.y),.0032,.007);
      float north=sampleLiquid(p+vec2(0.,e),stageScale).y;
      float east=sampleLiquid(p+vec2(.866,-.5)*e,stageScale).y;
      float west=sampleLiquid(p+vec2(-.866,-.5)*e,stageScale).y;
      vec2 slope=vec2(1.155*(east-west),1.333*(north-.5*(east+west)))/e;
      vec3 n=normalize(vec3(-slope*vec2(.74,.76),1.));
      vec3 eye=normalize(vec3(-.13*p.x,-.29-.08*p.y,.96));
      vec3 silver=reflectAlloy(eye,n,p,d,aa);
      silver+=.008*filmGrain(gl_FragCoord.xy);
      color=vec4(max(silver,vec3(0.))*(1.-smoothstep(-aa,aa,d)),1.);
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
  for(const key of ['size','gesture','axis','tide','alloy','t','ember'])loc[key]=gl.getUniformLocation(program,key);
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
    // Each current pulls one upper pane into a droplet, then returns it.
    const rounds=t/8.3;
    const cycle=rounds%1;
    const swell=ramp((cycle-.08)/.42)*(1-ramp((cycle-.58)/.36));
    const direction=.77+.14*sin(t*.53)+.105*sin(t*.93+.32);
    const turn=ramp((cycle-.94)/.06);
    const side=Math.floor(rounds)%2===0?turn:1-turn;
    const heading=direction+(Math.PI-2*direction)*side;
    gl.uniform1f(loc.t,t);
    gl.uniform2f(loc.size,canvas.width,canvas.height);
    gl.uniform4fv(loc.alloy,alloy);
    gl.uniform1f(loc.ember,physics.emberGlow);
    gl.uniform4f(loc.gesture,x,y,pull,cut);
    gl.uniform4f(loc.axis,nx,ny,heat,physics.tension);
    gl.uniform3f(loc.tide,cos(heading),sin(heading),swell);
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
