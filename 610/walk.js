// Inside apartment 610 in 3D (LAR, 6th floor, two bedrooms, empty). Shapes, light and materials: 610-data.js (made in source/real610 from the as-built drawings). View: view-front.jpg, view-back.jpg (from the 3D model of the building).
// Drag to look, press the floor to walk, arrows or W A S D, room buttons, tour, from above, day and evening.
const Flat = (() => {
  const $ = (id) => document.getElementById(id), T = window.THREE, EYE = 1.62, Q = 0.06, X0 = 0.9, Z0 = 0.2, NW = 178, NH = 306, M = 0.010176; // M = metres per plan pixel
  const ROOMS = [ // plan pixels: r = box, at = where to stand, look = first look [x, z, height in m], to = where the tour turns to, say = line shown in the tour; the order is the tour's
    { n: 'Entrance', r: [142, 588, 525, 808], tag: [320, 712], at: [480, 712], look: [142, 700, 1.25], to: [560, 1100, 1.2], say: 'Welcome to apartment 610' },
    { n: 'Laundry', r: [265, 823, 440, 927], tag: [326, 872], at: [462, 866], look: [265, 868, 1.4], to: [440, 1100, 1.2], say: 'A laundry cupboard with the water heater' },
    { n: 'Guest toilet', r: [265, 937, 387, 1108], tag: [326, 1040], at: [363, 1042], look: [275, 1035, 1.05], to: [340, 945, 0.7], say: 'A toilet for your guests' },
    { n: 'Living room', r: [398, 872, 861, 1524], tag: [560, 1230], at: [500, 960], look: [780, 1520, 0.9], to: [1060, 1200, 1.1], say: 'A wide living room, open to the kitchen' },
    { n: 'Kitchen', r: [861, 872, 1060, 1515], tag: [960, 1260], at: [905, 1130], look: [1060, 1290, 1.1], to: [1000, 1515, 1.2], say: 'The kitchen, with an island and two chairs' },
    { n: 'Terrace', r: [398, 1533, 977, 1790], tag: [600, 1610], at: [700, 1585], look: [690, 2300, -0.6], to: [250, 2100, 0.2], say: 'A terrace as wide as the living room' },
    { n: 'Bedroom 2', r: [643, 490, 1060, 857], tag: [820, 680], at: [690, 800], look: [1000, 520, 1.2], to: [1000, 760, 1.1], say: 'Bedroom 2, with a big wardrobe' },
    { n: 'Bathroom 2', r: [215, 490, 515, 622], tag: [360, 555], at: [478, 550], look: [300, 585, 1.0], to: [434, 622, 1.2], say: 'Bathroom 2, with its own shower' },
    { n: 'Master bedroom', r: [525, 122, 937, 480], tag: [745, 300], at: [700, 425], look: [800, 140, 1.1], to: [640, 122, 1.15], say: 'The master bedroom' },
    { n: 'Balcony', r: [946, 122, 1060, 480], tag: [1008, 330], at: [1000, 345], look: [1250, 120, 0.6], to: [1010, 480, 1.1], say: 'Its own balcony, towards the pool' },
    { n: 'Master bathroom', r: [215, 347, 515, 480], tag: [360, 412], at: [478, 425], look: [300, 385, 1.0], to: [434, 347, 1.2], say: 'The master bathroom' },
    { n: 'Corridor', r: [525, 490, 632, 872], tag: [578, 600], at: [578, 800], look: [575, 420, 1.3], to: [700, 1300, 1.2], skip: 1 }];
  for (const q of ROOMS) { q.r = q.r.map((v) => v * M); q.at = q.at.map((v) => v * M); q.tag = q.tag.map((v) => v * M); for (const k of ['look', 'to']) q[k] = [q[k][0] * M, q[k][1] * M, q[k][2]]; }
  // cupboards that open and close with one click: hit = places to press [x0, y0, z0, x1, y1, z1]
  const hbox = (x0, y0, z0, x1, y1, z1) => [x0 * M, y0, z0 * M, x1 * M, y1, z1 * M];
  const DOORS = {
    wardrobe: { n: 'wardrobe', c: [646 * M, 128 * M], shut: [hbox(533, 0.03, 116, 759, 2.37, 126)], open: [hbox(533, 0.03, 116, 759, 2.37, 126)] },
    wardrobe2: { n: 'wardrobe', c: [994 * M, 710 * M], shut: [hbox(996, 0.03, 597, 1006, 2.37, 823)], open: [hbox(996, 0.03, 597, 1006, 2.37, 823)] },
    heater: { n: 'heater cupboard', c: [402 * M, 866 * M], shut: [hbox(397, 0.03, 828, 402, 2.1, 904)], open: [hbox(399, 0.03, 896, 436, 2.1, 909), hbox(399, 0.03, 823, 436, 2.1, 836), hbox(270, 1.0, 850, 312, 2.35, 900)] } };
  // small notes on the things in the flat: a dot from far, the name when near, one line when pressed. x, z plan pixels, y height in m
  const NOTES = [
    ['Intercom', 320, 634, 1.41, 'See and speak to your visitor at the door.'], ['Light switches', 353, 634, 1.17, 'Lights of the entrance and the hall.'], ['Power board', 189, 787, 1.52, 'The main electricity switches of the apartment.'],
    ['Water heater', 292, 875, 1.85, 'Hot water for the apartment.'], ['Laundry place', 285, 868, 0.6, 'Your washing machine goes here. The water tap is ready.'],
    ['Fridge', 997, 1034, 1.3, 'Fridge below, freezer on top.'], ['Microwave', 996, 1103, 1.38, 'Built in, above the oven.'], ['Oven', 995, 1103, 0.78, 'Built-in electric oven.'], ['Cooking hob', 1022, 1212, 0.93, 'Electric, four rings, flat glass top.'], ['Cooker hood', 1014, 1212, 1.55, 'Takes away smoke and smell when you cook.'], ['Sink', 1024, 1385, 0.96, 'Steel sink with a tall pull-out tap.'], ['Kitchen cupboards', 1024, 1290, 1.95, 'Storage above and below the counter.'],
    ['Island', 805, 1371, 0.95, 'Stone top for breakfast or cooking, with two white chairs.'], ['Living area', 590, 1250, 0.35, 'Space for your sofa, TV and dining table.'], ['Terrace doors', 700, 1518, 1.25, 'Glass doors that slide open to the terrace. The view outside is an artist impression.'],
    ['Wardrobe', 590, 126, 1.3, 'Sliding mirror doors, with shelves and rails inside.'], ['Wardrobe', 998, 655, 1.3, 'Sliding mirror doors, with shelves and rails inside.'], ['Lit mirror', 434, 351, 1.5, 'Mirror with soft light around it.'], ['Lit mirror', 434, 618, 1.5, 'Mirror with soft light around it.'], ['Rain shower', 250, 385, 1.95, 'Rain shower and hand shower, behind glass.'], ['Rain shower', 250, 585, 1.95, 'Rain shower and hand shower, behind glass.']].map((a) => ({ n: a[0], p: [a[1] * M, a[3], a[2] * M], t: a[4] }));
  let open1 = -1;
  const dp = { wardrobe: 1, wardrobe2: 1, heater: 1 }, dt0 = { wardrobe: 1, wardrobe2: 1, heater: 1 };   // 1 = open, 0 = shut: now, wanted
  const JOY = { x: 0, y: 0 }, SALES = '96893912277', dates = [1, 2, 3, 4, 5].map((n) => { const d = new Date(); d.setDate(d.getDate() + n); return d; }), hours = ['10 am', '1 pm', '5 pm'];
  const START = { at: [470 * M, 890 * M], look: [800 * M, 1500 * M, 0.95] }, FRONT = { at: [205 * M, 706 * M], look: [560 * M, 760 * M, 1.3] };   // START: first picture; FRONT: the tour begins at the front door
  let ren, sc, cam, cam2, mcam, H, G, rt, mrt, floors = [], mirrors = [], roof = [], leaf = [], doors = [], sky, size = new T.Vector2(1, 1), pos = [...START.at], yaw = 0, pit = 0, fov = 66, room = -1, above = false, glide = null, tour = null, turn = null, keys = {}, last = 0, net, drag = null, slow = 0, dpr = matchMedia('(pointer:coarse)').matches ? 1.6 : 1, up1 = EYE, eye = EYE, evening = false, many = 0, sum = 0, furn = false, bd = -1, bt = -1, busy = false, junk = [];
  const DV=`varying vec3 w,n;varying vec2 u,l;varying vec3 a,b;`,VX=`uniform vec3 lo;uniform float sc;attribute vec4 ld,ll;attribute vec2 lu;${DV}
uniform float tm;void main(){vec4 p=modelMatrix*vec4(position*sc+lo,1.);
#ifdef WIND
 {float h=clamp((2.55-p.y)/2.5,0.,1.),g=.55+.45*sin(tm*.43+p.x*.35)*sin(tm*.71+1.);float a=WIND*pow(h,1.5)*g;p.z-=a*(.52+.48*sin(tm*1.8-h*2.6+p.x*1.7)+.16*sin(tm*3.6-h*5.+p.x*4.3));p.x+=a*.22*sin(tm*1.2-h*2.+p.x*2.);}
#endif
 w=p.xyz;n=mat3(modelMatrix)*normal;u=uv*64.;l=lu;a=ld.rgb;b=ll.rgb;gl_Position=projectionMatrix*viewMatrix*p;}`,
FX=`uniform sampler2D map,ma,mb,pa,pb,r;uniform vec3 col,bmin,bmax,bc,cut;uniform vec2 s;uniform mat4 mm;uniform float f,bl,nt,ex,sheen,alpha,emit,glow,fy,usem,cs;${DV}
vec3 dec(vec3 e){e*=e;return e/(1.004-e);}
vec3 tone(vec3 x){x*=ex;float L=dot(x,vec3(.25,.65,.1));x=mix(x,vec3(L),.10+.35*smoothstep(1.,6.,L));x=1.-exp(-x*1.06-x*x*.22);return pow(x,vec3(1./2.2));}
vec3 pano(vec3 d,float k){vec2 q=vec2(.5+atan(d.x,-d.z)/6.28319,acos(clamp(d.y,-1.,1.))/3.14159);return dec(texture2DLodEXT(pa,q,k).rgb)*(1.-nt)+dec(texture2DLodEXT(pb,q,k).rgb);}
void main(){if(cut.x!=0.&&(cut.x>1.5?(w.z-cut.y)*cut.z:(w.x-cut.y)*cut.z)<.004)discard;
#ifdef GLASS
#endif
 vec3 N=normalize(n),V=normalize(cameraPosition-w);float fb=1.;if(!gl_FrontFacing)N=-N;float nv=clamp(dot(N,V),0.,1.);
 vec3 c=col;
#ifdef TEX
 vec3 t=texture2D(map,u).rgb;c*=t*t*(t*.305+.682)+t*.0125;
#endif
#ifdef LMP
 vec3 A=dec(texture2D(ma,l).rgb),B=dec(texture2D(mb,l).rgb);
#else
 vec3 A=dec(a),B=dec(b);
#endif
 B/=1.+.45*dot(B,vec3(.33));vec3 L=A*(1.-nt)+B;vec3 o=c*L;
#ifdef EMIT
 o=col*emit;
#endif
#ifdef METAL
 o=vec3(0.);
#endif
 o+=c*L*sheen*pow(1.-nv,2.5)*2.5;o+=col*glow*.8;
 float al=alpha;
#ifdef SHINE
 vec3 R=reflect(-V,N);vec3 k=(mix(bmin,bmax,step(vec3(0.),R))-w)/(abs(R)+1e-4*vec3(1.))*sign(R);float m=max(0.,min(k.x,min(k.y,k.z)));vec3 e=pano(normalize(w+R*m-bc),bl);
 float fr=pow(1.-nv,5.);
#ifdef METAL
 o=e*c*(1.-.12*bl*.25)+o;
#else
 float q=f*.62+(1.-f)*fr*(bl<.5?.55:bl<2.5?.38:.2);
#ifdef GLASS
 o=e*1.;al=clamp(f*.5+fr*.7,0.,.8);
#ifdef TINT
 o=e*.35+col*(.10+.5*(1.-nt));al=.34+.3*fr;
#endif
#else
 o=mix(o,e,q);
#endif
#endif
#endif
 vec3 d=tone(o);
#ifdef FLOOR
 {vec2 q=gl_FragCoord.xy/s;q.y=1.-q.y;vec3 z=vec3(0.);for(int i=-2;i<3;i++)z+=texture2D(r,q+vec2(0.,float(i)*.0022)).rgb;z*=.2;float g=.10+.5*pow(1.-nv,3.);d=mix(d,z,g*usem*step(.5,N.y));}
#endif
#ifdef MIR
 if(usem>.5){vec4 q=mm*vec4(w,1.);if(q.w>0.)d=texture2D(r,q.xy/q.w).rgb*.95;}
#endif
 d*=mix(vec3(.985,1.,1.06),vec3(1.),nt);gl_FragColor=vec4(d,al);}`;
  const U = { r: { value: null }, s: { value: size } }, CUT = { value: new T.Vector3() }, MM = { value: new T.Matrix4() }, NTu = { value: 0 }, EX = { value: 1.5 }, TM = { value: 0 }, DARK = { value: 0 }, SEAM = { value: -12 };   // SEAM: from this direction on (degrees) the street view is drawn, before it the pool and courtyard view
  const im = (s, o = {}) => new Promise((ok, no) => { const i = new Image(); i.onload = () => { const t = new T.Texture(i); Object.assign(t, { flipY: false, needsUpdate: true }, o); ok(t); }; i.onerror = no; i.src = /^data:|\.jpg/.test(s) ? s : 'data:image/jpeg;base64,' + s; });
  const file = (s) => new Promise((ok, no) => { const e = document.createElement('script'); e.src = s; e.onload = ok; e.onerror = () => no(new Error('file missing')); document.head.append(e); });
  async function data(f) { return window.P610; }
  async function build() {
    ren = new T.WebGLRenderer({ canvas: $('in3d'), antialias: true, powerPreference: 'high-performance' }); ren.setClearColor(0x14110f, 1);
    sc = new T.Scene(); cam = new T.PerspectiveCamera(fov, 1, 0.06, 400); cam.rotation.order = 'YXZ'; cam2 = cam.clone(); cam2.rotation.order = 'YXZ'; mcam = cam.clone();
    rt = new T.WebGLRenderTarget(8, 8); mrt = new T.WebGLRenderTarget(8, 8); U.r.value = rt.texture; await fill(false); resize(); stand(START); cam.updateMatrixWorld(); ren.compile(sc, cam);
  }
  // one state of the flat: empty (as filmed) or furnished (an idea)
  async function fill(f) {
    const Z = await data(f); if (G) { sc.remove(G, sky); G.children.forEach((e) => { e.geometry.dispose(); e.material.dispose(); }); sky.geometry.dispose(); sky.material.dispose(); junk.forEach((t) => t.dispose()); ren.renderLists.dispose(); } H = Z.head; floors = []; mirrors = []; roof = []; leaf = []; doors = []; furn = f;
    const rep = { wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, anisotropy: 8 }, tx = {}, lm = {}, pn = {}, jobs = []; let view, view2;
    for (const k in Z.tex) jobs.push(im(Z.tex[k], Object.assign({}, rep, { flipY: true })).then((t) => { tx[k] = t; }));
    for (const k in Z.lm) jobs.push(im(Z.lm[k], { anisotropy: 4 }).then((t) => { lm[k] = t; }));
    for (const k in Z.pano) jobs.push(im(Z.pano[k], { wrapS: T.RepeatWrapping }).then((t) => { pn[k] = t; }));
    jobs.push(im(window.VIEW || 'view-front.jpg?v=4', { generateMipmaps: false, minFilter: T.LinearFilter }).then((t) => { view = t; }), im(window.VIEW2 || 'view-back.jpg?v=6', { generateMipmaps: false, minFilter: T.LinearFilter }).then((t) => { view2 = t; }));
    const bin = Uint8Array.from(atob(Z.bin), (c) => c.charCodeAt(0)), raw = await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); await Promise.all(jobs);
    const n = H.nv, m = H.ni; let o = 0; const V = new Uint16Array(raw, o, n * 4); o += n * 8; const N = new Int8Array(raw, o, n * 4); o += n * 4; const Uv = new Uint16Array(raw, o, n * 2); o += n * 4; const Lb = new Uint8Array(raw, o, n * 8); o += n * 8; const P = new Uint8Array(raw, o, m * 4), I = new Uint32Array(m); let v = 0;
    for (let i = 0; i < m; i++) { v += (P[i] | P[i + m] << 8 | P[i + 2 * m] << 16 | P[i + 3 * m] << 24); I[i] = v; }
    const ib = (A, s) => new T.InterleavedBuffer(A, s), vb = ib(V, 4), nb = ib(N, 4), lb = ib(Lb, 8), lb2 = ib(new Uint16Array(Lb.buffer, Lb.byteOffset, n * 4), 4);
    const AT = { position: new T.InterleavedBufferAttribute(vb, 3, 0, true), normal: new T.InterleavedBufferAttribute(nb, 3, 0, true), uv: new T.BufferAttribute(Uv, 2, true), ld: new T.InterleavedBufferAttribute(lb, 4, 0, true), ll: new T.InterleavedBufferAttribute(lb, 4, 4, true), lu: new T.InterleavedBufferAttribute(lb2, 2, 0, true) };
    G = new T.Group(); const nul = new T.Texture(), cache = {};
    for (const g of H.groups) {
      const d = H.mat[g.m], key = [g.m, g.r, g.s, g.mi].join(), rm = H.rooms[Math.max(0, g.r)], de = {}; if (d.tex) de.TEX = 1; if (g.s >= 0) de.LMP = 1; if (d.emit) de.EMIT = 1; if (d.metal) de.METAL = 1; if (d.f) de.SHINE = 1; if (d.floor) de.FLOOR = 1; if (d.mir) de.MIR = 1; if (d.glass) de.GLASS = 1; if (g.m === 'bronze') de.TINT = 1;
      const c = new T.Color(d.c).convertSRGBToLinear(), mat = cache[key] = cache[key] || new T.ShaderMaterial({ defines: de, toneMapped: false, extensions: { shaderTextureLOD: true, derivatives: true }, side: d.two ? T.DoubleSide : T.FrontSide, transparent: !!(d.glass || d.alpha), depthWrite: !d.glass, vertexShader: VX, fragmentShader: FX,
        uniforms: { lo: { value: new T.Vector3(...H.lo) }, sc: { value: H.sc }, map: { value: d.tex ? tx[d.tex] : nul }, ma: { value: g.s >= 0 ? lm['day' + g.s] : nul }, mb: { value: g.s >= 0 ? lm['lamp' + g.s] : nul }, pa: { value: pn['day_' + rm.n] }, pb: { value: pn['lamp_' + rm.n] }, r: d.mir ? { value: mrt.texture } : U.r, s: U.s, mm: MM, col: { value: new T.Vector3(c.r, c.g, c.b) }, bmin: { value: new T.Vector3(rm.b[0], 0, rm.b[1]) }, bmax: { value: new T.Vector3(rm.b[2], 2.7, rm.b[3]) }, bc: { value: new T.Vector3(rm.c[0], 1.4, rm.c[1]) }, f: { value: d.f }, bl: { value: [0, 2, 3, 4, 5][d.b || 0] }, nt: NTu, ex: EX, sheen: { value: d.sheen || 0 }, alpha: { value: d.alpha || 1 }, emit: { value: d.emit || 0 }, glow: { value: d.glow || 0 }, fy: { value: 0 }, usem: { value: 0 }, cs: { value: 0 }, cut: CUT, tm: TM } });
      const q = new T.BufferGeometry(); for (const k in AT) q.setAttribute(k, AT[k]); q.setIndex(new T.BufferAttribute(I.subarray(g.i[0], g.i[0] + g.i[1]), 1)); q.boundingSphere = new T.Sphere(new T.Vector3(...g.c), g.R + 0.05);
      const e = new T.Mesh(q, mat); e.userData = g; if (g.mv) doors.push(e); if (d.glass) e.renderOrder = 4; G.add(e); if (d.mir) mirrors.push(e); if (d.floor) floors.push(e); if (/^n(door|gold|black)$/.test(g.m)) leaf.push(e); if (g.top && g.c[1] > 1.9 && !['wall', 'skirt', 'dtile', 'gtile', 'wtile', 'twall'].includes(g.m)) roof.push(e);
    }
    sc.add(G); swing(0); junk = [view, view2, nul, ...Object.values(tx), ...Object.values(lm), ...Object.values(pn)];
    sky = new T.Mesh(new T.SphereGeometry(200, 24, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, toneMapped: false, uniforms: { t: { value: view }, b: { value: view2 }, k: DARK, cutA: SEAM }, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform sampler2D t,b;uniform float k,cutA;varying vec3 d;void main(){vec3 n=normalize(d);float a=degrees(atan(n.z,n.x)),v=.5-asin(n.y)/3.14159;vec3 c=a>cutA?texture2D(t,vec2(clamp((a+30.)/210.,.001,.999),v)).rgb:texture2D(b,vec2(clamp((a+150.)/270.,.001,.999),v)).rgb;gl_FragColor=vec4(mix(c,c*vec3(.10,.14,.27)+vec3(.015,.02,.045),k),1.);}' }));
    sky.renderOrder = -1; sky.frustumCulled = false; sc.add(sky); net = ground(V, I);
  }
  // ---- where one can walk: the shapes between knee and head, seen from above ----
  function ground(V, I) {
    const hit = new Uint8Array(NW * NH), hw = new Uint8Array(NW * NH), low = new Uint8Array(NW * NH), s = H.sc / 65535, skip = /^(ndoor|ngold|nblack)$/, wall = /^(wall|dtile|gtile|wtile|twall|ddoor|mirror)$/;   // by hand one goes through everything but the walls, the terrace edge and the front door
    for (const g of H.groups) { if (skip.test(g.m)) continue; const wl = wall.test(g.m); for (let t = g.i[0]; t < g.i[0] + g.i[1]; t += 3) {
      const p = [0, 1, 2].map((k) => { const j = I[t + k] * 4; return [V[j] * s + H.lo[0], V[j + 1] * s + H.lo[1], V[j + 2] * s + H.lo[2]]; }), lo = Math.min(p[0][1], p[1][1], p[2][1]), hi = Math.max(p[0][1], p[1][1], p[2][1]); if (hi < 0.2 || lo > 1.8) continue;
      const D = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), k = Math.min(260, Math.ceil(Math.max(D(p[0], p[1]), D(p[0], p[2]), D(p[1], p[2])) / 0.05));
      for (let a = 0; a <= k; a++) for (let b = 0; b <= k - a; b++) { const u = k ? a / k : 0, w = k ? b / k : 0, y = p[0][1] + (p[1][1] - p[0][1]) * u + (p[2][1] - p[0][1]) * w; if (y < 0.2 || y > 1.8) continue; const x = Math.round((p[0][0] + (p[1][0] - p[0][0]) * u + (p[2][0] - p[0][0]) * w - X0) / Q), z = Math.round((p[0][2] + (p[1][2] - p[0][2]) * u + (p[2][2] - p[0][2]) * w - Z0) / Q); if (x >= 0 && z >= 0 && x < NW && z < NH) { const i = z * NW + x; if (wl) hw[i] = 1; if (y > 1.02) hit[i] = 1; else low[i] = 1; } }
    } }
    const dist = (src) => { const c = new Float32Array(NW * NH).fill(99), q = []; src.forEach((h, i) => { if (h) { c[i] = 0; q.push(i); } }); for (let k = 0; k < q.length; k++) for (const d of [1, -1, NW, -NW]) { const j = q[k] + d; if (j >= 0 && j < c.length && c[j] > c[q[k]] + 1) { c[j] = c[q[k]] + 1; q.push(j); } } return c; };
    const flood = (c) => { const ok = new Uint8Array(c.length), s0 = cell(4.8, 8.2), w = [s0]; ok[s0] = 1; while (w.length) { const i = w.pop(); for (const d of [1, -1, NW, -NW]) { const j = i + d; if (j >= 0 && j < c.length && !ok[j] && c[j] >= 3) { ok[j] = 1; w.push(j); } } } return ok; };
    const c = dist(hit), ok = flood(c), ok2 = flood(dist(hw)); for (let i = 0; i < ok.length; i++) if (ok[i]) ok2[i] = 1; return { c, ok, ok2, low, hw }; // ok: guided paths, round the furniture; ok2: by hand only walls stop you
  }
  const behind = () => false;
  const cell = (x, z) => Math.max(0, Math.min(NH - 1, Math.round((z - Z0) / Q))) * NW + Math.max(0, Math.min(NW - 1, Math.round((x - X0) / Q)));
  const free = (x, z) => net.ok[cell(x, z)] === 1, roam = (x, z) => net.ok2[cell(x, z)] === 1, soft = (q) => q * q * q * (q * (q * 6 - 15) + 10);
  function near(x, z, far = 14) { const i = cell(x, z); let best = -1, m = 1e9; for (let b = -far; b <= far; b++) for (let a = -far; a <= far; a++) { const j = i + b * NW + a; if (j >= 0 && j < net.ok.length && net.ok[j]) { const d = a * a + b * b; if (d < m) { m = d; best = j; } } } return best; }
  function way(a, b) { // a path that keeps away from walls and furniture, then made round
    const s = near(...a), e = near(...b); if (s < 0 || e < 0) return null; const M = net.c.length, g = new Float32Array(M).fill(1e9), f = new Int32Array(M).fill(-1), B = []; g[s] = 0; B[0] = [s];
    out: for (let k = 0; k < B.length; k++) { const L = B[k]; if (!L) continue; for (let t = 0; t < L.length; t++) { const i = L[t]; if ((g[i] * 4 | 0) < k) continue; if (i === e) break out; for (let z = -1; z < 2; z++) for (let x = -1; x < 2; x++) { if (!x && !z) continue; const j = i + z * NW + x; if (j < 0 || j >= M || !net.ok[j] || (x && z && (!net.ok[i + x] || !net.ok[i + z * NW]))) continue; const q = g[i] + Math.hypot(x, z) * (1 + Math.max(0, 8 - net.c[j]) * 0.5 + net.low[j] * 0.9); if (q < g[j] - 1e-4) { g[j] = q; f[j] = i; (B[q * 4 | 0] = B[q * 4 | 0] || []).push(j); } } } }
    if (f[e] < 0 && s !== e) return null; let p = []; for (let i = e; i >= 0; i = f[i]) p.push([X0 + i % NW * Q, Z0 + (i / NW | 0) * Q]); p.reverse(); p[0] = [...a]; if (free(...b)) p.push([...b]);
    for (let k = 0; k < 120; k++) for (let i = 1; i < p.length - 1; i++) { const x = (p[i - 1][0] + 2 * p[i][0] + p[i + 1][0]) / 4, z = (p[i - 1][1] + 2 * p[i][1] + p[i + 1][1]) / 4; if (free(x, z)) p[i] = [x, z]; }
    const d = [0]; for (let i = 1; i < p.length; i++) d.push(d[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); return { p, d, L: d[d.length - 1] };
  }
  const along = (w, s) => { s = Math.max(0, Math.min(w.L, s)); let i = 1; while (i < w.d.length - 1 && w.d[i] < s) i++; if (w.p.length < 2) return w.p[0]; const t = (s - w.d[i - 1]) / (w.d[i] - w.d[i - 1] || 1), a = w.p[i - 1], b = w.p[i]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
  const norm = (a) => Math.atan2(Math.sin(a), Math.cos(a)), face = (x, z, l, e) => [Math.atan2(x - l[0], z - l[1]), Math.max(-0.72, Math.min(0.62, Math.atan2((l[2] === undefined ? 1.2 : l[2]) - (e || EYE), Math.hypot(l[0] - x, l[1] - z))))];
  // ---- doors ----
  function swing(dt) {
    for (const k in dp) { const d = dt0[k] - dp[k]; if (d) dp[k] = Math.abs(d) <= dt / 0.9 ? dt0[k] : dp[k] + Math.sign(d) * dt / 0.9; }
    doors.forEach((e) => { const m = H.move[e.userData.mv], q = soft(1 - dp[m.g]); if (m.slide) e.position.set(m.slide[0] * q, m.slide[1] * q, m.slide[2] * q); else { const [x, z, a] = m.hinge, t = a * q, c = Math.cos(t), s = Math.sin(t); e.rotation.y = t; e.position.set(x - (c * x + s * z), 0, z - (-s * x + c * z)); } });
  }
  function door(k, v) { dt0[k] = v === undefined ? 1 - dt0[k] : v ? 1 : 0; mark(); }
  const clear = (x, z) => { const D = Math.hypot(x - pos[0], z - pos[1]), n = Math.ceil(D / Q); for (let i = 0; i < n; i++) { const a = i / n; if (D * (1 - a) < 0.6) break; if (!roam(pos[0] + (x - pos[0]) * a, pos[1] + (z - pos[1]) * a)) return false; } return true; };
  function pick(o, q, lim) {   // the cupboard under the finger, if nothing is in front of it
    let best = null, bt = Math.min(lim, 6); for (const k in DOORS) for (const b of DOORS[k][dt0[k] ? 'open' : 'shut']) { let a = 0, c = 99; [o.x, o.y, o.z].forEach((p, i) => { const d = [q.x, q.y, q.z][i] || 1e-9, u = (b[i] - p) / d, v = (b[i + 3] - p) / d; a = Math.max(a, Math.min(u, v)); c = Math.min(c, Math.max(u, v)); }); if (a < c && a > 0.05 && a < bt && clear(o.x + q.x * a, o.z + q.z * a)) { bt = a; best = k; } }
    return best;
  }
  function close() { let r = null, m = 3.4; if (above) return r; for (const k in DOORS) { const c = DOORS[k].c, d = Math.hypot(c[0] - pos[0], c[1] - pos[1]); if (d < m && Math.cos(Math.atan2(pos[0] - c[0], pos[1] - c[1]) - yaw) > (d < 0.9 ? 0.2 : 0.5) && clear(...c)) { m = d; r = k; } } return r; }
  function beside() { const k = close(), b = $('indoor'); b.hidden = !k; if (k) b.textContent = (dt0[k] ? 'Close the ' : 'Open the ') + DOORS[k].n; if (!dt0.heater && (glide || JOY.y < 0 || keys.ArrowUp || keys.KeyW) && Math.hypot(DOORS.heater.c[0] - pos[0], DOORS.heater.c[1] - pos[1]) < 0.6) door('heater', 1); }
  // ---- moving ----
  function stand(p) { glide = turn = null; pos = [...p.at]; [yaw, pit] = face(...p.at, p.look); here(); }
  function stop() { tour = glide = turn = null; mark(); }
  function goTo(x, z, look) { const w = way(pos, [x, z]); if (!w) return false; const e = along(w, w.L), b = along(w, Math.max(0, w.L - 0.5)); glide = { w, s: 0, v: 0, vy: 0, end: look ? face(x, z, look) : [w.L > 0.5 ? Math.atan2(b[0] - e[0], b[1] - e[1]) : yaw, -0.05], vm: tour ? 1.15 : Math.max(1.4, Math.min(2.8, w.L / 2.4)) }; return true; }
  function visit(i) { if (above) top(false); const r = ROOMS[i]; if (r.n === 'Laundry') door('heater', 1); if (tour && r.n === 'Master bedroom') door('wardrobe', 1); if (tour && r.n === 'Bedroom 2') door('wardrobe2', 1); if (!goTo(...r.at, r.look)) { stand(r); return; } mark(); }
  function next() { const t = tour; do t.i++; while (ROOMS[t.i] && ROOMS[t.i].skip); if (t.i >= ROOMS.length) { stop(); book(true, true); return; } tell(ROOMS[t.i].say); visit(t.i); }
  function play() { if (above) top(false); stand(FRONT); tour = { i: -1, paused: false }; next(); mark(); }
  function hold(v) { if (!tour || tour.paused === v) return; tour.paused = v; if (!v) { if (turn) { const a = face(...pos, ROOMS[tour.i].to); turn = { t: 0, T: 2.6, y: yaw, p: pit, dy: norm(a[0] - yaw), dp: a[1] - pit }; } else if (glide) { glide.v *= 0.3; glide.vy = 0; } else visit(tour.i); } mark(); }
  function skip() { if (!tour) return; glide = turn = null; tour.paused = false; next(); mark(); }
  function tell(a) { const c = $('incap'); if (c.dataset.t === a) return; c.dataset.t = a; c.classList.remove('in'); c.innerHTML = a ? `<b>${a}</b>` : ''; void c.offsetWidth; if (a) c.classList.add('in'); }
  function fade(f) { $('infade').classList.add('on'); setTimeout(() => { f(); $('infade').classList.remove('on'); }, 260); }
  // ---- come and see it: a ready WhatsApp message to the sales team, sent only when the visitor presses Send in WhatsApp ----
  function ready2() { const when = (bd >= 0 ? dates[bd].toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) : '') + (bd >= 0 && bt >= 0 ? ' at ' + hours[bt] : ''), t = `Hi, I just walked through Apartment 610 in 3D, in Al Mouj Street, Liaqat Airport Residence (2 bedrooms, unfurnished). I would like to have a viewing${when ? ' on ' + when : ''}, please.`; $('inmsg2').textContent = t; $('insend').href = `https://wa.me/${SALES}?text=${encodeURIComponent(t)}`; document.querySelectorAll('#inbook [data-bd]').forEach((b, i) => b.setAttribute('aria-pressed', i === bd)); document.querySelectorAll('#inbook [data-bt]').forEach((b, i) => { b.setAttribute('aria-pressed', i === bt); b.disabled = bd < 0; }); }
  function book(v, ended) { rooms(false); $('inbook').classList.toggle('more', !ended); $('inbook').classList.toggle('on', v); $('in').classList.toggle('booking', v); if (v) { if (tour) hold(true); keys = {}; $('inbt').textContent = ended ? 'Did you like it? Come and see it' : 'Come and see it'; ready2(); $('inbt').focus({ preventScroll: true }); } }
  const rooms = (v) => { $('in').classList.toggle('rooms', v); $('inroomsbtn').setAttribute('aria-expanded', v); };
  function step(dt) {
    if (busy) return; swing(dt); beside(); const f = (keys.ArrowUp || keys.KeyW ? 1 : 0) - (keys.ArrowDown || keys.KeyS ? 1 : 0) - JOY.y, r = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0), t = (keys.ArrowLeft ? 1 : 0) - (keys.ArrowRight ? 1 : 0) - JOY.x * 0.8;
    if (f || r || t) { if (tour || glide || turn) stop(); yaw += t * dt * 1.6; slow = Math.min(1, slow + dt * 4); const l = Math.max(1, Math.hypot(f, r)), v = 2 * dt * slow, dx = (-Math.sin(yaw) * f + Math.cos(yaw) * r) / l * v, dz = (-Math.cos(yaw) * f - Math.sin(yaw) * r) / l * v; if (roam(pos[0] + dx, pos[1] + dz)) { pos[0] += dx; pos[1] += dz; } else if (roam(pos[0] + dx, pos[1])) pos[0] += dx; else if (roam(pos[0], pos[1] + dz)) pos[1] += dz; here(); return; } slow = 0; if (tour && tour.paused) return;
    if (turn) { turn.t += dt; const e = soft(Math.min(1, turn.t / turn.T)); yaw = turn.y + turn.dy * e; pit = turn.p + turn.dp * e; if (turn.t > turn.T + 0.5) { turn = null; if (tour) next(); } return; }
    if (!glide) return; const g = glide, w = g.w, left = w.L - g.s; let y = g.end[0], p = g.end[1];
    if (left > 0.05 && w.L > 0.5) { const c = along(w, g.s), a = along(w, g.s + 0.75), k = Math.max(0, Math.min(1, (left - 0.35) / 1.1)), e = k * k * (3 - 2 * k); if (Math.hypot(a[0] - c[0], a[1] - c[1]) > 0.05) { const q = Math.atan2(c[0] - a[0], c[1] - a[1]); y = g.end[0] + norm(q - g.end[0]) * e; p = g.end[1] * (1 - e) - 0.04 * e; } }
    const D = norm(y - yaw), mx = tour ? 1.3 : 2.4, want = Math.max(-mx, Math.min(mx, D * (tour ? 2.2 : 3.6))); g.vy += (want - g.vy) * Math.min(1, dt * 6); yaw += g.vy * dt; pit += (p - pit) * Math.min(1, dt * 2.2);
    const tr = Math.max(0, 1 - Math.abs(D) / 1.5), v = Math.min(g.vm * (left > 0.6 ? 0.2 + 0.8 * tr : 1), Math.sqrt(4.4 * Math.max(0, left)) + 0.03); g.v += Math.max(-6.6 * dt, Math.min(dt * 2.2, v - g.v)); g.s = Math.min(w.L, g.s + g.v * dt); pos = [...along(w, g.s)]; here();
    if (left < 0.02 && Math.abs(D) < 0.03 && Math.abs(g.vy) < 0.06) { glide = null; mark(); if (tour) { const q = ROOMS[tour.i], a = face(...pos, q.to); turn = { t: -0.6, T: 3.6, y: yaw, p: pit, dy: norm(a[0] - yaw), dp: a[1] - pit }; } }
  }
  function here() { let b = -1, m = 1e9; ROOMS.forEach((r, i) => { const q = r.r, s = (q[2] - q[0]) * (q[3] - q[1]); if (pos[0] > q[0] && pos[0] < q[2] && pos[1] > q[1] && pos[1] < q[3] && s < m) { m = s; b = i; } }); if (b !== room) { room = b; mark(); } }
  const v3 = new T.Vector3(), q3 = new T.Vector3(), fr = new T.Frustum(), m4 = new T.Matrix4(), box = new T.Box3(), none = new T.Texture();
  function shine() {
    const w = Math.min(900, size.x >> 1), h = Math.round(w * size.y / size.x); if (rt.width !== w || rt.height !== h) rt.setSize(w, h); cam2.fov = cam.fov; cam2.aspect = cam.aspect; cam2.updateProjectionMatrix(); cam2.position.set(pos[0], -up1, pos[1]); cam2.rotation.set(-pit, yaw, 0, 'YXZ'); sky.position.copy(cam2.position); floors.forEach((e) => { e.visible = false; }); ren.setRenderTarget(rt); ren.render(sc, cam2); ren.setRenderTarget(null); floors.forEach((e) => { e.visible = true; });
  }
  function glass() {
    let best = null, bd = 1e9; cam.updateMatrixWorld(); cam.getWorldDirection(q3); fr.setFromProjectionMatrix(m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const inRoom = (r) => { const b = H.rooms[r].b; return pos[0] > b[0] - 0.3 && pos[0] < b[2] + 0.3 && pos[1] > b[1] - 0.3 && pos[1] < b[3] + 0.3; };
    H.mirrors.forEach((m, i) => { const p = m.a ? pos[1] : pos[0], o = m.a ? pos[0] : pos[1], h = (p - m.w) * m.s; if (h < 0.05) return; const e = m.w - 0.03, f = m.w + 0.03; box.min.set(m.a ? m.b[0] : e, 0.1, m.a ? e : m.b[0]); box.max.set(m.a ? m.b[1] : f, 2.4, m.a ? f : m.b[1]); if (!fr.intersectsBox(box)) return; const s = Math.hypot(h, Math.max(m.b[0] - o, 0, o - m.b[1])) - (m.b[1] - m.b[0]) * 0.8 + (inRoom(m.r) ? 0 : 6); if (s < bd) { bd = s; best = i; } });
    mirrors.forEach((e) => { e.material.uniforms.usem.value = 0; e.material.uniforms.r.value = none; }); if (best === null || bd > 14) return; const m = H.mirrors[best], w = Math.min(1300, size.x), h = Math.round(w * size.y / size.x); if (mrt.width !== w || mrt.height !== h) mrt.setSize(w, h);
    const k = m.a ? 'z' : 'x'; mcam.projectionMatrix.copy(cam.projectionMatrix); mcam.projectionMatrixInverse.copy(cam.projectionMatrixInverse); mcam.position.copy(cam.position); mcam.position[k] = 2 * m.w - cam.position[k]; v3.copy(cam.position).add(q3); v3[k] = 2 * m.w - v3[k]; mcam.up.set(0, 1, 0); mcam.lookAt(v3); mcam.updateMatrixWorld(); mcam.matrixWorldInverse.copy(mcam.matrixWorld).invert();
    MM.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(mcam.projectionMatrix).multiply(mcam.matrixWorldInverse); const mine = mirrors.filter((e) => e.userData.mi === best); mine.forEach((e) => { e.visible = false; }); floors.forEach((e) => { e.material.uniforms.usem.value = 0; }); CUT.value.set(m.a ? 2 : 1, m.w, m.s); sky.position.copy(mcam.position); ren.setRenderTarget(mrt); ren.render(sc, mcam); ren.setRenderTarget(null); CUT.value.set(0, 0, 0); mine.forEach((e) => { e.visible = true; e.material.uniforms.usem.value = 1; e.material.uniforms.r.value = mrt.texture; });
  }

  function draw() {
    if (above) { const w = innerWidth / innerHeight, wide = w > 1, t = Math.tan(22.5 * Math.PI / 180), A = wide ? 18.2 : 10.6, B = wide ? 10.6 : 18.2, h = Math.max(B / (wide ? 0.72 : 0.70), A / (w * 0.94)) / 2 / t; cam.fov = 45; cam.position.set(6.15, h + 1, 9.35); cam.up.set(0, 1, 0); cam.rotation.set(-Math.PI / 2, wide ? -Math.PI / 2 : 0, 0, 'YXZ'); cam.updateProjectionMatrix(); sky.visible = false; floors.forEach((e) => { e.material.uniforms.usem.value = 0; }); mirrors.forEach((e) => { e.material.uniforms.usem.value = 0; }); ren.render(sc, cam); names(); pins(); return; }
    { const v = !behind(); leaf.forEach((e) => { e.visible = v; }); } sky.visible = true; cam.fov = fov + (innerWidth < innerHeight ? 12 : 0); cam.updateProjectionMatrix(); up1 = EYE; cam.position.set(pos[0], up1, pos[1]); SEAM.value = pos[1] < 872 * M ? 119 : -29; cam.rotation.set(pit, yaw, 0, 'YXZ'); shine(); glass(); floors.forEach((e) => { e.material.uniforms.usem.value = 1; }); sky.position.copy(cam.position); ren.render(sc, cam); pins();
  }
  function loop(t) { requestAnimationFrame(loop); if (busy) return; const dt = Math.min(0.05, (t - last) / 1000 || 0.016); last = t; step(dt); draw(); if (document.hidden) return; sum += dt; if (++many === 50) { if (sum / many > 0.028 && dpr > 0.8) { dpr = Math.max(0.8, dpr * 0.8); resize(); } many = sum = 0; } }
  function resize() { if (!ren) return; ren.setPixelRatio(Math.min(dpr, devicePixelRatio || 1)); ren.setSize(innerWidth, innerHeight, false); ren.getDrawingBufferSize(size); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); }
  // ---- buttons ----
  function mark() { [...$('inrooms').children].forEach((b, i) => { const on = i === room && !above; if (on && b.getAttribute('aria-pressed') !== 'true' && innerWidth > 600) $('inrooms').scrollTo({ left: b.offsetLeft - innerWidth / 2 + b.offsetWidth / 2, behavior: 'smooth' }); b.setAttribute('aria-pressed', on); }); $('inroomsname').textContent = room >= 0 && !above ? ROOMS[room].n : 'Rooms'; const pz = !!(tour && tour.paused);
    $('intour').textContent = tour ? (pz ? 'Continue' : 'Pause') : 'Play tour'; $('intour').setAttribute('aria-pressed', !!tour && !pz); $('inend').hidden = $('inskip').hidden = !tour; $('intop').hidden = $('ineve').hidden = !!tour; $('in').classList.toggle('paused', pz); $('in').classList.toggle('touring', !!tour); $('in').classList.toggle('above', above); if (!tour) tell(''); $('intop').textContent = above ? 'Walk inside' : 'From above'; $('ineve').textContent = evening ? 'Day' : 'Evening';
    $('inhint').textContent = above ? 'Press a room name to go in.' : tour ? (pz ? 'Drag to look around. Press the screen to continue the tour.' : 'The tour runs by itself. Press the screen to pause.') : 'Drag to look, press the floor to walk there, press a cupboard to open it, press a note to read it.'; }
  function expo() { EX.value = above ? (evening ? 2.6 : 1.6) : evening ? 2.3 : 2.0; NTu.value = DARK.value = evening ? 1 : 0; }
  function top(v) { if (v) { tour = glide = turn = null; } above = v; roof.forEach((e) => { e.visible = !v; }); expo(); $('innames').innerHTML = v ? ROOMS.map((r, i) => `<button type="button" data-in="${i}">${r.n}</button>`).join('') : ''; mark(); }
  const seen = (x, z) => { const D = Math.hypot(x - pos[0], z - pos[1]), n = Math.ceil(D / Q); for (let i = 0; i < n; i++) { if (D * (1 - i / n) < 0.4) break; if (net.hw[cell(pos[0] + (x - pos[0]) * i / n, pos[1] + (z - pos[1]) * i / n)]) return false; } return true; };
  function pins() {   // place the notes on the picture; names never cover each other
    const box = $('innotes'), W = innerWidth, Hh = innerHeight, put = [], L = []; if (box.childElementCount === 0) box.innerHTML = NOTES.map((q, i) => `<button type="button" data-note="${i}" aria-label="${q.n}"><i></i><span><b>${q.n}</b><small>${q.t}</small></span></button>`).join('');
    NOTES.forEach((q, i) => { const d = Math.hypot(q.p[0] - pos[0], q.p[2] - pos[1]); v3.set(...q.p).project(cam); const x = (v3.x + 1) / 2 * W, y = (1 - v3.y) / 2 * Hh; L.push({ i, d, x, y, on: !above && d < (i === open1 ? 6 : 5) && v3.z < 1 && x > 8 && x < W - 8 && y > 104 && y < Hh - (W < 760 ? 165 : 130) && seen(q.p[0], q.p[2]) }); });
    if (open1 >= 0 && !L[open1].on) open1 = -1; L.sort((a, b) => (b.i === open1) - (a.i === open1) || a.d - b.d);
    for (const q of L) { const b = box.children[q.i], me = q.i === open1; b.hidden = !q.on; if (!q.on) continue; const w = me ? 236 : 34 + NOTES[q.i].n.length * 7.4, h = me ? 74 : 30, left = q.x + w > W - 6; const x0 = me ? Math.max(6, Math.min(W - w - 6, q.x - 14)) : left ? Math.max(6, q.x - w + 14) : q.x - 14, r = [x0, q.y - 15, x0 + w, q.y - 15 + h]; const hit = put.some((p) => r[0] < p[2] && r[2] > p[0] && r[1] < p[3] && r[3] > p[1]), nm = me || (q.d < 3.6 && !hit); put.push(nm ? r : [q.x - 12, q.y - 12, q.x + 12, q.y + 12]); b.className = (nm ? 'nm' : '') + (me ? ' me' : '') + (left && nm ? ' lf' : ''); b.style.transform = `translate(${Math.round(nm ? x0 : q.x - 14)}px,${Math.round(q.y - 15)}px)`; }
  }
  function names() { [...$('innames').children].forEach((b, i) => { const r = ROOMS[i], c = r.tag || [(r.r[0] + r.r[2]) / 2, (r.r[1] + r.r[3]) / 2]; v3.set(c[0], 0.4, c[1]).project(cam); b.style.left = (v3.x + 1) * 50 + '%'; b.style.top = (1 - v3.y) * 50 + '%'; }); }
  async function reset() { evening = false; open1 = -1; bd = bt = -1; book(false); for (const k in dt0) dp[k] = dt0[k] = 1; swing(0); tour = glide = turn = null; fov = 66; top(false); expo(); stand(START); if (document.fullscreenElement) document.exitFullscreen(); mark(); }
  function wire() {
    ROOMS.forEach((r, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = r.n; b.dataset.in = i; $('inrooms').append(b); });
    $('indays').innerHTML = dates.map((d, i) => `<button type="button" data-bd="${i}" aria-pressed="false">${d.toLocaleDateString('en-GB', { weekday: 'short' })} ${d.getDate()}</button>`).join(''); $('inhours').innerHTML = hours.map((h, i) => `<button type="button" data-bt="${i}" aria-pressed="false">${h}</button>`).join(''); ready2();
    $('infull').hidden = !document.documentElement.requestFullscreen;
    $('in').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (d.note) { open1 = open1 === +d.note ? -1 : +d.note; if (tour) hold(true); return; }
      if (d.bd) { bd = bd === +d.bd ? -1 : +d.bd; if (bd < 0) bt = -1; ready2(); return; } if (d.bt) { bt = bt === +d.bt ? -1 : +d.bt; ready2(); return; }
      if (d.in) { const i = +d.in; rooms(false); if (above) { fade(() => { top(false); stand(ROOMS[i]); mark(); }); return; } glide = turn = null; if (tour && !ROOMS[i].skip) { tour.paused = false; tour.i = i - 1; next(); } else { tour = null; visit(i); } mark(); return; }
      switch (b.id) { case 'inask': book(true); break; case 'inmore': $('inbook').classList.add('more'); break; case 'innot': book(false); break; case 'inroomsbtn': rooms(!$('in').classList.contains('rooms')); break; case 'inreset': rooms(false); fade(reset); break; case 'indoor': { const k = close(); if (k) door(k); break; }
        case 'intour': rooms(false); if (tour) hold(!tour.paused); else fade(play); break; case 'inskip': skip(); break; case 'inend': stop(); break; case 'intop': rooms(false); fade(() => { const v = !above; stop(); top(v); if (!v) mark(); }); break; case 'ineve': evening = !evening; expo(); mark(); break;
        case 'infull': document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {}); } });
    const jb = $('injoy'), jk = jb.firstElementChild; let jid = null; const jset = (x, y) => { JOY.x = x; JOY.y = y; jk.style.transform = `translate(${x * 34}px,${y * 34}px)`; };
    const jmove = (e) => { if (e.pointerId !== jid) return; const q = jb.getBoundingClientRect(); let x = (e.clientX - q.left - q.width / 2) / 34, y = (e.clientY - q.top - q.height / 2) / 34; const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; } jset(Math.abs(x) < 0.15 ? 0 : x, Math.abs(y) < 0.15 ? 0 : y); };
    jb.addEventListener('pointerdown', (e) => { if (above) return; e.preventDefault(); jid = e.pointerId; try { jb.setPointerCapture(jid); } catch (x) { /* already released */ } jb.classList.add('on'); jmove(e); }); jb.addEventListener('pointermove', jmove);
    const jend = (e) => { if (e.pointerId !== jid) return; jid = null; jb.classList.remove('on'); jset(0, 0); }; for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) jb.addEventListener(n, jend);
    addEventListener('keydown', (e) => { if (e.key === 'Escape') { book(false); rooms(false); return; } if (/^(Arrow|Key[WASD])/.test(e.code) && !e.ctrlKey) { keys[e.code] = 1; if (/^Arrow/.test(e.code)) e.preventDefault(); } }); addEventListener('keyup', (e) => { delete keys[e.code]; }); addEventListener('blur', () => { keys = {}; jset(0, 0); }); addEventListener('resize', resize);
    const c = $('in3d'), ray = new T.Raycaster(), v2 = new T.Vector2();
    const fing = new Map(); let pinch = 0; const gap = () => { const [a, b] = [...fing.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
    c.addEventListener('pointerdown', (e) => { fing.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (fing.size === 2) { drag = null; pinch = gap(); return; } if (fing.size > 2) return; drag = { x: e.clientX, y: e.clientY, m: 0 }; try { c.setPointerCapture(e.pointerId); } catch (_) {} });
    c.addEventListener('pointermove', (e) => { if (fing.has(e.pointerId)) fing.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (fing.size === 2 && !above) { const g = gap(); fov = Math.max(38, Math.min(80, fov * pinch / Math.max(1, g))); pinch = g; return; } if (!drag || above) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; drag.m += Math.abs(dx) + Math.abs(dy); if (drag.m > 6) { if (tour) hold(true); else if (glide || turn) stop(); const k = cam.fov / innerHeight * Math.PI / 180 * 1.15; yaw += dx * k; pit = Math.max(-1.1, Math.min(1.0, pit + dy * k)); } });
    c.addEventListener('pointerup', (e) => { fing.delete(e.pointerId); const d = drag; drag = null; if (!d || d.m > 6 || above) return; if ($('in').classList.contains('rooms')) { rooms(false); return; } if (tour) { hold(!tour.paused); return; } v2.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); ray.setFromCamera(v2, cam); const o = ray.ray.origin, q = ray.ray.direction; const hit = pick(o, q, q.y < -0.001 ? (0.04 - o.y) / q.y : 99); if (hit) { if (tour || glide || turn) stop(); door(hit); return; } if (q.y > -0.05) return; const s = (0.04 - o.y) / q.y, D = Math.min(s, 9); tour = turn = null; goTo(o.x + q.x * D, o.z + q.z * D); mark(); });
    c.addEventListener('pointercancel', (e) => { fing.delete(e.pointerId); drag = null; }); c.addEventListener('wheel', (e) => { e.preventDefault(); if (!above) fov = Math.max(38, Math.min(80, fov + e.deltaY * 0.02)); }, { passive: false });
  }
  build().then(() => { wire(); expo(); mark(); $('in').classList.add('open'); requestAnimationFrame(loop); }).catch((e) => { console.error(e); $('inmsg').textContent = 'The 3D could not start on this phone: ' + e.message; });
  return { NOTES, seen, get pos() { return pos; }, get room() { return room >= 0 ? ROOMS[room].n : null; }, get net() { return net; }, get busy() { return !!(glide || turn || tour); }, get info() { return ren.info; }, get tour() { return tour && { i: tour.i, paused: tour.paused }; }, door, dp, pick, cam3: () => cam, ROOMS, way, set(x, z, y, p) { tour = glide = turn = null; pos = [x, z]; yaw = y; pit = p || 0; here(); }, stand: (i) => stand(ROOMS[i]), eve(v) { evening = v; expo(); mark(); }, top, EX, step, draw };
})();
