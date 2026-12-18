// Inside apartment 609 in 3D: real shapes, light and materials of the flat (609-data.js, made from our own 609 model in building/lar-area-3d/source/real609),
// the street outside (609-view.jpg). Only 609 is in here: no pipes, wires or cameras. Drag to look, press the floor to walk, arrows or W A S D, room buttons, tour, from above.
const Inside = (() => {
  const $ = (id) => document.getElementById(id), T = window.THREE, calm = matchMedia('(prefers-reduced-motion: reduce)').matches, EYE = 1.62;
  const ROOMS = [ // where to stand and where to look: [x, z], [x, z, height]; to = where the tour slowly turns to; tag = place of the name seen from above
    { n: 'Balcony', r: [-5.7, 21.85, -2.15, 24.1], at: [-4.05, 22.35], look: [-4.6, 40, -2], to: [4, 40, -2] },
    { n: 'Living room', r: [-6.1, 16.6, -2.15, 21.85], at: [-5.35, 17.4], look: [-3.2, 20.4, 0.95], to: [-5.6, 20.6, 1.1] },
    { n: 'Guest toilet', r: [-4.85, 13.5, -3.3, 16.4], at: [-4.5, 15.95], look: [-4, 14.7, 0.8] },
    { n: 'Dining', r: [-8.6, 14.3, -5.7, 16.8], at: [-5.9, 16.1], look: [-8.4, 14.3, 1] },
    { n: 'Kitchen', r: [-11.45, 13.2, -6.5, 15.1], tag: [-9.6, 13.7], at: [-11.1, 14.25], look: [-8.6, 13.5, 1.05], to: [-9.9, 13.1, 1.1] },
    { n: 'Laundry', r: [-13.05, 13.1, -11.45, 14.8], tag: [-12.4, 14.2], at: [-11.35, 14.22], look: [-12.6, 13.7, 0.75] },
    { n: 'Bedroom 1', r: [-9.5, 16.9, -6.2, 23.9], tag: [-7.8, 21.7], at: [-9.1, 20.1], look: [-7.1, 22.2, 0.9], to: [-8.6, 23.9, 1.2] },
    { n: 'Bathroom 1', r: [-8.35, 17, -6.15, 18.9], at: [-7.95, 17.9], look: [-6.8, 18.3, 0.9], to: [-7.1, 18.9, 1] },
    { n: 'Bedroom 2', r: [-13.05, 16.9, -9.7, 23.9], tag: [-11.4, 21.7], at: [-10.15, 20.1], look: [-12.2, 22.2, 0.9], to: [-10.6, 23.9, 1.2] },
    { n: 'Bathroom 2', r: [-13, 17, -10.9, 18.9], at: [-11.3, 17.9], look: [-12.5, 18.3, 0.9], to: [-12.1, 18.9, 1] }];
  const SEATS = { 'Living room': { at: [-2.9, 19], eye: 1.14, look: [-5.95, 18.9, 1.3], up: [-3.45, 19.75] }, 'Balcony': { at: [-3.35, 22.85], eye: 1.18, look: [-4.4, 40, -1], up: [-4, 22.5] }, Armchair: { at: [-4.05, 17.25], eye: 1.14, look: [-4.25, 23.4, 1.2], up: [-4.8, 17.9] } };
  // The guided tour: one quick walk that does not stop between the rooms. to = walk to; look = [part of the way, where the eyes go (x, z, height), 0 = straight ahead]; stay = [seconds, where to look] at the end;
  // sit = eye height on a seat; direct = straight line (to and from a seat); show = names on the things passed
  const TOUR = [
    { room: 'Balcony', say: 'The balcony', to: [-4, 23.3], stay: [[0.9, [-4.3, 60, 0]]] },
    { room: 'Living room', say: 'The living room', to: [-4.75, 19.7], v: 1.05, look: [[0, [-4.2, 40, 0.6]], [0.45, [-4.15, 23.4, 1.35]]], stay: [[0.5, [-4.1, 23.4, 1.35]]] },
    { room: 'Living room', to: [-3.6, 19.75], v: 0.8, look: [[0, [-2.6, 17, 1.1]]] },
    { room: 'Living room', to: [-2.9, 19], direct: true, sit: 1.14, v: 0.8, look: [[0, [-3.6, 16.6, 1.15]]], stay: [[1.1, [-5.95, 18.9, 1.25]], [0.9, [-6.4, 16.4, 1.15]]] },
    { room: 'Living room', to: [-3.55, 19.6], direct: true, look: [[0, [-6.2, 16.4, 1.2]]] },
    { room: 'Guest toilet', say: 'The guest toilet', to: [-4.4, 15.85], look: [[0, 0], [0.7, [-3.5, 15.75, 1.4]]], stay: [[0.5, [-3.5, 15.7, 1.4]], [0.35, [-4.05, 14.75, 0.6]], [0.35, [-4.25, 14.5, 2.5]]] },
    { room: 'Dining', say: 'Living, dining and kitchen together', to: [-5.75, 14.25], v: 1.2, look: [[0, 0], [0.3, [-4.4, 20.5, 1.1]]], stay: [[1, [-4.2, 20.5, 1.05]], [1.2, [-9.3, 13.9, 1]]] },
    { room: 'Kitchen', say: 'The kitchen', to: [-10.35, 14.3], v: 1.15, look: [[0, [-9.6, 13.5, 1.05]], [0.42, [-10.6, 13.35, 1.05]], [0.86, [-12.4, 13.65, 0.95]]], show: [['Hob', -10.55, 0.93, 13.5], ['Microwave', -10.16, 1.6, 14.93], ['Oven', -10.16, 1.02, 14.93], ['Fridge', -10.85, 1.2, 14.93]], stay: [[0.6, [-12.4, 13.65, 0.95]], [1, [-10.5, 15, 1.2]]] },
    { room: 'Bathroom 1', say: 'Bedroom 1, with its own bathroom', to: [-8.05, 18.05], v: 1.7, look: [[0, 0], [0.86, [-6.8, 18.3, 0.95]]], stay: [[0.6, [-6.6, 18.35, 1]], [0.4, [-7.4, 18.85, 1.05]]] },
    { room: 'Bedroom 1', say: 'The first bedroom', to: [-8.3, 23.42], look: [[0, [-8.7, 20.2, 1.2]], [0.25, [-8.4, 24, 1.3]], [0.7, [-9.2, 60, -14]]], stay: [[3, [-12, 60, -20]]] },
    { room: 'Bedroom 1', to: [-8.75, 21.6], v: 0.7, look: [[0, [-7, 22.1, 0.8]], [0.5, [-7.2, 19.6, 1.2]]], stay: [[0.4, [-7.3, 19.6, 1.2]]] },
    { room: 'Bathroom 2', say: 'Bedroom 2, also with its own bathroom', to: [-11.15, 18.1], look: [[0, 0], [0.88, [-12.5, 18.3, 0.95]]], stay: [[0.6, [-12.6, 18.3, 1]], [0.4, [-11.8, 18.85, 1.05]]] },
    { room: 'Bedroom 2', say: 'The second bedroom', to: [-11.05, 23.42], look: [[0, [-10.4, 20.2, 1.2]], [0.25, [-11, 24, 1.3]], [0.7, [-10.4, 60, -14]]], stay: [[2.6, [-7, 60, -20]]] },
    { room: 'Bedroom 2', to: [-10.45, 21.6], v: 0.7, look: [[0, [-12.2, 22.1, 0.8]], [0.5, [-12.1, 19.65, 1.2]]], stay: [[0.4, [-12, 19.7, 1.2]]] },
    { room: 'Living room', say: 'Back to the living room', to: [-5, 18], v: 2, look: [[0, 0], [0.9, [-3.6, 20.6, 1]]] },
    { room: 'Living room', to: [-4.05, 17.25], direct: true, sit: 1.14, seat: 'Armchair', v: 0.7, look: [[0, [-3.9, 21.5, 1.1]]], stay: [[2.2, [-4.25, 23.4, 1.25]]] }];
  const START = { at: [-4, 23.3], look: [-4.3, 60, 1] }, SPOT = { at: [-5.19, 17.02], yaw: -2.843, pit: -0.056 }, // SPOT: where the visitor stops in the living room (Faisal's pick, 16 Dec 2026)
   LIVE = 1;
  const JOY = { x: 0, y: 0 };
  let on = false, ready = null, built = false, intro = 0, ren, sc, cam, cam2, mcam, H, G, rt, mrt, floors = [], mirrors = [], roof = [], sky, shaft, size = new T.Vector2(1, 1), pos = [0, 0], yaw = 0, pit = 0, fov = 68, room = -1, above = false, glide = null, tour = null, keys = {}, raf = 0, last = 0, net, back = null, drag = null, slow = 0, dpr = 1, eye = EYE, goal = EYE, seat = null, walked = 0, tags = [];

  // ---- the drawing of the materials, the same as in our 3D model ----
  const DV=`varying vec3 w,n;varying vec2 u,l;varying vec3 a,b;`,VX=`uniform vec3 lo;uniform float sc;attribute vec4 ld,ll;attribute vec2 lu;${DV}
uniform float tm;void main(){vec4 p=modelMatrix*vec4(position*sc+lo,1.);
#ifdef WIND
 {float h=clamp((2.55-p.y)/2.5,0.,1.),g=.55+.45*sin(tm*.43+p.x*.35)*sin(tm*.71+1.);float a=WIND*pow(h,1.5)*g;p.z-=a*(.52+.48*sin(tm*1.8-h*2.6+p.x*1.7)+.16*sin(tm*3.6-h*5.+p.x*4.3));p.x+=a*.22*sin(tm*1.2-h*2.+p.x*2.);}
#endif
 w=p.xyz;n=normal;u=uv*64.;l=lu;a=ld.rgb;b=ll.rgb;gl_Position=projectionMatrix*viewMatrix*p;}`,
FX=`uniform sampler2D map,ma,mb,pa,pb,r;uniform vec3 col,bmin,bmax,bc,cut;uniform vec2 s;uniform mat4 mm;uniform float f,bl,nt,ex,sheen,alpha,emit,glow,fy,usem,cs;${DV}
vec3 dec(vec3 e){e*=e;return e/(1.004-e);}
vec3 tone(vec3 x){x*=ex;float L=dot(x,vec3(.25,.65,.1));x=mix(x,vec3(L),.10+.35*smoothstep(1.,6.,L));x=1.-exp(-x*1.06-x*x*.22);return pow(x,vec3(1./2.2));}
vec3 pano(vec3 d,float k){vec2 q=vec2(.5+atan(d.x,-d.z)/6.28319,acos(clamp(d.y,-1.,1.))/3.14159);return dec(texture2DLodEXT(pa,q,k).rgb)*(1.-nt)+dec(texture2DLodEXT(pb,q,k).rgb);}
void main(){if(cut.x!=0.&&(cut.x>1.5?(w.z-cut.y)*cut.z:(w.x-cut.y)*cut.z)<.004)discard;
#ifdef GLASS
 if(w.z>23.95&&w.y<1.81&&((w.x>-9.15&&w.x<-8.05)||(w.x>-11.375&&w.x<-10.15)))discard; // the open half of the two bedroom windows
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
 gl_FragColor=vec4(d,al);}`;
  const U = { r: { value: null }, s: { value: size } }, CUT = { value: new T.Vector3() }, MM = { value: new T.Matrix4() }, NTu = { value: 1 }, EX = { value: 2.35 }, TM = { value: 0 }, WIND = calm ? {} : { sheer: '.46', ccream: '.52', cnavy: '.26', cteal: '.26' };
  const im = (s, o = {}) => new Promise((ok, no) => { const i = new Image(); i.onload = () => { const t = new T.Texture(i); Object.assign(t, { flipY: false, needsUpdate: true }, o); ok(t); }; i.onerror = no; i.src = /\.jpg/.test(s) ? s : 'data:image/jpeg;base64,' + s; });
  const script = (s) => new Promise((ok, no) => { const e = document.createElement('script'); e.src = s; e.onload = ok; e.onerror = no; document.head.append(e); });

  async function build() {
    if (!window.P609) await script('609-data.js'); const Z = window.P609; H = Z.head; window.P609 = null;
    ren = new T.WebGLRenderer({ canvas: $('in3d'), antialias: true, powerPreference: 'high-performance' }); ren.setClearColor(0x07090f, 1); ren.autoClear = true;
    sc = new T.Scene(); cam = new T.PerspectiveCamera(68, 1, 0.06, 400); cam.rotation.order = 'YXZ'; cam2 = cam.clone(); cam2.rotation.order = 'YXZ'; mcam = cam.clone();
    rt = new T.WebGLRenderTarget(8, 8); mrt = new T.WebGLRenderTarget(8, 8); U.r.value = rt.texture;
    const rep = { wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, anisotropy: 8 }, tx = {}, lm = {}, pn = {}, jobs = [];
    for (const k in Z.tex) jobs.push(im(Z.tex[k], Object.assign({}, rep, { flipY: true })).then((t) => { tx[k] = t; }));
    for (const k in Z.lm) jobs.push(im(Z.lm[k], { anisotropy: 4 }).then((t) => { lm[k] = t; }));
    for (const k in Z.pano) jobs.push(im(Z.pano[k], { wrapS: T.RepeatWrapping }).then((t) => { pn[k] = t; }));
    let view; jobs.push(im('609-view.jpg?v=2', { generateMipmaps: false, minFilter: T.LinearFilter }).then((t) => { view = t; }));
    const bin = Uint8Array.from(atob(Z.bin), (c) => c.charCodeAt(0)), raw = await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); await Promise.all(jobs);
    const n = H.nv, m = H.ni; let o = 0; const V = new Uint16Array(raw, o, n * 4); o += n * 8; const N = new Int8Array(raw, o, n * 4); o += n * 4; const Uv = new Uint16Array(raw, o, n * 2); o += n * 4; const Lb = new Uint8Array(raw, o, n * 8); o += n * 8; const P = new Uint8Array(raw, o, m * 4), I = new Uint32Array(m); let v = 0;
    for (let i = 0; i < m; i++) { v += (P[i] | P[i + m] << 8 | P[i + 2 * m] << 16 | P[i + 3 * m] << 24); I[i] = v; }
    { // Faisal, 18 Dec 2026: the dining mirror hangs on the wall beside the light switches, not standing on the floor
      const s = H.sc / 65535, DX = -0.38, DY = 0.06;
      for (let i = 0; i < V.length; i += 4) { const x = V[i] * s + H.lo[0], y = V[i + 1] * s + H.lo[1], z = V[i + 2] * s + H.lo[2]; if (x > -6.79 && x < -6.11 && z > 16.76 && z < 16.81 && y > 0.03 && y < 1.82) { V[i] = Math.round((x + DX - H.lo[0]) / s); V[i + 1] = Math.round((y + DY - H.lo[1]) / s); } }
      const mm = H.mirrors[0]; if (mm && Math.abs(mm.w - 16.7705) < 0.01) mm.b = [mm.b[0] + DX, mm.b[1] + DX]; for (const g of H.groups) if (g.mi === 0) { g.c = [g.c[0] + DX, g.c[1] + DY, g.c[2]]; }
    }
    const ib = (A, s) => new T.InterleavedBuffer(A, s), vb = ib(V, 4), nb = ib(N, 4), lb = ib(Lb, 8), lb2 = ib(new Uint16Array(Lb.buffer, Lb.byteOffset, n * 4), 4);
    const AT = { position: new T.InterleavedBufferAttribute(vb, 3, 0, true), normal: new T.InterleavedBufferAttribute(nb, 3, 0, true), uv: new T.BufferAttribute(Uv, 2, true), ld: new T.InterleavedBufferAttribute(lb, 4, 0, true), ll: new T.InterleavedBufferAttribute(lb, 4, 4, true), lu: new T.InterleavedBufferAttribute(lb2, 2, 0, true) };
    G = new T.Group(); const nul = new T.Texture(), cache = {};
    for (const g of H.groups) {
      const d = H.mat[g.m], key = [g.m, g.r, g.s, g.mi].join(), rm = H.rooms[Math.max(0, g.r)], de = {}; if (d.tex) de.TEX = 1; if (g.s >= 0) de.LMP = 1; if (d.emit) de.EMIT = 1; if (d.metal) de.METAL = 1; if (d.f) de.SHINE = 1; if (d.floor) de.FLOOR = 1; if (d.mir) de.MIR = 1; if (d.glass) de.GLASS = 1; if (WIND[g.m]) de.WIND = WIND[g.m];
      const c = new T.Color(d.c).convertSRGBToLinear(), mat = cache[key] = cache[key] || new T.ShaderMaterial({ defines: de, toneMapped: false, extensions: { shaderTextureLOD: true, derivatives: true }, side: d.two ? T.DoubleSide : T.FrontSide, transparent: !!(d.glass || d.alpha), depthWrite: !d.glass, vertexShader: VX, fragmentShader: FX,
        uniforms: { lo: { value: new T.Vector3(...H.lo) }, sc: { value: H.sc }, map: { value: d.tex ? tx[d.tex] : nul }, ma: { value: g.s >= 0 ? lm['day' + g.s] : nul }, mb: { value: g.s >= 0 ? lm['lamp' + g.s] : nul }, pa: { value: pn['day_' + rm.n] }, pb: { value: pn['lamp_' + rm.n] }, r: d.mir ? { value: mrt.texture } : U.r, s: U.s, mm: MM, col: { value: new T.Vector3(c.r, c.g, c.b) }, bmin: { value: new T.Vector3(rm.b[0], 0, rm.b[1]) }, bmax: { value: new T.Vector3(rm.b[2], 2.7, rm.b[3]) }, bc: { value: new T.Vector3(rm.c[0], 1.4, rm.c[1]) }, f: { value: d.f }, bl: { value: [0, 2, 3, 4, 5][d.b || 0] }, nt: NTu, ex: EX, sheen: { value: d.sheen || 0 }, alpha: { value: d.alpha || 1 }, emit: { value: d.emit || 0 }, glow: { value: d.glow || 0 }, fy: { value: 0 }, usem: { value: 0 }, cs: { value: 0 }, cut: CUT, tm: TM } });
      const q = new T.BufferGeometry(); for (const k in AT) q.setAttribute(k, AT[k]); q.setIndex(new T.BufferAttribute(I.subarray(g.i[0], g.i[0] + g.i[1]), 1)); q.boundingSphere = new T.Sphere(new T.Vector3(...g.c), g.R + 0.05);
      const e = new T.Mesh(q, mat); e.userData = g; if (d.glass) e.renderOrder = 4; if (d.alpha) e.renderOrder = 3; G.add(e); if (d.mir) mirrors.push(e); if (d.floor) floors.push(e); if (g.top && g.c[1] > 1.9 && !['wall', 'skirt', 'btile', 'frost'].includes(g.m)) roof.push(e);
    }
    sc.add(G);
    { // Faisal, 18 Dec 2026: the living room TV is on and plays the fly-in to our building; press it to pause on the building picture, again to play
      const pic = new T.TextureLoader().load('lar-street.jpg'), vid = document.createElement('video'); vid.src = 'tv-around.mp4'; vid.muted = true; vid.loop = true; vid.playsInline = true; vid.preload = 'auto'; vid.autoplay = true; vid.defaultMuted = true; for (const k of ['muted', 'playsinline', 'webkit-playsinline', 'autoplay', 'loop']) vid.setAttribute(k, ''); // phones start a video by themselves only when it is marked silent and inline
      const vt = new T.VideoTexture(vid), mat = new T.MeshBasicMaterial({ map: pic, toneMapped: false });
      const tv = new T.Mesh(new T.PlaneGeometry(1.42, 0.8), mat); tv.position.set(-5.927, 1.395, 18.9); tv.rotation.y = Math.PI / 2; sc.add(tv); tv.layers.set(1); cam.layers.enable(1); // only the main view sees the TV, never the mirrors (their camera would draw it as if on the glass)
      const glow = new T.PointLight(0x9fb8ff, 0.35, 2.4); glow.position.set(-5.5, 1.4, 18.9); sc.add(glow);
      const ray = new T.Raycaster(), v2 = new T.Vector2(); ray.layers.enable(1); let dn = null, playing = true; mat.map = pic; const tvOn = () => { if (!playing) return; vid.muted = true; const p = vid.play(); if (p && p.then) p.then(() => { mat.map = vt; mat.needsUpdate = true; }).catch(() => {}); }; tvOn(); vid.addEventListener('canplay', tvOn, { once: true });
      // phones (saving battery, or inside WhatsApp) may refuse to start a video alone: then the first touch anywhere turns the TV on
      for (const ev of ['pointerdown', 'touchstart', 'click', 'keydown']) addEventListener(ev, () => { if (vid.paused) tvOn(); }, { passive: true }); document.addEventListener('visibilitychange', () => { if (!document.hidden && vid.paused) tvOn(); }); // the video runs from the start (muted)
      ren.domElement.addEventListener('pointerdown', (e) => { dn = [e.clientX, e.clientY]; });
      ren.domElement.addEventListener('pointerup', (e) => {
        if (!dn || Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) > 6) return; const r = ren.domElement.getBoundingClientRect();
        v2.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(v2, cam);
        if (!ray.intersectObject(tv).length) return; playing = !playing;
        if (playing) { vid.play().catch(() => {}); mat.map = vt; } else { vid.pause(); mat.map = pic; } mat.needsUpdate = true;
      });
    }
    sky = new T.Mesh(new T.SphereGeometry(200, 24, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, toneMapped: false, uniforms: { t: { value: view } }, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform sampler2D t;varying vec3 d;void main(){vec3 n=normalize(d);gl_FragColor=texture2D(t,vec2(.5+atan(n.x,n.z)/6.28319,.5-asin(n.y)/3.14159))*vec4(vec3(.06+.94*smoothstep(-.35,-.05,n.z)),1.);}' }));
    sky.renderOrder = -1; sky.frustumCulled = false; sc.add(sky); shaft = new T.Mesh(new T.BoxGeometry(2, 5, 1.75), new T.MeshBasicMaterial({ color: 0x1b1815, side: T.BackSide })); shaft.position.set(-12.35, 0.9, 15.8); sc.add(shaft); /* the closed shaft beside the laundry: no street in there */ sashes(V); traffic(); net = ground(V, I); window.__net609 = net; plan(); resize(); stand(START); cam.updateMatrixWorld(); ren.compile(sc, cam);
  }

  // ---- the open windows: the lower half of each bedroom window is swung out ----
  function sashes(V) {
    const s = H.sc / 65535, m = new T.MeshBasicMaterial({ color: 0x0c0c0d }), gl = new T.MeshBasicMaterial({ color: 0x8fa3b5, transparent: true, opacity: 0.07, depthWrite: false, side: T.DoubleSide });
    for (let i = 0; i < V.length; i += 4) { const x = V[i] * s + H.lo[0], y = V[i + 1] * s + H.lo[1], z = V[i + 2] * s + H.lo[2]; if (z > 23.995 && z < 24.066 && y > 0.94 && y < 1.82 && [-9.08, -8.11, -11.315, -10.22].some((q) => Math.abs(x - q) < 0.019)) { V[i] = V[i + 1] = V[i + 2] = 0; } } // the old sash rods of that half
    for (const [x, d] of [[-9.12, 1], [-10.18, -1]]) { const g = new T.Group(), w = 1.03, bar = (a, b, c, e) => { const q = new T.Mesh(new T.BoxGeometry(c, e, 0.045), m); q.position.set(a * d, b, 0); g.add(q); }; bar(0.02, 0, 0.04, 0.86); bar(w - 0.02, 0, 0.04, 0.86); bar(w / 2, 0.41, w, 0.04); bar(w / 2, -0.41, w, 0.04); bar(w - 0.03, -0.02, 0.02, 0.14); const q = new T.Mesh(new T.PlaneGeometry(w - 0.06, 0.8), gl); q.position.set(w / 2 * d, 0, 0); q.renderOrder = 2; g.add(q); g.position.set(x, 1.37, 24.1); g.rotation.y = -d * 1.22; sc.add(g); g.userData.out = true; outs.push(g); }
  }
  // ---- Al Mouj Street below: cars that really drive, in the lanes of the picture (the eye is 23.3 m above the street) ----
  const cars = [], outs = [];
  function traffic() {
    const line = new T.CatmullRomCurve3([[-2.2, 0.32], [-2.36, 0.55], [-2.28, 0.86], [-1.75, 0.98], [-1.2, 1.26], [-0.6, 1.42], [0.2, 1.42], [0.75, 1.24], [1.25, 0.98], [1.95, 0.86], [2.32, 0.68], [2.36, 0.48], [2.2, 0.32]].map((q) => new T.Vector3(q[0], q[1], 0)), false, 'centripetal').getPoints(44), body = new T.ExtrudeGeometry(new T.Shape(line.map((q) => new T.Vector2(q.x, q.y))), { depth: 1.46, steps: 1, bevelEnabled: true, bevelSize: 0.1, bevelThickness: 0.17, bevelSegments: 4 }); body.translate(0, 0, -0.73);
    { const q = body.attributes.position; for (let i = 0; i < q.count; i++) { const y = q.getY(i), x = q.getX(i); q.setZ(i, q.getZ(i) * (1 - 0.3 * Math.min(1, Math.max(0, (y - 0.92) / 0.5))) * (1 - 0.1 * Math.pow(Math.abs(x) / 2.4, 4))); } body.computeVertexNormals(); } // the roof is narrower than the doors, the corners are round
    const tyre = new T.CylinderGeometry(0.33, 0.33, 1.84, 18), black = new T.MeshBasicMaterial({ color: 0x050506 }); tyre.rotateX(Math.PI / 2);
    const dot = (c) => { const e = document.createElement('canvas'); e.width = e.height = 64; const g = e.getContext('2d'), q = g.createRadialGradient(32, 32, 0, 32, 32, 32); c.forEach((s, i) => q.addColorStop(i / (c.length - 1), s)); g.fillStyle = q; g.fillRect(0, 0, 64, 64); return new T.CanvasTexture(e); }, W = dot(['#fffdf4', '#ffeec499', '#ffe2a022', '#0000']), R = dot(['#ff6a58', '#ff2a1e99', '#ff1a1022', '#0000']), B = dot(['#ffe7b4aa', '#ffdc9c55', '#ffd48a18', '#0000']);
    const add = (map, w, h, o = 1) => { const q = new T.Sprite(new T.SpriteMaterial({ map, blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: o })); q.scale.set(w, h, 1); return q; };
    const V2 = 'varying vec3 n,q;void main(){n=mat3(modelMatrix)*normal;q=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', F2 = 'uniform vec3 c;varying vec3 n,q;void main(){vec3 N=normalize(n);float w=smoothstep(.97,1.01,q.y)*(1.-smoothstep(1.3,1.36,q.y));float l=.10+.42*max(N.y,0.)+.16*max(-N.z,0.);vec3 k=mix(c*l*vec3(1.,.93,.82),vec3(.025,.03,.038)+.10*pow(max(N.y,0.),2.),w);if(q.y<.42)k*=.35;gl_FragColor=vec4(k,1.);}';
    [[28.7, -1, 12, 0xd9dce0, 20], [33.2, -1, 16, 0x24262b, 5], [28.7, -1, 12, 0x7c1620, 92], [33.2, -1, 16, 0xe8e6e0, 120], [28.7, -1, 12, 0x3b4652, 150], [33.2, -1, 16, 0xb7bcc2, 205], [28.7, -1, 12, 0xe8e6e0, 245], [33.2, -1, 16, 0x15223c, 290], [42.8, 1, 13, 0xdfe2e6, 15], [46.5, 1, 17, 0x2a3d60, 70], [42.8, 1, 13, 0x1b1c1f, 110], [46.5, 1, 17, 0xc9b078, 170], [42.8, 1, 13, 0xe8e6e0, 215], [46.5, 1, 17, 0x8a1f24, 260], [42.8, 1, 13, 0x9aa3ab, 300]].forEach(([z, d, v, c, o]) => {
      const g = new T.Group(), b = new T.Mesh(body, new T.ShaderMaterial({ uniforms: { c: { value: new T.Color(c) } }, vertexShader: V2, fragmentShader: F2 })); g.add(b); for (const x of [-1.42, 1.42]) { const q = new T.Mesh(tyre, black); q.position.set(x, 0.33, 0); g.add(q); } for (const s of [-0.6, 0.6]) { let q = add(W, 1.5, 1.5); q.position.set(2.45, 0.68, s); g.add(q); q = add(R, 1.15, 1.15, 0.9); q.position.set(-2.45, 0.78, s); g.add(q); }
      const l = new T.Mesh(new T.PlaneGeometry(9, 4.2), new T.MeshBasicMaterial({ map: B, blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.5 })); l.rotation.x = -Math.PI / 2; l.position.set(6, 0.03, 0); g.add(l); g.rotation.y = d < 0 ? Math.PI : 0; g.position.set(0, -23.3, z); g.traverse((e) => { e.renderOrder = 0.5; }); sky.add(g); cars.push({ g, d, v, o });
    });
  }
  function live() { const t = performance.now() / 1000; TM.value = t % 5000; cars.forEach((c) => { c.g.position.x = c.d * ((c.o + t * c.v) % 340 - 170); }); }

  // ---- the small floor plan: our flat seen straight from above, with you on it ----
  const PL = { x: -13.45, z: 12.95, w: 11.7 }, pc = (v) => (v / PL.w * 100).toFixed(2) + '%';
  function plan() {
    const n = 520, o = new T.OrthographicCamera(0, PL.w, 0, -PL.w, 0.1, 40), c = $('inplan').querySelector('canvas'); o.position.set(PL.x, 20, PL.z); o.rotation.set(-Math.PI / 2, 0, 0); ren.setPixelRatio(1); ren.setSize(n, n, false); ren.getDrawingBufferSize(size); roof.forEach((e) => { e.visible = false; }); sky.visible = shaft.visible = false; EX.value = 4.2; floors.concat(mirrors).forEach((e) => { e.material.uniforms.usem.value = 0; });
    ren.setClearColor(0x12302b, 1); ren.render(sc, o); c.width = c.height = n; c.getContext('2d').drawImage(ren.domElement, 0, 0, n, n); ren.setClearColor(0x07090f, 1); EX.value = 2.35; roof.forEach((e) => { e.visible = true; }); sky.visible = shaft.visible = true;
    $('inspots').innerHTML = ROOMS.map((r, i) => `<button data-in="${i}" aria-label="Go to: ${r.n}" style="left:${pc(r.r[0] - PL.x)};top:${pc(r.r[1] - PL.z)};width:${pc(r.r[2] - r.r[0])};height:${pc(r.r[3] - r.r[1])}"></button>`).join('');
  }
  function me() { const e = $('inme'); e.style.left = pc(pos[0] - PL.x); e.style.top = pc(pos[1] - PL.z); e.style.transform = `rotate(${(-yaw * 180 / Math.PI).toFixed(1)}deg)`; }

  // ---- where one can walk: the shapes between knee and head are looked at from above ----
  const Q = 0.06, X0 = -13.6, Z0 = 12.7, NW = 200, NH = 200;
  function ground(V, I) {
    const hit = new Uint8Array(NW * NH), hitW = new Uint8Array(NW * NH), isWall = (m) => /^(wall|bwall|btile|wglass|edoor)$/.test(m), low = new Uint8Array(NW * NH), s = H.sc / 65535, skip = (m) => /^(sheer|ccream|cnavy|cteal|linen0)$/.test(m);
    for (const g of H.groups) { if (skip(g.m)) continue; const wl = isWall(g.m); for (let t = g.i[0]; t < g.i[0] + g.i[1]; t += 3) {
      const p = [0, 1, 2].map((k) => { const j = I[t + k] * 4; return [V[j] * s + H.lo[0], V[j + 1] * s + H.lo[1], V[j + 2] * s + H.lo[2]]; }), lo = Math.min(p[0][1], p[1][1], p[2][1]), hi = Math.max(p[0][1], p[1][1], p[2][1]); if (hi < 0.2 || lo > 1.8) continue;
      const L = Math.max(Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1], p[1][2] - p[0][2]), Math.hypot(p[2][0] - p[0][0], p[2][1] - p[0][1], p[2][2] - p[0][2]), Math.hypot(p[2][0] - p[1][0], p[2][1] - p[1][1], p[2][2] - p[1][2])), k = Math.min(260, Math.ceil(L / 0.05));
      for (let a = 0; a <= k; a++) for (let b = 0; b <= k - a; b++) { const u = k ? a / k : 0, w = k ? b / k : 0, y = p[0][1] + (p[1][1] - p[0][1]) * u + (p[2][1] - p[0][1]) * w; if (y < 0.2 || y > 1.8) continue; const x = Math.round((p[0][0] + (p[1][0] - p[0][0]) * u + (p[2][0] - p[0][0]) * w - X0) / Q), z = Math.round((p[0][2] + (p[1][2] - p[0][2]) * u + (p[2][2] - p[0][2]) * w - Z0) / Q); if (x >= 0 && z >= 0 && x < NW && z < NH) { if (y > 1.02) { hit[z * NW + x] = 1; if (wl) hitW[z * NW + x] = 1; } else low[z * NW + x] = 1; } }
    } }
    const c = new Float32Array(NW * NH).fill(99), q = []; hit.forEach((h, i) => { if (h) { c[i] = 0; q.push(i); } });
    for (let k = 0; k < q.length; k++) { const i = q[k]; for (const d of [1, -1, NW, -NW]) { const j = i + d; if (j >= 0 && j < c.length && c[j] > c[i] + 1) { c[j] = c[i] + 1; q.push(j); } } }
    // only what can be reached from the living room
    const ok = new Uint8Array(c.length), s0 = cell(-5.35, 17.4), w = [s0]; ok[s0] = 1; while (w.length) { const i = w.pop(); for (const d of [1, -1, NW, -NW]) { const j = i + d; if (j >= 0 && j < c.length && !ok[j] && c[j] >= 3) { ok[j] = 1; w.push(j); } } }
    // Faisal, 18 Dec 2026: when one walks by hand, only the walls stop him. Doors, lamps, tables, cupboards and beds are walked through.
    // ok2 = reachable with walls only, kept inside the flat (the old reachable floor with its furniture holes closed), so nobody walks off the balcony or out of the front door.
    const dist = (src) => { const dd = new Int16Array(NW * NH).fill(9999), qq = []; src.forEach((v, i) => { if (v) { dd[i] = 0; qq.push(i); } }); for (let k = 0; k < qq.length; k++) { const i = qq[k], x = i % NW; for (const dl of [1, -1, NW, -NW]) { const j = i + dl; if (j < 0 || j >= dd.length || (dl === 1 && x === NW - 1) || (dl === -1 && x === 0)) continue; if (dd[j] > dd[i] + 1) { dd[j] = dd[i] + 1; qq.push(j); } } } return dd; };
    const dW = dist(hitW), dOk = dist(ok), grown = new Uint8Array(NW * NH); for (let i = 0; i < grown.length; i++) grown[i] = dOk[i] <= 17 ? 0 : 1; const dOut = dist(grown);
    const ok2 = new Uint8Array(NW * NH), w2 = [s0]; ok2[s0] = 1; while (w2.length) { const i = w2.pop(); for (const dl of [1, -1, NW, -NW]) { const j = i + dl; if (j >= 0 && j < ok2.length && !ok2[j] && dW[j] >= 3 && dOut[j] > 14) { ok2[j] = 1; w2.push(j); } } }
    for (let i = 0; i < ok2.length; i++) if (ok[i]) ok2[i] = 1;
    return { c, ok, ok2, low }; // low: tables, sofas, beds. One may glide over them, but a way round is liked a little better
  }
  const cell = (x, z) => Math.max(0, Math.min(NH - 1, Math.round((z - Z0) / Q))) * NW + Math.max(0, Math.min(NW - 1, Math.round((x - X0) / Q)));
  const free = (x, z) => net.ok[cell(x, z)] === 1, roam = (x, z) => net.ok2[cell(x, z)] === 1; // free: for the guided paths (round the furniture); roam: walking by hand (only walls stop)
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

  // ---- moving ----
  function stand(p) { glide = null; seat = null; eye = goal = EYE; pos = [...p.at]; [yaw, pit] = face(...p.at, p.look); }
  function stop() { if (tour || glide) { tour = null; glide = null; mark(); } }
  // ---- the next step: the price, a viewing, and a ready WhatsApp message to the sales team ----
  const home = HOMES.find((h) => h.inside), dates = [1, 2, 3, 4, 5].map((n) => { const d = new Date(); d.setDate(d.getDate() + n); return d; }), hours = ['10 am', '1 pm', '5 pm']; let bd = -1, bt = -1;
  function ready2() { const when = (bd >= 0 ? dates[bd].toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) : '') + (bd >= 0 && bt >= 0 ? ' at ' + hours[bt] : ''); $('inmsg2').textContent = askText(home, when); $('insend').href = askLink(home, when); document.querySelectorAll('#inbook [data-bd]').forEach((b, i) => b.setAttribute('aria-pressed', i === bd)); document.querySelectorAll('#inbook [data-bt]').forEach((b, i) => { b.setAttribute('aria-pressed', i === bt); b.disabled = bd < 0; }); }
  const small = () => $('inbook').classList.remove('more'); // on a phone the card folds when one moves; on a computer it stays as it is
  function book(v, ended) { $('inbook').classList.toggle('more', !ended); $('inbook').classList.toggle('on', v); $('in').classList.toggle('booking', v); if (v) { if (tour) hold(true); keys = {}; $('inbt').textContent = ended ? 'Did you like it? Come and see it' : 'Come and see it'; ready2(); $('inbt').focus({ preventScroll: true }); } else if (on) $('inask').focus({ preventScroll: true }); }
  $('inprice').querySelector('b').textContent = home.price; $('inbp').textContent = `Apartment ${home.no}, ${home.price} a month`;
  $('indays').innerHTML = dates.map((d, i) => `<button data-bd="${i}" aria-pressed="false">${d.toLocaleDateString('en-GB', { weekday: 'short' })} ${d.getDate()}</button>`).join(''); $('inhours').innerHTML = hours.map((h, i) => `<button data-bt="${i}" aria-pressed="false">${h}</button>`).join('');
  const roomOf = (n) => ROOMS.findIndex((r) => r.n === n), soft = (q) => q * q * q * (q * (q * 6 - 15) + 10);
  function play(i = 0) { above && top(false); if (!seat) goal = EYE; tour = { i, paused: false }; run(); }
  function leg() { const q = tour.q = TOUR[tour.i]; tour.t = tour.n = 0; tour.stage = 'walk'; tags = q.show || []; if (!q.sit) { goal = EYE; seat = null; } if (q.say) tell(q.say); }
  function run() { // one unbroken path from here, through the next places, until somewhere one stays to look
    const P = [[...pos]], E = []; let a = pos, i = tour.i;
    for (; i < TOUR.length; i++) { const q = TOUR[i], w = !q.direct && way(a, q.to), s = w || { p: [a, q.to], d: [0, Math.hypot(a[0] - q.to[0], a[1] - q.to[1])], L: Math.hypot(a[0] - q.to[0], a[1] - q.to[1]) }, n = Math.ceil(s.L / 0.08); for (let k = 1; k <= n; k++) P.push(along(s, s.L * k / n)); E.push(P.length - 1); a = q.to; if (q.stay) break; }
    for (let k = 0; k < 90; k++) for (let j = 1; j < P.length - 1; j++) { const x = (P[j - 1][0] + 2 * P[j][0] + P[j + 1][0]) / 4, z = (P[j - 1][1] + 2 * P[j][1] + P[j + 1][1]) / 4; if (free(x, z)) P[j] = [x, z]; }
    const d = [0]; for (let j = 1; j < P.length; j++) d.push(d[j - 1] + Math.hypot(P[j][0] - P[j - 1][0], P[j][1] - P[j - 1][1]));
    Object.assign(tour, { w: { p: P, d, L: d[d.length - 1] }, E: E.map((e) => d[e]), k: 0, a: 0, s: 0, v: 0, vy: 0, vp: 0 }); leg(); mark(); if (calm) jump();
  }
  function jump() { const q = tour.q; pos = [...q.to]; eye = goal = q.sit || EYE; if (q.sit) seat = q.seat || q.room; tour.s = tour.w.L; tour.k = tour.E.length - 1; tour.i += tour.E.length - 1; leg(); const z = tour.q; pos = [...z.to]; if (z.sit) { eye = goal = z.sit; seat = z.seat || z.room; } [yaw, pit] = face(...pos, z.stay[0][1], eye); tour.stage = 'stay'; tour.t = -2; } // for people who do not want movement: pictures only
  function done() { tour = null; tags = []; tell(''); here(); mark(); $('inhint').textContent = 'That was the whole home. Walk around yourself, or play the tour again.'; book(true, true); }
  function skip() { if (!tour) return; const r = (q) => q.room.replace('Bathroom', 'Bedroom'), k = TOUR.findIndex((q, n) => n > tour.i && r(q) !== r(tour.q)); if (k < 0) { done(); return; } move = null; tour.paused = false; tour.i = k; run(); } // straight on to the next room
  function ride(dt) {
    const c = tour; let q = c.q, to = null;
    if (c.stage === 'walk') {
      const end = c.E[c.k], f = (c.s - c.a) / (end - c.a || 1), left = c.w.L - c.s, vm = (q.v || 1.75) * (1 - 0.3 * Math.min(1, Math.abs(c.vy) / 1.3)), v = Math.min(vm, Math.sqrt(1.5 * Math.max(0, left)) + 0.02); c.v += Math.max(-1.6 * dt, Math.min(1.25 * dt, v - c.v)); c.s = Math.min(c.w.L, c.s + c.v * dt); walked += c.v * dt; pos = [...along(c.w, c.s)];
      if (q.sit && end - c.s < 0.5) { goal = q.sit; seat = q.seat || q.room; }
      for (const l of q.look || []) if (f >= l[0]) to = l[1]; if (q.stay && left < 0.35) to = q.stay[0][1];
      if (to === 0) { const a = along(c.w, c.s + 1.1), b = along(c.w, c.s), m = Math.hypot(a[0] - b[0], a[1] - b[1]); to = m > 0.3 ? [b[0] + (a[0] - b[0]) / m * 4, b[1] + (a[1] - b[1]) / m * 4, 1.35] : null; }
      if (c.s >= end - 0.015) { if (q.stay) { c.stage = 'stay'; c.t = 0; c.n = 0; } else { c.k++; c.a = end; c.i++; leg(); } here(); }
    } else { to = q.stay[c.n][1]; c.t += dt; if (c.t > q.stay[c.n][0] && (calm || Math.abs(norm(face(...pos, to, eye)[0] - yaw)) < 0.16 && Math.abs(face(...pos, to, eye)[1] - pit) < 0.2)) { c.t = calm ? -2 : 0; if (++c.n >= q.stay.length) { c.i++; if (!TOUR[c.i]) { done(); return; } run(); return; } if (calm) [yaw, pit] = face(...pos, q.stay[c.n][1], eye); } }
    if (to) { const a = face(...pos, to, eye), w = 2.8, go = (D, v) => { let k = w * w * D - 2 * w * v; if (k * D > 0) k = Math.max(-3, Math.min(3, k)); return Math.max(-1.5, Math.min(1.5, v + k * dt)); }; c.vy = go(norm(a[0] - yaw), c.vy); c.vp = go(a[1] - pit, c.vp); } else { c.vy *= Math.exp(-dt * 3); c.vp *= Math.exp(-dt * 3); }
    yaw += c.vy * dt; pit += c.vp * dt; here(); // the head turns like a person's: it starts and stops softly
  }
  function hold(v) { if (!tour || tour.paused === v) return; tour.paused = v; if (!v) { tour.vy = tour.vp = 0; tour.v *= 0.3; last = performance.now(); } mark(); }
  function tell(a, b) { const c = $('incap'); if (c.dataset.t === a) return; c.dataset.t = a; c.classList.remove('in'); c.innerHTML = a ? `<b>${a}</b>` : ''; void c.offsetWidth; if (a) c.classList.add('in'); }
  function rise() { seat = null; goal = EYE; }
  function sit() { const n = room >= 0 && ROOMS[room].n, s = SEATS[n]; if (seat) { const u = SEATS[seat].up, f = face(...u, [u[0] - Math.sin(yaw), u[1] - Math.cos(yaw)]); seat = null; goal = EYE; slideTo(u, f[0], 0); mark(); return; } if (!s) return; seat = n; goal = s.eye; const f = face(...s.at, s.look, s.eye); slideTo(s.at, f[0], f[1]); mark(); }
  let move = null; function slideTo(at, y, p) { glide = null; move = { t: 0, x: pos[0], z: pos[1], dx: at[0] - pos[0], dz: at[1] - pos[1], y: yaw, dy: norm(y - yaw), p: pit, dp: p - pit, T: calm ? 0.01 : Math.max(1.4, Math.hypot(at[0] - pos[0], at[1] - pos[1]) / 1.1) }; }
  function labels() { // names that stand on the things; each has a dot on the thing itself
    const el = $('intags'), key = tags.map((t) => t[0] + t[1]).join(); if (el.dataset.k !== key) { el.dataset.k = key; el.innerHTML = tags.map((t, i) => `<span style="--i:${i}"><i></i><b>${t[0]}</b></span>`).join(''); } if (!tags.length || above) return; const box2 = $('inplan').getBoundingClientRect(), box3 = $('inprice').getBoundingClientRect();
    [...el.children].forEach((s, i) => { const t = tags[i]; v3.set(t[1], t[2], t[3]).project(cam); const x = (v3.x + 1) / 2 * innerWidth, y = (1 - v3.y) / 2 * innerHeight, ok = v3.z < 1 && x > 20 && x < innerWidth - 20 && y > 90 && y < innerHeight - 120; s.classList.toggle('out', !ok); s.classList.toggle('flip', x + s.offsetWidth > innerWidth - 12 || (x + s.offsetWidth > box2.left - 8 && y > box2.top - 22)); if ((x > box2.left - 10 && y > box2.top - 10) || (x < box3.right + 10 && y > box3.top - 22)) s.classList.add('out'); s.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; });
  }
  function visit(i, gentle) {
    const r = ROOMS[i]; room = i; rise(); if (above) { fade(() => { top(false); stand(r); mark(); }); return; } if (calm) { stand(r); mark(); return; }
    const w = way(pos, r.at); if (!w) { fade(() => { stand(r); mark(); }); return; } glide = { w, s: 0, v: 0, vy: 0, end: face(...r.at, r.look), vm: gentle ? 1.05 : Math.max(1.6, Math.min(3.2, w.L / 3)), ac: gentle ? 0.8 : 2.2, gentle }; mark();
  }
  function arrive() { const w = way(pos, SPOT.at); if (!w) return; rise(); tour = null; glide = { w, s: 0, v: 0, vy: 0, end: [SPOT.yaw, SPOT.pit], vm: 1.05, ac: 0.8, gentle: true }; room = -1; mark(); }
  function walkTo(x, z) { const w = way(pos, [x, z]); if (!w || w.L < 0.2) return; rise(); tour = null; const e = along(w, w.L), b = along(w, w.L - 0.5), t = w.L > 0.5 ? Math.atan2(b[0] - e[0], b[1] - e[1]) : yaw; glide = { w, s: 0, v: 0, vy: 0, end: [t, -0.05], vm: Math.max(1.4, Math.min(2.8, w.L / 2.4)), ac: 2.2 }; room = -1; mark(); }
  function step(dt) {
    const f = (keys.ArrowUp || keys.KeyW ? 1 : 0) - (keys.ArrowDown || keys.KeyS ? 1 : 0) - JOY.y, r = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0), t = (keys.ArrowLeft ? 1 : 0) - (keys.ArrowRight ? 1 : 0) - JOY.x * 0.8;
    eye += (goal - eye) * (1 - Math.exp(-dt * 3.2)); if (f || r || t) small(); if (seat && !tour && !move && (f || r)) sit(); /* stand up first */ if (!move && (f || r || t)) { stop(); if (f || r) rise(); yaw += t * dt * 1.6; slow = Math.min(1, slow + dt * 4); const l = Math.max(1, Math.hypot(f, r)), v = 2 * dt * slow, dx = (-Math.sin(yaw) * f + Math.cos(yaw) * r) / l * v, dz = (-Math.cos(yaw) * f - Math.sin(yaw) * r) / l * v; if (roam(pos[0] + dx, pos[1] + dz)) { pos[0] += dx; pos[1] += dz; } else if (roam(pos[0] + dx, pos[1])) pos[0] += dx; else if (roam(pos[0], pos[1] + dz)) pos[1] += dz; here(); } else slow = 0;
    if (move) { const m = move; m.t += dt; const e = soft(Math.min(1, m.t / m.T)); pos = [m.x + m.dx * e, m.z + m.dz * e]; yaw = m.y + m.dy * e; pit = m.p + m.dp * e; if (m.t >= m.T) move = null; return; }
    if (tour && tour.paused) return;
    if (glide) {
      const g = glide, w = g.w, left = w.L - g.s; let y = g.end[0], p = g.end[1]; if (left > 0.05 && w.L > 0.5) { const c = along(w, g.s), a = along(w, g.s + 0.75), k = Math.max(0, Math.min(1, (left - 0.35) / 1.1)), e = k * k * (3 - 2 * k); if (Math.hypot(a[0] - c[0], a[1] - c[1]) > 0.05) { const q = Math.atan2(c[0] - a[0], c[1] - a[1]); y = g.end[0] + norm(q - g.end[0]) * e; p = g.end[1] * (1 - e) - 0.04 * e; } }
      const D = norm(y - yaw), mx = g.gentle ? 1.2 : 2.4, want = Math.max(-mx, Math.min(mx, D * (g.gentle ? 2 : 3.6))); g.vy += (want - g.vy) * Math.min(1, dt * 6); yaw += g.vy * dt; pit += (p - pit) * Math.min(1, dt * 2.2); // turn like a person, never whip round
      const turn = Math.max(0, 1 - Math.abs(D) / 1.5), v = Math.min(g.vm * (left > 0.6 ? 0.2 + 0.8 * turn : 1), Math.sqrt(2 * g.ac * Math.max(0, left)) + 0.03); g.v += Math.max(-3 * dt * g.ac, Math.min(dt * g.ac, v - g.v)); g.s = Math.min(w.L, g.s + g.v * dt); walked += g.v * dt; pos = [...along(w, g.s)];
      if (left < 0.02 && Math.abs(D) < 0.02 && Math.abs(g.vy) < 0.04) { glide = null; if (room < 0) here(); mark(); }
    } else if (tour && !above) ride(dt);
  }
  function here() { let b = -1, m = 1e9; ROOMS.forEach((r, i) => { const q = r.r, s = (q[2] - q[0]) * (q[3] - q[1]); if (pos[0] > q[0] && pos[0] < q[2] && pos[1] > q[1] && pos[1] < q[3] && s < m) { m = s; b = i; } }); if (b >= 0 && b !== room) { room = b; mark(); } }

  // ---- drawing: the shiny floor and the mirrors are drawn first, then the room ----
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
    if (above) { const w = innerWidth / innerHeight, t = Math.tan(22.5 * Math.PI / 180), h = Math.max(11.6 / (w < 1 ? 0.6 : 0.7), 11.4 / (w * 0.94)) / 2 / t; cam.fov = 45; cam.position.set(-7.6, h, 18.6 + h * 0.16); cam.rotation.set(-Math.PI / 2 + 0.16, 0, 0, 'YXZ'); cam.updateProjectionMatrix(); sky.visible = shaft.visible = false; outs.forEach((e) => { e.visible = false; }); live(); floors.forEach((e) => { e.material.uniforms.usem.value = 0; }); mirrors.forEach((e) => { e.material.uniforms.usem.value = 0; }); ren.render(sc, cam); names(); return; }
    live(); outs.forEach((e) => { e.visible = true; }); sky.visible = shaft.visible = true; const ik = intro * intro * (3 - 2 * intro); cam.fov = fov + (innerWidth < innerHeight ? 12 : 0) + ik * 14; cam.updateProjectionMatrix(); up1 = eye + Math.sin(walked * 7.6) * 0.006 * Math.min(1, glide ? glide.v : tour && !tour.paused ? tour.v : 0); cam.position.set(pos[0], up1, pos[1]); cam.rotation.set(pit, yaw, 0, 'YXZ'); shine(); glass(); floors.forEach((e) => { e.material.uniforms.usem.value = 1; }); sky.position.copy(cam.position); ren.render(sc, cam);
  }
  let up1 = EYE, many = 0, sum = 0;
  function loop(t) { if (!on) return; raf = requestAnimationFrame(loop); const dt = Math.min(0.05, (t - last) / 1000 || 0.016); last = t; if (intro > 0) intro = Math.max(0, intro - dt / 2.2); step(dt); draw(); labels(); me(); sum += dt; if (++many === 50) { if (sum / many > 0.028 && dpr > 0.8) { dpr = Math.max(0.8, dpr * 0.8); resize(); } many = sum = 0; } } // a slower phone gets fewer dots, so it stays smooth
  function resize() { if (!ren) return; ren.setPixelRatio(Math.min(dpr, devicePixelRatio || 1)); ren.setSize(innerWidth, innerHeight, false); ren.getDrawingBufferSize(size); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); }

  // ---- buttons ----
  function mark() { [...$('inspots').children].forEach((b, i) => b.classList.toggle('on', i === room)); $('inwhere').textContent = room >= 0 ? ROOMS[room].n : 'You are here'; $('inroomsname').textContent = room >= 0 ? ROOMS[room].n : 'Rooms'; [...$('inrooms').children].forEach((b, i) => { const yes = i === room && !above; if (yes && b.getAttribute('aria-pressed') !== 'true') b.parentNode.scrollTo({ left: b.offsetLeft - innerWidth / 2 + b.offsetWidth / 2, behavior: calm ? 'auto' : 'smooth' }); b.setAttribute('aria-pressed', yes); }); const pz = !!(tour && tour.paused); $('intour').textContent = tour ? (pz ? 'Continue' : 'Pause') : 'Play tour'; $('intour').setAttribute('aria-pressed', !!tour && !pz); $('inend').hidden = $('inskip').hidden = !tour; $('intop').hidden = !!tour; $('in').classList.toggle('paused', pz); $('insit').hidden = !!tour || above || !(seat || (room >= 0 && SEATS[ROOMS[room].n])); $('insit').textContent = seat ? 'Stand up' : 'Sit down'; if (!tour) { tags = []; tell(''); } $('inhint').textContent = tour ? (pz ? 'Drag to look around. Press the screen to continue the tour.' : 'The tour runs by itself. Press the screen to pause.') : 'Drag to look around, press the floor to walk there.'; $('intop').textContent = above ? 'Walk inside' : 'From above'; $('in').classList.toggle('above', above); }
  function top(v) { above = v; roof.forEach((e) => { e.visible = !v; }); EX.value = v ? 3 : 2.35; $('innames').innerHTML = v ? ROOMS.map((r, i) => `<button data-in="${i}">${r.n}</button>`).join('') : ''; mark(); }
  function names() { [...$('innames').children].forEach((b, i) => { const r = ROOMS[i], c = r.tag || [(r.r[0] + r.r[2]) / 2, (r.r[1] + r.r[3]) / 2]; v3.set(c[0], 0.4, c[1]).project(cam); b.style.left = (v3.x + 1) * 50 + '%'; b.style.top = (1 - v3.y) * 50 + '%'; }); }
  function fade(fn) { $('infade').classList.add('on'); setTimeout(() => { fn(); setTimeout(() => $('infade').classList.remove('on'), 140); }, calm ? 0 : 260); }
  const load = () => (ready = ready || build().then(() => { built = true; }).catch((e) => { ready = null; throw e; }));
  async function open() {
    back = document.activeElement; const el = $('in'); el.classList.remove('bad', 'open', 'warm'); const warm = built; if (warm) el.classList.add('warm', 'open'); el.classList.add('on'); intro = calm ? 0 : 1; dpr = Math.min(2, devicePixelRatio || 1); on = true; const t0 = performance.now();
    try { await load(); } catch (e) { console.error('609', e); el.classList.add('bad'); $('inmsg').textContent = 'The 3D view could not open on this device.'; $('inback').focus(); return; }
    if (!on) return; top(false); tour = move = null; room = -1; keys = {}; fov = 68; resize(); stand(calm ? { at: SPOT.at, look: [SPOT.at[0] + Math.sin(SPOT.yaw) * -5, SPOT.at[1] + Math.cos(SPOT.yaw) * -5, 1.33] } : { at: START.at, look: [SPOT.at[0], SPOT.at[1], 1.5] }); if (calm) { yaw = SPOT.yaw; pit = SPOT.pit; } mark(); draw(); await new Promise((r) => setTimeout(r, calm ? 0 : warm ? 0 : Math.max(0, 500 - (performance.now() - t0)))); if (!on) return; el.classList.add('open'); last = performance.now(); raf = requestAnimationFrame(loop); $('inname').focus({ preventScroll: true }); setTimeout(() => { if (on && !tour && !glide && !above && !calm) arrive(); }, 350); // walks in from the balcony and stops in the living room; the tour waits for Play tour
  }
  function close() { if (!on) return; on = false; $('in').classList.remove('rooms'); jid = null; $('injoy').classList.remove('on'); JOY.x = JOY.y = 0; $('injoy').firstElementChild.style.transform = ''; cancelAnimationFrame(raf); tour = glide = move = null; tags = []; $('in').classList.remove('on', 'booking', 'warm'); $('inbook').classList.remove('on'); bd = bt = -1; if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); if (back && back.isConnected) back.focus({ preventScroll: true }); }

  $('inrooms').innerHTML = ROOMS.map((r, i) => `<button data-in="${i}" aria-pressed="false">${r.n}</button>`).join('');
  $('in').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b || !ren && b.id !== 'inback' && b.id !== 'inreset') return; if (b.id === 'inask') { book(true); return; } if (b.id === 'inmore') { $('inbook').classList.add('more'); $('inbt').focus({ preventScroll: true }); return; } if (b.id === 'innot') { book(false); return; } if (b.dataset.bd) { bd = bd === +b.dataset.bd ? -1 : +b.dataset.bd; if (bd < 0) bt = -1; ready2(); return; } if (b.dataset.bt) { bt = bt === +b.dataset.bt ? -1 : +b.dataset.bt; ready2(); return; } if (b.dataset.in) { const i = +b.dataset.in; move = null; const k = tour ? TOUR.findIndex((q) => q.room === ROOMS[i].n) : -1; if (k >= 0) { glide = null; tour.paused = false; tour.i = k; run(); } else { tour = null; visit(i); } } else if (b.id === 'intour') { if (tour) hold(!tour.paused); else { glide = move = null; const go = () => { stand(START); play(0); }; above || calm || Math.hypot(pos[0] - START.at[0], pos[1] - START.at[1]) > 0.5 ? fade(() => { above && top(false); go(); }) : go(); } } else if (b.id === 'inend') { stop(); } else if (b.id === 'inskip') skip(); else if (b.id === 'insit') sit(); else if (b.id === 'intop') { stop(); fade(() => { if (above) { top(false); if (room < 0) room = LIVE; stand(ROOMS[room]); mark(); } else top(true); }); } else if (b.id === 'infull') { if (document.fullscreenElement) document.exitFullscreen(); else if ($('in').requestFullscreen) $('in').requestFullscreen().catch(() => {}); } });
  document.addEventListener('fullscreenchange', () => { $('infull').textContent = document.fullscreenElement ? 'Small screen' : 'Full screen'; }); if (!$('in').requestFullscreen) $('infull').hidden = true;
  const cv = $('in3d'), touch = new Map(); let pinch = 0;
  // phone: the rooms sit behind one button; a press opens the list, picking a room closes it (Faisal, 16 Dec 2026)
  const rooms = (v) => { $('in').classList.toggle('rooms', v); $('inroomsbtn').setAttribute('aria-expanded', v); };
  $('inroomsbtn').addEventListener('click', () => rooms(!$('in').classList.contains('rooms')));
  $('inrooms').addEventListener('click', (e) => { if (e.target.closest('button')) rooms(false); });
  cv.addEventListener('pointerdown', () => rooms(false));
  // phone joystick: push up to walk, down to step back, left and right to turn (Faisal, 16 Dec 2026)
  const jb = $('injoy'), jk = jb.firstElementChild; let jid = null; const jset = (x, y) => { JOY.x = x; JOY.y = y; jk.style.transform = `translate(${x * 34}px,${y * 34}px)`; };
  const jmove = (e) => { if (e.pointerId !== jid) return; const b = jb.getBoundingClientRect(); let x = (e.clientX - b.left - b.width / 2) / 34, y = (e.clientY - b.top - b.height / 2) / 34; const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; } jset(Math.abs(x) < 0.15 ? 0 : x, Math.abs(y) < 0.15 ? 0 : y); };
  jb.addEventListener('pointerdown', (e) => { if (!ren || above) return; e.preventDefault(); jid = e.pointerId; try { jb.setPointerCapture(jid); } catch (x) { /* already released */ } jb.classList.add('on'); jmove(e); });
  jb.addEventListener('pointermove', jmove);
  const jend = (e) => { if (e.pointerId !== jid) return; jid = null; jb.classList.remove('on'); jset(0, 0); }; jb.addEventListener('pointerup', jend); jb.addEventListener('pointercancel', jend); jb.addEventListener('lostpointercapture', jend);
  cv.addEventListener('pointerdown', (e) => { if (above) return; touch.set(e.pointerId, [e.clientX, e.clientY]); cv.setPointerCapture(e.pointerId); drag = { x: e.clientX, y: e.clientY, m: touch.size > 1 ? 99 : 0 }; pinch = 0; });
  cv.addEventListener('pointermove', (e) => { if (!touch.has(e.pointerId) || !drag) return; touch.set(e.pointerId, [e.clientX, e.clientY]); if (touch.size > 1) { const [a, b] = [...touch.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) fov = Math.max(34, Math.min(80, fov * pinch / d)); pinch = d; drag = { x: e.clientX, y: e.clientY, m: 99 }; return; } const dx = e.clientX - drag.x, dy = e.clientY - drag.y, k = cam.fov * Math.PI / 180 / innerHeight; drag.m += Math.abs(dx) + Math.abs(dy); drag.x = e.clientX; drag.y = e.clientY; if (drag.m > 6) { small(); if (tour) hold(true); else stop(); yaw += dx * k; pit = Math.max(-1.2, Math.min(1.2, pit + dy * k)); } });
  const up = (e) => { touch.delete(e.pointerId); if (!drag || touch.size) return; const c = drag.m <= 6 && e.type === 'pointerup'; drag = null; if (!c) return; small(); if (tour) { hold(!tour.paused); return; } v3.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2, 0.5).unproject(cam).sub(cam.position).normalize(); if (v3.y > -0.03) return; const t = Math.min(9, -eye / v3.y); walkTo(pos[0] + v3.x * t, pos[1] + v3.z * t); }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('wheel', (e) => { e.preventDefault(); fov = Math.max(34, Math.min(80, fov + Math.sign(e.deltaY) * 3)); }, { passive: false });
  addEventListener('keydown', (e) => { if (!on) return; if (e.key === 'Escape' && $('inbook').classList.contains('on')) { book(false); return; } if (e.key === 'Escape') { if (!document.fullscreenElement) $('inback').click(); return; } if (e.code === 'Space' && tour && !e.target.closest('button')) { hold(!tour.paused); e.preventDefault(); return; } if (/^(Arrow|Key[WASD])/.test(e.code) && ren && !above && !e.ctrlKey && !e.metaKey) { keys[e.code] = 1; e.preventDefault(); } if (e.key === 'Tab') { const f = [...$('in').querySelectorAll('button:not(:disabled),a[href]')].filter((b) => b.offsetParent), i = f.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } } });
  addEventListener('keyup', (e) => { delete keys[e.code]; }); addEventListener('blur', () => { keys = {}; }); addEventListener('resize', () => { if (on) resize(); });
  return { open, close, load, get on() { return on; }, test: { TOUR, get tour() { return tour && { i: tour.i, stage: tour.stage, paused: tour.paused, v: tour.v, vy: tour.vy }; }, get s() { return { eye, seat, pos, yaw, pit, room, above, tour: !!tour, glide: !!glide, dpr }; }, get net() { return net; }, ROOMS, way, START, frame(p) { stand(p); draw(); } } };
})();
