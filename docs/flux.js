// Closed 3D ribbon with viscous strands, a thin-film layer and four conductor finishes.
window.IridiumSurface = function ({ canvas:surface, physics, stateInfo, notifySubscribers, still }) {
  const gl = surface.getContext('webgl2', {antialias:true, alpha:true, powerPreference:'low-power'});
  if (!gl) return;
  const vertex = `#version 300 es
  precision highp float;
  layout(location=0) in vec2 uv;
  uniform float time;
  uniform vec4 touch, inertia;
  uniform vec2 orbit;
  uniform vec4 bead;
  out vec3 pos, normal;
  out float ao;
  mat2 rot(float r) { float s=sin(r), c=cos(r);return mat2(c,s,-s,c); }
  float crest(float t,float c,float k){return exp(-k*(1.-cos(t-c)));}
  vec3 curve(float u){
    vec3 p=vec3(2.83*cos(u)+.32*sin(2.*u-time*.33),
      1.62*sin(2.*u)+.18*cos(u+time*.54),1.2*sin(u)+.21*cos(3.*u-time*.42));
    p.yz=rot(-.08+.12*sin(time*.56))*p.yz;
    return p;
  }
  vec3 body(float u,float v){
    vec3 c=curve(u), t=normalize(curve(u+.002)-curve(u-.002));
    vec3 n=normalize(cross(t,vec3(0.,0.,1.))), b=cross(t,n);
    float spin=2.*u+.5*sin(5.*u+time*.56)-.33*time;
    float a=v+spin;
    float s=.89+.27*sin(3.*u+time*.43)+.15*cos(6.*u-time*.38)+.09*sin(u-.53*time);
    s+=.057*cos(3.*a+sin(4.*u+time*.53))+.042*sin(5.*a+2.*u);
    s+=.017*sin(7.*a-3.*u+.5*time)+.075*sin(2.*v+4.*u+time*.34);
    s=max(.105,s);
    float fold=pow(.5+.5*cos(6.*a+1.2*sin(u*3.+time*.6)),4.);
    s*=1.+.064*fold+.022*sin(10.*a+sin(7.*u));
    float compression=.66+.13*sin(u*3.+time*.52)+.14*inertia.y;
    vec3 p=c+s*(cos(a)*(cos(spin)*n-sin(spin)*b)
               +compression*sin(a)*(sin(spin)*n+cos(spin)*b));
    float tip=crest(u,6.20,37.)*crest(v,.1,8.)+
              .87*crest(u,3.13,37.)*crest(v,3.1,9.)+
              .7*crest(u,2.36,39.)*crest(v,3.3,7.);
    p+=tip*((p-c)*.64+t*1.3);
    if(bead.w<0.){
      float k=bead.x,delta=.65*k+.18*sin(u*5.+k*12.);
      float d=.91+.34*sin(2.*u+time*.44+k*5.)+.17*cos(5.*u-k);
      float angle=3.*u+k*2.16+delta+time*.24;
      float thin=.022+.122*pow(.5+.5*cos(6.*u+k+time*.55),3.);
      p=c+(cos(angle)*n+sin(angle)*b)*d+thin*(cos(v)*n+sin(v)*b);
    }
    p.xy=rot(.47+.14*sin(.38*time))*p.xy;
    p.yz=rot(orbit.y+.14*sin(time*.36))*p.yz;
    p.xz=rot(orbit.x-.21+.13*cos(time*.34))*p.xz;
    vec2 d=p.xy-touch.xy;
    float r=length(d), weight=exp(-1.05*r*r)*touch.z;
    p+=weight*vec3(.32*d+.24*inertia.zw,.53+.19*cos(3.9*r-touch.w));
    return p;
  }
  void main(){
    float u=uv.x,v=uv.y;
    if(bead.w<=0.){
      pos=body(u,v);
      vec3 du=body(u+.001,v)-body(u-.001,v);
      vec3 dv=body(u,v+.001)-body(u,v-.001);
      normal=normalize(cross(dv,du));
      ao=clamp(.68+.24*pos.z+.086*length(pos.xy), .28,1.);
    }else{
      normal=vec3(cos(u)*sin(v),sin(u)*sin(v),cos(v));
      float wave=time*.68+bead.x+bead.y;
      vec3 s=vec3(1.+.09*sin(wave),1.-.09*sin(wave),1.);
      pos=bead.xyz+vec3(.09*cos(wave),.16*sin(wave),.01)+normal*s*bead.w;
      pos.xy+=touch.z*.18*normalize(pos.xy);normal/=s; ao=.97;
    }
    gl_Position=vec4(pos.xy/4.99,-pos.z/8.,1.);
  }`;
  const fragment = `#version 300 es
  precision highp float;
  in vec3 pos, normal;
  in float ao;
  out vec4 pixel;
  uniform vec4 metal;
  uniform float ember;
  float shine(float d,float width){float x=d/width;return exp(-x*x);}
  float strip(float x,float a,float b,float edge){return smoothstep(a-edge,a+edge,x)*(1.-smoothstep(b-edge,b+edge,x));}
  vec3 room(vec3 r){
    float u=r.x, v=r.y+.27*r.x-.16*r.z, z=r.z;
    vec3 steel=vec3(.76,.84,.98), white=vec3(.98,1.,1.), lilac=vec3(.56,.56,.71);
    vec3 a=vec3(.008,.011,.017);
    a+=steel*(.34*shine(v-.9,.36)+.215*shine(v+.68,.27));
    a+=white*(1.05*strip(v,.43,.69,.042)*smoothstep(-.74,.25,z)+.27*shine(v-.79,.19));
    a+=steel*(.72*strip(v,-.61,-.34,.04)*(1.-smoothstep(-.45,.6,z)));
    a+=white*(.91*shine(v+.32,.024)+.17*shine(v+.27,.065))*smoothstep(-.4,.6,-z);
    a+=lilac*.23*shine(v+.87,.16);
    float panel=u-.2*r.y;
    a+=white*(1.14*strip(panel,-.78,-.52,.028)+.17*shine(panel+.7,.23))*smoothstep(-.15,.52,z);
    a+=vec3(1.,.92,.82)*(.94*strip(panel,.51,.57,.023)+.16*shine(panel-.73,.22))*smoothstep(.24,.83,z);
    a+=vec3(.85,.94,1.)*(1.12*strip(z,-.475,-.39,.023)+.2*shine(z+.48,.15))*smoothstep(-.5,.3,-u);
    a+=steel*.62*shine(z-.0,.11)*smoothstep(.44,.9,u);
    a+=white*.91*shine(z-.04,.017)*smoothstep(.55,.93,u);
    a+=vec3(.49,.64,.99)*.2*shine(v+.035,.055)*smoothstep(.31,.93,z);
    a+=white*.58*shine(v-.11,.013)*smoothstep(.88,.99,z);
    a+=vec3(.74,1.,.15)*(.91*strip(z,-.24,-.17,.015)+.21*shine(z+.18,.11))*smoothstep(.3,.7,u)*(.48+metal.x*.53);
    a+=vec3(1.,.67,.29)*ember*(1.1*strip(u,-.36,-.21,.023)+.32*shine(u+.26,.12))*smoothstep(.11,.79,-z);
    a+=steel*.74*strip(panel,-.43,-.41,.012)*smoothstep(-.19,.25,z);
    return a;
  }
  void main(){
    vec3 n=normalize(normal), view=normalize(vec3(-pos.xy*.041,1.));
    if(dot(n,view)<0.)n=-n;
    vec3 r=reflect(-view,n);
    float edge=pow(1.-abs(dot(n,view)),3.);
    vec3 color=room(r)*ao;
    float oil=sin(pos.x*1.64-pos.y*.93+1.6*sin(pos.z+pos.y));
    vec3 interference=.5+.5*cos(vec3(.4,2.7,4.5)+abs(dot(n,view))*11.+1.9*oil);
    color=pow(max(color,vec3(0.)),vec3(1.29-.66*metal.y+.14*metal.w))*.96;
    color*=mix(vec3(1.),vec3(.74,.82,1.26),metal.w);
    color=mix(color,color*vec3(1.26,.77,.49),.90*metal.z);
    color+=interference*(.064+.19*metal.w+.072*metal.x)*smoothstep(.19,.93,1.-abs(dot(n,view)));
    color+=vec3(.78,.85,1.)*edge*.48;
    color+=vec3(.034,.045,.067)*pow(1.-abs(n.z),1.8);
    color+=.009*(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))-.5);
    pixel=vec4(color,1.);
  }`;
  const program=gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
    const shader=gl.createShader(type);
    gl.shaderSource(shader,src);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) {console.warn(gl.getShaderInfoLog(shader));return;}
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) return;
  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);
  const uniform=k=>gl.getUniformLocation(program,k);
  const time=uniform('time'),touch=uniform('touch'),bead=uniform('bead');
  function mesh(m,n,half){
    const vao=gl.createVertexArray(),points=[],index=[];
    gl.bindVertexArray(vao);
    for(let i=0;i<=m;i++)for(let j=0;j<=n;j++){
      points.push(i*2*Math.PI/m,j*(half?1:2)*Math.PI/n);
      const k=i*(n+1)+j;
      if(i<m&&j<n)index.push(k,k+1,k+n+1,k+1,k+n+2,k+n+1);
    }
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(points),gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(index),gl.STATIC_DRAW);
    return ()=>{gl.bindVertexArray(vao);gl.drawElements(gl.TRIANGLES,index.length,gl.UNSIGNED_INT,0);};
  }
  const compact=surface.clientWidth<510;
  const metal=uniform('metal'),ember=uniform('ember'),orbit=uniform('orbit'),inertia=uniform('inertia');
  const drawBody=compact?mesh(280,80,false):mesh(416,120,false),drawThread=mesh(384,20,false),drawBead=mesh(40,22,true);
  const beads=[[-3.1,1.35,.2,.17],[-3.33,.92,-1,.053],[.95,3.42,.5,.102],[3.51,.71,.3,.21],[3.77,.17,.2,.045],[-3.57,-1.67,.3,.078],[-.84,-3.46,-.1,.14],[-1.29,-3.74,.3,.058],[2.87,-1.79,.2,.09]];
  let x=0,y=0,tx=0,ty=0,force=0,impact=0,angle=0,tilt=0,yaw=0,pitch=0,last=null,dx=0,dy=0;
  let t=.4,previous=0,frame=0,visible=false,paused=false,scale=1,slow=0,stable=0,drag=null;
  let alloy=[1,0,0,0];
  const {VenomEngine:api}=window;
  const wave=()=>{force=impact=1.12;wake();};
  api.strike=(u=0,v=0,power=1)=>{
    x=tx=u*4.99;y=ty=v*4.99;
    impact=Math.min(1.5,Math.max(.1,power));notifySubscribers('strike');wake();
  };
  function interact(e){
    if(still.matches || paused) return;
    const r=surface.getBoundingClientRect();
    const a=(e.clientX-r.left-r.width*.5)/r.width*9.98,b=(r.height*.5-e.clientY+r.top)/r.height*9.98;
    if(last) {
      const dt=Math.max(8,e.timeStamp-last);
      dx=Math.max(-1.8,Math.min(1.8,24*(a-tx)/dt));
      dy=Math.max(-1.8,Math.min(1.8,24*(b-ty)/dt));
      const shear=Math.hypot(dx,dy);
      impact=Math.min(1.38,.18+Math.max(impact,shear/(.5+physics.shearThreshold)));
      if(drag!==null){yaw+=(a-tx)*.28;pitch=Math.min(.93,Math.max(-.93,pitch+(ty-b)*.18));}
    }else{x=a;y=b;}
    tx=a;ty=b;last=e.timeStamp;
  }
  surface.addEventListener('pointermove',interact);
  surface.addEventListener('pointerdown',e=>{
    if(e.button!==0||still.matches||paused)return;
    last=null;interact(e);drag=e.pointerId;
    surface.setPointerCapture(drag);wave();
  });
  const release=()=>{drag=null;last=null;};
  surface.addEventListener('lostpointercapture',release);
  surface.addEventListener('pointerleave',()=>{if(drag===null)last=null;});
  function resize(){
    // Preserve thin specular edges even on a 1x display under transient load.
    const density=Math.max(1.4,Math.min(1.75*devicePixelRatio,2.3)*scale);
    const side=Math.min(1700,Math.round(surface.clientWidth*density));
    if(surface.width!==side||surface.height!==side)surface.width=surface.height=side;
    gl.viewport(0,0,side,side);
  }
  function render(){
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.uniform1f(time,t);
    gl.uniform4f(touch,x,y,force,force*2.);
    gl.uniform4f(inertia,physics.viscosity,physics.tension,dx,dy);
    gl.uniform2f(orbit,angle,tilt);
    gl.uniform4fv(metal,alloy);
    gl.uniform1f(ember,physics.emberGlow);
    gl.uniform4f(bead,0,0,0,0);drawBody();
    for(let i=1;i<=3;++i){gl.uniform4f(bead,i,0,0,-1);drawThread();}
    for(const b of beads){gl.uniform4fv(bead,b);drawBead();}
    if(!surface.classList.contains('live')) {
      surface.classList.add('live');surface.parentElement.classList.add('ready');
    }
  }
  const setAlloy=k=>alloy.map((_,i)=>i===k?1:0);
  function draw(now){
    frame=0;
    if(!visible||document.hidden||gl.isContextLost())return;
    const finish=setAlloy(api.getState().presets.indexOf(stateInfo.preset));
    if(paused||still.matches){alloy=finish;render();return;}
    frame=requestAnimationFrame(draw);
    const elapsed=previous?now-previous:34;
    if(elapsed<(force>.08||drag!==null?15:31))return;
    const dt=Math.min(.066,elapsed*.001);
    // Ignore background gaps. Restore sampling density after a sustained smooth run.
    if (elapsed>58 && elapsed<240) {
      stable=0;
      if (++slow>=16) {scale=Math.max(.64,scale-.12);resize();slow=0;}
    } else if (elapsed<45) {
      slow=Math.max(0,slow-1);
      if (scale<1 && ++stable>=90) {scale=Math.min(1,scale+.12);resize();stable=0;}
    } else {stable=0;}
    stateInfo.frameTimeMs=.15*elapsed+.85*stateInfo.frameTimeMs;
    previous=now;t+=dt*(.86-.65*physics.viscosity);
    const damp=1.-Math.exp(-dt*(13.-7.*physics.viscosity));
    x+=(tx-x)*damp;y+=(ty-y)*damp;
    angle+=(yaw-angle)*damp;tilt+=(pitch-tilt)*damp;
    if(drag===null){yaw*=1.-dt*.68;pitch*=1.-dt*.86;}
    force+=(impact-force)*damp;impact*=Math.exp(-dt*(6.-3.*physics.viscosity));
    dx*=.87;dy*=.87;stateInfo.shear=force;
    alloy=alloy.map((a,i)=>a+(finish[i]-a)*damp);
    render();
  }
  function wake(){if(!frame && visible) frame=requestAnimationFrame(draw);}
  api.subscribe(s=>{if(s.reason==='preset'&&!paused&&!still.matches)wave();else wake();});
  stateInfo.mode='webgl2-surface';
  resize();
  new ResizeObserver(()=>{resize();wake();}).observe(surface);
  new IntersectionObserver(([entry])=>{
    visible=stateInfo.visible=entry.isIntersecting;
    if(visible){resize();previous=0;wake();}
  }).observe(surface);
  document.addEventListener('visibilitychange',()=>{previous=0;wake();});
  document.addEventListener('metal-pause',e=>{paused=stateInfo.paused=e.detail;previous=0;wake();});
  still.addEventListener('change',wake);
  surface.addEventListener('webglcontextlost',()=>{
    stateInfo.contextLost=true;stateInfo.mode='static';
    surface.classList.remove('live');surface.parentElement.classList.remove('ready');
  });
  return true;
};
