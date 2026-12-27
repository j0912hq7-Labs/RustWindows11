// SV09 desktop alloy. Distances are in units of the shortest canvas side.
(() => {
  'use strict';

  const vertex = `#version 300 es
    void main() {
      vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
      gl_Position = vec4(p * 2. - 1., 0., 1.);
    }`;
  const fragment = `#version 300 es
    precision highp float;
    out vec4 outColor;
    uniform vec2 size;
    uniform vec4 fluid; // clock, contact, speed, finish
    uniform vec4 pane; // left, top, right, bottom in wallpaper coordinates
    uniform vec4 pointer; // cursor and filtered window velocity
    uniform vec4 wake; // delayed window velocity, return progress, stored energy
    uniform vec3 foil; // viscosity, tension, ember
    uniform vec4 lobe[12]; // center, radius and inverse stretch
    uniform vec2 lobeAxis[12];
    uniform vec4 bodySpine[4], bodyCurve[4];
    uniform vec4 dragSpine[12], dragCurve[12];

    ${window.SVStudio}

    // The field carries signed distance and its two spatial derivatives.
    vec3 meld(vec3 a, vec3 b, float range) {
      float weight = clamp(.5 + .5 * (b.x - a.x) / range, 0., 1.);
      vec3 merged = mix(b, a, weight);
      merged.x -= range * weight * (1. - weight);
      return merged;
    }

    vec3 ligament(vec2 p, vec4 spine, vec4 curve) {
      vec2 offset = p - spine.xy;
      vec2 axis = spine.zw;
      vec2 side = vec2(-axis.y, axis.x);
      float x = dot(offset, axis);
      float y = dot(offset, side);
      float s = clamp(x / curve.x, 0., 1.);
      float ds = x > 0. && x < curve.x ? 1. / curve.x : 0.;
      float root = s * (1. - s);
      float arc = 16. * root * root;
      float arcSlope = 32. * root * (1. - 2. * s);
      float skew = .43 + 1.18 * s;
      float center = curve.y * arc * skew;
      float centerSlope = curve.y * (arcSlope * skew + arc * 1.18) * ds;
      float neck = curve.z * (.68 + .32 * arc);
      float taper = s * s * (3. - 2. * s);
      float back = 1. - taper;
      float tip = taper * taper;
      float width = neck + curve.w * (1.81 * back * back * back + .60 * tip * tip);
      float widthSlope = (.32 * curve.z * arcSlope
        + 6. * root * curve.w * (-5.43 * back * back + 2.4 * tip * taper)) * ds;

      // Soften the center line as a bridge narrows and breaks into two drops.
      float regular = sqrt(width * width + .0000008);
      float bevel = .0009 + .55 * regular;
      float bevelSlope = .55 * width * widthSlope / regular;
      float cap = max(max(-x, x - curve.x), 0.);
      float capSlope = x < 0. ? -1. : x > curve.x ? 1. : 0.;
      float cross = y - center;
      float fromCenter = sqrt(cap * cap + cross * cross + bevel * bevel);
      float radius = sqrt(width * width + bevel * bevel);
      float signWidth = sign(width);
      float d = fromCenter - bevel - signWidth * (radius - bevel);
      float along = (cap * capSlope - cross * centerSlope + bevel * bevelSlope) / fromCenter
        - bevelSlope - signWidth * ((width * widthSlope + bevel * bevelSlope) / radius - bevelSlope);
      return vec3(d, along * axis + cross / fromCenter * side);
    }

    vec3 draggedEdge(vec2 p, int side) {
      // All branches stay close to their own edge. Other pixels skip the work.
      vec3 field = vec3(1., 0., 0.);
      if (p.x < -.025 || p.x > .91 || abs(p.y) > .98) return field;
      int first = side * 3;
      for (int i = 0; i < 3; ++i) {
        int idx = first + i;
        vec4 curve = dragCurve[idx];
        if (curve.w > 0.) {
          field = meld(field, ligament(p, dragSpine[idx], curve), .008);
        }
      }
      return field;
    }

    vec3 reflectedMetal(vec3 eye, vec3 normal, vec2 p, float blur) {
      vec3 ray = reflect(-eye, normal);
      float u = ray.x + .15 * ray.y - .19 * ray.z;
      float v = ray.y - .24 * ray.x + .105 * ray.z;
      float horizon = v + .061 * sin(3.2 * u + .17 * fluid.x)
        + .021 * cos(u*5.7-v*1.4+.22*fluid.x);
      float titanium = float(fluid.w == 1.);
      float palladium = float(fluid.w == 2.);
      float iridium = float(fluid.w == 3.);
      vec3 silver = mix(vec3(.78, .845, .96), vec3(.95, .968, 1.), titanium);
      silver = mix(silver, vec3(.94, .909, .875), palladium);
      silver = mix(silver, vec3(.746, .805, .958), iridium);

      // Wide softboxes, a reflected black flag and thin grazing highlights.
      float key = boxLight(horizon, .195, .56, .083 + blur)
        * (.59 + .41 * bell(u, .14, .76));
      float fill = boxLight(horizon, -.91, -.66, .069 + blur)
        * boxLight(u, -.94, .65, .29);
      float sweep = bell(u + .14 * v, -.78, .071 + blur)
        * boxLight(v, -.5, .66, .32);
      float strip = bell(horizon, -.37, .027 + blur)
        * boxLight(u, -.82, .19, .23);
      float hair = bell(horizon, .108, .009 + blur)
        * (.3 + .7 * bell(u, -.29, .46));
      float flag = boxLight(u, .43, .72, .20 + blur)
        * boxLight(v, -.3, .27, .24);
      // Two vertical cutters break up broad white bands. A dim violet
      // return and a champagne edge separate the front and rear surfaces.
      float fresnelBar = bell(u-.31*v, .568, .022+blur)*boxLight(v,-.19,.76,.31);
      float blackCard = boxLight(u+.21*v,-.61,-.28,.079+blur)*boxLight(v,.37,.93,.12);
      float seams=bell(horizon-.043*u,-.135,.012+.61*blur)*bell(u,.58,.42);
      float room = (.011 + .049 * bell(u, .22, .78) + .064 * ray.z * ray.z)
        * (1. - .72 * flag);
      float face = room * (1. + .47 * titanium - .15 * iridium)
        + 1.32*key*(1.-.84*blackCard)+.61*fill+.91*sweep+.86*strip+.7*hair;
      float grazing = 1. - clamp(dot(eye, normal), 0., 1.);
      vec3 c = silver * (face + .14 * grazing * grazing * (.37 + .63 * key));
      float haze = .5 + .5 * sin(8.3 * u - 3.9 * v + p.y + fluid.x * .13);
      c += vec3(.043, .050, .072) * haze * (.35 + .65 * key);
      c += foil.z * (.275 + .43 * palladium) * vec3(1., .596, .26)
        * bell(horizon, -.485, .020 + blur) * bell(u, .38, .48);
      c += vec3(.29, .269, .237) * bell(horizon, .646, .012 + blur) * bell(u, .2, .55);
      float edge=pow(grazing,2.4);
      c+=mix(vec3(.20,.16,.36),vec3(.34,.29,.24),palladium)*fresnelBar*(.6+.46*iridium);
      c+=vec3(.52,.415,.345)*seams*.55;
      c+=mix(vec3(.14,.13,.22),vec3(.22,.192,.158),palladium)*edge*(.28+.72*haze);
      // Soft shoulder for bright silver without a clipped white rim.
      return c / (.861 + .335 * c);
    }

    void main() {
      float delta = min(size.x, size.y);
      vec2 frame = size / delta;
      vec2 uv = gl_FragCoord.xy / size;
      vec2 px = uv * frame;
      vec2 v = px - frame * vec2(.533, .519);
      vec2 p = v;

      vec2 nearPointer = px - pointer.xy;
      // Carry the two surface gradients through the flow. Quad derivatives of
      // this deformation leave a two-pixel grid in reflected light strips.
      const vec2 ex = vec2(1.,0.), ey = vec2(0.,1.);
      float r2 = .054 + dot(nearPointer, nearPointer);
      float pull = .020 * (1. - fluid.y) / r2;
      p -= nearPointer * pull;
      vec2 gx = (1. - pull) * ex + nearPointer * (2. * pull * nearPointer.x / r2);
      vec2 gy = (1. - pull) * ey + nearPointer * (2. * pull * nearPointer.y / r2);
      vec2 contact = px - clamp(px, pane.xw, pane.zy);
      float tug = fluid.y * exp(-11. * dot(contact, contact));
      vec2 tugSlope = -22. * tug * contact;
      vec2 offset = .14 * contact - .082 * pointer.zw - .066 * wake.xy;
      p += tug * offset;
      gx += tugSlope * offset.x + .14 * tug * abs(sign(contact.x)) * ex;
      gy += tugSlope * offset.y + .14 * tug * abs(sign(contact.y)) * ey;

      vec2 stretch = vec2(mix(1.30, .90, smoothstep(.92, 1.86, frame.x)),
                          mix(1.01, 1.29, smoothstep(1., 1.7, frame.x)));
      p *= stretch;
      gx *= stretch.x;
      gy *= stretch.y;
      float t = fluid.x;
      vec2 angle = vec2(3.7 * p.x + .72 * t, 4.1 * p.y - .84 * t);
      vec2 flow = vec2(4.9 * p.y - .89 * t + .56 * sin(angle.x),
                       4.4 * p.x + .77 * t + .47 * cos(angle.y));
      vec2 current = vec2(sin(flow.x), cos(flow.y));
      vec2 cx = cos(flow.x) * (4.9 * gy + 2.072 * cos(angle.x) * gx);
      vec2 cy = -sin(flow.y) * (4.4 * gx - 1.927 * sin(angle.y) * gy);
      vec2 wrinkle = 10.4 * p.yx + current * 1.78 + vec2(t, -t);
      p += .071 * current + .021 * sin(wrinkle);
      vec2 sx = gx + .071 * cx + .021 * cos(wrinkle.x) * (10.4 * gy + 1.78 * cx);
      vec2 sy = gy + .071 * cy + .021 * cos(wrinkle.y) * (10.4 * gx + 1.78 * cy);

      vec3 field = vec3(1., 0., 0.);
      for (int i = 0; i < 12; ++i) {
        vec4 ellipsoid = lobe[i];
        vec2 q = p - ellipsoid.xy;
        vec2 axis = lobeAxis[i];
        q -= axis * dot(q, axis) * ellipsoid.w;
        float radius = ellipsoid.z;
        float bevel = .44 * radius;
        float distance = sqrt(dot(q, q) + bevel * bevel);
        float roundedRadius = sqrt(radius * radius + bevel * bevel);
        vec2 gradient = (q - axis * dot(q, axis) * ellipsoid.w) / distance;
        float blend = i < 6 ? .088 : i < 9 ? .045 : .013;
        field = meld(field, vec3(distance - roundedRadius, gradient), blend);
      }
      for (int i = 0; i < 4; ++i) {
        field = meld(field, ligament(p, bodySpine[i], bodyCurve[i]), i == 0 ? .07 : .022);
      }
      vec2 ripple = vec2(17.2 * p.x - 1.1 * t + 2.8 * current.x,
                         22.7 * p.y + .7 * t + 1.7 * current.y);
      field.x += .0039 * sin(ripple.x) + .0029 * cos(ripple.y);
      field.yz = sx * field.y + sy * field.z
          + .0039 * cos(ripple.x) * (17.2 * sx + 2.8 * cx)
          - .0029 * sin(ripple.y) * (22.7 * sy + 1.7 * cy);

      if (fluid.y > .001) {
        vec2 mid = .5 * (pane.xy + pane.zw);
        vec3 thread = draggedEdge(vec2(px.x - pane.z, px.y - mid.y), 0);
        vec3 left = draggedEdge(vec2(pane.x - px.x, px.y - mid.y), 1);
        vec3 top = draggedEdge(vec2(px.y - pane.y, px.x - mid.x), 2);
        vec3 bottom = draggedEdge(vec2(pane.w - px.y, px.x - mid.x), 3);
        thread = meld(thread, vec3(left.x, -left.y, left.z), .007);
        thread = meld(thread, top.xzy, .007);
        thread = meld(thread, vec3(bottom.x, bottom.z, -bottom.y), .007);
        field = meld(field, thread, .019);
      }

      float d = field.x;
      float aa = max(.58 / delta, .73 * (abs(field.y) + abs(field.z)) / delta);
      float coverage = 1. - smoothstep(-aa, aa, d);
      float ridge = 8.9 * p.y - .93 * t + .26 * sin(.37*t);
      vec3 wave = vec3(9.5 * p.x + 6.7 * p.y - 1.29 * t + 1.8 * current.y,
                       10.3 * p.y - 7.3 * p.x + .91 * t + 1.5 * current.x,
                       25. * p.x + 2.6 * sin(ridge));
      float fold = .018 * sin(wave.x) + .014 * cos(wave.y) + .004 * sin(wave.z);
      vec2 foldSlope = .018 * cos(wave.x) * (9.5 * sx + 6.7 * sy + 1.8 * cy)
          - .014 * sin(wave.y) * (10.3 * sy - 7.3 * sx + 1.5 * cx)
          + .004 * cos(wave.z) * (25. * sx + 23.14 * cos(ridge) * sy);
      if (tug > .0001) {
        float separation = length(contact);
        float k=29.+13.*wake.w;
        float ring = k*separation-(10.+5.*wake.w)*wake.z;
        float rippleGain=.004+.0026*wake.w;
        fold += rippleGain*tug*wake.w*sin(ring);
        foldSlope += rippleGain*wake.w*(tugSlope*sin(ring)
          + k*tug*cos(ring)*contact/max(.0001,separation));
      }
      float studio = exp(-dot(v + vec2(.18, -.05), v + vec2(.18, -.05)) * 2.4);
      vec3 bg = vec3(.020, .023, .030) + vec3(.057, .065, .081) * studio;
      bg *= 1. - .30 * bell(d, .029, .048);
      bg += vec3(.023, .027, .035) * exp(-8.6 * abs(d));
      vec3 color = bg;
      if (coverage > 0.) {
        // Extend the meniscus through the AA band without a normal discontinuity.
        float meniscus = 2.1 / delta;
        float rounded = sqrt(d * d + meniscus * meniscus);
        float depth = .5 * (rounded - d);
        float root = sqrt(depth);
        float wetness = clamp((depth - .005) / .077, 0., 1.);
        float wet = wetness * wetness * (3. - 2. * wetness);
        float ledge = .056 + depth;
        float surfaceSlope = .0955 / root + (.031 * .056) / (ledge * ledge)
          + fold * (6. / .077) * wetness * (1. - wetness);
        vec2 normalSlope = (.5 * (d / rounded - 1.) * surfaceSlope) * field.yz + wet * foldSlope;
        vec3 normal = normalize(vec3(-normalSlope, .81));
        vec3 eye = normalize(vec3(-v * .34 + vec2(-.078, -.24), 1.));
        float blur = .006+.011*foil.x+.003*fluid.z+.029*(1.-smoothstep(.001,.021,depth));
        vec3 metal = reflectedMetal(eye, normal, p, blur);
        color = mix(bg, metal, coverage);
      }
      float vignette = 1. - .32 * smoothstep(.27, .97, length(v * vec2(.86, 1.03)));
      color *= vignette * (.69 + .31 * smoothstep(.017, .33, uv.x));
      color += .007 * filmGrain(gl_FragCoord.xy);
      outColor = vec4(color, 1.);
    }`;

  const { abs, cos, exp, hypot, max, min, PI, sin, tanh } = Math;
  const clamp = (x, low, high) => min(high, max(low, x));
  const ease = x => {
    const t = clamp(x, 0, 1);
    return t * t * (3 - 2 * t);
  };
  const finishes = ['obsidian-symbiote', 'liquid-titanium', 'palladium-ember', 'iridium-obsidian'];
  const cores = [
    [-.17, .074, .157, .36, -.51],
    [.122, -.064, .184, .29, -.38],
    [-.32, .115, .115, .41, -.34],
    [.234, .103, .112, .34, -1.38],
    [.227, -.2, .103, .31, .18],
    [-.112, -.145, .098, .44, .21],
  ];
  const arms = [
    [.16, .567, .102, .25, .85, 3],
    [2.43, .57, .083, 2.18, .72, 2],
    [4.54, .53, .093, 4.53, .94, 5],
  ];

  function writeLobe(lobes, axes, i, x, y, radius, stretch, angle) {
    lobes.set([x, y, radius, stretch], i * 4);
    axes.set([cos(angle), sin(angle)], i * 2);
  }

  function writeLigament(spines, curves, i, x, y, tipX, tipY, bend, neck, end) {
    const dx = tipX - x;
    const dy = tipY - y;
    const length = max(.008, hypot(dx, dy));
    spines.set([x, y, dx / length, dy / length], i * 4);
    curves.set([length, bend, neck, end], i * 4);
  }

  function shapeBody(t, lobes, axes, spines, curves, tension, current) {
    // The two pools exchange volume. Their relative motion is deliberately
    // slower than the surface transport, so a seam can thin and close again.
    const { driftX:dx, driftY:dy, spin, lift, reachX, reachY } = current;
    const tide = t + .35*sin(.51*t) + .16*sin(.23*t+1.4);
    const pulse = .5 + .5 * sin(.69*tide + .43*sin(1.1*t));
    const breakaway = ease((.62*sin(.57*tide-1.3)+.38*cos(.385*t+.6)+.12)/.86);
    const exchange = .13*sin(.51*t-.63) + .062*cos(.92*t);
    const roll = .54*sin(.53*t-.64)+.26*cos(.91*t+.8)+.24*sin(.31*t)+spin;
    const c=cos(roll),s=sin(roll);
    const driftX = .058*sin(.71*t)+dx;
    const driftY = .032*cos(.52*t+1.1)+dy;
    for (let i=0;i<cores.length;i++) {
      const [baseX,baseY,radius,stretch,angle] = cores[i];
      const phase=2.41*i, side=baseX<0?-1:1;
      const wave=sin(.59*tide+phase+.28*cos(.31*t+phase));
      const x=baseX*(.83+.29*pulse)+.064*sin(.88*t+phase)+side*.14*breakaway;
      const y=baseY*(1.14-.24*pulse)+.085*wave+.027*cos(1.35*t+phase)-side*.054*sin(.71*t);
      let centerX=c*x-s*y+driftX;
      let centerY=s*x+c*y+driftY;
      // A pointer collects the nearest mass first. The rest of the liquid
      // follows with a lower gain and the stored angular impulse.
      const rx=reachX-centerX, ry=reachY-centerY;
      const near=lift*(i>=2?.54:.27)*exp(-6.4*(rx*rx+ry*ry));
      centerX+=rx*near; centerY+=ry*near;
      const strain=.077*cos(1.03*t+phase)+.105*breakaway+.052*near;
      const size=radius*(1+.115*sin(.84*t+phase)+side*exchange-.48*strain);
      writeLobe(lobes,axes,i,centerX,centerY,size,
        clamp(stretch+strain,.13,.57),angle+roll+.82*sin(.72*t+phase));
    }
    writeLigament(spines,curves,0,lobes[0],lobes[1],lobes[4],lobes[5],
      .115*sin(.82*t+.43)+spin*.08,.049+.026*(1-pulse)-.100*breakaway,.054);
    for (let i=0;i<arms.length;i++) {
      const [angle,reach,radius,phase,rate,anchor]=arms[i];
      const draw=.5+.5*sin(tide*rate+phase+.39*sin(.47*t-phase));
      const stretch=ease((draw-.08)/.91);
      const turn=angle+.82*roll+.61*sin(t*(.58+.041*i)+phase)+.23*cos(.26*t+phase);
      const outX=cos(turn),outY=sin(turn);
      const r=.206+(reach-.206+.051*sin(.93*t-phase))*stretch;
      const startX=lobes[anchor*4],startY=lobes[anchor*4+1];
      const targetX=outX*r+driftX,targetY=outY*r*.78+driftY;
      const attract=lift*.45*exp(-5.2*((targetX-reachX)**2+(targetY-reachY)**2));
      const x=targetX+(reachX-targetX)*attract;
      const y=targetY+(reachY-targetY)*attract;
      const pinch=ease((stretch-(.43+.18*tension))/.47);
      const bend=(.052+.093*stretch)*sin(.75*t+phase+.52)+spin*.069;
      writeLobe(lobes,axes,6+i,x,y,
        radius*(.96+.22*sin(1.1*t+phase)-.33*stretch),
        .11+.43*stretch,turn+.91*sin(.97*t-phase));
      writeLigament(spines,curves,i+1,startX,startY,x,y,bend,
        .029-.057*pinch+.007*sin(1.47*t+phase),.062-.023*stretch);
      const bead=ease((stretch-.41)/.48);
      const tangent=(.05+.026*sin(1.18*t+phase))*bead;
      const advance=.092+.023*sin(t*2.14-phase);
      writeLobe(lobes,axes,9+i,
        x+outX*bead*advance-outY*tangent,y+outY*bead*advance*.82+outX*tangent,
        .004+bead*(.014+.007*sin(1.6*t+phase)),.21+.28*bead,turn+.28*sin(t+phase));
    }
  }

  function shapeDrag(t, pane, frame, velocity, memory, progress, force, energy, viscosity, spines, curves, grabX, grabY) {
    const [x, top, right, bottom] = pane;
    const [frameWidth, frameHeight] = frame;
    const [vx, vy] = velocity;
    const [mx, my] = memory;
    const spanX = max(0, right - x);
    const spanY = max(0, top - bottom);
    const sides = [
      [frameWidth - right, spanY, vx, vy, mx, my],
      [x, spanY, -vx, vy, -mx, my],
      [frameHeight - top, spanX, vy, vx, my, mx],
      [bottom, spanX, -vy, vx, -my, mx],
    ];
    curves.fill(0);
    for (let side = 0; side < 4; side++) {
      const [space, span, forward, cross, oldForward, oldCross] = sides[side];
      if (space < .014 || span < .02) continue;
      const trail = clamp(-.66 * forward - .40 * oldForward, 0, 1);
      const front = clamp(.8 * forward + .2 * oldForward,0,1);
      const touch = side < 2 ? grabY*.69 : grabX;
      const slide = clamp(.71 * cross + .29 * oldCross, -1, 1);
      const shear = min(1.35,hypot(cross - oldCross,.55*(forward-oldForward)));
      const returnFlow = progress * (1 - progress) * sin(PI * progress * 1.67);
      const phase = 1.71 + side * 1.88;
      const drift = .108 * sin(t * .94 + phase)+.05*cos(1.6*t+phase*.87);
      // Thin on a fast pass, carry more volume along the trailing edge.
      // Each strand has its own retraction delay and capillary overshoot.
      const lag=.045+.081*trail+.046*shear;
      const retract=ease((progress-lag)/(.97-lag));
      const echo=returnFlow*(.34+.41*energy);
      const speed=clamp(hypot(forward,cross),0,1);
      const reach = min(space*.94,(.064+.029*viscosity+.57*trail+.114*abs(slide)
        +.118*energy*max(0,-oldForward)+.054*shear)*(1-.45*front));
      const first = min(space*.965,reach*(1-retract+echo)*(.66+.34*force));
      if (first < .006) continue;
      const bend = first*(.15*sin(1.86*t+phase)+.45*(cross-oldCross)
        +.78*oldCross*returnFlow+.09*shear*cos(2.4*t+phase));
      const slip = -first*(.68*slide+.24*oldCross-.38*returnFlow*slide);
      const root = min(.66,span)*clamp(drift+touch*.65-.1*slide,-.38,.38);
      const braid = .017+.024*trail+.008*viscosity+.012*energy*shear;
      const pinch = ease((progress-.16-.13*trail)/.47);
      const i=side*3;
      const thinning=.011+.003*viscosity-.0086*speed;
      writeLigament(spines, curves, i, -.012, root, first, root + slip, bend,
        (thinning-.015*pinch)*force,braid*force*(1+.43*pinch));
      const second = min(space*.92,first*(.51+.31*trail+.12*sin(t*1.19+phase)+.12*returnFlow));
      const flip=(side%2?-1:1);
      const root2 = clamp(root + (.19+.074*sin(t*.83-phase))*min(span,.9)*flip,-.44*span,.44*span);
      const curve2 = -.59*bend+second*(.13+.26*shear)*flip;
      writeLigament(spines,curves,i+1,-.01,root2,second,root2+slip*.79,curve2,
        (.0047+.003*trail-.009*pinch-.002*shear)*force,braid*.61*force);
      const split = clamp(.86 * trail + .52 * shear + .22 * energy, 0, 1);
      if (split > .19) {
        // A daughter filament starts on the first ligament, close to its neck.
        const start = .27;
        const stem = first + .012;
        const length = hypot(stem, slip);
        const arc = start * (1 - start);
        const offset = bend * 16 * arc * arc * (.43 + 1.18 * start);
        const forkX = -.012 + stem * start - slip / length * offset;
        const forkY = root + slip * start + stem / length * offset;
        const branch = .31 + .62 * split;
        const forkTip = root + slip * branch - flip * first * (.086 + .26 * split + .12*returnFlow);
        writeLigament(spines, curves, i + 2, forkX, forkY, first * branch, forkTip,
          .24 * bend + .064 * first, (.0015 + .0027 * split - .007 * pinch) * force,
          braid * .29 * force);
      }
    }
  }

  function compile(gl) {
    const program = gl.createProgram();
    try {
      for (const [stage, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
        const shader = gl.createShader(stage);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        const success = gl.getShaderParameter(shader, gl.COMPILE_STATUS);
        if (success) gl.attachShader(program, shader);
        const error = success ? '' : gl.getShaderInfoLog(shader);
        gl.deleteShader(shader);
        if (!success) throw Error(error);
      }
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
      gl.useProgram(program);
      const loc = {};
      const uniforms = ['size', 'fluid', 'pane', 'pointer', 'foil', 'wake',
        'lobe[0]', 'lobeAxis[0]', 'bodySpine[0]', 'bodyCurve[0]', 'dragSpine[0]', 'dragCurve[0]'];
      for (const id of uniforms) loc[id.split('[')[0]] = gl.getUniformLocation(program, id);
      return { program, loc };
    } catch (error) {
      gl.deleteProgram(program);
      throw error;
    }
  }

  window.SV09Alloy = function(canvas) {
    const gl = canvas.getContext('webgl2', { alpha: false, depth: false, antialias: false });
    let gpu;
    let renderWidth = 0, renderHeight = 0;
    function init() {
      if (!gl) return;
      try {
        gpu = compile(gl);
        renderWidth = renderHeight = 0;
        canvas.dataset.backend = 'metal';
        delete canvas.dataset.error;
      } catch (error) {
        canvas.dataset.error = error.message;
        gpu = null;
        canvas.dataset.backend = 'poster';
      }
    }
    init();
    if (!gl) canvas.dataset.backend = 'poster';

    const lobe = new Float32Array(48), lobeAxis = new Float32Array(24);
    const bodySpine = new Float32Array(16), bodyCurve = new Float32Array(16);
    const dragSpine = new Float32Array(48), dragCurve = new Float32Array(48);
    let x = .53, y = .47, gx = x, gy = y;
    let vx = 0, vy = 0, mx = 0, my = 0, energy = 0;
    let held = false, force = 0, releasedForce = 0, age = 0, progress = 1, returnTime = .42;
    let sampleX = 0, sampleY = 0, last = 0;
    let box = { x: 0, y: 0, w: 0, h: 0 };
    let time = 1.49, quality = 1, slow = 0, fast = 0;

    const current = {driftX:0,driftY:0,spin:0,lift:0,reachX:0,reachY:0};
    let swayX=0, swayY=0, torque=0, impulse=0, grabbedX=0, grabbedY=0;
    let motionTime=0, livePointer=false;
    function transport(dt,viscosity,scale) {
      const stretchX=clamp(1.36-.23*canvas.clientWidth/scale,.9,1.3);
      const stretchY=clamp(.69+.35*canvas.clientWidth/scale,1.01,1.29);
      current.reachX=clamp((x-.533)*canvas.clientWidth/scale*stretchX,-.77,.77);
      current.reachY=clamp((.481-y)*canvas.clientHeight/scale*stretchY,-.57,.57);
      const px=tanh(vx),py=tanh(vy);
      const drive=held?.15+.85*energy:0;
      const liftGoal=livePointer ? .44+.56*impulse : 0;
      // Integrate a damped spring in substeps. A drag leaves a turning
      // moment even after the pointer stops or reverses direction.
      const n=max(1,Math.ceil(dt*80)),h=dt/n;
      for(let i=0;i<n;i++){
        const stiffness=19+9*(1-viscosity),damping=4.9+1.5*viscosity;
        const moveX=.098*px*drive+.072*current.reachX*current.lift;
        const moveY=.077*py*drive+.049*current.reachY*current.lift;
        const turn=clamp((current.reachX*py-current.reachY*px)*.98,-.45,.45)*drive;
        swayX+=(stiffness*(moveX-current.driftX)-damping*swayX)*h;
        swayY+=(stiffness*(moveY-current.driftY)-damping*swayY)*h;
        torque+=(15*(turn-current.spin)-3.75*torque)*h;
        current.driftX=clamp(current.driftX+swayX*h,-.135,.135);
        current.driftY=clamp(current.driftY+swayY*h,-.091,.091);
        current.spin=clamp(current.spin+torque*h,-.58,.58);
        current.lift+=(liftGoal-current.lift)*(1-exp(-h*5.4));
      }
      impulse*=exp(-dt*2.3);
    }

    function attach(win, point, stamp = performance.now()) {
      const px = point?.x ?? win.x, py = point?.y ?? win.y;
      if (held) {
        const elapsed = (stamp - last) * .001;
        if (elapsed > 0 && (px !== sampleX || py !== sampleY)) {
          const dt = clamp(elapsed, .004, .085);
          const scale = max(470, min(canvas.clientWidth, canvas.clientHeight) * 1.03) * dt;
          const dx = (px - sampleX) / scale, dy = (sampleY - py) / scale;
          const directionX = (win.x - box.x) / scale, directionY = (box.y - win.y) / scale;
          const genuineMove = box.w === win.w && box.h === win.h
            && hypot(directionX, directionY) <= .43 + 1.7 * hypot(dx, dy);
          const ax = genuineMove ? .87 * directionX + .13 * dx : dx;
          const ay = genuineMove ? .87 * directionY + .13 * dy : dy;
          const norm = max(1, hypot(ax, ay) / 3);
          const follow = 1 - exp(-dt * 28);
          const drag = 1 - exp(-dt * 6.7);
          vx += (ax / norm - vx) * follow;
          vy += (ay / norm - vy) * follow;
          mx += (vx - mx) * drag;
          my += (vy - my) * drag;
          energy = max(energy, tanh(hypot(vx, vy)));
          sampleX = px;
          sampleY = py;
          last = stamp;
        }
      } else {
        sampleX = px;
        sampleY = py;
        last = stamp;
        grabbedX=clamp((px-win.x)/max(1,win.w)-.5,-.42,.42);
        grabbedY=clamp(.5-(py-win.y)/max(1,win.h),-.42,.42);
        vx = vy = 0;
        mx *= .27;
        my *= .27;
        energy *= .31;
      }
      held = true;
      age = progress = 0;
      box = { x: win.x, y: win.y, w: win.w, h: win.h };
      force = max(force, .51);
    }

    function release() {
      if (!held) return;
      held = false;
      age = 0;
      releasedForce = force;
      const speed=tanh(hypot(vx,vy)),bend=tanh(hypot(mx-vx,my-vy));
      const speedX=tanh(vx),speedY=tanh(vy);
      returnTime=.52+.57*energy+.28*speed+.19*bend;
      // Recoil travels beyond the thinning necks, leaving a secondary wave.
      swayX-=.31*speedX*energy;
      swayY-=.22*speedY*energy;
      torque+=(grabbedX*speedY-grabbedY*speedX)*(.48+.72*energy);
    }

    function reset() {
      held = false;
      force = releasedForce = vx = vy = mx = my = energy = age = 0;
      progress = 1;
    }

    function update(dt, material) {
      const { viscosity, tension, emberGlow } = material.physics;
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h || !gpu || gl.isContextLost()) return;
      const hasContact = held || force > 0;
      const target = hasContact ? .041 : .051;
      if (dt > target) {
        fast = 0;
        if (++slow > 9) {
          quality = max(.72, quality - .07);
          slow = 0;
        }
      } else if (dt > 0 && dt < target * .90) {
        slow = max(0, slow - 1);
        if (++fast > 110) {
          quality = min(1, quality + .05);
          fast = 0;
        }
      }

      const density = min(1.65, Math.sqrt(2870000 / (w * h)), max(1.32, devicePixelRatio)) * quality;
      const width = max(1, Math.round(w * density)), height = max(1, Math.round(h * density));
      if (renderWidth !== width || renderHeight !== height) {
        if (canvas.width !== width) canvas.width = width;
        if (canvas.height !== height) canvas.height = height;
        gl.viewport(0, 0, width, height);
        renderWidth = width;
        renderHeight = height;
      }

      time += dt * (1.12 - .29 * viscosity + .22 * energy * force);
      const follow = 1 - exp(-dt * (13 - 6 * viscosity));
      x += (gx - x) * follow;
      y += (gy - y) * follow;
      if (held) {
        force += (1 - force) * (1 - exp(-dt * 18));
        if (performance.now() - last > 58) {
          vx *= exp(-dt * 9);
          vy *= exp(-dt * 9);
          mx *= exp(-dt * 3.5);
          my *= exp(-dt * 3.5);
        }
        energy *= exp(-dt * 1.04);
      } else if (force > 0) {
        age += dt;
        progress = min(1, age / (returnTime * (.92 + .36 * viscosity - .16 * tension)));
        force = releasedForce * (1 - ease(progress));
        if (progress === 1) reset();
      }

      const fade = 1 - ease(progress);
      const recoil = 1 - .83 * ease((progress-.08)/.6) + .16 * sin(progress*PI*2.7);
      const velocity = [tanh(vx) * fade * recoil, tanh(vy) * fade * recoil];
      const memory = [tanh(mx) * fade, tanh(my) * fade];
      const m = min(w, h);
      const pane = [box.x / m, (h - box.y) / m, (box.x + box.w) / m, (h - box.y - box.h) / m];
      transport(dt,viscosity,m);
      shapeBody(time, lobe, lobeAxis, bodySpine, bodyCurve, tension, current);
      if (force > .001) {
        shapeDrag(time, pane, [w / m, h / m], velocity, memory, progress, force, energy * fade,
          viscosity, dragSpine, dragCurve, grabbedX, grabbedY);
      }

      const { loc } = gpu;
      gl.uniform2f(loc.size, width, height);
      gl.uniform4f(loc.fluid, time, force, energy * fade, max(0, finishes.indexOf(material.preset)));
      gl.uniform4fv(loc.pane, pane);
      gl.uniform4f(loc.pointer, x * w / m, (1 - y) * h / m, ...velocity);
      gl.uniform4f(loc.wake, ...memory, progress, energy);
      gl.uniform3f(loc.foil, viscosity, tension, emberGlow);
      gl.uniform4fv(loc.lobe, lobe);
      gl.uniform2fv(loc.lobeAxis, lobeAxis);
      gl.uniform4fv(loc.bodySpine, bodySpine);
      gl.uniform4fv(loc.bodyCurve, bodyCurve);
      if (force > .001) {
        gl.uniform4fv(loc.dragSpine, dragSpine);
        gl.uniform4fv(loc.dragCurve, dragCurve);
      }
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      const phase = held ? 'attached' : force > 0 ? 'returning' : 'flow';
      if (canvas.dataset.flow !== phase) canvas.dataset.flow = phase;
    }

    const lost = event => {
      event.preventDefault();
      gpu = null;
      canvas.dataset.backend = 'poster';
      reset();
    };
    canvas.addEventListener('webglcontextlost', lost);
    canvas.addEventListener('webglcontextrestored', init);
    return {
      attach, reset, update, release,
      point(u, v) {
        if(!Number.isFinite(u)||!Number.isFinite(v))return;
        const now=performance.now(),dt=clamp((now-motionTime)*.001,.005,.11);
        if(livePointer)impulse=max(impulse,tanh(.65*hypot(u-gx,v-gy)/dt));
        motionTime=now;livePointer=true;gx=clamp(u,0,1);gy=clamp(v,0,1);
      },
      leave() {livePointer=false;},
      motion() {
        return {t:time,force,progress,energy,returnTime,rotation:current.spin,
          velocity:[vx,vy],memory:[mx,my],flow:canvas.dataset.flow,
          silhouette:[lobe[0],lobe[1],lobe[12],lobe[13],lobe[24],lobe[25]],
          reach:[0,12,24,36].map(i=>dragCurve[i]*force)};
      },
      active() { return held || force > 0; },
      dispose() {
        canvas.removeEventListener('webglcontextlost', lost);
        canvas.removeEventListener('webglcontextrestored', init);
        if (gpu) {
          gl.deleteProgram(gpu.program);
          gpu = null;
        }
      },
    };
  };
})();
