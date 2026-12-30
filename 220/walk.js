// Apartment 220 in 3D, Liaqat Residences. Same look and controls as our 609 page: joystick, rooms list, guided tour with pause and skip, from above, day and evening, book a viewing.
// Drag to look, press the floor to walk, arrows or W A S D, room buttons, tour, from above, day and evening.
const Flat = (() => {
  const $ = (id) => document.getElementById(id), T = window.THREE, EYE = 1.62, Q = 0.06, X0 = 0.9, Z0 = 0.4, NW = 160, NH = 256;
  const ROOMS = [ // r = box, at = where to stand, look = first look [x, z, height], to = where the tour turns to
    { n: 'Living room', r: [1.46, 0.84, 5.95, 4.2], at: [5.9, 4.05], look: [4.0, 1.0, 1.0], to: [1.6, 2.9, 1.2] },
    { n: 'Dining', r: [5.95, 0.84, 8.62, 4.2], at: [6.0, 3.75], look: [7.7, 1.8, 0.9], to: [9.6, 2.8, 1.2] },
    { n: 'Terrace', r: [8.7, 0.84, 9.85, 4.7], at: [9.25, 3.7], look: [40, 0, -1], to: [40, 16, -1] },
    { n: 'Kitchen', r: [4.57, 4.2, 9.22, 7.49], at: [4.75, 5.95], look: [8.2, 6.6, 1.05], to: [6.6, 7.4, 1.2] },
    { n: 'Entrance', r: [1.46, 4.2, 4.57, 5.22], at: [4.5, 4.75], look: [1.4, 4.2, 1.2], to: [3.3, 6.6, 1.1] },
    { n: 'Guest toilet', r: [1.46, 5.35, 3.25, 6.63], at: [2.55, 5.72], look: [2.5, 6.6, 1.05], to: [1.55, 6.0, 0.8] },
    { n: 'Bedroom 1', r: [4.57, 7.7, 9.82, 11.19], at: [5.55, 8.25], look: [8.4, 10.3, 0.95], to: [5.4, 10.6, 1.1] },
    { n: 'Bathroom 1', r: [1.46, 9.0, 3.25, 11.5], at: [2.85, 9.75], look: [1.6, 10.0, 0.95], to: [2.5, 11.4, 1.1] },
    { n: 'Bedroom 2', r: [3.97, 11.37, 9.22, 15.26], at: [4.6, 12.0], look: [7.4, 13.9, 0.95], to: [9.2, 13.0, 1.2] },
    { n: 'Dressing', r: [1.46, 10.64, 3.97, 12.54], tag: [2.9, 12.07], at: [3.55, 12.1], look: [1.5, 12.05, 1.2], to: [7.5, 13.6, 1.1] },
    { n: 'Bathroom 2', r: [1.46, 12.65, 3.25, 15.26], at: [2.75, 13.2], look: [1.7, 14.0, 0.95], to: [2.4, 15.2, 1.1] }];
  // The guided tour: one walk through the home. to = walk to; look = [part of the way, where the eyes go (x, z, height), 0 = straight ahead]; stay = [seconds, where to look] at the end
  const TOUR = [
    { room: 'Terrace', say: 'The terrace', to: [9.3, 2.95], stay: [[1.2, [60, 2, 0.5]]] },
    { room: 'Dining', say: 'The dining table', to: [6.0, 3.75], v: 1.1, look: [[0, [4, 2, 1.1]], [0.75, [7.7, 1.8, 0.9]]], stay: [[1.1, [7.8, 1.8, 0.9]]] },
    { room: 'Living room', say: 'The living room', to: [5.0, 4.1], v: 0.9, look: [[0, [4.0, 1.0, 1.0]]], stay: [[1.4, [3.8, 1.0, 1.0]], [1.4, [1.6, 2.8, 1.2]]] },
    { room: 'Kitchen', say: 'The kitchen', to: [4.75, 5.95], v: 1.1, look: [[0, [7, 6, 1.1]]], stay: [[1.6, [8.2, 6.6, 1.05]], [1, [6.6, 7.4, 1.2]]] },
    { room: 'Guest toilet', say: 'The guest toilet', to: [2.55, 5.72], look: [[0, 0], [0.85, [2.5, 6.6, 1.05]]], stay: [[0.9, [2.5, 6.6, 1.05]], [0.6, [1.55, 6.0, 0.8]]] },
    { room: 'Bedroom 1', say: 'The first bedroom', to: [5.55, 8.25], look: [[0, 0], [0.85, [8.4, 10.3, 0.95]]], stay: [[1.8, [8.4, 10.3, 0.95]], [1, [5.4, 10.6, 1.1]]] },
    { room: 'Bathroom 1', say: 'The first bathroom', to: [2.85, 9.75], look: [[0, 0], [0.88, [1.6, 10.0, 0.95]]], stay: [[1, [1.6, 10.0, 0.95]], [0.8, [2.5, 11.4, 1.1]]] },
    { room: 'Bedroom 2', say: 'The second bedroom', to: [4.6, 12.0], look: [[0, 0], [0.88, [7.4, 13.9, 0.95]]], stay: [[1.8, [7.4, 13.9, 0.95]], [1, [9.2, 13.0, 1.2]]] },
    { room: 'Dressing', say: 'With its dressing room', to: [3.55, 12.1], v: 1.1, look: [[0, [1.5, 12.05, 1.2]]], stay: [[1, [1.5, 12.05, 1.2]]] },
    { room: 'Bathroom 2', say: 'And its own bathroom', to: [2.75, 13.2], v: 1.2, look: [[0, 0], [0.8, [1.7, 14.0, 0.95]]], stay: [[1, [1.7, 14.0, 0.95]], [0.8, [2.4, 15.2, 1.1]]] },
    { room: 'Living room', say: 'Back to the living room', to: [2.35, 4.35], v: 2, look: [[0, 0], [0.9, [6.2, 1.9, 1.15]]], stay: [[1.6, [6.2, 1.9, 1.15]]] }];
  const START = { at: [9.3, 2.95], look: [4.6, 2.5, 1.25] }, SPOT = { at: [6.0, 3.95], look: [3.4, 1.7, 1.05] }; // starts on the terrace and walks in, like 609
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, JOY = { x: 0, y: 0 };
  let ren, sc, cam, cam2, mcam, H, G, rt, mrt, floors = [], mirrors = [], roof = [], sky, size = new T.Vector2(1, 1), pos = [...START.at], yaw = 0, pit = 0, fov = 66, room = -1, above = false, glide = null, tour = null, keys = {}, last = 0, net, drag = null, slow = 0, dpr = matchMedia('(pointer:coarse)').matches ? 1.8 : 1, up1 = EYE, eye = EYE, evening = true, intro = calm ? 0 : 1, walked = 0, moon, tv, many = 0, sum = 0;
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
 gl_FragColor=vec4(d,al);}`;
  const U = { r: { value: null }, s: { value: size } }, CUT = { value: new T.Vector3() }, MM = { value: new T.Matrix4() }, NTu = { value: 0 }, EX = { value: 1.5 }, TM = { value: 0 }, DARK = { value: 0 };
  const im = (s, o = {}) => new Promise((ok, no) => { const i = new Image(); i.onload = () => { const t = new T.Texture(i); Object.assign(t, { flipY: false, needsUpdate: true }, o); ok(t); }; i.onerror = no; i.src = /^data:|\.(jpg|png)/.test(s) ? s : 'data:image/jpeg;base64,' + s; });
  async function build() {
    const Z = window.P220; H = Z.head; window.P220 = null;
    ren = new T.WebGLRenderer({ canvas: $('in3d'), antialias: true, powerPreference: 'high-performance' }); ren.setClearColor(0x14110f, 1);
    sc = new T.Scene(); cam = new T.PerspectiveCamera(fov, 1, 0.06, 400); cam.rotation.order = 'YXZ'; cam2 = cam.clone(); cam2.rotation.order = 'YXZ'; mcam = cam.clone();
    rt = new T.WebGLRenderTarget(8, 8); mrt = new T.WebGLRenderTarget(8, 8); U.r.value = rt.texture;
    const rep = { wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, anisotropy: 8 }, tx = {}, lm = {}, pn = {}, jobs = []; let view;
    for (const k in Z.tex) jobs.push(im(Z.tex[k], Object.assign({}, rep, { flipY: true })).then((t) => { tx[k] = t; }));
    for (const k in Z.lm) jobs.push(im(Z.lm[k], { anisotropy: 4 }).then((t) => { lm[k] = t; }));
    for (const k in Z.pano) jobs.push(im(Z.pano[k], { wrapS: T.RepeatWrapping }).then((t) => { pn[k] = t; }));
    jobs.push(im('moon.png').then((t) => { moon = t; }).catch(() => {})); jobs.push(im(window.VIEW || 'view.jpg?v=2', { generateMipmaps: false, minFilter: T.LinearFilter }).then((t) => { view = t; }));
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
      const e = new T.Mesh(q, mat); e.userData = g; if (d.glass) e.renderOrder = 4; G.add(e); if (d.mir) mirrors.push(e); if (d.floor) floors.push(e); if (g.top && g.c[1] > 1.9 && !['wall', 'skirt', 'btile'].includes(g.m)) roof.push(e);
    }
    sc.add(G);
    sky = new T.Mesh(new T.SphereGeometry(200, 24, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, toneMapped: false, uniforms: { t: { value: view }, k: DARK }, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform sampler2D t;uniform float k;varying vec3 d;float g(vec2 q,float x,float y,float r){float e=length((q-vec2(x,y))/vec2(4096.,2048.)*vec2(360.,180.))/r;return exp(-e*e*22.)+.22*exp(-e*e*1.6);}void main(){vec3 n=normalize(d);vec2 u=vec2(.5+atan(n.z,n.x)/6.28319,.5-asin(n.y)/3.14159),q=u*vec2(4096.,2048.);vec3 c=texture2D(t,u).rgb;if(k>.5){float up=smoothstep(.0,.35,n.y);c=mix(c*vec3(.13,.14,.21)+vec3(.012,.014,.028),vec3(.016,.02,.045)+vec3(.012,.014,.03)*(1.-up),smoothstep(-.005,.05,n.y));vec2 s=floor(q/6.);float h=fract(sin(dot(s,vec2(12.9898,78.233)))*43758.5453);vec2 f=fract(q/6.)-.5;c+=step(.9965,h)*smoothstep(.05,.25,n.y)*exp(-dot(f,f)*26.)*vec3(.7,.75,.9)*fract(h*731.);float l=g(q,1585.,1088.,1.00)+g(q,1700.,1096.,0.90)+g(q,1828.,1106.,1.00)+g(q,1960.,1112.,0.90)+g(q,2104.,1122.,1.00)+g(q,2250.,1136.,0.90)+g(q,2400.,1150.,1.00)+g(q,2540.,1166.,0.80)+g(q,1540.,1180.,1.20)+g(q,1690.,1210.,1.10)+g(q,1850.,1196.,1.00)+g(q,1838.,1012.,0.35)+g(q,1900.,1014.,0.35)+g(q,1990.,1012.,0.35)+g(q,2080.,1010.,0.35)+g(q,2160.,1012.,0.35)+g(q,1620.,1030.,0.30)+g(q,2370.,1022.,0.30)+g(q,2440.,1024.,0.30);c+=vec3(1.,.72,.40)*min(l,1.1);}gl_FragColor=vec4(c,1.);}' }));
    sky.renderOrder = -1; sky.frustumCulled = false; sky.material.uniforms.t.value.flipY = false; sc.add(sky);
    if (moon) { moon.flipY = true; moon.needsUpdate = true; moon = new T.Mesh(new T.PlaneGeometry(15, 15), new T.MeshBasicMaterial({ map: moon, transparent: true, depthWrite: false, toneMapped: false })); moon.position.set(175, 62, -24); moon.lookAt(0, 0, 0); moon.renderOrder = -0.5; sky.add(moon); }
    screen(); net = ground(V, I); resize(); stand(START); cam.updateMatrixWorld(); ren.compile(sc, cam);
  }
  // ---- the living room TV shows our building; press it to pause ----
  function screen() {
    const vid = document.createElement('video'); for (const k of ['muted', 'playsinline', 'webkit-playsinline', 'autoplay', 'loop']) vid.setAttribute(k, ''); vid.muted = vid.loop = vid.playsInline = true; vid.preload = 'auto'; vid.src = 'tv.mp4'; // phones start a film alone only when it is marked silent and inline
    const pic = new T.TextureLoader().load('tv.jpg', () => { tv.visible = true; }), vt = new T.VideoTexture(vid), mat = new T.MeshBasicMaterial({ map: pic, toneMapped: false }); tv = new T.Mesh(new T.PlaneGeometry(1.215, 0.683), mat); tv.position.set(1.521, 1.375, 2.761); tv.rotation.y = Math.PI / 2; tv.visible = false; tv.layers.set(1); cam.layers.enable(1); sc.add(tv); // only the main view sees it, never the mirrors
    let want = true; const go = () => { if (!want) return; const p = vid.play(); if (p && p.then) p.then(() => { mat.map = vt; }).catch(() => {}); }; go(); vid.addEventListener('canplay', go, { once: true });
    for (const ev of ['pointerdown', 'touchend', 'keydown']) addEventListener(ev, () => { if (vid.paused) go(); }, { passive: true }); document.addEventListener('visibilitychange', () => { if (!document.hidden && vid.paused) go(); });
    tv.press = () => { want = !want; if (want) go(); else vid.pause(); };
  }
  // ---- where one can walk: the shapes between knee and head, seen from above ----
  function ground(V, I) {
    const hit = new Uint8Array(NW * NH), hw = new Uint8Array(NW * NH), low = new Uint8Array(NW * NH), s = H.sc / 65535, skip = /^(cblue|ctaupe|csage|cgrey|cnavy)$/, wall = /^(wall|btile|wglass|ddoor|bronze|mirror|greyt|lvr)$/;
    for (const g of H.groups) { if (skip.test(g.m)) continue; const wl = wall.test(g.m); for (let t = g.i[0]; t < g.i[0] + g.i[1]; t += 3) {
      const p = [0, 1, 2].map((k) => { const j = I[t + k] * 4; return [V[j] * s + H.lo[0], V[j + 1] * s + H.lo[1], V[j + 2] * s + H.lo[2]]; }), lo = Math.min(p[0][1], p[1][1], p[2][1]), hi = Math.max(p[0][1], p[1][1], p[2][1]); if (hi < 0.2 || lo > 1.8) continue;
      const D = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), k = Math.min(260, Math.ceil(Math.max(D(p[0], p[1]), D(p[0], p[2]), D(p[1], p[2])) / 0.05));
      for (let a = 0; a <= k; a++) for (let b = 0; b <= k - a; b++) { const u = k ? a / k : 0, w = k ? b / k : 0, y = p[0][1] + (p[1][1] - p[0][1]) * u + (p[2][1] - p[0][1]) * w; if (y < 0.2 || y > 1.8) continue; const x = Math.round((p[0][0] + (p[1][0] - p[0][0]) * u + (p[2][0] - p[0][0]) * w - X0) / Q), z = Math.round((p[0][2] + (p[1][2] - p[0][2]) * u + (p[2][2] - p[0][2]) * w - Z0) / Q); if (x >= 0 && z >= 0 && x < NW && z < NH) { const i = z * NW + x; if (wl) hw[i] = 1; if (y > 1.02) hit[i] = 1; else low[i] = 1; } }
    } }
    const dist = (src) => { const c = new Float32Array(NW * NH).fill(99), q = []; src.forEach((h, i) => { if (h) { c[i] = 0; q.push(i); } }); for (let k = 0; k < q.length; k++) for (const d of [1, -1, NW, -NW]) { const j = q[k] + d; if (j >= 0 && j < c.length && c[j] > c[q[k]] + 1) { c[j] = c[q[k]] + 1; q.push(j); } } return c; };
    const flood = (c) => { const ok = new Uint8Array(c.length), s0 = cell(4.2, 4.6), w = [s0]; ok[s0] = 1; while (w.length) { const i = w.pop(); for (const d of [1, -1, NW, -NW]) { const j = i + d; if (j >= 0 && j < c.length && !ok[j] && c[j] >= 3) { ok[j] = 1; w.push(j); } } } return ok; };
    const c = dist(hit), ok = flood(c), ok2 = flood(dist(hw)); for (let i = 0; i < ok.length; i++) if (ok[i]) ok2[i] = 1; return { c, ok, ok2, low }; // ok: guided paths, round the furniture; ok2: by hand only walls stop you
  }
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
  // ---- moving ----
  function stand(p) { glide = null; pos = [...p.at]; [yaw, pit] = face(...p.at, p.look); here(); }
  function stop() { if (tour || glide) { tour = glide = null; mark(); } }
  function goTo(x, z, look, gentle) { const w = way(pos, [x, z]); if (!w) return false; const e = along(w, w.L), b = along(w, Math.max(0, w.L - 0.5)); glide = { w, s: 0, v: 0, vy: 0, gentle, ac: gentle ? 0.8 : 2.2, end: look ? face(x, z, look) : [w.L > 0.5 ? Math.atan2(b[0] - e[0], b[1] - e[1]) : yaw, -0.05], vm: gentle ? 1.05 : look ? Math.max(1.6, Math.min(3.2, w.L / 3)) : Math.max(1.4, Math.min(2.8, w.L / 2.4)) }; return true; }
  function visit(i) { const r = ROOMS[i]; tour = null; if (above) { fade(() => { top(false); stand(r); mark(); }); return; } if (calm || !goTo(...r.at, r.look)) fade(() => { stand(r); mark(); }); mark(); }
  function arrive() { if (calm || !goTo(...SPOT.at, SPOT.look, true)) stand(SPOT); mark(); }
  // ---- the guided tour ----
  function play(i = 0) { if (above) top(false); glide = null; tour = { i, paused: false }; run(); }
  function leg() { const q = tour.q = TOUR[tour.i]; tour.t = tour.n = 0; tour.stage = 'walk'; if (q.say) tell(q.say); }
  function run() { // one unbroken path from here to the next place where one stays to look
    const P = [[...pos]], E = []; let a = pos, i = tour.i;
    for (; i < TOUR.length; i++) { const q = TOUR[i], w = way(a, q.to), l = Math.hypot(a[0] - q.to[0], a[1] - q.to[1]), s = w || { p: [a, q.to], d: [0, l], L: l }, n = Math.ceil(s.L / 0.08); for (let k = 1; k <= n; k++) P.push(along(s, s.L * k / n)); E.push(P.length - 1); a = q.to; if (q.stay) break; }
    for (let k = 0; k < 90; k++) for (let j = 1; j < P.length - 1; j++) { const x = (P[j - 1][0] + 2 * P[j][0] + P[j + 1][0]) / 4, z = (P[j - 1][1] + 2 * P[j][1] + P[j + 1][1]) / 4; if (free(x, z)) P[j] = [x, z]; }
    const d = [0]; for (let j = 1; j < P.length; j++) d.push(d[j - 1] + Math.hypot(P[j][0] - P[j - 1][0], P[j][1] - P[j - 1][1]));
    Object.assign(tour, { w: { p: P, d, L: d[d.length - 1] }, E: E.map((e) => d[e]), k: 0, a: 0, s: 0, v: 0, vy: 0, vp: 0 }); leg(); mark();
    if (calm) { const q = tour.q; pos = [...q.to]; [yaw, pit] = face(...pos, q.stay[0][1]); tour.stage = 'stay'; tour.t = -2; here(); } // for people who do not want movement: pictures only
  }
  function done() { tour = null; tell(''); here(); mark(); book(true, true); }
  function skip() { if (!tour) return; const k = tour.i + 1; if (!TOUR[k]) { done(); return; } tour.paused = false; tour.i = k; run(); }
  function hold(v) { if (!tour || tour.paused === v) return; tour.paused = v; if (!v) { tour.vy = tour.vp = 0; tour.v *= 0.3; } mark(); }
  function tell(a) { const c = $('incap'); if (c.dataset.t === a) return; c.dataset.t = a; c.classList.remove('in'); c.innerHTML = a ? `<b>${a}</b>` : ''; void c.offsetWidth; if (a) c.classList.add('in'); }
  function ride(dt) {
    const c = tour, q = c.q; let to = null;
    if (c.stage === 'walk') {
      const end = c.E[c.k], f = (c.s - c.a) / (end - c.a || 1), left = c.w.L - c.s, vm = (q.v || 1.75) * (1 - 0.3 * Math.min(1, Math.abs(c.vy) / 1.3)), v = Math.min(vm, Math.sqrt(1.5 * Math.max(0, left)) + 0.02); c.v += Math.max(-1.6 * dt, Math.min(1.25 * dt, v - c.v)); c.s = Math.min(c.w.L, c.s + c.v * dt); walked += c.v * dt; pos = [...along(c.w, c.s)];
      for (const l of q.look || []) if (f >= l[0]) to = l[1]; if (q.stay && left < 0.35) to = q.stay[0][1];
      if (to === 0) { const a = along(c.w, c.s + 1.1), b = along(c.w, c.s), m = Math.hypot(a[0] - b[0], a[1] - b[1]); to = m > 0.3 ? [b[0] + (a[0] - b[0]) / m * 4, b[1] + (a[1] - b[1]) / m * 4, 1.35] : null; }
      if (c.s >= end - 0.015) { c.stage = 'stay'; c.t = 0; c.n = 0; }
    } else { to = q.stay[c.n][1]; c.t += dt; const a = face(...pos, to); if (c.t > q.stay[c.n][0] && (calm || (Math.abs(norm(a[0] - yaw)) < 0.16 && Math.abs(a[1] - pit) < 0.2))) { c.t = calm ? -2 : 0; if (++c.n >= q.stay.length) { c.i++; if (!TOUR[c.i]) { done(); return; } run(); return; } if (calm) [yaw, pit] = face(...pos, q.stay[c.n][1]); } }
    if (to) { const a = face(...pos, to), w = 2.8, go = (D, v) => { let k = w * w * D - 2 * w * v; if (k * D > 0) k = Math.max(-3, Math.min(3, k)); return Math.max(-1.5, Math.min(1.5, v + k * dt)); }; c.vy = go(norm(a[0] - yaw), c.vy); c.vp = go(a[1] - pit, c.vp); } else { c.vy *= Math.exp(-dt * 3); c.vp *= Math.exp(-dt * 3); }
    yaw += c.vy * dt; pit += c.vp * dt; here(); // the head turns like a person's: it starts and stops softly
  }
  function step(dt) {
    if (above) return;
    const f = (keys.ArrowUp || keys.KeyW ? 1 : 0) - (keys.ArrowDown || keys.KeyS ? 1 : 0) - JOY.y, r = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0), t = (keys.ArrowLeft ? 1 : 0) - (keys.ArrowRight ? 1 : 0) - JOY.x * 0.8;
    if (f || r || t) small();
    if (f || r || t) { stop(); yaw += t * dt * 1.6; slow = Math.min(1, slow + dt * 4); const l = Math.max(1, Math.hypot(f, r)), v = 2 * dt * slow, dx = (-Math.sin(yaw) * f + Math.cos(yaw) * r) / l * v, dz = (-Math.cos(yaw) * f - Math.sin(yaw) * r) / l * v; if (roam(pos[0] + dx, pos[1] + dz)) { pos[0] += dx; pos[1] += dz; } else if (roam(pos[0] + dx, pos[1])) pos[0] += dx; else if (roam(pos[0], pos[1] + dz)) pos[1] += dz; here(); return; } slow = 0;
    if (tour) { if (!tour.paused) ride(dt); return; }
    if (!glide) return; const g = glide, w = g.w, left = w.L - g.s; let y = g.end[0], p = g.end[1];
    if (left > 0.05 && w.L > 0.5) { const c = along(w, g.s), a = along(w, g.s + 0.75), k = Math.max(0, Math.min(1, (left - 0.35) / 1.1)), e = k * k * (3 - 2 * k); if (Math.hypot(a[0] - c[0], a[1] - c[1]) > 0.05) { const q = Math.atan2(c[0] - a[0], c[1] - a[1]); y = g.end[0] + norm(q - g.end[0]) * e; p = g.end[1] * (1 - e) - 0.04 * e; } }
    const D = norm(y - yaw), mx = g.gentle ? 1.2 : 2.4, want = Math.max(-mx, Math.min(mx, D * (g.gentle ? 2 : 3.6))); g.vy += (want - g.vy) * Math.min(1, dt * 6); yaw += g.vy * dt; pit += (p - pit) * Math.min(1, dt * 2.2);
    const tr = Math.max(0, 1 - Math.abs(D) / 1.5), v = Math.min(g.vm * (left > 0.6 ? 0.2 + 0.8 * tr : 1), Math.sqrt(2 * g.ac * Math.max(0, left)) + 0.03); g.v += Math.max(-3 * dt * g.ac, Math.min(dt * g.ac, v - g.v)); g.s = Math.min(w.L, g.s + g.v * dt); walked += g.v * dt; pos = [...along(w, g.s)]; here();
    if (left < 0.02 && Math.abs(D) < 0.03 && Math.abs(g.vy) < 0.06) { glide = null; mark(); }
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
    if (above) { const w = innerWidth / innerHeight, wide = w > 1, t = Math.tan(22.5 * Math.PI / 180), A = wide ? 15.4 : 9.6, B = wide ? 9.6 : 15.4, h = Math.max(B / 0.74, A / (w * 0.94)) / 2 / t; cam.fov = 45; cam.position.set(5.55, h + 1, 7.95); cam.up.set(0, 1, 0); cam.rotation.set(-Math.PI / 2, wide ? Math.PI / 2 : 0, 0, 'YXZ'); cam.updateProjectionMatrix(); sky.visible = tv.visible = false; floors.forEach((e) => { e.material.uniforms.usem.value = 0; }); mirrors.forEach((e) => { e.material.uniforms.usem.value = 0; }); ren.render(sc, cam); names(); return; }
    sky.visible = tv.visible = true; if (moon) moon.visible = evening; const ik = intro * intro * (3 - 2 * intro); cam.fov = fov + (innerWidth < innerHeight ? 12 : 0) + ik * 12; cam.updateProjectionMatrix(); up1 = EYE + Math.sin(walked * 7.6) * 0.006 * Math.min(1, glide ? glide.v : tour && !tour.paused ? tour.v : 0); cam.position.set(pos[0], up1, pos[1]); cam.rotation.set(pit, yaw, 0, 'YXZ'); shine(); glass(); floors.forEach((e) => { e.material.uniforms.usem.value = 1; }); sky.position.copy(cam.position); ren.render(sc, cam);
  }
  function loop(t) { requestAnimationFrame(loop); const dt = Math.min(0.05, (t - last) / 1000 || 0.016); last = t; if (intro > 0) intro = Math.max(0, intro - dt / 2.2); step(dt); draw(); if (document.hidden) return; sum += dt; if (++many === 50) { if (sum / many > 0.028 && dpr > 0.8) { dpr = Math.max(0.8, dpr * 0.8); resize(); } many = sum = 0; } }
  function resize() { if (!ren) return; ren.setPixelRatio(Math.min(dpr, devicePixelRatio || 1)); ren.setSize(innerWidth, innerHeight, false); ren.getDrawingBufferSize(size); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); }
  // ---- buttons ----
  function mark() {
    const pz = !!(tour && tour.paused); [...$('inrooms').children].forEach((b, i) => { const on = i === room && !above; if (on && b.getAttribute('aria-pressed') !== 'true') $('inrooms').scrollTo({ left: b.offsetLeft - innerWidth / 2 + b.offsetWidth / 2, behavior: calm ? 'auto' : 'smooth' }); b.setAttribute('aria-pressed', on); });
    $('inroomsname').textContent = room >= 0 && !above ? ROOMS[room].n : 'Rooms'; $('intour').textContent = tour ? (pz ? 'Continue' : 'Pause') : 'Play tour'; $('intour').setAttribute('aria-pressed', !!tour && !pz); $('inend').hidden = $('inskip').hidden = !tour; $('intop').hidden = $('ineve').hidden = !!tour; $('intop').textContent = above ? 'Walk inside' : 'From above'; $('ineve').textContent = evening ? 'Day' : 'Evening';
    $('in').classList.toggle('paused', pz); $('in').classList.toggle('above', above); if (!tour) tell(''); $('inhint').textContent = above ? 'Press a room name to go in.' : tour ? (pz ? 'Drag to look around. Press the screen to continue the tour.' : 'The tour runs by itself. Press the screen to pause.') : 'Drag to look around, press the floor to walk there.';
  }
  function expo() { EX.value = above ? (evening ? 2.6 : 1.6) : evening ? 2.3 : 2.0; NTu.value = DARK.value = evening ? 1 : 0; }
  function top(v) { if (v) { tour = glide = null; } above = v; roof.forEach((e) => { e.visible = !v; }); expo(); $('innames').innerHTML = v ? ROOMS.map((r, i) => `<button type="button" data-in="${i}">${r.n}</button>`).join('') : ''; mark(); }
  function names() { [...$('innames').children].forEach((b, i) => { const r = ROOMS[i], c = r.tag || [(r.r[0] + r.r[2]) / 2, (r.r[1] + r.r[3]) / 2]; v3.set(c[0], 0.4, c[1]).project(cam); b.style.left = (v3.x + 1) * 50 + '%'; b.style.top = (1 - v3.y) * 50 + '%'; }); }
  function fade(fn) { $('infade').classList.add('on'); setTimeout(() => { fn(); setTimeout(() => $('infade').classList.remove('on'), 140); }, calm ? 0 : 260); }
  function begin() { stand(calm ? SPOT : START); mark(); if (!calm) setTimeout(() => { if (!tour && !glide && !above && pos[0] === START.at[0] && pos[1] === START.at[1]) arrive(); }, 350); } // walks in from the terrace; the tour waits for Play tour
  function reset() { evening = true; tour = glide = null; fov = 66; keys = {}; bd = bt = -1; book(false); rooms(false); top(false); expo(); intro = calm ? 0 : 1; if (document.fullscreenElement) document.exitFullscreen(); begin(); }
  // ---- book a viewing: a ready WhatsApp message to the sales team (no price here) ----
  const SALES = '96893912277', dates = [1, 2, 3, 4, 5].map((n) => { const d = new Date(); d.setDate(d.getDate() + n); return d; }), hours = ['10 am', '1 pm', '5 pm']; let bd = -1, bt = -1;
  function ready() { const when = (bd >= 0 ? dates[bd].toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) : '') + (bd >= 0 && bt >= 0 ? ' at ' + hours[bt] : ''), m = `Hi, I just checked out your website and saw Apartment 220 in Al Mouj Street, Liaqat Airport Residence (2 bedrooms, furnished). I would like to have a viewing${when ? ' on ' + when : ''}, please.`; $('inmsg2').textContent = m; $('insend').href = `https://wa.me/${SALES}?text=${encodeURIComponent(m)}`; document.querySelectorAll('[data-bd]').forEach((b, i) => b.setAttribute('aria-pressed', i === bd)); document.querySelectorAll('[data-bt]').forEach((b, i) => { b.setAttribute('aria-pressed', i === bt); b.disabled = bd < 0; }); }
  function small() { $('inbook').classList.remove('more'); } // the card folds when one moves
  function book(v, ended) { $('inbook').classList.toggle('more', v && !ended); $('inbook').classList.toggle('on', v); $('in').classList.toggle('booking', v); if (v) { if (tour) hold(true); keys = {}; $('inbt').textContent = ended ? 'Did you like it? Come and see it' : 'Come and see it'; ready(); } }
  function rooms(v) { $('in').classList.toggle('rooms', v); $('inroomsbtn').setAttribute('aria-expanded', v); }
  function wire() {
    $('inrooms').innerHTML = ROOMS.map((r, i) => `<button type="button" data-in="${i}" aria-pressed="false">${r.n}</button>`).join(''); $('indays').innerHTML = dates.map((d, i) => `<button type="button" data-bd="${i}" aria-pressed="false">${d.toLocaleDateString('en-GB', { weekday: 'short' })} ${d.getDate()}</button>`).join(''); $('inhours').innerHTML = hours.map((h, i) => `<button type="button" data-bt="${i}" aria-pressed="false">${h}</button>`).join('');
    const act = { inreset: reset, inask: () => book(true), innot: () => book(false), inmore: () => $('inbook').classList.add('more'), inskip: skip, inend: stop, inroomsbtn: () => rooms(!$('in').classList.contains('rooms')), ineve: () => { evening = !evening; expo(); mark(); }, intop: () => { stop(); fade(() => { if (above) { top(false); stand(ROOMS[room >= 0 ? room : 0]); mark(); } else top(true); }); },
      intour: () => { if (tour) hold(!tour.paused); else { const go = () => { if (above) top(false); stand({ at: START.at, look: [60, 2, 0.5] }); play(0); }; Math.hypot(pos[0] - START.at[0], pos[1] - START.at[1]) > 0.5 || above ? fade(go) : go(); } }, infull: () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => {}); } };
    $('in').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (act[b.id]) { act[b.id](); return; } if (b.dataset.bd) { bd = bd === +b.dataset.bd ? -1 : +b.dataset.bd; if (bd < 0) bt = -1; ready(); return; } if (b.dataset.bt) { bt = bt === +b.dataset.bt ? -1 : +b.dataset.bt; ready(); return; } if (b.dataset.in) { const i = +b.dataset.in, k = tour ? TOUR.findIndex((q) => q.room === ROOMS[i].n) : -1; rooms(false); if (k >= 0) { tour.paused = false; tour.i = k; run(); } else visit(i); } });
    $('infull').hidden = !document.documentElement.requestFullscreen; document.addEventListener('fullscreenchange', () => { $('infull').textContent = document.fullscreenElement ? 'Small screen' : 'Full screen'; });
    addEventListener('keydown', (e) => { if (e.key === 'Escape') { book(false); rooms(false); return; } if (e.code === 'Space' && tour && !e.target.closest('button')) { hold(!tour.paused); e.preventDefault(); return; } if (/^(Arrow|Key[WASD])/.test(e.code) && !e.ctrlKey && !e.metaKey) { keys[e.code] = 1; if (/^Arrow/.test(e.code)) e.preventDefault(); } }); addEventListener('keyup', (e) => { delete keys[e.code]; }); addEventListener('blur', () => { keys = {}; }); addEventListener('resize', resize);
    // phone joystick: push up to walk, down to step back, left and right to turn
    const jb = $('injoy'), jk = jb.firstElementChild; let jid = null; const jset = (x, y) => { JOY.x = x; JOY.y = y; jk.style.transform = `translate(${x * 34}px,${y * 34}px)`; };
    const jmove = (e) => { if (e.pointerId !== jid) return; const b = jb.getBoundingClientRect(); let x = (e.clientX - b.left - b.width / 2) / 34, y = (e.clientY - b.top - b.height / 2) / 34; const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; } jset(Math.abs(x) < 0.15 ? 0 : x, Math.abs(y) < 0.15 ? 0 : y); };
    jb.addEventListener('pointerdown', (e) => { if (above) return; e.preventDefault(); jid = e.pointerId; try { jb.setPointerCapture(jid); } catch (_) {} jb.classList.add('on'); jmove(e); }); jb.addEventListener('pointermove', jmove);
    const jend = (e) => { if (e.pointerId !== jid) return; jid = null; jb.classList.remove('on'); jset(0, 0); }; for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) jb.addEventListener(k, jend);
    const c = $('in3d'), ray = new T.Raycaster(), v2 = new T.Vector2(), fing = new Map(); let pinch = 0; ray.layers.enable(1);
    c.addEventListener('pointerdown', (e) => { rooms(false); if (above) return; fing.set(e.pointerId, [e.clientX, e.clientY]); try { c.setPointerCapture(e.pointerId); } catch (_) {} drag = { x: e.clientX, y: e.clientY, m: fing.size > 1 ? 99 : 0 }; pinch = 0; });
    c.addEventListener('pointermove', (e) => { if (!fing.has(e.pointerId) || !drag) return; fing.set(e.pointerId, [e.clientX, e.clientY]); if (fing.size > 1) { const [a, b] = [...fing.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) fov = Math.max(34, Math.min(80, fov * pinch / Math.max(1, d))); pinch = d; drag = { x: e.clientX, y: e.clientY, m: 99 }; return; } const dx = e.clientX - drag.x, dy = e.clientY - drag.y, k = cam.fov * Math.PI / 180 / innerHeight * 1.15; drag.m += Math.abs(dx) + Math.abs(dy); drag.x = e.clientX; drag.y = e.clientY; if (drag.m > 6) { small(); if (tour) hold(true); else stop(); yaw += dx * k; pit = Math.max(-1.1, Math.min(1.0, pit + dy * k)); } });
    const up = (e) => { fing.delete(e.pointerId); if (!drag || fing.size) return; const tap = drag.m <= 6 && e.type === 'pointerup'; drag = null; if (!tap || above) return; small(); if (tour) { hold(!tour.paused); return; } v2.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); ray.setFromCamera(v2, cam); const o = ray.ray.origin, q = ray.ray.direction; if (room >= 0 && ROOMS[room].n === 'Living room' && ray.intersectObject(tv).length) { tv.press(); return; } if (q.y > -0.05) return; const s = Math.min((0.04 - o.y) / q.y, 9); goTo(o.x + q.x * s, o.z + q.z * s); mark(); }; c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
    c.addEventListener('wheel', (e) => { e.preventDefault(); if (!above) fov = Math.max(34, Math.min(80, fov + e.deltaY * 0.02)); }, { passive: false });
  }
  build().then(() => { wire(); expo(); top(false); $('in').classList.add('open'); requestAnimationFrame(loop); begin(); }).catch((e) => { console.error(e); $('inmsg').textContent = 'The 3D view could not open on this device.'; });
  return { get pos() { return pos; }, get room() { return room >= 0 ? ROOMS[room].n : null; }, get net() { return net; }, get busy() { return !!(glide || tour); }, get info() { return ren.info; }, ROOMS, way, set(x, z, y, p) { tour = glide = null; pos = [x, z]; yaw = y; pit = p || 0; here(); }, stand: (i) => stand(ROOMS[i]), eve(v) { evening = v; expo(); mark(); }, top, TOUR, play, get tour() { return tour && { i: tour.i, stage: tour.stage, paused: tour.paused }; },
    get s() { return { yaw, pit, above, evening, fov }; }, EX, step, draw };
})();
