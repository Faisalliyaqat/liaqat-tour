// The small 3D world. Everything is drawn from simple shapes here, so there is no model file to download.
// One drawn map of the coast. World.map() shows all areas, World.area(name) flies into one, World.filter(kind) folds the other kinds into the ground.
const World = (() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canvas = document.getElementById('gl');
  let R; try { R = new THREE.WebGLRenderer({ canvas, antialias: true }); } catch (e) { document.getElementById('nogl').style.display = 'block'; canvas.style.display = 'none'; return null; }
  const small = innerWidth < 760;
  R.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 1.75));
  R.outputEncoding = THREE.sRGBEncoding; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 0.86;
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, 0.5, 260);
  const C = (h) => new THREE.Color(h).convertSRGBToLinear();
  const lerp = (a, b, k) => a + (b - a) * k, rnd = ((s) => () => ((s = (s * 16807) % 2147483647) / 2147483647))(4711);

  // ---- light and sky: the day moves on with every step
  const DAY = [ // sky top, horizon, sun colour, sun power, soft light, sun angle, windows
    { top: '#6fbcd6', low: '#f2ead6', sun: '#ffe9c4', p: 2.7, soft: 0.6, a: 0.75, w: 0 },
    { top: '#4fb0d4', low: '#dcefee', sun: '#fff4df', p: 2.6, soft: 0.6, a: 0.35, w: 0 },
    { top: '#79b7cf', low: '#f7dfb9', sun: '#ffdfa8', p: 2.6, soft: 0.6, a: -0.35, w: 0.15 },
    { top: '#6f8fb8', low: '#f6b98a', sun: '#ffb877', p: 2.5, soft: 0.6, a: -0.85, w: 0.7 },
    { top: '#14264a', low: '#6a5a86', sun: '#8fa6ff', p: 0.75, soft: 0.45, a: -0.6, w: 1.5 },
  ];
  const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 90 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.04; sun.shadow.radius = 4;
  const hemi = new THREE.HemisphereLight(0xffffff, 0xcaa77c, 1); scene.add(sun, hemi);
  const sky = new THREE.Mesh(new THREE.SphereGeometry(200, 24, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { t: { value: new THREE.Color() }, l: { value: new THREE.Color() } },
    vertexShader: 'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying float h;uniform vec3 t,l;void main(){gl_FragColor=vec4(mix(l,t,smoothstep(-.02,.5,h)),1.);}' }));
  scene.add(sky); scene.fog = new THREE.Fog(0xffffff, 45, 150);

  const M = {
    m: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 }),
    g: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.18, metalness: 0.25 }),
    c: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 0.35, emissive: C('#7a3a18'), emissiveIntensity: 0.35 }),
  };
  ['w1', 'w2', 'w3'].forEach((k) => { M[k] = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.25, emissive: C('#ffb75a'), emissiveIntensity: 0 }); });
  let day = 0, dayTo = 0;
  function light(d) {
    const i = Math.min(3, Math.floor(d)), k = d - i, a = DAY[i], b = DAY[i + 1], mix = (p) => new THREE.Color(a[p]).lerp(new THREE.Color(b[p]), k);
    sky.material.uniforms.t.value.copy(mix('top')); sky.material.uniforms.l.value.copy(mix('low')); scene.fog.color.copy(mix('low'));
    sun.color.copy(mix('sun').convertSRGBToLinear()); sun.intensity = lerp(a.p, b.p, k); hemi.intensity = lerp(a.soft, b.soft, k);
    hemi.color.copy(mix('top').lerp(new THREE.Color('#fff'), 0.45).convertSRGBToLinear());
    hemi.groundColor.copy(C('#caa77c').lerp(C('#26305e'), Math.max(0, d - 3)));
    const an = lerp(a.a, b.a, k); sun.position.set(Math.sin(an) * 26, 26 - Math.abs(an) * 9, 20);
    const w = lerp(a.w, b.w, k); M.w1.emissiveIntensity = w; M.w2.emissiveIntensity = Math.max(0, w * 1.5 - 0.5); M.w3.emissiveIntensity = Math.max(0, w * 2.2 - 1.7);
  }

  // ---- a kit of parts: many shapes are joined into one, which keeps phones fast
  class Kit {
    constructor() { this.p = {}; }
    geo(g, color, x = 0, y = 0, z = 0, ry = 0, mat = 'm') {
      g = g.index ? g.toNonIndexed() : g; g.applyMatrix4(new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z));
      const q = (this.p[mat] = this.p[mat] || { pos: [], nor: [], col: [] }), c = C(color), a = g.attributes.position.array, n = g.attributes.normal.array;
      for (let i = 0; i < a.length; i += 3) { q.pos.push(a[i], a[i + 1], a[i + 2]); q.nor.push(n[i], n[i + 1], n[i + 2]); q.col.push(c.r, c.g, c.b); }
      return this;
    }
    box(w, h, d, color, x, y, z, ry, mat) { return this.geo(new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0), color, x, y, z, ry, mat); }
    cyl(a, b, h, color, x, y, z, s = 14, mat) { return this.geo(new THREE.CylinderGeometry(a, b, h, s).translate(0, h / 2, 0), color, x, y, z, 0, mat); }
    palm(x, z, s = 1) {
      this.cyl(0.05 * s, 0.09 * s, 1.7 * s, '#9a7650', x, 0, z, 7);
      for (let i = 0; i < 8; i++) { const l = new THREE.ConeGeometry(0.16 * s, 1.05 * s, 4).scale(1, 1, 0.25).translate(0, 0.5 * s, 0).rotateX(1.95 - (i % 2) * 0.35); this.geo(l, i % 2 ? '#4d8a4b' : '#6aa65a', x, 1.7 * s, z, i * 0.785 + x); }
      return this;
    }
    mesh() {
      const g = new THREE.Group();
      for (const k in this.p) {
        const b = new THREE.BufferGeometry(), q = this.p[k];
        [['position', q.pos], ['normal', q.nor], ['color', q.col]].forEach(([n, a]) => b.setAttribute(n, new THREE.Float32BufferAttribute(a, 3)));
        const m = new THREE.Mesh(b, M[k]); m.castShadow = m.receiveShadow = true; g.add(m);
      }
      return g;
    }
  }
  const prism = (pts, h) => new THREE.ExtrudeGeometry(new THREE.Shape(pts.map((p) => new THREE.Vector2(p[0], p[1]))), { depth: h, bevelEnabled: false }).rotateX(Math.PI / 2).translate(0, h, 0);
  const win = () => ['w1', 'w1', 'w2', 'w3'][Math.floor(rnd() * 4)];

  // the curved apartment building
  const arc = (u, o = 0) => { const a = Math.PI * (0.06 + 0.88 * u); return { x: (3.3 + o) * Math.cos(a), z: (2.1 + o) * Math.sin(a) - 0.3, r: Math.atan2(Math.cos(a) * 2.1, Math.sin(a) * 3.3) }; };
  const plan = (o) => { const p = [[-3.3 - o, -1.6 - o], [3.3 + o, -1.6 - o]]; for (let i = 0; i <= 26; i++) { const q = arc(i / 26, o); p.push([q.x, q.z]); } return p; };
  const FL = 0.62;
  function tower(k, floors, gap) {
    k.geo(prism(plan(0.1), 0.12), '#d9c5a4').geo(prism(plan(-0.15), 0.9), '#21413f', 0, 0.1, 0, 0, 'g');
    for (let i = 0; i < 11; i++) { const q = arc((i + 0.5) / 11, -0.1); k.box(0.5, 0.62, 0.06, i % 3 ? '#ffe2ae' : '#a5552b', q.x, 0.14, q.z, q.r, i % 3 ? 'w1' : 'm'); }
    for (let f = 0; f < floors; f++) {
      const y = 1 + f * FL;
      k.geo(prism(plan(0.22), 0.1), '#f7efe0', 0, y, 0).geo(prism(plan(-0.22), FL - 0.1), '#e9dcc5', 0, y + 0.1, 0);
      for (let i = 0; i < 12; i++) {
        if (gap && gap.some((g) => g[0] === f && Math.abs(g[1] - (i + 0.5) / 12) < 0.1)) continue;
        const q = arc((i + 0.5) / 12, -0.18), o = arc((i + 0.5) / 12, 0.2);
        if ((i + f) % 5 === 2) k.box(0.42, FL - 0.12, 0.08, '#9c5a34', q.x, y + 0.1, q.z, q.r);
        else k.box(0.46, FL - 0.2, 0.07, '#4d7f86', q.x, y + 0.12, q.z, q.r, win());
        k.box(0.62, 0.16, 0.03, '#fffaf0', o.x, y + 0.1, o.z, o.r);
      }
    }
    const t = 1 + floors * FL;
    k.geo(prism(plan(0.22), 0.14), '#f7efe0', 0, t, 0).box(2.6, 0.06, 1, '#35b9c4', -0.6, t + 0.13, 0.2, 0, 'g').box(3, 0.1, 1.4, '#b98a5e', -0.6, t + 0.08, 0.2).box(1.2, 0.6, 1, '#efe2cb', 1.7, t + 0.14, -0.7);
    return k;
  }
  function villa(k, x = 0, z = 0) {
    k.box(5.4, 0.14, 5, '#e6d3b1', x, 0, z).box(2.8, 1.25, 2.4, '#fbf4e6', x - 0.9, 0.14, z - 0.8).box(2.2, 1.1, 2.1, '#f1e4cd', x - 0.4, 1.39, z - 0.9).box(3.2, 0.12, 2.8, '#a5552b', x - 0.9, 1.36, z - 0.7).box(2.5, 0.12, 2.4, '#fffaf0', x - 0.4, 2.49, z - 0.9)
      .box(1.6, 1, 1.8, '#fffaf0', x + 1.25, 0.14, z - 1).box(0.9, 0.8, 0.06, '#4d7f86', x - 1.5, 0.3, z + 0.41, 0, 'w1').box(0.9, 0.8, 0.06, '#4d7f86', x - 0.3, 0.3, z + 0.41, 0, 'w2').box(1.5, 0.7, 0.06, '#4d7f86', x - 0.4, 1.6, z + 0.16, 0, 'w1').box(0.4, 0.85, 0.06, '#7c4526', x + 1.2, 0.14, z - 0.09)
      .box(2.3, 0.08, 1.2, '#35b9c4', x + 0.9, 0.12, z + 1.4, 0, 'g').palm(x - 2.2, z + 1.9, 0.8).palm(x + 2.3, z - 2, 0.9).box(0.1, 0.45, 5, '#fbf4e6', x - 2.7, 0.14, z).box(0.1, 0.45, 5, '#fbf4e6', x + 2.7, 0.14, z);
    return k;
  }
  function shop(k, x = 0, z = 0, tone = '#a5552b') {
    k.box(4, 0.12, 3.4, '#e6d3b1', x, 0, z).box(3.5, 1.9, 2.3, '#fbf4e6', x, 0.12, z - 0.4).box(3.7, 0.14, 2.5, '#12302b', x, 2, z - 0.4).box(2.9, 0.4, 0.1, tone, x, 1.5, z + 0.78)
      .box(1.2, 1, 0.07, '#ffe2ae', x - 0.95, 0.24, z + 0.76, 0, 'w1').box(1.1, 1, 0.07, '#ffe2ae', x + 1.02, 0.24, z + 0.76, 0, 'w1').box(0.6, 1.1, 0.08, '#12302b', x + 0.08, 0.12, z + 0.77);
    for (let i = 0; i < 8; i++) k.geo(new THREE.BoxGeometry(0.42, 0.05, 0.75).rotateX(0.42), i % 2 ? tone : '#fffaf0', x - 1.47 + i * 0.42, 1.33, z + 1.08);
    return k.cyl(0.16, 0.13, 0.3, '#12302b', x - 1.7, 0.12, z + 1.2).geo(new THREE.SphereGeometry(0.28, 8, 6), '#5c9a55', x - 1.7, 0.62, z + 1.2);
  }

  // the Liaqat Airport Residence: two curved wings joined by a bridge at the top
  function lar(k) {
    const oval = (cx, a, b) => { const p = []; for (let i = 0; i < 30; i++) { const t = i / 30 * Math.PI * 2, c = Math.cos(t), s = Math.sin(t); p.push([cx + a * Math.sign(c) * Math.pow(Math.abs(c), 0.66), b * Math.sign(s) * Math.pow(Math.abs(s), 0.66)]); } return p; };
    [-1, 1].forEach((s) => {
      const cx = s * 2.35; k.geo(prism(oval(cx, 1.85, 1.6), 0.8), '#21413f', 0, 0, 0, 0, 'g');
      for (let f = 0; f < 6; f++) {
        const y = 0.8 + f * 0.6; k.geo(prism(oval(cx, 2.05, 1.8), 0.2), '#f7efe0', 0, y, 0).geo(prism(oval(cx, 1.85, 1.6), 0.4), '#7d4a30', 0, y + 0.2, 0);
        for (let i = 0; i < 9; i++) { const t = Math.PI * (i + 0.5) / 9, c = Math.cos(t), n = Math.sin(t), x = cx + 1.86 * Math.sign(c) * Math.pow(Math.abs(c), 0.66), z = 1.6 * Math.pow(n, 0.66); k.box(0.42, 0.34, 0.1, '#4d7f86', x, y + 0.23, z, Math.atan2(c * 1.4, n * 1.8), win()); }
      }
      k.geo(prism(oval(cx, 2.05, 1.8), 0.24), '#f7efe0', 0, 4.4, 0);
    });
    k.box(2.4, 0.2, 2, '#f7efe0', 0, 3.2, -0.3).box(2.4, 0.95, 1.7, '#7d4a30', 0, 3.4, -0.3).box(2, 0.6, 0.1, '#4d7f86', 0, 3.6, 0.56, 0, 'w1').box(2.6, 0.24, 2.1, '#f7efe0', 0, 4.4, -0.3).box(1.6, 0.06, 1, '#35b9c4', 2.4, 4.63, 0, 0, 'g').box(1.7, 0.16, 0.3, '#a5552b', -2.35, 4.63, 1.2, 0, 'c');
    return k;
  }

  // on the map the real-looking building stands as a cut-out that always faces us; the drawn one is kept unseen and only throws the shadow
  const cut = [], night = []; // night: sent to the graphics card early, so that nothing waits for it on the way
  function real() {
    const g = new THREE.Group(), ghost = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), old = lar(new Kit()).mesh(); old.traverse((o) => { if (o.isMesh) { o.material = ghost; o.castShadow = true; o.receiveShadow = false; } }); old.scale.setScalar(0.62); old.position.z = -0.6; g.add(old);
    ['day', 'night'].forEach((n, i) => { const t = new THREE.TextureLoader().load(LAR_CUT[n]); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; night.push(t); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, toneMapped: false, fog: false, alphaTest: 0.02 })); s.center.set(0.5, 0.02); s.scale.set(5.9, 5.9 * 346 / 605, 1); s.position.z = 1.1; s.renderOrder = 5 + i; g.add(s); cut.push(s); });
    return g;
  }

  // ---- things in the world: each one can fold flat, rise, and answer to the pointer
  const items = [], A = {}, spot = (n) => AREAS[n][small ? 'phone' : 'map'];
  function put(obj, o = {}) {
    const it = Object.assign({ obj, s: 1, pop: 0, hot: 0, hotTo: 0, top: 0, y: obj.position.y }, o); obj.visible = false; scene.add(obj); items.push(it);
    if (o.hit) { const h = new THREE.Mesh(new THREE.BoxGeometry(...o.hit), new THREE.MeshBasicMaterial({ visible: false })); h.position.y = o.hit[1] / 2; h.userData.it = it; obj.add(h); it.hitMesh = h; } return it;
  }
  const at = (m, x, y, z, r = 0) => { m.position.set(x, y, z); m.rotation.y = r; return m; };

  // ---- the coast: our own drawing of Muscat and Ajman, not to scale
  const coast = small ? [[-60, 40], [-60, -1.5], [-12, -1.2], [-7, -2], [-3, -0.6], [0, -1.6], [1.4, -4.6], [2, -7.4], [4.6, -8.4], [7.2, -7.6], [8.4, -4.4], [12, -3], [60, -3.5], [60, 40]]
    : [[-60, 40], [-60, -1.6], [-19, -1.4], [-12, -2.4], [-6, -0.9], [1, -1.8], [4.6, -3.2], [5.2, -6.2], [8.4, -7.4], [11.8, -6.4], [12.6, -3.6], [19, -2.6], [60, -3], [60, 40]];
  const edge = new THREE.SplineCurve(coast.slice(1, -1).map((q) => new THREE.Vector2(q[0], q[1]))).getPoints(110).map((v) => [v.x, v.y]);
  const shore = (x) => { for (let i = 1; i < edge.length; i++) if (edge[i][0] >= x) return edge[i][1]; return -3; };
  const land = (o) => [[-60, 40], ...edge.map(([x, z]) => [x, z - o]), [60, 40]];
  const isle = spot('Ajman'), Y = 0.2;
  put(new Kit().geo(prism(land(0.6), 0.22), '#fbeecb', 0, -0.2, 0).geo(prism(land(0), 0.3), '#e9cf9c', 0, -0.1, 0).cyl(4, 4.2, 0.22, '#fbeecb', isle[0], -0.2, isle[1], 40).cyl(3.4, 3.5, 0.3, '#e9cf9c', isle[0], -0.1, isle[1], 40).mesh());

  const seaG = new THREE.PlaneGeometry(130, 46, small ? 60 : 110, small ? 30 : 44).rotateX(-Math.PI / 2).translate(0, 0, -19), seaY = seaG.attributes.position, sc = new Float32Array(seaY.count * 3);
  for (let i = 0; i < seaY.count; i++) { const x = seaY.getX(i), z = seaY.getZ(i), d = Math.min(Math.max(0, shore(x) - z), Math.max(0, Math.hypot(x - isle[0], z - isle[1]) - 3.8)), c = C('#7fdcd2').lerp(C('#1583a6'), Math.min(1, d / 7)); sc.set([c.r, c.g, c.b], i * 3); }
  seaG.setAttribute('color', new THREE.BufferAttribute(sc, 3));
  const sea = new THREE.Mesh(seaG, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.22, metalness: 0.1, flatShading: true })); sea.receiveShadow = true; put(sea);
  // foam that runs up the beach
  const foamMat = () => new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false });
  const foams = [0, 0.5].map((ph) => {
    const g = new THREE.BufferGeometry(), v = []; for (let i = 1; i < edge.length; i++) { const [a, b] = edge[i - 1], [c, d] = edge[i], w = 0.13; v.push(a, 0, b, a, 0, b - w, c, 0, d, c, 0, d, a, 0, b - w, c, 0, d - w); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); const m = new THREE.Mesh(g, foamMat()); m.material.side = THREE.DoubleSide; scene.add(m);
    const r = new THREE.Mesh(new THREE.RingGeometry(4.1, 4.22, 48).rotateX(-Math.PI / 2), foamMat()); r.position.set(isle[0], 0, isle[1]); scene.add(r); return { m, r, ph };
  });

  // names written on the ground and on the water
  const words = [], signs = [];
  function word(t, w, x, z, color, o = 1) {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 256; const tx = new THREE.CanvasTexture(c); tx.encoding = THREE.sRGBEncoding; tx.anisotropy = 8;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w / 4).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: tx, transparent: true, opacity: o, depthWrite: false })); m.position.set(x, z > shore(x) ? 0.23 : 0.16, z); scene.add(m); m.userData.o = o; signs.push(m);
    words.push(() => { const g = c.getContext('2d'); g.clearRect(0, 0, 1024, 256); g.font = '150px Marcellus, Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = color; g.fillText(t, 512, 128, 1000); tx.needsUpdate = true; });
  }
  if (small) { word('Muscat  مسقط', 6.6, -4.2, 14.9, '#9a7442', 0.9); word('Sea of Oman', 5.4, 2.6, -12.4, '#ffffff', 0.75); }
  else { word('Muscat  مسقط', 9, 1.2, 6.6, '#9a7442', 0.9); word('Sea of Oman', 8, -1.2, -9.6, '#ffffff', 0.75); }
  const ink = () => words.forEach((f) => f()); ink(); if (document.fonts) document.fonts.load('150px Marcellus', 'Muscat').then(ink).catch(() => {});

  // ---- the five areas: a small landscape each, then the places to rent
  const block = (k, x, z, w, h, d, tone = '#f7ecd8', r = 0) => { k.box(w, h, d, tone, x, 0, z, r).box(w + 0.06, 0.05, d + 0.06, '#fffaf0', x, h, z, r); for (let y = 0.3; y < h; y += 0.3) k.box(w * 0.82, 0.13, d + 0.03, '#4d7f86', x, y - 0.14, z, r, win()); };
  const tree = (k, x, z, s = 1) => k.cyl(0.03 * s, 0.04 * s, 0.2 * s, '#8a6a48', x, 0, z, 6).geo(new THREE.SphereGeometry(0.17 * s, 7, 5), ['#6fa05a', '#86b06a', '#5c9050'][Math.floor(rnd() * 3)], x, 0.3 * s, z);
  const scape = {
    'Ajman': (k) => { [[-2.2, -1.5, 2.2], [-1.3, -1.9, 3.1], [-0.3, -2, 2.5], [0.8, -2, 3.6], [1.7, -1.6, 2.4], [2.4, -0.7, 1.5]].forEach(([x, z, h]) => block(k, x, z, 0.62, h, 0.62)); for (let i = 0; i < 7; i++) k.palm(-2.6 + i * 0.85, 2 - Math.abs(i - 3) * 0.22, 0.42); },
    'Al Mabela': (k) => {
      for (let i = 0; i < 14; i++) block(k, (i % 7) * 0.95 - 2.9 + rnd() * 0.15, -1.7 - Math.floor(i / 7) * 0.95, 0.66, 0.4 + rnd() * 0.6, 0.62, ['#f7ecd8', '#f1dcb8', '#fbf4e6'][i % 3]);
      k.box(0.9, 0.5, 0.8, '#fffaf0', 1.2, 0, -0.9).geo(new THREE.SphereGeometry(0.36, 14, 8, 0, 7, 0, 1.6), '#2d8a86', 1.2, 0.5, -0.9).cyl(0.07, 0.09, 1.35, '#fffaf0', 1.85, 0, -0.9, 8).geo(new THREE.ConeGeometry(0.1, 0.25, 8), '#2d8a86', 1.85, 1.47, -0.9);
      [[-0.9, 1.3], [0.9, 1.4], [-3, 1.2], [1, 0.3], [-0.9, 0.2], [3.1, -0.3]].forEach(([x, z]) => tree(k, x, z, 1.1)); },
    'Al Mouj Street': (k) => {
      for (let i = 0; i < 7; i++) block(k, i * 0.98 - 2.95, -2.3, 0.74, 0.7 + rnd() * 0.5, 0.66, i % 2 ? '#f1dcb8' : '#f7ecd8');
      k.box(7.4, 0.02, 0.5, '#77736e', 0, 0, 1.75); for (let i = -7; i < 8; i++) k.box(0.26, 0.025, 0.04, '#fff6e2', i * 0.5, 0, 1.75); for (let i = 0; i < 8; i++) if (i !== 4 && i !== 3) k.palm(i * 0.98 - 3.4, 2.2, 0.36); },
    'Al Mouj': (k) => {
      k.box(5, 0.03, 1.5, '#2aa3b3', 0.1, 0, -1.2, 0, 'g').box(5.2, 0.05, 0.12, '#fffaf0', 0.1, 0, -0.4).box(5.2, 0.05, 0.12, '#fffaf0', 0.1, 0, -2);
      for (let i = 0; i < 9; i++) { const x = i * 0.54 - 2.05, z = i % 2 ? -1 : -1.55; k.box(0.16, 0.11, 0.46, '#fff', x, 0.03, z).cyl(0.008, 0.014, 0.62, '#fff', x, 0.1, z, 5); if (i % 3 === 0) k.geo(prism([[0, 0], [0.24, 0], [0, 0.5]], 0.02).rotateX(-Math.PI / 2), '#f3b98a', x, 0.16, z); }
      [[-2.6, -2.6], [-1.6, -2.7], [1.6, -2.7], [2.5, -2.5]].forEach(([x, z], i) => block(k, x, z, 0.66, 0.8 + (i % 2) * 0.35, 0.5, '#fffaf0')); [[-1, 0.2], [1.2, 0.1], [-3, 0.1], [3, 0.3], [1.2, 1.5], [-1, 1.5]].forEach(([x, z]) => k.palm(x, z, 0.36)); },
    'Muscat Hills': (k) => {
      [[-2.6, -2.2, 1.7, 1.1], [-0.8, -2.8, 2.2, 1.7], [1.5, -2.5, 2, 1.35], [3.1, -1.8, 1.4, 0.8]].forEach(([x, z, r, h]) => k.geo(new THREE.ConeGeometry(r, h, 8).translate(0, h / 2, 0), '#b98f63', x, 0, z, x).geo(new THREE.ConeGeometry(r * 0.45, h * 0.46, 8).translate(0, h * 0.78, 0), '#d2ab7d', x, 0, z, x));
      k.cyl(3.2, 3.3, 0.05, '#9cc573', 0, 0, 0.4, 36).cyl(0.9, 0.95, 0.07, '#b4d98a', 0.5, 0, 1.6, 22).cyl(0.5, 0.5, 0.08, '#3fb0bd', -0.7, 0, 1.6, 18, 'g').cyl(0.012, 0.012, 0.55, '#fff', 0.6, 0.07, 1.6, 5).box(0.2, 0.12, 0.02, '#c8502a', 0.7, 0.5, 1.6); [[-0.8, 0.6], [1.1, 0.6], [-2.8, 1.2], [3, 0], [-1.4, 2.4], [2, 2.2], [1, -0.9]].forEach(([x, z]) => tree(k, x, z, 1.15)); },
  };
  const SIZE = { apartment: 0.3, villa: 0.36, shop: 0.4, lar: 0.42 }, BOX = { apartment: [7, 5.4, 5], villa: [5.6, 3, 5.4], shop: [4.4, 2.6, 4], lar: [8.8, 5, 4.4] };
  Object.keys(AREAS).forEach((n, ai) => {
    const [x, z] = spot(n), k = new Kit(); scape[n](k); A[n] = put(at(k.mesh(), x, Y, z), { area: n, id: n, hit: [6.6, n === 'Al Mouj Street' ? 3.4 : 2.4, 5], top: n === 'Ajman' ? 3.7 : n === 'Al Mouj Street' ? 4 : 1.9, order: ai });
    if (n === 'Al Mouj Street') put(at(real(), x, Y, z - 0.4), { area: n, kind: 'lar', s: 1, order: ai + 0.6 });
    else AREAS[n].places.forEach((p, i) => { const t = p.kind, q = new Kit(); (t === 'lar' ? lar : t === 'villa' ? villa : t === 'shop' ? shop : (kk) => tower(kk, 5))(q); put(at(q.mesh(), x + p.p[0], Y, z + p.p[1], -p.p[0] * 0.05), { area: n, home: p.id, id: p.id, kind: p.kind, beds: p.beds, furn: p.furn, s: SIZE[t], hit: BOX[t], top: BOX[t][1] * SIZE[t] + 0.1, order: ai + 0.6 + i * 0.35 }); });
  });

  // the road, small houses and trees between the areas
  const R0 = small ? 16.4 : 8.6, roadZ = (x) => R0 + Math.sin(x * 0.35) * 0.45, run = small ? [-5, 8.6] : [5.9, 1.5];
  { const k = new Kit(); for (let i = -22; i < 23; i++) { const x = i * 1.5; k.box(1.66, 0.02, 0.44, '#8c8378', x, Y, roadZ(x), -Math.atan(0.1575 * Math.cos(x * 0.35))); if (i % 2) k.box(0.5, 0.025, 0.04, '#fff6e2', x, Y, roadZ(x), -Math.atan(0.1575 * Math.cos(x * 0.35))); }
    k.box(4.6, 0.02, 0.62, '#7c7872', run[0], Y, run[1]); for (let i = -4; i < 5; i++) k.box(0.28, 0.025, 0.05, '#fff', run[0] + i * 0.48, Y, run[1]); k.box(1.7, 0.34, 0.42, '#fffaf0', run[0] + 0.4, Y, run[1] - 0.85).box(1.6, 0.16, 0.44, '#4d7f86', run[0] + 0.4, Y + 0.1, run[1] - 0.85, 0, 'w1').cyl(0.07, 0.09, 0.75, '#fffaf0', run[0] - 0.9, Y, run[1] - 0.85, 8).cyl(0.17, 0.12, 0.16, '#4d7f86', run[0] - 0.9, Y + 0.72, run[1] - 0.85, 10, 'w1');
    const free = (x, z) => !(Math.abs(x - (small ? -4.2 : 1.2)) < (small ? 3 : 4) && Math.abs(z - (small ? 14.9 : 6.6)) < 0.9) && z > shore(x) + 0.9 && Math.abs(z - roadZ(x)) > 0.6 && Math.hypot((x - run[0]) / 2.9, (z - run[1]) / 1.4) > 1 && Object.keys(AREAS).every((n) => Math.hypot(x - spot(n)[0], (z - spot(n)[1]) * 1.15) > 3.9);
    for (let i = 0; i < (small ? 260 : 420); i++) { const x = (rnd() - 0.5) * (small ? 26 : 46), z = -3 + rnd() * (small ? 22 : 15); if (!free(x, z)) continue; if (i % 5 === 0) { const h = 0.22 + rnd() * 0.25; k.box(0.4, h, 0.36, ['#fbf4e6', '#f4e2c0', '#fffaf0'][i % 3], x, Y, z, 0).cyl(0.02, 0.02, 0.001, '#fff', x, Y, z, 3); k.geo(new THREE.BoxGeometry(0.1, 0.1, 0.38), '#4d7f86', x, Y + h * 0.55, z, 0, 'w1'); } else if (i % 5 < 3) k.geo(new THREE.SphereGeometry(0.12 + rnd() * 0.07, 6, 5), ['#7fa765', '#95b878', '#6a9857'][i % 3], x, Y + 0.12, z); }
    put(k.mesh(), { order: 3 }); }
  const car = (c) => new Kit().box(0.5, 0.11, 0.24, c, 0, 0.04, 0).box(0.28, 0.09, 0.2, '#21413f', -0.02, 0.15, 0, 0, 'g').mesh();
  const cars = ['#fffaf0', '#a5552b', '#35808a', '#f0c15a', '#fffaf0'].map((c, i) => { const m = car(c); m.position.x = i * 8 - 16; scene.add(m); return m; });
  const boats = (small ? [[-1, -6.4], [0.4, -14.5]] : [[-4.5, -6], [2, -11.5], [14, -11]]).map(([x, z], i) => { const m = new Kit().box(1.1, 0.16, 0.36, '#8a5634', 0, 0, 0).cyl(0.02, 0.02, 1.1, '#8a5634', 0, 0.14, 0, 6).geo(prism([[0, 0], [0.62, 0], [0, 0.9]], 0.02).rotateX(-Math.PI / 2), i % 2 ? '#f3b98a' : '#fffaf0', 0.04, 0.25, 0).mesh(); m.userData = { x, z }; scene.add(m); return m; });
  const plane = new Kit().geo(new THREE.CylinderGeometry(0.1, 0.07, 1.1, 10).rotateZ(Math.PI / 2), '#fff', 0, 0, 0).geo(new THREE.BoxGeometry(0.26, 0.03, 1.2), '#f7efe0', 0.02, 0, 0).geo(new THREE.BoxGeometry(0.16, 0.3, 0.03), '#a5552b', 0.48, 0.16, 0).geo(new THREE.BoxGeometry(0.14, 0.02, 0.45), '#f7efe0', 0.48, 0.02, 0).mesh(); scene.add(plane);

  // the key
  const key = new THREE.Group(); key.add(new Kit().geo(new THREE.TorusGeometry(0.55, 0.14, 12, 30), '#d07a43', 0, 1.35, 0, 0, 'c').cyl(0.11, 0.11, 1.7, '#d07a43', 0, -0.9, 0, 12, 'c').box(0.5, 0.16, 0.16, '#d07a43', 0.25, -0.85, 0, 0, 'c').box(0.38, 0.16, 0.16, '#d07a43', 0.2, -0.5, 0, 0, 'c').mesh());
  const keyIt = put(key, { s: 0.36, key: true }); const keyAt = [0, 0, 0];

  // clouds
  const clouds = (small ? [0, 1] : [0, 1, 2, 3]).map((i) => { const k = new Kit(); for (let j = 0; j < 5; j++) k.geo(new THREE.SphereGeometry(0.5 + rnd() * 0.5, 9, 7).scale(1.3, 0.6, 1), '#ffffff', j * 0.7 - 1.4, rnd() * 0.25, rnd() * 0.5); const m = k.mesh(); m.children.forEach((c) => { c.castShadow = false; }); m.position.set(i * 13 - 22, 4.2 + (i % 2), small ? -14 - i * 2 : -11 - (i % 2) * 3); scene.add(m); return m; });

  // ---- movement
  const anims = []; const back = (k) => 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2), io = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
  const tween = (tag, ms, fn, ease = io, delay = 0) => { for (let i = anims.length; i--;) if (anims[i].tag === tag) anims.splice(i, 1); if (calm) return fn(1); anims.push({ tag, ms, fn, ease, t: -delay }); };
  const pop = (it, to, delay = 0) => { if (it.to === to) return; it.to = to; const from = it.pop; tween(it, to ? 900 : 420, (k) => { it.pop = lerp(from, to, k); }, to ? back : io, delay); };
  const MAP = small ? { t: [0, 0, 0.6], a: 0, e: 0.98, w: 17.4, h: 27.5 } : { t: [-0.4, 0, -0.8], a: 0, e: 0.8, w: 37, h: 18.5 };
  const view = { t: new THREE.Vector3(0, 2, -14), a: -0.5, e: 0.3, w: 30, h: 16 };
  const fly = (p, ms = 1800) => { const f = { t: view.t.clone(), a: view.a, e: view.e, w: view.w, h: view.h }, to = new THREE.Vector3(...p.t), hop = Math.min(5, Math.hypot(to.x - f.t.x, to.z - f.t.z) * 0.35) * (p.hop ? 1 : 0); tween('cam', ms, (k) => { view.t.lerpVectors(f.t, to, k); ['a', 'e', 'w', 'h'].forEach((n) => { view[n] = lerp(f[n], p[n], k); }); const up = Math.sin(Math.PI * k) * hop; view.w += up; view.h += up * 0.6; }); };

  let hurry = 900, where = '', only = 'all', rooms = 0, furn = 'all', first = true, scale = 24; const pad = { top: 150, bottom: 90, t: 150, b: 90 }, mouse = { x: 0, y: 0, sx: 0, sy: 0 };
  const AWAY = { 'Al Mabela': ['Ajman'], 'Al Mouj Street': ['Ajman'], 'Al Mouj': ['Ajman', 'Muscat Hills'], 'Muscat Hills': ['Al Mouj'] }; // these would stand behind the title or in front of the view
  const fits = (p) => (only === 'all' || p.kind === only) && (!rooms || p.beds === rooms) && (furn === 'all' || p.furn === (furn === 'yes'));
  const settle = () => items.forEach((it) => { if (it.key) return pop(it, 0); const on = (!it.kind || (it.kind === 'lar' ? AREAS[it.area].places.some(fits) : fits(it))) && (!where || !it.area || it.area === where || !(small || (AWAY[where] || []).includes(it.area))); pop(it, on ? 1 : 0, first ? 500 + (it.order || 0) * 260 : on ? 120 + ((it.order || 0) % 1) * 300 : 0); });
  const homeIt = (id) => items.find((i) => i.home === id);
  const api = {
    paused: false, hover: null, press: null, tick: null, ready: null, fps: 0,
    tagsFor: (area) => items.filter((i) => (area ? i.home && i.area === area : i.id && !i.home)),
    glide: null, // the way to the building and back, steered by street.js
    dusk(on) { dayTo = on ? 4 : 0.6; hurry = on ? 330 : 520; },
    map(now) { where = ''; settle(); if (now) { for (let i = anims.length; i--;) if (anims[i].tag === 'cam') anims.splice(i, 1); view.t.set(...MAP.t); ['a', 'e', 'w', 'h'].forEach((n) => { view[n] = MAP[n]; }); } else fly(MAP, first ? 3400 : 1900); first = false; dayTo = 0.6; },
    area(n) { const jump = !!where; where = n; settle(); const [x, z] = spot(n); fly(small ? { t: [x, 0.7, z], a: 0.14, e: 0.5, w: 7.2, h: 5.4, hop: jump } : { t: [x, 0.8, z - 0.2], a: 0.2, e: 0.42, w: 9, h: 4.6, hop: jump }, jump ? 2000 : 1800); dayTo = n === 'Al Mouj Street' ? 4 : 1.9; },
    filter(k, beds = 0, f = 'all') { only = k; rooms = beds; furn = f; settle(); },
    focus(id) { const it = homeIt(id), p = it.obj.position; fly({ t: [p.x, it.top * 0.45 + Y, p.z], a: 0.3, e: 0.26, w: 3.6, h: 2.4 }, 1000); dayTo = 2.7; },
    key(id) { const it = homeIt(id), p = it.obj.position; api.heat(null); keyAt.splice(0, 3, p.x, it.top + 0.95, p.z + 0.4); pop(keyIt, 1, 900); fly({ t: [p.x, it.top * 0.75 + Y, p.z], a: -0.25, e: 0.2, w: 5, h: 3.9 }, 1900); dayTo = 4; },
    heat(id) { items.forEach((it) => { if (it.hitMesh) it.hotTo = it.id === id ? 1 : 0; }); },
    pad(t, b) { pad.t = t; pad.b = b; },
    pin(it) { const v = new THREE.Vector3(it.obj.position.x, Y + (it.top + 0.12) * Math.min(1, it.pop) + it.hot * 0.14, it.obj.position.z).project(cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; },
  };
  const ray = new THREE.Raycaster(), find = (e) => { ray.setFromCamera({ x: e.clientX / innerWidth * 2 - 1, y: 1 - e.clientY / innerHeight * 2 }, cam); const h = ray.intersectObjects(items.filter((i) => i.hitMesh && i.pop > 0.5 && (where ? i.home && i.area === where : !i.home)).map((i) => i.hitMesh))[0]; return h && h.object.userData.it.id; };
  addEventListener('pointermove', (e) => { mouse.x = e.clientX / innerWidth - 0.5; mouse.y = e.clientY / innerHeight - 0.5; if (e.target === canvas && e.pointerType === 'mouse') { const id = find(e); canvas.style.cursor = id ? 'pointer' : ''; api.hover && api.hover(id); } });
  canvas.addEventListener('click', (e) => { const id = find(e); if (id && api.press) api.press(id); });
  const size = () => { R.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; }; size(); addEventListener('resize', size);

  // the building of the map on the screen: the middle and the width of its front; and the camera that puts it at a wanted place and size
  const larIt = items.find((i) => i.kind === 'lar'), END = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.3465, -0.1055, 0, 'YXZ')), B = new THREE.Vector3(), F = () => innerHeight / 2 / Math.tan(cam.fov * Math.PI / 360), off = () => (pad.bottom - pad.top) / 2;
  const front = (q) => { const g = larIt.s * 5.9, h = g * 346 / 605, o = larIt.obj.position; return B.set(LAR_CUT.mid[0] - 0.5, 1 - LAR_CUT.mid[1] - 0.02, 0).multiply(new THREE.Vector3(g, h, 0)).applyQuaternion(q).add(new THREE.Vector3(o.x, o.y, o.z + 1.1 * larIt.s)); };
  function spotNow() { const p = front(cam.quaternion).clone().applyMatrix4(cam.matrixWorldInverse), f = F(); return { x: innerWidth / 2 - p.x / p.z * f, y: innerHeight / 2 + p.y / p.z * f - off(), w: -larIt.s * 5.9 * LAR_CUT.wide * f / p.z }; }
  function steer(g) { const q = cam.quaternion.clone().slerp(END, g.e), f = F(), z = larIt.s * 5.9 * LAR_CUT.wide * f / g.w, p = front(q).clone(); cam.position.copy(new THREE.Vector3((g.x - innerWidth / 2) / f * z, -(g.y + off() - innerHeight / 2) / f * z, -z).applyQuaternion(q).negate().add(p)); cam.quaternion.copy(q); cam.updateMatrixWorld(); scene.fog.near = z + 16; scene.fog.far = z + 90; sky.position.copy(cam.position); }

  let last = 0, T = 0, seen = 0;
  function frame(t) {
    requestAnimationFrame(frame); if (api.paused && seen > 3) { last = 0; return; } const dt = Math.min(40, last ? t - last : 16); last = t; T += dt / 1000; api.fps = lerp(api.fps || 60, 1000 / Math.max(1, dt), 0.05);
    for (let i = 0; i < anims.length; i++) { const a = anims[i]; a.t += dt; if (a.t < 0) continue; const k = Math.min(1, a.t / a.ms); a.fn(a.ease(k)); if (k >= 1) anims.splice(i--, 1); }
    const s = calm ? 1 : 1 - Math.exp(-dt / 140), slow = calm ? 1 : 1 - Math.exp(-dt / (api.glide ? hurry : 900));
    if (Math.abs(dayTo - day) > 0.001 || !seen) { day = lerp(day, dayTo, slow); light(day); foams.forEach((f) => f.m.material.color.setScalar(day > 3 ? 1.4 - day * 0.25 : 1)); }
    if (cut[1]) { cut[1].material.opacity = Math.max(0, Math.min(1, (day - 1.6) / 1.4)); cut[1].visible = cut[1].material.opacity > 0; }
    items.forEach((it) => { const o = it.obj; o.visible = it.pop > 0.002; if (!o.visible) return; it.hot = lerp(it.hot, it.hotTo, s); const g = it.s * (1 + it.hot * (it.home ? 0.12 : 0.04)); o.scale.set(g, Math.max(0.002, it.pop) * g, g); if (!it.key) o.position.y = it.y + (it.home ? it.hot * 0.1 : 0); });
    if (!calm || seen < 2) {
      cars.forEach((c, i) => { const v = i % 2 ? -1 : 1; c.position.x += v * dt * 0.0016 * (1 + i * 0.15); if (c.position.x * v > 24) c.position.x = -24 * v; c.position.y = Y; c.position.z = roadZ(c.position.x) + v * 0.11; c.rotation.y = -Math.atan(0.1575 * Math.cos(c.position.x * 0.35)); });
      for (let i = 0; i < seaY.count; i++) { const x = seaY.getX(i), z = seaY.getZ(i); seaY.setY(i, -0.12 + Math.sin(x * 0.7 + T * 1.1) * 0.05 + Math.sin(z * 1.1 - T * 1.4 + x * 0.3) * 0.05); } seaY.needsUpdate = true;
      foams.forEach((f) => { const k = (T * 0.16 + f.ph) % 1, a = Math.sin(Math.PI * k) * 0.75, d = 1.5 * (1 - k) + 0.45; f.m.position.set(0, 0.02, -d); f.r.position.y = 0.02; f.r.scale.setScalar(1 + d * 0.16); f.m.material.opacity = f.r.material.opacity = a; });
      boats.forEach((b, i) => { b.position.set(b.userData.x + Math.sin(T * 0.12 + i * 2) * 2.4, -0.02 + Math.sin(T * 1.6 + i) * 0.04, b.userData.z + Math.cos(T * 0.12 + i * 2) * 0.5); b.rotation.set(0, Math.cos(T * 0.12 + i * 2) > 0 ? 0 : Math.PI, Math.sin(T * 1.3 + i) * 0.05); });
      { const u = (T * 0.055 + 0.1) % 1, d = u * u * 46, up = Math.max(0, d - 4); plane.position.set(run[0] + 2 - d, Y + 0.12 + up * 0.2, run[1] - up * 0.42); plane.rotation.set(0, up ? -0.4 * Math.min(1, up / 3) : 0, up ? -0.16 * Math.min(1, up / 2) : 0); plane.scale.setScalar(0.8); }
      clouds.forEach((c, i) => { c.position.x += dt * 0.0005 * (1 + i * 0.2); if (c.position.x > 30) c.position.x = -30; });
    }
    signs.forEach((m) => { m.material.opacity = lerp(m.material.opacity, where ? 0 : m.userData.o, s * 0.5); });
    if (keyIt.pop > 0.01) { key.position.set(keyAt[0], keyAt[1] + Math.sin(T * 1.5) * 0.05, keyAt[2]); key.rotation.set(0, T * 0.9, -0.5); }
    mouse.sx = lerp(mouse.sx, mouse.x, s * 0.4); mouse.sy = lerp(mouse.sy, mouse.y, s * 0.4); pad.top = lerp(pad.top, pad.t, s * 0.5); pad.bottom = lerp(pad.bottom, pad.b, s * 0.5);
    const free = Math.max(160, innerHeight - pad.top - pad.bottom), tan = Math.tan(cam.fov * Math.PI / 360);
    const dist = Math.max(view.w / cam.aspect, view.h * innerHeight / free) / (2 * tan), a = view.a + (calm ? 0 : mouse.sx * 0.14 + Math.sin(T * 0.25) * 0.02), e = Math.max(0.05, view.e + (calm ? 0 : mouse.sy * 0.06));
    cam.position.set(view.t.x + Math.sin(a) * Math.cos(e) * dist, view.t.y + Math.sin(e) * dist, view.t.z + Math.cos(a) * Math.cos(e) * dist); cam.lookAt(view.t);
    const ext = Math.max(6, Math.min(24, view.w * 0.72)); if (Math.abs(ext - scale) > 0.2) { scale = ext; Object.assign(sun.shadow.camera, { left: -ext, right: ext, top: ext, bottom: -ext }); sun.shadow.camera.updateProjectionMatrix(); }
    scene.fog.near = dist + 16; scene.fog.far = dist + 90; sky.position.copy(cam.position); sun.target.position.copy(view.t); sun.target.updateMatrixWorld(); const sp = sun.position.clone(); sun.position.add(view.t);
    cam.setViewOffset(innerWidth, innerHeight, 0, (pad.bottom - pad.top) / 2, innerWidth, innerHeight); cam.updateMatrixWorld();
    if (api.glide && larIt) { const g = api.glide(spotNow(), dt); if (g) { if (g.hidden) { sun.position.copy(sp); return; } steer(g); } }
    R.render(scene, cam); sun.position.copy(sp); api.tick && api.tick(); if (++seen === 3 && api.ready) api.ready(); if (seen === 90) night.forEach((t) => t.image && R.initTexture(t));
  }
  light(0); requestAnimationFrame(frame);
  return api;
})();
