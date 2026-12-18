// Al Mouj Street with the real-looking building. flight(): one unbroken way from the map down to the front (and back up).
// Then you go round the building: drag it, use the arrows or the round buttons; every free place keeps its sign on its own window (around.js).
// All positions (win) are in the picture's own size, 1600 x 905. See data.js.
const Street = (() => {
  const people = typeof Folk === 'undefined' ? { turn() {}, fly() {}, hit: () => false, hello() {} } : Folk; // folk.js: the people on the balconies and in the rooms
  const $ = (id) => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion: reduce)').matches, W = 1600, H = 905;
  const el = $('street'), pan = $('pan'), scene = $('scene'), shift = $('shift'), cv = $('ring'), g2 = cv.getContext('2d'), homes = HOMES.filter((h) => h.win);
  let on = false, box = { k: 1 }, token = 0, aim = 0.42, face = 'front', last = [homes, false], cut = null; // aim: the part of the picture in the middle of the screen
  const N = 720, phone = innerWidth < 760, size = phone ? AROUND.small : AROUND.large, SZ = phone ? [960, 544] : [1600, 904], PIN = AROUND.pins, FLY = AROUND.fly;
  const ring = Film('around' + (phone ? '-s' : '') + '.bin', size.ring, ...SZ, true), way = Film('flight' + (phone ? '-s' : '') + '.bin', size.fly, ...SZ, false); cv.width = SZ[0]; cv.height = SZ[1];
  let ang = 0, to = 0, loop = 0, glide = null, held = false, flying = false; // ang: where we stand on the circle, in half degrees (0 the front, 360 the back)
  const pct = (r) => `left:${r[0] / 16}%;top:${r[1] / 9.05}%;width:${r[2] / 16}%;height:${r[3] / 9.05}%`, side = (h) => (h.back ? 'back' : 'front'), mid = (h) => (h.win[0] + h.win[2] / 2) / W;
  const TURN = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M4 12a8 8 0 1 0 3-6.2M4 4v4.5h4.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  // other people's windows, where the light goes on and off now and then
  $('lamps').innerHTML = [[278, 290, 84, 42], [455, 355, 46, 46], [530, 418, 40, 44], [372, 480, 38, 44], [680, 543, 92, 40], [1300, 288, 56, 46], [1255, 418, 46, 46], [1262, 480, 44, 44], [1035, 543, 60, 40], [60, 348, 24, 34], [94, 460, 24, 30], [190, 408, 20, 28]].filter((r) => typeof FOLK === 'undefined' || !FOLK.rooms.some((w) => r[0] < w[0] + w[2] + 8 && r[0] + r[2] > w[0] - 8 && Math.abs(r[1] - w[1]) < 30)).map((r, i) => `<i style="${pct(r)};animation-delay:${-i * 3.7}s;animation-duration:${17 + (i % 5) * 4}s"></i>`).join('');
  $('wins').innerHTML = homes.map((h) => `<i data-win="${h.id}" data-side="${side(h)}" style="${pct(h.win)}"></i>`).join('');
  $('holes').innerHTML = homes.map((h) => `<polygon data-hole="${h.id}" fill="#000" stroke="#000" stroke-width="8" stroke-linejoin="round"/>`).join('');
  $('glow').innerHTML = homes.map((h) => `<polygon data-glow="${h.id}"/>`).join(''); const part = (n) => homes.map((h) => document.querySelector(`[data-${n}="${h.id}"]`)), holes = part('hole'), glows = part('glow');
  const small = (h) => (h.inside ? 'in 3D' : h.beds ? h.beds + ' bed' : 'Shop'), told = (h) => (h.inside ? `${h.name}. Opens in 3D, you can walk inside` : `${h.name}, ${h.rent} a month`);
  $('pins').innerHTML = homes.map((h) => `<button data-home="${h.id}" data-side="${side(h)}"${h.inside ? ' class="low"' : ''} style="left:${(h.inside ? (h.win[0] + h.win[2] * 0.36) / W : mid(h)) * 100}%;top:${(h.win[1] + (h.inside ? h.win[3] : 0)) / 9.05}%" aria-label="${told(h)}"><b>${h.rent}</b><small>${small(h)}</small>${h.inside ? '<em class="new">NEW</em>' : ''}</button>`).join('')
    + homes.filter((h) => h.back).map((h) => `<button class="peek" data-home="${h.id}" data-side="front" style="left:${1462 / 16}%;top:${(h.win[1] + 34) / 9.05}%" aria-label="${h.name}, ${h.rent} a month. Turns round to the back of the building">${TURN}<b>${h.rent}</b><small>${small(h)}, behind</small></button>`).join('')
    + `<button id="about" data-side="front" style="left:63%;top:30.6%"><b>See the building</b></button><button id="flip" data-side="back" style="left:50%;top:30.6%">${TURN}<b>Back to the front</b></button>`;
  const pins = [...$('pins').children];

  // stars: three drawn layers that twinkle out of step
  function stars() {
    const w = innerWidth, h = Math.max(60, Math.round(box.roof || 200)), d = Math.min(2, devicePixelRatio || 1); let n = 7; const rnd = () => (n = (n * 16807) % 2147483647) / 2147483647;
    document.querySelectorAll('#sky canvas').forEach((c) => { c.width = w * d; c.height = h * d; const g = c.getContext('2d'); if (!g) return; g.scale(d, d); for (let i = 0; i < Math.max(34, w / 11); i++) { const x = rnd() * w, y = Math.pow(rnd(), 1.2) * h * 0.97, r = 0.35 + Math.pow(rnd(), 5) * 1.5; g.fillStyle = ['#ffffff', '#dfe8ff', '#ffeccb'][Math.floor(rnd() * 3)]; g.globalAlpha = 0.45 + rnd() * 0.55; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); if (r > 1.35) { g.globalAlpha = 0.35; g.fillRect(x - r * 4, y - 0.3, r * 8, 0.6); g.fillRect(x - 0.3, y - r * 4, 0.6, r * 8); } } });
  }

  const api = {
    get on() { return on; }, get face() { return face; },
    layout(top, dock) { // the whole building must stand between the options and the list
      if (document.documentElement.classList.contains('priv')) { top = 20; dock = innerHeight - 70; } // private map: no options or list, the building gets the whole screen
      const free = Math.max(200, dock - top - 30), wide = innerWidth, k = Math.min(free / 535, wide > 760 ? wide / 1490 : wide * 1.3 / 1230), spare = (free - 535 * k) * 0.45; el.classList.toggle('narrow', W * k < innerWidth); // never larger than the free space; on a phone you slide along it
      if (Math.abs(k - box.k) < 0.004 && Math.abs(top - box.top) < 4 && wide === box.wide) return; box = { k, top, wide, roof: top + 18 + spare }; el.style.setProperty('--roof', box.roof + 'px'); stars();
      scene.style.width = W * k + 'px'; scene.style.height = H * k + 'px'; scene.style.marginTop = box.roof - 232 * k + 'px'; el.style.setProperty('--foot', innerHeight - dock + 'px'); aim = aimAt(ang); put();
    },
    // the whole way is one zoom: the map and the film show the same building at the same place and size in every picture
    flight(out, tell) { // out: back up to the map. tell(part): how far we are, for the words on the page
      const me = ++token, end = (ok) => { World && (World.glide = null); flying = false; el.classList.remove('flying'); scene.style.transform = ''; veil(1); if (ok && !out) { g2.globalCompositeOperation = 'source-over'; place(0); } tell(1); if (out) ring.get(0, 1); else way.get(204, -1); return ok; };
      el.classList.remove('done'); api.unfocus(); 
      if (calm) { if (out) api.hide(); else api.show(); tell(1); return Promise.resolve(true); }
      return way.first(out ? 204 : 0).then((film) => new Promise((done) => {
        if (me !== token) return done(false);
        on = true; flying = true; set('front'); ang = to = 0; aim = aimAt(0); el.classList.add('flying', 'on'); const still = scene.querySelector('img'), w = W * box.k, h = H * box.k, L = innerWidth / 2 - aim * w, T = box.roof - 232 * box.k, last = FLY[204];
        const ms = out ? 3600 : 4500, goal = { x: L + last[0] * w, y: T + last[1] * h, w: last[2] * w }; let t = 0;
        const step = (from, dt) => { // from: where the building stands in the map now
          if (me !== token) { done(false); return null; }
          t = Math.min(1, t + Math.min(60, dt) / ms); const p = out ? 1 - t : t, e = S5(p) * 0.5 + S3(p) * 0.5, now = { x: mix(from.x, goal.x, e), y: mix(from.y, goal.y, e), w: Math.exp(mix(Math.log(from.w), Math.log(goal.w), e)) };
          const i = Math.round(Math.max(0, Math.min(1, (p - 0.24) / 0.76)) * 204), f = FLY[film ? i : 204], pic = film ? way.get(i, out ? -1 : 1) : still, k = now.w / (f[2] * w), open = S3((k * w / innerWidth - 1.02) / 0.3);
          if (pic) { g2.globalCompositeOperation = 'copy'; g2.drawImage(pic, 0, 0, cv.width, cv.height); if (open < 1) { // the real night opens round the building, and its edge stays soft until it is wider than the screen
            const r = mix(0.2, 0.56, S3((p - 0.14) / 0.3)) + open * 0.6, g = g2.createRadialGradient(0, 0, 0, 0, 0, r), a = S3((p - 0.12) / 0.16); for (let q = 0; q <= 10; q++) g.addColorStop(q / 10, `rgba(0,0,0,${a * (1 - S3((q / 10 - 0.42 - open * 0.3) / (0.58 - open * 0.3)))})`);
            const c = S3((p - 0.12) / 0.3); g2.globalCompositeOperation = 'destination-in'; g2.setTransform(cv.width, 0, 0, cv.height, mix(f[0], 0.5, c) * cv.width, mix(f[1], 0.5, c) * cv.height); g2.fillStyle = g; g2.fillRect(-9, -9, 18, 18); g2.setTransform(1, 0, 0, 1, 0, 0); } }
          scene.style.transform = `translate(${now.x - L - f[0] * w * k}px,${now.y - T - f[1] * h * k}px) scale(${k})`; veil(S3((p - 0.2) / 0.27)); if (film) people.fly(i, S3((p - 0.5) / 0.2)); tell(t, p);
          if (t >= 1) { const ok = end(true); if (out) api.hide(true); done(ok); } return { x: now.x, y: now.y, w: now.w, e, hidden: p > 0.6 };
        };
        if (World) World.glide = step; else { let b = 0; const run = (n) => { if (!flying) return; step({ x: innerWidth / 2, y: innerHeight / 2, w: 90 }, b ? n - b : 16); b = n; requestAnimationFrame(run); }; requestAnimationFrame(run); }
      })).then((ok) => { if (ok && !out) people.hello(); if (ok && !out) ring.load().then((r) => { if (r && on) { ring.get(0, 1); el.classList.add('can'); } }); return ok; });
    },
    show() { token++; el.classList.remove('done'); api.unfocus(); if (on) return; on = true; veil(1); set('front'); ang = to = 0; aim = aimAt(0); place(0); el.classList.add('on'); ring.load().then((r) => r && on && el.classList.add('can')); },
    hide(soft) { token++; api.stop(); on = false; glide = null; flying = false; if (World) World.glide = null; el.classList.toggle('cutoff', !!soft); el.classList.remove('on', 'flying', 'done', 'going', 'can'); scene.style.transform = ''; ang = to = 0; nudge = 0; api.unfocus(); },
    turn(side2) { const goal = side2 === 'back' ? 360 : 0; nudge = 0; if (face === side2 && !loop) return Promise.resolve(true); api.unfocus(); return api.round(near(goal), 0); }, // to the front or the back; false when it was cut short
    round(goal, ms) { // a calm turn to this place on the circle
      if (cut) cut(); goal = Math.round(goal); if (calm && ring.ready) return ring.first(mod(goal)).then(() => { ang = to = goal; shown = mod(goal); rest(); return true; });
      if (!ring.ready) { set(mod(goal) > 180 && mod(goal) < 540 ? 'back' : 'front'); ang = to = face === 'back' ? 360 : 0; place(ang); return new Promise((r) => setTimeout(() => r(true), 400)); }
      return new Promise((done) => { const d = Math.abs(goal - ang), over = (ok) => { if (!glide) return; glide = null; cut = null; done(ok); }; glide = { a: ang, b: goal, t: 0, ms: ms || 900 + d * 6.5, over }; cut = () => { to = ang; over(false); }; go(); });
    },
    stop() { if (cut) cut(); },
    mark(list, only) { // only these places keep their light
      last = [list, only]; el.classList.toggle('veiled', only); paint(); const h = list.find((x) => side(x) === face); nudge = only && h && on ? mid(h) - 0.5 : 0; if (on && !flying) go();
    },
    heat(id) { document.querySelectorAll('#wins i').forEach((w) => w.classList.toggle('hot', w.dataset.win === id)); pins.forEach((p) => p.classList.toggle('hot', !!id && p.dataset.home === id)); },
    focus(id) { const h = homes.find((x) => x.id === id), r = h.win, k = box.k, x = r[0] + r[2] / 2, y = r[1] + r[3] / 2, z = Math.min(4.2, innerWidth * 0.55 / (r[2] * k)); api.heat(id); el.classList.add('near');
      const b = scene.getBoundingClientRect(); shift.style.transform = `translate(${innerWidth / 2 - (b.left + x * k)}px,${innerHeight * 0.45 - (b.top + y * k)}px) scale(${z})`; shift.style.transformOrigin = `${x / 16}% ${y / 9.05}%`; },
    unfocus() { shift.style.transform = ''; el.classList.remove('near'); api.heat(null); },
    done(h) { api.unfocus(); glide = null; ang = to = h.back ? 360 : 0; nudge = mid(h) - 0.5; rest(); api.mark([h], true); el.classList.add('done'); },
  };
  // ---- round the building
  const mod = (a) => ((a % N) + N) % N, near = (goal) => goal + Math.round((ang - goal) / N) * N, S3 = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, S5 = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * x * (x * (6 * x - 15) + 10); }, mix = (a, b, k) => a + (b - a) * k;
  const dark = $('dark'), veil = (o) => { dark.style.opacity = Math.max(0.004, o); }, put = () => { scene.style.translate = `${-aim * 100}% 0`; };
  let nudge = 0, shown = 0, lastName = '';
  function aimAt(a) { // a phone shows a part of the width: while turning it slides along the building as well
    const half = innerWidth / 2 / (W * box.k), wide = innerWidth > 760, mid2 = 0.5 + (wide ? 0.045 * Math.max(0, Math.cos(a / 360 * Math.PI)) : 0); if (half >= 0.5) return mid2; let d = mod(a); d = d > 540 ? d - 720 : d > 180 ? d - 360 : d; const f = Math.abs(d), v = f < 46 ? Math.sin(f / 46 * Math.PI / 2) : f < 170 ? Math.cos((f - 46) / 124 * Math.PI / 2) : 0;
    return Math.max(half, Math.min(1 - half, mid2 + (wide ? 0 : nudge + Math.sign(d) * v * 0.34)));
  }
  function place(j) { // the signs and the light stand on their own windows in picture j
    shown = j; people.turn(j); const [list] = last, yes = (id) => list.some((h) => h.id === id), home = face !== 'side'; let n = 0;
    homes.forEach((h, k) => {
      const p = PIN[h.id][j], ok = !!p[0] && yes(h.id), pin = pins[k]; if (ok) n++; if (p[0]) { const q = `${p[1]},${p[2]} ${p[3]},${p[4]} ${p[5]},${p[6]} ${p[7]},${p[8]}`; holes[k].setAttribute('points', q); glows[k].setAttribute('points', q); pin.style.left = p[9] / 16 + '%'; pin.style.top = p[10] / 9.05 + '%'; }
      holes[k].style.opacity = ok ? 1 : 0; glows[k].style.opacity = ok && !home ? 1 : 0; if (pin.classList.contains('shut') === ok) { pin.classList.toggle('shut', !ok); pin.tabIndex = ok ? 0 : -1; }
    });
    const i = Math.round(j / 180) % 4, name = ['Front', 'Right side', 'Back', 'Left side'][i] + (n ? ', ' + n + ' free' : ', none free'); if (name !== lastName) $('rname2').textContent = lastName = name;
  }
  function rest() { ang = to = mod(Math.round(ang)); const f = ang === 0 ? 'front' : ang === 360 ? 'back' : 'side'; if (f === 'side') { const b = ring.get(ang, 0); if (b) { g2.globalCompositeOperation = 'copy'; g2.drawImage(b, 0, 0, cv.width, cv.height); } } set(f); el.classList.toggle('going', f === 'side'); aim = aimAt(ang); put(); }
  function go() { if (loop || !on || flying) return; let b = 0; const tick = (n) => {
    if (!on || flying) { loop = 0; return; } const dt = Math.min(40, b ? n - b : 16), was = ang; b = n;
    if (glide) { const q = glide; q.t = Math.min(1, q.t + dt / q.ms); ang = mix(q.a, q.b, S5(q.t) * 0.6 + S3(q.t) * 0.4); to = q.b; if (q.t >= 1) { ang = q.b; q.over(true); } } else ang += (to - ang) * (1 - Math.exp(-dt / (held ? 55 : 240)));
    if (!held && !glide && Math.abs(to - ang) < 0.3) ang = to; const move = Math.abs(ang - was) > 1e-4 || ang !== to, i = mod(Math.round(ang)), goal = aimAt(ang), near2 = Math.abs(goal - aim) < 0.0006;
    aim = near2 ? goal : aim + (goal - aim) * (1 - Math.exp(-dt / 130)); put();
    if (move || i !== shown) { const pic = ring.ready && ring.get(i, ang - was); if (pic) { g2.globalCompositeOperation = 'copy'; g2.drawImage(pic, 0, 0, cv.width, cv.height); if (!el.classList.contains('going')) el.classList.add('going'); if (face !== 'side') set('side'); place(i); } }
    if (!held && !glide && ang === to && near2) { loop = 0; const there = mod(ang); if (there === 0 || there === 360 || shown !== there) rest(); else { ang = to = there; } return; }
    loop = requestAnimationFrame(tick); }; loop = requestAnimationFrame(tick); }
  { // the finger or the mouse turns the building
    let x0 = 0, a0 = 0, id = null, v = 0, lx = 0, lt = 0, moved = false, hit = null; const gain = () => 360 / Math.max(innerWidth * 0.8, 520);
    const spot = (e) => { const b = scene.getBoundingClientRect(); return [(e.clientX - b.left) / b.width * W, (e.clientY - b.top) / b.height * H, (e.pointerType === 'mouse' ? 15 : 26) / box.k]; }, at = (e) => { const b = scene.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * W, y = (e.clientY - b.top) / b.height * H, [list] = last; return homes.find((h) => { const p = PIN[h.id][shown]; if (!p[0] || !list.includes(h)) return false; let c = false; for (let i = 0, j = 3; i < 4; j = i++) { const X = p[1 + i * 2], Y = p[2 + i * 2], U = p[1 + j * 2], V = p[2 + j * 2]; if ((Y > y) !== (V > y) && x < (U - X) * (y - Y) / (V - Y) + X) c = !c; } return c; }); };
    pan.addEventListener('pointerdown', (e) => { if (!on || flying || e.button > 0 || el.classList.contains('near') || el.classList.contains('done')) return; id = e.pointerId; x0 = lx = e.clientX; a0 = ang; lt = e.timeStamp; v = 0; moved = false; });
    addEventListener('pointermove', (e) => {
      if (e.pointerId !== id) { if (on && !flying && e.pointerType === 'mouse' && pan.contains(e.target) && !e.target.closest('button')) { const h = at(e); if (h !== hit) { hit = h; pan.style.cursor = h ? 'pointer' : ''; api.over && api.over(h ? h.id : null); } if (!h) people.hit(...spot(e)); } return; }
      if (!moved) { if (Math.abs(e.clientX - x0) < 6 || !ring.ready) return; moved = held = true; if (cut) cut(); a0 = ang; x0 = e.clientX; el.classList.add('held'); api.used && api.used(); try { pan.setPointerCapture(id); } catch (x) { /* gone */ } }
      const dt = Math.max(1, e.timeStamp - lt); v = v * 0.7 + (lx - e.clientX) / dt * 0.3; lx = e.clientX; lt = e.timeStamp; nudge = 0; to = a0 + (x0 - e.clientX) * gain(); go();
    });
    const up = (e) => { if (e.pointerId !== id) return; id = null; held = false; el.classList.remove('held'); if (!moved) { if (e.type === 'pointerup' && !e.target.closest('button')) { const h = at(e); if (h && api.pick) api.pick(h.id); else if (!h) people.hit(...spot(e)); } return; }
      if (e.timeStamp - lt > 90) v = 0; to = Math.round(to + Math.max(-4, Math.min(4, v)) * 260 * gain()); const s = Math.round(to / 360) * 360; if (Math.abs(to - s) < 16) to = s; go(); };
    addEventListener('pointerup', up); addEventListener('pointercancel', up); pan.addEventListener('click', (e) => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true); pan.addEventListener('dragstart', (e) => e.preventDefault());
    const by = (d) => { if (!on || flying || el.classList.contains('near') || el.classList.contains('done')) return; api.used && api.used(); const g = (glide ? glide.b : to) + d, s = Math.round(g / 360) * 360; nudge = 0; api.round(Math.abs(g - s) < 30 ? s : g, 900 + Math.abs(d) * 5); };
    $('goleft').onclick = () => by(-120); $('goright').onclick = () => by(120);
    addEventListener('keydown', (e) => { if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && on && !document.querySelector('#sheet.on,#real.on,#in.on') && !/INPUT|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); by(e.key === 'ArrowLeft' ? -60 : 60); } });
  }
  function set(side2) { face = side2; el.dataset.face = side2; paint(); }
  function paint() { // what is lit and can be pressed on the side we look at
    const [list] = last, yes = (id) => list.some((h) => h.id === id); document.querySelectorAll('#wins i').forEach((w) => w.classList.toggle('lit', w.dataset.side === face && yes(w.dataset.win)));
    pins.slice(homes.length).forEach((p) => { const ok = p.dataset.side === face && (!p.dataset.home || yes(p.dataset.home)); p.classList.toggle('shut', !ok); p.tabIndex = ok ? 0 : -1; }); el.classList.toggle('behind', face === 'front' && list.some((h) => h.back)); place(face === 'front' ? 0 : face === 'back' ? 360 : shown);
  }
  addEventListener('pointermove', (e) => { if (on && !calm && !held && e.pointerType === 'mouse') { el.style.setProperty('--mx', (0.5 - e.clientX / innerWidth) * 14 + 'px'); el.style.setProperty('--my', (0.5 - e.clientY / innerHeight) * 8 + 'px'); } });
  set('front'); setTimeout(() => { el.classList.add('warm'); way.first(0).then(() => setTimeout(() => ring.first(0), phone ? 6000 : 1500)); }, 1200); // ready before the visitor presses
  return api;
})();
