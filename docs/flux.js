// A soft-union liquid field with a separate, depth-tested pass for its fine threads.
// Coordinates are in units of half the canvas width. The front of the field is +Z.
window.IridiumSurface = function ({canvas, physics, stateInfo, notifySubscribers, still}) {
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'default'});
  if(!gl) return;
  const globals=`
    precision highp float;
    uniform float t;
    uniform vec4 gesture;    // tip.xy, attraction, separation
    uniform vec4 axis;       // outward direction.xy, energy, surface tension
    uniform vec4 origin;     // centre.xy, radius, longitudinal scale
    uniform vec4 limbs[7];   // control centres and radii
    uniform vec4 jet[60];    // four control points for each strand
    uniform vec4 grain[14];
  `;
  const quad=`#version 300 es
    out vec2 xy;
    void main(){
      xy=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.;
      gl_Position=vec4(xy,0.,1.);
    }`;
  const field=`
    float weld(float a,float b,float k){
      float h=max(k-abs(a-b),0.)/k;
      return min(a,b)-h*h*k*.25;
    }
    float seam(vec3 p,vec3 a,vec3 b,float ra,float rb) {
      vec3 v=b-a;
      float h=clamp(dot(p-a,v)/max(dot(v,v),.00001),0.,1.);
      return length(p-a-h*v)-mix(ra,rb,h*h*(3.-2.*h));
    }
    vec3 distort(vec3 p,float phase) {
      vec3 a=sin(p.zxy*5.4+p.yzx*3.4+phase+vec3(.3,3.,-2.2));
      vec3 b=sin(10.8*p.yzx+3.*a-phase*1.2);
      return p+.064*a+.017*b;
    }
    float map(vec3 p) {
      float f=gesture.w;
      vec3 v=p-vec3(origin.xy,0.);
      v.xy+=axis.xy*dot(axis.xy,v.xy)*(1./origin.w-1.);
      vec3 q=distort(v/origin.z,t*.84);
      float spin=dot(q,q)*.77+.13*sin(t*1.5+8.*q.z);
      q.xy=mat2(cos(spin),sin(spin),-sin(spin),cos(spin))*q.xy;
      float d=length(q*vec3(.96,1.,1.1))-.314;
      for(int i=0;i<7;i++){
        vec4 a=limbs[i];
        vec3 j=limbs[(i+1)%7].xyz;
        vec3 knee=a.xyz*.54+vec3(-a.y,a.x,j.z)*(.095+.18*sin(t*.86+float(i)*1.8));
        float r=.16+.04*sin(float(i)*3.1-t*.9);
        float root=seam(q,vec3(0),knee,.182,r);
        float end=seam(q,knee,a.xyz,r,a.w);
        d=weld(d,weld(root,end,.122),.139);
      }
      d*=origin.z*mix(1.,.82,f);
      if(gesture.z>.001){
        float height=.32*(1.-f)*(1.-smoothstep(0.,.72,length(gesture.xy)));
        vec3 tip=vec3(gesture.xy,.075+.043*sin(t)+height);
        vec3 dc=p-tip;
        float h=dot(axis.xy,dc.xy);
        dc.xy+=axis.xy*h*(.14+.13*sin(t*1.8));
        vec3 m=distort(dc*1.35,t+.4)/1.35;
        vec3 side=vec3(-axis.y,axis.x,0.);
        float size=gesture.z*(.044+.16*f+.024*axis.z);
        float moon=length(m)-size;
        moon=weld(moon,length(m+side*size*.87)-size*.58,.062*gesture.z);
        moon=weld(moon,length(m-side*size*.76)-size*.72,.065*gesture.z);
        if(f<.87){
          vec3 a=vec3(origin.xy,.03);
          vec3 n=tip-a;
          float u=clamp(dot(p-a,n)/max(.0001,dot(n,n)),0.,1.);
          float k=u*(1.-u);
          vec3 sag=side*k*(.21*sin(2.1*t)+.23*axis.z);
          float radius=mix(.16,size*.65,u)*(1.-3.4*k);
          float neck=length(p-a-u*n-sag)-radius*gesture.z*(1.-smoothstep(.47,.9,f));
          moon=weld(moon,neck,.072*gesture.z*(1.-.94*smoothstep(.4,.9,f)));
        }
        d=weld(d,moon,.119*gesture.z);
      }
      return d;
    }
    vec3 gradient(vec3 p) {
      // Central differences preserve edge highlights when the neck joins the core.
      vec2 e=vec2(.00175,0.);
      return normalize(vec3(map(p+e.xyy)-map(p-e.xyy),
        map(p+e.yxy)-map(p-e.yxy),map(p+e.yyx)-map(p-e.yyx)));
    }
  `;
  const coating=`
  out vec4 pixel;
  uniform vec4 metal;
  uniform float ember;
  float shine(float d,float width){float x=d/width;return exp(-x*x);}
  float strip(float x,float a,float b,float edge){return smoothstep(a-edge,a+edge,x)*(1.-smoothstep(b-edge,b+edge,x));}
  vec3 room(vec3 r){
    float u=r.x, v=r.y+.27*r.x-.16*r.z, z=r.z;
    vec3 steel=vec3(.81,.84,.96), white=vec3(.98,1.,1.), lilac=vec3(.56,.56,.71);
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
    a+=vec3(.57,.45,1.)*(.91*strip(z,-.24,-.17,.015)+.21*shine(z+.18,.11))*smoothstep(.3,.7,u)*(.44+metal.x*.68);
    a+=vec3(1.,.67,.29)*ember*(1.1*strip(u,-.36,-.21,.023)+.32*shine(u+.26,.12))*smoothstep(.11,.79,-z);
    a+=steel*.74*strip(panel,-.43,-.41,.012)*smoothstep(-.19,.25,z);
    return a;
  }

  vec4 lit(vec3 pos,vec3 n,float ao){
    vec3 view=normalize(vec3(-pos.xy*.18,1.));
    if(dot(n,view)<0.)n=-n;
    vec3 r=reflect(-view,n);
    float rim=clamp(1.-dot(n,view),0.,1.);
    vec3 c=room(r)*ao;
    float film=.5+.5*sin(16.*rim+4.*sin(pos.x*3.-pos.y*4.+t*.45)+pos.z*6.);
    vec3 tint=mix(vec3(.21,.19,.87),vec3(1.,.47,.23),film);
    c=pow(max(c,vec3(0.)),vec3(1.58-.94*metal.y+.26*metal.w))*.965;
    c*=mix(vec3(1.),vec3(.74,.78,1.45),metal.w);
    c=mix(c,c*vec3(1.26,.74,.48),.93*metal.z);
    c+=tint*(.055+.25*metal.w+.107*metal.x)*smoothstep(.14,.86,rim);
    c+=vec3(.82,.87,1.)*.68*rim*rim*rim;
    c+=vec3(.038,.044,.067)*rim;
    c+=.008*(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))-.5);
    vec3 excess=max(c-.79,vec3(0.));
    c=min(c,vec3(.79))+.225*(1.-exp(-4.35*excess));
    return vec4(c,1.);
  }`;
  const shell=`#version 300 es
    ${globals}
    in vec2 xy;
    ${coating}
    ${field}
    void main(){
      vec3 p=vec3(xy,.77);
      float dist=1.;
      for(int i=0; i<58; i++){
        dist=map(p);
        if(dist<.00055 || p.z<-.69)break;
        p.z-=dist*.62;
      }
      if(dist>.0022 || p.z<-.69)discard;
      vec3 n=gradient(p);
      // Flow grooves break up the studio reflections without breaking the silhouette.
      vec3 ripple=sin(p.xzy*19.+p.yxz*7.4+t*.82+1.3*sin(p.yzx*8.-t*.64));
      n=normalize(n+.12*ripple+.026*sin(2.7*ripple+p.yzx*46.));
      float occl=clamp(.50+.84*p.z+1.8*map(p+n*.125),.24,1.);
      gl_FragDepth=.5-.5*p.z;
      pixel=lit(p,n,occl);
    }`;
  const threadVS=`#version 300 es
    ${globals}
    layout(location=0) in vec2 uv;
    out vec3 p,n;
    out float occlusion;
    uniform int kind;
    vec3 linePoint(float s,int j) {
      int k=4*j;
      float v=1.-s,g=float(j);
      vec3 a=jet[k].xyz,b=jet[k+1].xyz,c=jet[k+2].xyz,d=jet[k+3].xyz;
      vec3 q=a*v*v*v+3.*s*v*(b*v+c*s)+d*s*s*s;
      float phase=5.2*s+.81*t+3.2*g;
      q+=s*v*vec3(.28*sin(phase),.31*sin(phase*.93+.6),.27*cos(phase+g));
      return q;
    }
    void main(){
      int j=gl_InstanceID;
      float u=uv.x,v=uv.y;
      if(kind==1){
        vec4 a=grain[j];
        float b=3.141593*u;
        n=vec3(cos(v)*sin(b),sin(v)*sin(b),cos(b));
        p=a.xyz+n*a.w;
        occlusion=.96;
      } else {
        float g=float(j);
        vec3 mid=linePoint(u,j);
        vec3 tangent=normalize(linePoint(u+.002,j)-linePoint(u-.002,j));
        vec3 a=normalize(cross(tangent,vec3(.01,.02,1.))),b=cross(tangent,a);
        float taper=pow(1.-u,4.);
        float swirl=v+u*8.+t;
        float w=jet[4*j].w;
        float amp=.22+.78*pow(.5+.5*sin(11.*u+g*1.4-2.*t),4.);
        float rad=w*(.08+.16*amp+.89*taper+.31*pow(u,8.));
        rad*=1.+.095*sin(3.*swirl+1.75*u);
        if(j>=6 && j<9) {
          float rupture=smoothstep(.58,.88,gesture.w);
          float edge=abs(u-.55+.02*sin(t+g));
          rad*=smoothstep(rupture*.46-.05,rupture*.46+.014,edge);
        }
        if(j>=9) {
          float ripple=.6+.4*cos(7.*u+g+t*1.7);
          rad=w*pow(1.-u,1.68)*(.6+.22*ripple+.22*sin(3.*v+4.*u+g));
          rad+=w*.032*pow(.5+.5*cos(13.*u-t*1.43+g),4.)*(1.-u);
        }
        n=normalize(cos(v)*a+sin(v)*b);
        p=mid+rad*n;
        n=normalize(n+.12*taper*tangent);
        occlusion=clamp(.84+.32*mid.z,.5,1.);
      }
      gl_Position=vec4(p.xy,-p.z,1.);
    }`;
  const threadFS=`#version 300 es
    ${globals}
    ${coating}
    in vec3 p,n;
    in float occlusion;
    ${field}
    void main(){
      vec3 normal=normalize(n);
      float visibility=occlusion;
      float margin=map(p);
      if(margin<.057) {
        vec3 base=gradient(p);
        vec3 ripple=sin(p.xzy*19.+p.yxz*7.4+t*.82+1.3*sin(p.yzx*8.-t*.64));
        base=normalize(base+.12*ripple+.026*sin(2.7*ripple+p.yzx*46.));
        float blend=smoothstep(.0,.057,margin);
        normal=normalize(mix(base,normal,blend));
        visibility=mix(clamp(.50+.84*p.z+1.8*map(p+base*.125),.24,1.),occlusion,blend);
      }
      pixel=lit(p,normal,visibility);
    }
  `;
  function link(vs,fs) {
    const program=gl.createProgram();
    for (const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
      const shader=gl.createShader(type);
      gl.shaderSource(shader,src);gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program,shader);gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    const loc={};
    for(const key of ['t','origin','axis','gesture','limbs','jet','grain','metal','ember','kind']){
      loc[key]=gl.getUniformLocation(program,key);
    }
    return {program,loc};
  }
  let liquid,wire;
  try {liquid=link(quad,shell); wire=link(threadVS,threadFS);}
  catch(err){console.warn(err.message);return;}
  gl.enable(gl.DEPTH_TEST);
  function mesh(m,n,half){
    const vao=gl.createVertexArray(),points=[],index=[];
    gl.bindVertexArray(vao);
    for(let i=0;i<=m;i++)for(let j=0;j<=n;j++){
      points.push(i/m,j*(half?1:2)*Math.PI/n);
      const k=i*(n+1)+j;
      if(i<m&&j<n)index.push(k,k+1,k+n+1,k+1,k+n+2,k+n+1);
    }
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(points),gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(index),gl.STATIC_DRAW);
    return count=>{gl.bindVertexArray(vao);gl.drawElementsInstanced(gl.TRIANGLES,index.length,gl.UNSIGNED_INT,0,count);};
  }

  const tubes=mesh(128,16,false),beads=mesh(20,16,false);
  const limbs=new Float32Array(28),jet=new Float32Array(15*16),grain=new Float32Array(14*4);
  const api=window.VenomEngine;
  const {cos,sin,abs,hypot,min,max,exp}=Math;
  const clamp=(x,a=0,b=1)=>max(a,min(b,x));
  const ramp=x=>{const u=clamp(x);return u*u*(3-2*u);};
  let t=1.19,x=.36,y=.16,goalX=x,goalY=y,vx=0,vy=0,heat=0,targetHeat=0;
  let pull=0,cut=0,extension=0,splitV=0,pointer=null,downX=0,downY=0;
  let nx=.89,ny=.46,inside=false,cooldown=0,paused=false,visible=false,previous=0,frame=0;
  let demoTime=-1;
  const alloy=[1,0,0,0];
  let quality=1,slow=0,stable=0;
  function configure({program,loc},cx,cy,scale,along){
    gl.useProgram(program);
    gl.uniform1f(loc.t,t);
    gl.uniform4f(loc.gesture,x,y,pull,cut);
    gl.uniform4f(loc.axis,nx,ny,heat,physics.tension);
    gl.uniform4f(loc.origin,cx,cy,scale,along);
    gl.uniform4fv(loc.metal,alloy);
    gl.uniform1f(loc.ember,physics.emberGlow);
    return loc;
  }
  function render(){
    const twist=.45+.47*sin(.54*t)+.2*cos(.93*t);
    const scale=1.-.24*cut-.044*pull;
    const along=1.-.39*cut;
    const push=cut*(.347+max(0,.50-hypot(x,y))*.41);
    const cx=-nx*push+x*.122*pull*(1-cut),cy=-ny*push+y*.122*pull*(1-cut);
    // Seven uneven streams breathe, fold across one another, and exchange mass.
    for(let i=0;i<7;i++){
      const phase=2.69*i+.92*t;
      const a=twist+.8976*i+.31*sin(.82*t+2.04*i)+.2*sin(t*.56+i);
      const r=.508+.127*cos(phase)+.122*cos(2*a-t*.83)+.057*sin(2.17*t+3.7*i);
      const z=.123*sin(1.8*i+t*.76)+.076*cos(2.3*a+.61*t);
      const w=.092+.082*cos(2.*i+t*.89)+.039*sin(1.17*t+1.24*i);
      limbs.set([cos(a)*r,sin(a)*r,z,clamp(w,.016,min(.215,.84-r))],4*i);
    }
    for(let j=0;j<6;j++){
      const a=twist+j*1.0472+.54*sin(j*2.76+t*.64);
      const b=a+.57+.4*sin(1.35*t+j)+.23*heat;
      const c=b+.43+.48*sin(2.4*j+t*.88);
      const peak=.90+.31*sin(.98*t+j*2.17);
      const point=(u,r,z)=>{
        const px=cos(u)*r*scale,py=sin(u)*r*scale;
        const d=(px*nx+py*ny)*(along-1);
        return [cx+px+d*nx,cy+py+d*ny,z*scale];
      };
      const width=(.029+.017*sin(t*.8+j*4.7))*(.9+.12*physics.tension);
      jet.set([...point(a,.073,-.038),width,
        ...point(a-.24,peak+.096,.38*sin(j+t*.72)),0,
        ...point(b,peak,.38*cos(j-t*.62)),0,
        ...point(c,.11+.06*sin(t+j),-.016),0],j*16);
    }
    // A forked bridge narrows at three slightly different rates before tearing.
    for(let j=0;j<3;j++){
      const bend=(j-1)*(.13+.074*sin(t*1.9+j))+.068*sin(t*1.7);
      const wx=x-cx,wy=y-cy;
      jet.set([cx,cy,0,(j===1?.058:.024)*pull,
        cx+wx*.36-ny*bend,cy+wy*.36+nx*bend,.1+.16*cos(j+t),0,
        x-wx*.31-ny*bend,y-wy*.31+nx*bend,.13+.06*sin(j-t),0,
        x,y,.075+.32*(1-cut)*(1-ramp(hypot(x,y)/.72)),0],96+16*j);
    }
    // Thin hooked extensions grow from the surface, tapering to needle points.
    for(let j=0;j<6;j++){
      const a=twist+j*1.0472+.32*sin(j*1.4+.73*t)+.52;
      const r=.6+.269*sin(1.08*t+2.25*j);
      const b=a+.36*sin(t*1.32+j*.78)+.24;
      const c=b+.28*cos(t+j*2.);
      const point=(u,rad,z)=>{
        const px=cos(u)*rad*scale,py=sin(u)*rad*scale;
        const d=(px*nx+py*ny)*(along-1);
        return [cx+px+d*nx,cy+py+d*ny,z*scale];
      };
      jet.set([...point(a,.056,.042),.12+.044*sin(j+1.72*t),
        ...point(a-.5,r*.87,.42*sin(j*2.+t*.9)),0,
        ...point(b-.36,r*1.22,.36*cos(j*.74-t*.62)),0,
        ...point(c,r,.17*cos(j+t)),0],144+j*16);
    }
    for(let j=0;j<11;j++){
      const u=2.4*j+.23*t+.16*sin(.81*t+j*.6);
      const rad=.69+.134*sin(1.42*j+t*.76)+.053*cos(t*1.36+j);
      let px=cos(u)*rad,py=sin(u)*rad;
      const drift=.6*pull*(1.-ramp(hypot(px-x,py-y)/.64));
      px+=drift*(x-px); py+=drift*(y-py);
      const r=.007+.028*(.5+.5*sin(2.87*j+.57*t))**3;
      grain.set([px,py,.21*cos(4.2*j+t),r],4*j);
    }
    for(let j=0;j<3;j++){
      const h=.39+.12*j+.045*sin(t*3.+j);
      const s=(j-1)*.047;
      grain.set([cx+(x-cx)*h-ny*s,cy+(y-cy)*h+nx*s,.17+.046*sin(t+j),
        (.012+.011*cos(j))*ramp((cut-.55)*3.7)],44+j*4);
    }
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    const l=configure(liquid,cx,cy,scale,along);
    gl.uniform4fv(l.limbs,limbs);
    gl.bindVertexArray(null);
    gl.drawArrays(gl.TRIANGLES,0,3);
    const w=configure(wire,cx,cy,scale,along);
    gl.uniform4fv(w.limbs,limbs);gl.uniform4fv(w.jet,jet);gl.uniform4fv(w.grain,grain);
    gl.uniform1i(w.kind,0);tubes(15);
    gl.uniform1i(w.kind,1);beads(cut>.55?14:11);
    canvas.classList.add('live');canvas.parentElement.classList.add('ready');
    stateInfo.separation=cut;stateInfo.attraction=pull;
    stateInfo.phase=cut>.87?'separated':cut>.02?(pointer===null?'merging':'stretching'):pull>.1?'attracted':'flow';
  }
  function resize(){
    const side=min(1580,Math.round(canvas.clientWidth*max(1.16,min(1.65*devicePixelRatio,2.2)*quality)));
    if(side!==canvas.width||side!==canvas.height){canvas.width=side;canvas.height=side;}
    gl.viewport(0,0,side,side);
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
