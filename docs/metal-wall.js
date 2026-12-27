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
      float horizon = v + .063 * sin(3.2 * u + .17 * fluid.x);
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
      float room = (.016 + .056 * bell(u, .22, .78) + .061 * ray.z * ray.z)
        * (1. - .72 * flag);
      float face = room * (1. + .47 * titanium - .15 * iridium)
        + 1.13 * key + .62 * fill + .75 * sweep + .72 * strip + .61 * hair;
      float grazing = 1. - clamp(dot(eye, normal), 0., 1.);
      vec3 c = silver * (face + .14 * grazing * grazing * (.37 + .63 * key));
      float haze = .5 + .5 * sin(8.3 * u - 3.9 * v + p.y + fluid.x * .13);
      c += vec3(.043, .050, .072) * haze * (.35 + .65 * key);
      c += foil.z * (.275 + .43 * palladium) * vec3(1., .596, .26)
        * bell(horizon, -.485, .020 + blur) * bell(u, .38, .48);
      c += vec3(.29, .269, .237) * bell(horizon, .646, .012 + blur) * bell(u, .2, .55);
      // Soft shoulder for bright silver without a clipped white rim.
      return c / (.90 + .27 * c);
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
      float pull = .017 * (1. - fluid.y) / r2;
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
      float ridge = 8.9 * p.y - .93 * t;
      vec3 wave = vec3(9.5 * p.x + 6.7 * p.y - 1.29 * t + 1.8 * current.y,
                       10.3 * p.y - 7.3 * p.x + .91 * t + 1.5 * current.x,
                       25. * p.x + 2.6 * sin(ridge));
      float fold = .018 * sin(wave.x) + .014 * cos(wave.y) + .004 * sin(wave.z);
      vec2 foldSlope = .018 * cos(wave.x) * (9.5 * sx + 6.7 * sy + 1.8 * cy)
          - .014 * sin(wave.y) * (10.3 * sy - 7.3 * sx + 1.5 * cx)
          + .004 * cos(wave.z) * (25. * sx + 23.14 * cos(ridge) * sy);
      if (tug > .0001) {
        float separation = length(contact);
        float ring = 28. * separation - 10. * wake.z;
        fold += .004 * tug * wake.w * sin(ring);
        foldSlope += .004 * wake.w * (tugSlope * sin(ring)
          + 28. * tug * cos(ring) * contact / max(.0001, separation));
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
        float blur = .008 + .013 * foil.x + .004 * fluid.z + .034 * (1. - smoothstep(.001, .023, depth));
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

  function shapeBody(t, lobes, axes, spines, curves, tension) {
    const pulse = .5 + .5 * sin(.66 * t + .34 * sin(1.1 * t));
    const roll = .43 * sin(.53 * t - .64) + .20 * cos(.91 * t + .8);
    const driftX = .039 * sin(.71 * t);
    const driftY = .035 * cos(.52 * t + 1.1);
    const c = cos(roll), s = sin(roll);
    for (let i = 0; i < cores.length; i++) {
      const [baseX, baseY, radius, stretch, angle] = cores[i];
      const phase = 2.41 * i;
      const x = baseX * (.91 + .24 * pulse) + .065 * sin(.88 * t + phase);
      const y = baseY + .068 * sin(.64 * t - phase) + .028 * cos(1.35 * t + phase);
      writeLobe(lobes, axes, i, c * x - s * y + driftX, s * x + c * y + driftY,
        radius * (.99 + .19 * sin(.84 * t + phase)), stretch + .099 * cos(1.03 * t + phase),
        angle + roll + .66 * sin(.72 * t + phase));
    }
    writeLigament(spines, curves, 0, lobes[8], lobes[9], lobes[16], lobes[17],
      .074 * sin(.82 * t + .43), .023 + .031 * (1 - pulse), .052);
    for (let i = 0; i < arms.length; i++) {
      const [angle, reach, radius, phase, rate, anchor] = arms[i];
      const draw = .5 + .5 * sin(t * rate + phase + .29 * sin(.47 * t - phase));
      const stretch = ease((draw - .1) / .9);
      const turn = angle + roll + .46 * sin(t * (.58 + .041 * i) + phase);
      const r = .233 + (reach - .233) * stretch;
      const outX = cos(turn), outY = sin(turn);
      const x = outX * r + driftX;
      const y = outY * r * .78 + driftY;
      writeLobe(lobes, axes, 6 + i, x, y,
        radius * (1 + .17 * sin(1.1 * t + phase) - .24 * stretch),
        .17 + .36 * stretch, turn + .8 * sin(.97 * t - phase));
      const pinch = ease((stretch - (.52 + .15 * tension)) / .33);
      const bend = (.048 + .072 * stretch) * sin(.69 * t + phase + .52);
      writeLigament(spines, curves, i + 1, lobes[anchor * 4], lobes[anchor * 4 + 1],
        x, y, bend, .024 - .053 * pinch, .056 - .018 * stretch);
      // A small volume leaves the thinning ligament and falls into its lobe.
      const bead = ease((stretch - .51) / .34);
      const tangent = (.043 + .018 * sin(t + phase)) * bead;
      writeLobe(lobes, axes, 9 + i,
        x + outX * bead * .092 - outY * tangent,
        y + outY * bead * .069 + outX * tangent,
        .004 + bead * (.012 + .007 * sin(1.6 * t + phase)), .18 + .36 * bead, turn);
    }
  }

  function shapeDrag(t, pane, frame, velocity, memory, progress, force, energy, viscosity, spines, curves) {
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
      const trail = clamp(-.72 * forward - .28 * oldForward, 0, 1);
      const slide = clamp(.71 * cross + .29 * oldCross, -1, 1);
      const shear = abs(cross - oldCross);
      const returnFlow = progress * (1 - progress) * sin(PI * progress * 1.67);
      const phase = 1.71 + side * 1.88;
      const drift = .075 * sin(t * .94 + phase);
      const reach = min(space * .94, .077 + .51 * trail + .102 * abs(slide)
        + .092 * energy * max(0, -oldForward));
      const shortening = 1 - ease((progress - .056) / .89);
      const first = reach * shortening * (.72 + .28 * force);
      if (first < .008) continue;
      const bend = first * (.12 * sin(1.86 * t + phase) + .49 * (cross - oldCross)
        + .43 * oldCross * returnFlow);
      const slip = -first * (.62 * slide + .19 * oldCross);
      const root = min(.4, span * .34) * drift;
      const braid = .016 + .025 * trail + .004 * viscosity;
      const pinch = ease((progress - .22) / .55);
      const i = side * 3;
      writeLigament(spines, curves, i, -.012, root, first, root + slip, bend,
        (.0055 + .005 * (1 - energy) - .013 * pinch) * force, braid * force);
      const second = first * (.54 + .34 * trail + .09 * sin(t * 1.19 + phase));
      const root2 = root + (.17 + .09 * sin(t * .83 - phase)) * min(span, .9) * (side % 2 ? -1 : 1);
      const curve2 = -.59 * bend + second * (.1 + .31 * shear);
      writeLigament(spines, curves, i + 1, -.01, root2, second, root2 + slip * .79, curve2,
        (.0025 + .003 * trail - .009 * pinch) * force, braid * .54 * force);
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
        const forkTip = root + slip * branch - first * (.079 + .29 * split);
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
      returnTime = .44 + .62 * energy;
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

      time += dt * (1.07 - .31 * viscosity);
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
      const recoil = 1 - 1.21 * sin(progress * PI);
      const velocity = [tanh(vx) * fade * recoil, tanh(vy) * fade * recoil];
      const memory = [tanh(mx) * fade, tanh(my) * fade];
      const m = min(w, h);
      const pane = [box.x / m, (h - box.y) / m, (box.x + box.w) / m, (h - box.y - box.h) / m];
      shapeBody(time, lobe, lobeAxis, bodySpine, bodyCurve, tension);
      if (force > .001) {
        shapeDrag(time, pane, [w / m, h / m], velocity, memory, progress, force, energy * fade,
          viscosity, dragSpine, dragCurve);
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
      point(u, v) { gx = u; gy = v; },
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
