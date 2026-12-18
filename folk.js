// The people of the building: on the balconies and in the lit rooms. They move all the time, also while the building turns.
// Simple 3D figures drawn over the picture with the same camera as the film (folk-data.js), so each one stays on his own balcony.
// Nobody is put in a home that is free. Point at somebody (or touch him) and he waves.
const Folk = (() => {
  const cv = document.getElementById('folk'), street = document.getElementById('street'), none = { turn() {}, fly() {}, hit: () => false, hello() {} };
  if (!cv || !window.THREE || typeof FOLK === 'undefined') return none;
  const T = THREE, calm = matchMedia('(prefers-reduced-motion: reduce)').matches; let ren;
  try { ren = new T.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, powerPreference: 'high-performance' }); } catch (e) { cv.remove(); return none; }
  ren.setClearColor(0, 0); const scene = new T.Scene(), cam = new T.PerspectiveCamera(45, 16 / 9, 1, 400); cam.rotation.order = 'YXZ';
  const mix = (a, b, k) => a + (b - a) * k, sm = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, { sin, cos, PI } = Math;

  // ---- shapes: each is one drawing for all people together
  const lathe = (pts, n) => new T.LatheGeometry(pts.map((p) => new T.Vector2(p[0], p[1])), n || 14), cap = []; for (let i = 0; i <= 10; i++) { const a = -PI / 2 + i / 10 * PI; cap.push([cos(a) * 0.5 + 1e-4, sin(a) * 0.5 + (i > 5 ? 1 : 0)]); if (i === 5) cap.push([0.5, 1]); }
  const GEO = { limb: lathe(cap, 10), ball: new T.SphereGeometry(0.5, 14, 10), box: new T.BoxGeometry(1, 1, 1), rod: new T.CylinderGeometry(0.5, 0.5, 1, 14),
    body: lathe([[0.001, 0], [0.36, 0], [0.4, 0.08], [0.35, 0.4], [0.42, 0.7], [0.5, 0.86], [0.44, 0.95], [0.2, 1], [0.001, 1.01]]), robe: lathe([[0.001, 0], [0.5, 0], [0.47, 0.2], [0.41, 0.55], [0.4, 0.72], [0.46, 0.9], [0.4, 0.97], [0.18, 1], [0.001, 1.01]]) };
  const MAX = 420, mat = new T.ShaderMaterial({ transparent: true, side: T.DoubleSide, uniforms: { eye: { value: new T.Vector3() }, all: { value: 1 } },
    vertexShader: `attribute vec3 tone; attribute vec4 rail; attribute vec4 lim; attribute vec3 how; varying vec3 vP, vN, vC; varying vec4 vR, vL; varying vec3 vH;
      void main(){ vec4 p = instanceMatrix * vec4(position, 1.); vP = p.xyz; mat3 m = mat3(instanceMatrix); vN = m * (normal / vec3(dot(m[0],m[0]), dot(m[1],m[1]), dot(m[2],m[2]))); vC = tone; vR = rail; vL = lim; vH = how; gl_Position = projectionMatrix * viewMatrix * p; }`,
    fragmentShader: `precision highp float; uniform vec3 eye; uniform float all; varying vec3 vP, vN, vC; varying vec4 vR, vL; varying vec3 vH;
      void main(){ // rail: a point of the rail and the way out. lim: the floor, the sides of the window, solid wall. how: seen, in a room, tone of the light
        vec3 n = vec3(vR.z, 0., vR.w), d = vP - eye, a = normalize(vN), v = normalize(eye - vP); if (dot(a, v) < 0.) a = -a; float al = vH.x * all, dn = dot(n, d);
        float top = .5 + .5 * a.y, out_ = max(0., dot(a, n)), rim = pow(1. - max(0., dot(a, v)), 2.5); vec3 warm = vec3(1., .74, .46), c;
        if (vH.y > .5) c = vC * warm * (.5 + .5 * top + .2 * out_) + warm * rim * .22; else c = vC * warm * (.56 + .42 * top + .26 * out_) + warm * (rim * .3 + .03);
        if (dn < 0.) { vec3 r0 = vec3(vR.x, 0., vR.y); float t = dot(n, r0 - eye) / dn; vec3 q = eye + d * t;
          if (t > 0. && t < 1.12) { float h = (t < 1. ? q.y : vP.y) - vL.x; if (h < .03 || h > 2.72) discard; if (h < 1.04) { if (vL.w > .5) discard; c = mix(c, vec3(.3, .23, .15), .3); if (h > 1.) c = mix(c, vec3(.62, .5, .34), .6); } }
          if (vH.y > .5) { float s = dot(n, r0 - n * .92 - eye) / dn; vec3 g = eye + d * s; float u = dot(g - r0, vec3(n.z, 0., -n.x)), w = vL.z - vL.y, m = abs(u - (vL.y + w * .5)); if (u < vL.y + .05 || u > vL.z - .05 || g.y - vL.x > 2.5 || m < .035) discard; c = mix(c, vec3(.95, .68, .36), .16); } }
        gl_FragColor = vec4(c, al); }` });
  const SET = {}; for (const k in GEO) { const m = new T.InstancedMesh(GEO[k], mat, MAX); m.frustumCulled = false; const at = {}; for (const [n, s] of [['tone', 3], ['rail', 4], ['lim', 4], ['how', 3]]) { at[n] = new T.InstancedBufferAttribute(new Float32Array(MAX * s), s); at[n].setUsage(T.DynamicDrawUsage); m.geometry.setAttribute(n, at[n]); } m.instanceMatrix.setUsage(T.DynamicDrawUsage); scene.add(m); SET[k] = { m, at, n: 0 }; }

  // ---- who they are
  const col = (h) => { const c = new T.Color(h); return [c.r, c.g, c.b]; }, SKIN = ['#b98560', '#c99a74', '#9c6a48', '#d6ab86'].map(col), HAIR = ['#17110d', '#22170f', '#2c1d12'].map(col), TOP = ['#e9e4da', '#6f97b0', '#b8533a', '#728a66', '#d8b67c', '#4a5a78', '#c2ced4'].map(col), LEG = ['#3d4250', '#6b6050', '#34405a', '#8a7c68'].map(col), WHITE = col('#f1ece1'), BLACK = col('#26242b'), WOOD = col('#6f4a2c'), CREAM = col('#d8c7a6'), CAP = col('#e8d9b4'), SHAWL = ['#26242b', '#7c8b93', '#a98d77'].map(col);
  // kind: m a man, o a man in a dishdasha and cap, w a woman, a a woman in an abaya, c a child
  const P = []; let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, pick = (a) => a[Math.floor(rnd() * a.length)];
  const add = (g, kind, act, u, z, yaw, more) => { const tall = kind === 'c' ? 0.66 : kind === 'w' || kind === 'a' ? 0.94 + rnd() * 0.04 : 0.99 + rnd() * 0.05; P.push({ g, kind, act, u, z, yaw, tall, t: rnd() * 50, v: 0.85 + rnd() * 0.3, skin: pick(SKIN), hair: pick(HAIR), top: pick(TOP), leg: pick(LEG), shawl: kind === 'a' || rnd() < 0.55 ? pick(SHAWL) : null, wave: 0, ...more }); };
  FOLK.all.forEach((f) => {
    const [what, who] = f.w.split(' '), room = !!f.u, z = room ? -1.35 : -0.42, mid = room ? (f.u[0] + f.u[1]) / 2 : 0, g = { ...f, room, mid, items: [] }, off = room ? Math.min(0.42, (f.u[1] - f.u[0]) * 0.24) : 0.42;
    if (what === 'talk2') { add(g, 'm', 'talk', mid - off, z, 0.95); add(g, 'w', 'stand', mid + off, z, -1); }
    else if (what === 'talk2b') { add(g, 'a', 'stand', mid - off, z, 1); add(g, 'o', 'talk', mid + off, z, -0.9); }
    else if (what === 'cafe') { add(g, 'm', 'sit', -0.85, z - 0.16, 1.2, { cup: 1 }); add(g, 'w', 'sit', 0.85, z - 0.16, -1.2, { talk: 1 }); g.items.push('table'); }
    else if (what === 'cafe2') { add(g, 'o', 'sit', -0.85, z - 0.16, 1.2, { talk: 1 }); add(g, 'm', 'sit', 0.85, z - 0.16, -1.2, { cup: 1 }); g.items.push('table'); }
    else if (what === 'family') { add(g, 'm', 'lean', -0.62, z, 0.15); add(g, 'c', 'jump', 0.02, z + 0.06, 0); add(g, 'a', 'stand', 0.6, z, -0.35); }
    else if (what === 'play') { add(g, 'w', 'stand', f.u[0] + (f.u[1] - f.u[0]) * 0.27, z, 0.7); add(g, 'c', 'run', mid, z + 0.2, 0); }
    else add(g, who, what, mid, what === 'sit' ? z - 0.25 : z, what === 'walk' ? 0 : rnd() * 0.7 - 0.35, what === 'sit' ? { cup: 1 } : what === 'cup' ? { act: 'stand', cup: 1 } : {});
  });

  // ---- drawing one person: joints in metres, x to the side, y up, z out of the building
  const M = new T.Matrix4(), B = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), a3 = new T.Vector3(), b3 = new T.Vector3(), s3 = new T.Vector3(), eul = new T.Euler(); let who = null, seen = 0;
  const put = (k, c) => { const s = SET[k], i = s.n; if (i >= MAX) return; s.n++; M.premultiply(B); M.toArray(s.m.instanceMatrix.array, i * 16); const g = who; s.at.tone.setXYZ(i, c[0], c[1], c[2]); s.at.rail.setXYZW(i, g.p[0], g.p[2], g.n[0], g.n[1]); s.at.lim.setXYZW(i, g.p[1], g.u ? g.u[0] : -9, g.u ? g.u[1] : 9, g.solid ? 1 : 0); s.at.how.setXYZ(i, seen, g.room ? 1 : 0, 0); };
  const bar = (a, b, r, c) => { a3.set(a[0], a[1], a[2]); b3.set(b[0], b[1], b[2]).sub(a3); const l = Math.max(1e-3, b3.length()); q.setFromUnitVectors(up, b3.divideScalar(l)); M.compose(a3, q, s3.set(r * 2, l, r * 2)); put('limb', c); };
  const solid = (k, p, s, c, rx, ry, rz) => { q.setFromEuler(eul.set(rx || 0, ry || 0, rz || 0)); M.compose(a3.set(p[0], p[1], p[2]), q, s3.set(s[0], s[1], s[2])); put(k, c); };
  const elbow = (s, h, side, bend) => { const d = Math.hypot(h[0] - s[0], h[1] - s[1], h[2] - s[2]), k = Math.sqrt(Math.max(0, 0.0784 - d * d / 4)); return [(s[0] + h[0]) / 2 + side * k * 0.55, (s[1] + h[1]) / 2 - k * 0.75, (s[2] + h[2]) / 2 - k * (bend || 0.5)]; };
  const turn = (g, u, z, yaw, tall) => { const c = cos(yaw), s = sin(yaw), tx = g.n[1], tz = -g.n[0], nx = g.n[0], nz = g.n[1]; B.set((c * tx - s * nx) * tall, 0, (s * tx + c * nx) * tall, g.p[0] + tx * u + nx * z, 0, tall, 0, g.p[1], (c * tz - s * nz) * tall, 0, (s * tz + c * nz) * tall, g.p[2] + tz * u + nz * z, 0, 0, 0, 1); };
  function person(p, now, dt) {
    const g = who = p.g, t = (p.t += dt * p.v), k = p.kind, long = k === 'o' || k === 'a', sit = p.act === 'sit'; let u = p.u, yaw = p.yaw, y = 0, hip = 0.92, lean = 0, step = 0, look = 0.35 * sin(t * 0.43) * sm(sin(t * 0.21) * 2), nod = 0.05 * sin(t * 0.9);
    let L = [-0.25, 0.86, 0.06], R = [0.25, 0.86, 0.06]; const sway = 0.018 * sin(t * 0.8);
    if (p.act === 'walk' || p.act === 'run') { // to and fro behind the window, with a rest at each side
      const run = p.act === 'run', a = g.u[0] + 0.28, b = g.u[1] - 0.28, way = Math.max(0.1, b - a), go = way / (run ? 1.5 : 0.62), stay = run ? 1.2 : 3.4, c = (t % ((go + stay) * 2)), back = c > go + stay, e = Math.min(1, (back ? c - go - stay : c) / go), x = e < 1 ? e : 1; u = back ? mix(b, a, x) : mix(a, b, x);
      const face = back ? -PI / 2 : PI / 2, rest = e >= 1 ? sm(((back ? c - go - stay : c) - go) / 0.7) : 0, into = e < 1 ? sm((back ? c - go - stay : c) / 0.5) : 0; yaw = e < 1 ? mix(0.1, face, into) : mix(face, 0.1, rest); step = e < 1 ? into : 1 - rest; const w = t * (run ? 9 : 5.2); y = Math.abs(sin(w)) * 0.025 * step * (run ? 2 : 1); p.w = w;
      L = [-0.24, 0.88, 0.05 + 0.2 * sin(w) * step]; R = [0.24, 0.88, 0.05 - 0.2 * sin(w) * step];
    } else if (p.act === 'lean') { lean = 0.16; L = [-0.17, 1.1, 0.4]; R = [0.15, 1.1, 0.41]; look = 0.55 * sin(t * 0.31); if (g.n && g.solid) { L[1] = R[1] = 1.12; } }
    else if (p.act === 'talk' || p.talk) { const a = sm(sin(t * 0.5) * 2 + 0.6); R = [0.2, mix(0.95, 1.18 + 0.07 * sin(t * 3.1), a), 0.24 + 0.05 * sin(t * 2.3)]; L = [-0.2, mix(0.92, 1.1 + 0.06 * sin(t * 2.7 + 1), a * 0.8), 0.22]; nod = 0.07 * sin(t * 2.1); }
    else if (p.act === 'phone') { R = [0.15, 1.2, 0.27]; L = [-0.12, 1.04, 0.22]; nod = 0.34 + 0.03 * sin(t); look = 0; yaw += 0.2 * sin(t * 0.17); }
    else if (p.act === 'jump') { const j = sm(sin(t * 0.37) * 3); y = Math.abs(sin(t * 5.5)) * 0.13 * j; L = [-0.3, mix(1.05, 1.62, j), 0.14]; R = [0.3, mix(1.05, 1.62, j), 0.14]; look = 0.4 * sin(t * 0.7); }
    if (p.cup) { const a = sm(sin(t * 0.47) * 4 - 2.2); R = [mix(0.17, 0.06, a), mix(1.06, 1.45, a), mix(0.3, 0.17, a)]; nod = -0.12 * a; }
    if (sit) { hip = 0.47; y = 0; lean = -0.1; for (const h of [L, R]) h[1] -= 0.42; if (!p.cup && !p.talk) { R = [0.16, 0.6, 0.3]; } if (!p.talk) L = [-0.17, 0.6, 0.28]; }
    if (p.wave > 0) { p.wave -= dt; const a = sm(p.wave / 0.35) * sm((2.6 - p.wave) / 0.35); const o = [0.34 + 0.11 * sin(now * 9), (sit ? 1.36 : 1.78), 0.16]; R = R.map((v, i) => mix(v, o[i], a)); look *= 1 - a; nod *= 1 - a; yaw = mix(yaw, 0.1, a * (sit ? 0.35 : 0.8)); p.busy = a; } else p.busy = 0;
    turn(g, u, p.z, yaw, p.tall); const sz = sin(lean), cz = cos(lean), at = (x, h, z) => [x + sway * (h / 0.5), hip + y + h * cz - z * sz, h * sz + z * cz], breath = 1 + 0.012 * sin(t * 1.7), cloth = k === 'o' ? WHITE : k === 'a' ? BLACK : p.top, w = k === 'w' || k === 'a' ? 0.37 : k === 'c' ? 0.36 : 0.42;
    // legs
    const arm = k === 'c' ? p.skin : cloth, shoe = BLACK;
    for (const s of [-1, 1]) {
      const h = [s * 0.09, hip + y, 0]; let f, kn; if (sit) { kn = [s * 0.1, 0.49, 0.42]; f = [s * 0.1, 0.07, 0.44 + (s > 0 ? 0.06 : -0.04)]; } else { const a = step ? sin((p.w || 0) + (s > 0 ? PI : 0)) * step : 0; f = [s * 0.1, 0.07 + Math.max(0, cos((p.w || 0) + (s > 0 ? PI : 0))) * 0.1 * step + y, a * 0.26 + (s > 0 && !step ? 0.05 : 0)]; kn = [s * 0.1, 0.49 + y, a * 0.13 + 0.045 + 0.05 * step]; }
      if (!long) { bar(h, kn, 0.078, p.leg); bar(kn, f, 0.055, p.leg); } else if (sit) { bar(h, kn, 0.11, cloth); bar(kn, [f[0], 0.12, f[2]], 0.095, cloth); }
      solid('ball', [f[0], f[1] - 0.025, f[2] + 0.05], [0.09, 0.085, 0.24], shoe);
    }
    if (long && !sit) solid('robe', [0, 0.09 + y, 0], [w * 1.06, hip + 0.45, 0.3], cloth, lean * 0.6, 0, sway); else { const b = at(0, -0.06, 0); solid('body', b, [w, 0.58 * breath, 0.235], cloth, lean, 0, -sway); }
    // arms
    const sh = k === 'c' ? 0.15 : w * 0.46; for (const [s, hnd] of [[-1, L], [1, R]]) { const a = at(s * sh, 0.43, 0), h = [hnd[0], hnd[1] + y, hnd[2]], d = Math.hypot(h[0] - a[0], h[1] - a[1], h[2] - a[2]); if (d > 0.555) for (let i = 0; i < 3; i++) h[i] = a[i] + (h[i] - a[i]) * 0.555 / d; const e = elbow(a, h, s); bar(a, e, long ? 0.055 : 0.046, arm); bar(e, h, long ? 0.052 : 0.037, long ? cloth : p.kind === 'm' && p.leg === LEG[0] ? cloth : p.skin); solid('ball', h, [0.075, 0.095, 0.075], p.skin); if (s > 0 && p.cup && !p.busy) solid('rod', [h[0], h[1] + 0.05, h[2] + 0.04], [0.075, 0.1, 0.075], WHITE); if (s > 0 && p.act === 'phone') solid('box', [h[0] - 0.03, h[1] + 0.05, h[2] + 0.03], [0.07, 0.14, 0.015], [0.75, 0.9, 1.3], -0.6); }
    // neck and head
    const n0 = at(0, 0.48, 0), hd = at(0, 0.67, 0.02), big = k === 'c' ? 1.22 : 1, hx = sin(look), hz = cos(look); bar(n0, hd, 0.05, p.skin); solid('ball', hd, [0.165 * big, 0.23 * big, 0.2 * big], p.skin, nod, look);
    if (k === 'a' || (k === 'w' && p.shawl)) { const c = p.shawl || BLACK; solid('ball', [hd[0] - hx * 0.035, hd[1] + 0.022, hd[2] - hz * 0.035], [0.215, 0.27, 0.225], c, nod - 0.15, look); solid('ball', [n0[0], n0[1] + 0.02, n0[2] + 0.01], [0.27, 0.2, 0.22], c); }
    else { solid('ball', [hd[0] - hx * 0.025, hd[1] + 0.035, hd[2] - hz * 0.03], [0.182 * big, 0.215 * big, 0.2 * big], p.hair, nod - 0.25, look); if (k === 'w') solid('ball', [hd[0] - hx * 0.075, hd[1] - 0.09, hd[2] - hz * 0.075], [0.17, 0.3, 0.1], p.hair, 0.1, look); if (k === 'o') { solid('rod', [hd[0], hd[1] + 0.1, hd[2] - 0.008], [0.185, 0.085, 0.205], CAP, nod - 0.08, look); } }
    if (sit) { for (const s of [-1, 1]) for (const z of [-0.2, 0.22]) bar([s * 0.22, 0, z], [s * 0.22, 0.4, z], 0.018, WOOD); solid('box', [0, 0.4, 0.02], [0.5, 0.07, 0.5], CREAM); solid('box', [0, 0.66, -0.23], [0.5, 0.42, 0.06], CREAM, -0.14); }
    p.at = [g.p[0] + g.n[1] * u + g.n[0] * p.z, g.p[1] + (sit ? 1 : 1.3) * p.tall, g.p[2] - g.n[0] * u + g.n[1] * p.z]; p.seen = seen;
  }
  const things = (g) => { who = g; turn(g, 0, -0.55, 0, 1); for (const i of g.items) if (i === 'table') { solid('rod', [0, 0.35, 0], [0.05, 0.7, 0.05], BLACK); solid('rod', [0, 0.02, 0], [0.32, 0.03, 0.32], BLACK); solid('rod', [0, 0.71, 0], [0.56, 0.035, 0.56], WOOD); solid('rod', [0.1, 0.78, 0.05], [0.07, 0.1, 0.07], WHITE); solid('rod', [-0.06, 0.82, -0.05], [0.08, 0.18, 0.08], [1.9, 1.35, 0.7]); } };

  // ---- the camera of every picture of the film
  const deg = PI / 180, aim = (p, l, f) => { const d = [l[0] - p[0], l[1] - p[1], l[2] - p[2]], n = Math.hypot(...d); cam.position.set(...p); cam.rotation.set(Math.asin(d[1] / n), Math.atan2(-d[0], -d[2]), 0); cam.fov = f; };
  const ring = (i) => { let s, a, e, b, r, h, y, f; if (i <= 360) { s = i / 360; a = mix(-0.0172, PI, s); e = s * s * (3 - 2 * s); b = sin(PI * s) ** 2; r = mix(78.49, 64, e) + 6 * b; h = mix(16.8, 27, e) + 3 * b; y = mix(15, 12.5, e); f = mix(45.82, 59, e); } else { s = (i - 360) / 360; a = PI + s * (PI - 0.0172); e = s * s * (3 - 2 * s); b = sin(PI * s) ** 2; r = mix(64, 78.49, e) + 4 * b; h = mix(27, 16.8, e) + 30 * b; y = mix(12.5, 15, e) - 3.5 * b; f = mix(59, 45.82, e) + 3 * b; } aim([r * sin(a), h, r * cos(a)], [0, y, 0], f); };
  let j = 0, way = -1, dim = 1, last = 0, size = '', loop = 0, drew = 0;
  const groups = [...new Set(P.map((p) => p.g))], show = (g) => { if (way >= 0) return g.p[2] > 0 && g.see[0] && g.see[0][0] === 0 ? 1 : 0; let v = 0; for (const [a, b] of g.see) { const l = a === 0 && g.see.some((r) => r[1] >= 719) ? 99 : j - a, r = b >= 719 && g.see.some((q) => q[0] === 0) ? 99 : b - j; v = Math.max(v, Math.min(1, (Math.min(l, r) + 1) / 8)); } return Math.max(0, v); };
  function draw(now) {
    const box = cv.parentElement, w = Math.round(Math.min(2400, box.offsetWidth * Math.min(2, devicePixelRatio || 1))), h = Math.round(w * 905 / 1600); if (!w) return; if (size !== w + 'x' + h) { size = w + 'x' + h; ren.setPixelRatio(1); ren.setSize(w, h, false); }
    const dt = calm ? 0 : Math.min(0.1, last ? (now - last) / 1000 : 0.016); last = drew = now; if (way >= 0) { const c = FOLK.fly[way]; cam.position.set(c[0], c[1], c[2]); cam.rotation.set(c[4], c[3], 0); cam.fov = c[5]; } else ring(j); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    mat.uniforms.eye.value.copy(cam.position); mat.uniforms.all.value = dim; for (const k in SET) SET[k].n = 0; groups.forEach((g) => { g.v = show(g); }); P.forEach((p) => { seen = p.g.v; if (seen > 0 && dim > 0) person(p, now / 1000, dt); else p.seen = 0; }); groups.forEach((g) => { seen = g.v; if (g.items.length && seen > 0 && dim > 0) things(g); });
    for (const k in SET) { const s = SET[k]; s.m.count = s.n; s.m.visible = s.n > 0; s.m.instanceMatrix.needsUpdate = true; for (const a in s.at) s.at[a].needsUpdate = true; } ren.render(scene, cam);
  }
  // standing still: 30 pictures a second are enough. While the building turns every picture of the film draws its own people.
  const awake = () => street.classList.contains('on') && !street.classList.contains('done') && !document.hidden && !document.querySelector('#in.on');
  const tick = (n) => { loop = 0; if (!awake()) { last = 0; return; } if (n - drew > 30 && way < 0) draw(n); loop = requestAnimationFrame(tick); }, wake = () => { if (!loop && !calm && awake()) loop = requestAnimationFrame(tick); };
  new MutationObserver(() => { if (calm && awake()) draw(performance.now()); wake(); }).observe(street, { attributes: true, attributeFilter: ['class'] }); new MutationObserver(wake).observe(document.getElementById('in'), { attributes: true, attributeFilter: ['class'] }); document.addEventListener('visibilitychange', wake); addEventListener('resize', () => { if (awake()) draw(performance.now()); });
  const v3 = new T.Vector3(), near = (x, y, r) => { let best = null, d0 = r; for (const p of P) { if (!(p.seen > 0.5) || !p.at) continue; v3.set(...p.at).project(cam); const d = Math.hypot((v3.x * 0.5 + 0.5) * 1600 - x, ((0.5 - v3.y * 0.5) * 905 - y) * 0.7); if (d < d0) { d0 = d; best = p; } } return best; };
  setTimeout(() => { mat.uniforms.all.value = 0; ren.compile(scene, cam); dim = 1; j = 0; draw(performance.now()); }, 2600); // ready before the visitor comes down
  return {
    turn(i) { const same = way < 0 && i === j; way = -1; dim = 1; j = i; if (street.classList.contains('on') && (!same || calm)) draw(performance.now()); wake(); },
    fly(i, a) { way = i; dim = a; if (a > 0 || drew) draw(performance.now()); },
    hit(x, y, r) { const p = near(x, y, r || 20); if (!p) return false; if (!(p.wave > 0.5)) p.wave = 2.6; if (p.g.room && p.act !== 'stand') p.wave = Math.min(p.wave, 2.6); wake(); return true; },
    hello() { const c = P.filter((p) => !p.g.room && p.g.p[2] > 0 && p.seen > 0.9); [3, 9].forEach((k, i) => setTimeout(() => { const p = c[k % Math.max(1, c.length)]; if (p) p.wave = 2.6; }, 500 + i * 900)); },
  };
})();
