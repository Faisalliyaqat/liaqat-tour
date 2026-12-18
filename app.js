// What the visitor sees and presses: the map, then an area with its places, then a place. The 3D map answers through World (world.js).
{
  const $ = (id) => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ONLY609 = location.search === '?609' || /\/609(\.html)?$/.test(location.pathname);
  const KINDS = { all: 'All', apartment: 'Apartments', villa: 'Villas', shop: 'Shops' };
  const WORD = { living: 'Living room', living3: 'Living room', kitchen: 'Kitchen', bedroom: 'Bedroom', bedroom2: 'Bedroom', balcony: 'Balcony', dining: 'Dining', pool: 'Pool', gym: 'Gym', 'empty-living': 'Living room, empty', 'empty-living2': 'Living room, empty', 'empty-room': 'Bedroom, empty', 'empty-kitchen': 'Kitchen, empty', lobby: 'Reception', 'lar-pool': 'Roof pool, computer picture' };
  const STREET = 'Al Mouj Street', inStreet = () => S.area === STREET;
  const REAL = [['lar-close', 'The front at night. Realistic picture made by computer.'], ['lar-pool', 'The roof pool. Realistic picture made by computer.'], ['real-courtyard', 'The courtyard. Real photo.'], ['real-bridge', 'Under the bridge, at the entrance. Real photo.']];
  const days = [1, 2, 3, 4, 5].map((n) => { const d = new Date(); d.setDate(d.getDate() + n); return d; }), times = ['10 am', '1 pm', '5 pm'];
  let S, step = '', busy = false, resetting = false, tags = [];
  const fresh = () => ({ kind: 'all', beds: 0, furn: 'all', area: '', home: null, day: -1, time: -1 });
  const wait = (ms) => new Promise((r) => setTimeout(r, calm ? 0 : ms));
  const fits = (h, q = S) => (q.kind === 'all' || h.kind === q.kind) && (!q.beds || h.beds === q.beds) && (q.furn === 'all' || h.furn === (q.furn === 'yes'));
  const homes = (area) => HOMES.filter((h) => (!area || h.area === area) && fits(h));
  const FURN = { all: 'Both', yes: 'Furnished', no: 'Unfurnished' };
  const count = (n) => (n ? n + (n > 1 ? ' places' : ' place') : 'None now');

  function say(t, sub, areas) {
    const q = $('q'); q.setAttribute('aria-label', t); q.innerHTML = t.split(' ').map((w, i) => `<span aria-hidden="true"><i style="animation-delay:${i * 70 + 150}ms">${w}</i></span>`).join(' ');
    const p = $('sub'), n = p.cloneNode(); n.textContent = sub; p.replaceWith(n); $('say').classList.remove('gone');
    $('areas').innerHTML = areas ? `<button data-step="map" aria-label="${S.area} is chosen. Press to change the area"><b>${S.area}</b><small>Change</small></button>` : ''; // only the chosen area, at the side
  }
  const fit = () => { Street.layout($('say').getBoundingClientRect().bottom, $('dock').getBoundingClientRect().top); return World && World.pad($('say').getBoundingClientRect().bottom + 10, innerHeight - $('dock').getBoundingClientRect().top + 6); };
  function body(html, cls = '') { const b = $('body'); b.className = cls; b.innerHTML = html; b.scrollLeft = 0; void b.offsetWidth; b.classList.add('in'); [...b.children].forEach((c, i) => c.style.setProperty('--i', i)); fit(); }
  function chips(show) { // what to rent, and under it the bedrooms that we really have
    $('kinds').innerHTML = show ? Object.entries(KINDS).map(([k, w]) => `<button data-kind="${k}" aria-pressed="${k === S.kind}">${w}</button>`).join('') : '';
    const have = [...new Set(HOMES.filter((h) => h.kind === S.kind && h.beds && (step !== 'area' || h.area === S.area)).map((h) => h.beds).concat(S.beds || []))].sort();
    const left = (o) => HOMES.some((h) => (step !== 'area' || h.area === S.area) && fits(h, Object.assign({}, S, o))), pill = (attr, v, w, on, label, ok) => `<button data-${attr}="${v}" aria-label="${label}" aria-pressed="${on}"${ok ? '' : ' class="none-left"'}>${w}</button>`;
    $('beds').innerHTML = show && have.length ? '<div><span>Bedrooms</span>' + [0, ...have].map((n) => pill('beds', n, n || 'Any', n === S.beds, n ? n + (n > 1 ? ' bedrooms' : ' bedroom') : 'Any number of bedrooms', left({ beds: n }))).join('') + '</div><div>' + Object.entries(FURN).map(([k, w]) => pill('furn', k, w, k === S.furn, k === 'all' ? 'Furnished and unfurnished' : w, left({ furn: k }))).join('') + '</div>' : '';
    const key = show && have.length ? S.kind : ''; if (key && key !== $('beds').dataset.k) { $('beds').classList.remove('in'); void $('beds').offsetWidth; $('beds').classList.add('in'); } $('beds').dataset.k = key;
  }
  const cards = () => { const l = homes(S.area).sort((a, b) => !!b.inside - !!a.inside); body(l.length ? l.map((h) => inStreet() ? `<button class="card" data-home="${h.id}"><span><b>${h.inside ? h.rent : h.name.replace(/^\w+ bedrooms?/, h.beds + ' bed').replace(' on the ', ', ')}</b><small>${h.inside ? h.price + ', see in 3D' : h.rent}${h.inside ? '' : h.beds ? (h.furn ? ', furnished' : ', unfurnished') : ''}</small></span></button>` : `<button class="card" data-home="${h.id}"><img src="${h.pics[0]}.jpg" alt=""><span><b>${h.name}</b><small>${h.beds ? h.beds + ' bed, ' : ''}${h.size}<br>${h.beds ? (h.furn ? 'Furnished' : 'Unfurnished') + '<br>' : ''}${h.rent} a month</small></span></button>`).join('') : `<p class="none">No ${S.furn === 'all' ? '' : FURN[S.furn].toLowerCase() + ' '}${KINDS[S.kind].toLowerCase()}${S.beds ? ` with ${S.beds} bedroom${S.beds > 1 ? 's' : ''}` : ''} in ${S.area} now.</p><button class="go" data-kind="all">Show everything here</button>`, 'cards'); };

  function labels(list) { // the small signs that stand on the map
    $('tags').innerHTML = ''; tags = []; if (!World || !list) return;
    list.forEach((it) => {
      const b = document.createElement('button'), h = HOMES.find((x) => x.id === it.id), a = document.createElement('b'), c = document.createElement('small'); a.textContent = h ? h.rent : it.id; b.append(a);
      if (!h) { c.textContent = count(homes(it.id).length); b.append(c); } if (h) b.setAttribute('aria-label', `${h.name}, ${h.rent} a month`);
      b.style.opacity = 0; b.onclick = () => press(it.id); b.onmouseenter = b.onfocus = () => hover(it.id); b.onmouseleave = b.onblur = () => hover(null); $('tags').append(b); tags.push({ it, b, c, h });
    });
  }
  function hover(id) { if (busy) return; Street.heat(id); World && World.heat(id); tags.forEach((t) => t.b.classList.toggle('hot', t.it.id === id)); document.querySelectorAll('.card').forEach((c) => c.classList.toggle('hot', c.dataset.home === id)); }
  function filter(k, beds = 0, furn = 'all') { // everything else folds into the ground
    const had = document.activeElement && document.activeElement.closest && document.activeElement.closest('#kinds,#beds'); const at = had && had.id === 'beds' ? (document.activeElement.dataset.furn ? 'furn' : 'beds') : 'kind'; S.kind = k; S.beds = beds; S.furn = furn; chips(true); if (had) { const f = had.querySelector(`[data-${at}][aria-pressed=true]`); if (f) f.focus({ preventScroll: true }); }
    World && World.filter(k, beds, furn); Street.mark(homes(STREET), k !== 'all'); fit(); if (step === 'map') tags.forEach((t) => { const n = homes(t.it.id).length; t.c.textContent = count(n); t.b.classList.toggle('dim', !n); }); if (step === 'area') cards();
  }

  async function go(to) {
    step = to; clearTimeout(turn); $('real').classList.remove('on'); const down = to === 'area' && inStreet() && !Street.on, up = to === 'map' && Street.on && !calm, cls = document.body.classList, night = to === 'key' || (to === 'area' && inStreet());
    if (up) { clearTimeout(rest); if (World) { World.paused = false; World.map(true); } if (Street.face !== 'front') await Street.turn('front'); } // the same way back up
    if (down || up) cls.add('quiet'); else cls.toggle('night', night); document.body.dataset.step = to; if (to === 'area') $('opts').append($('kinds'), $('beds')); else $('dock').prepend($('kinds'), $('beds')); document.body.classList.toggle('street', to === 'area' && inStreet()); $('back').hidden = to === 'map'; $('back').textContent = to === 'area' ? 'Map' : 'Back';
    World && World.heat(null); clearTimeout(rest); if (!up && (to === 'map' || !inStreet())) { Street.hide(); if (World) World.paused = false; }
    $('note').textContent = to !== 'map' && inStreet() ? 'Mock-up: computer picture of the building, sample homes and rents.' : 'Mock-up: sample homes and rents, map not to scale.';
    if (to === 'map') { World && World.filter(S.kind, S.beds, S.furn); World && World.map(up); chips(true); say('Choose your area', 'Press a place on the map to see its homes and shops.'); if (!up) labels(World && World.tagsFor()); filter(S.kind, S.beds, S.furn); body(World ? '' : Object.keys(AREAS).map((a) => `<button class="go" data-area="${a}">${a}</button>`).join('')); }
    if (to === 'area') { World && World.filter(S.kind, S.beds, S.furn); if (!inStreet()) World && World.area(S.area); chips(true); say(S.area, AREAS[S.area].note, true); labels(inStreet() ? null : World && World.tagsFor(S.area)); cards(); if (inStreet()) { filter(S.kind, S.beds, S.furn); fit(); if (down) { if (World) { World.paused = false; World.dusk(true); } await Street.flight(false, (t) => { if (t > 0.26) cls.add('night'); if (t > 0.5) cls.remove('quiet'); }); cls.remove('quiet'); } else Street.show(); rest = setTimeout(() => { if (World) World.paused = true; if (innerWidth > 760) setTimeout(() => { if (step === 'area' && inStreet() && !busy) Inside.load().catch(() => {}); }, 6500); }, 1500); } }
    if (up) { fit(); let lit = false; await Street.flight(true, (t) => { if (t > 0.3 && !lit) { lit = true; World && World.dusk(false); } if (t > 0.62) cls.remove('night'); if (t > 0.72) cls.remove('quiet'); }); cls.remove('quiet', 'night'); labels(World && World.tagsFor()); filter(S.kind, S.beds, S.furn); }
    if (to === 'key') {
      labels(); chips(false); if (inStreet()) { Street.show(); Street.done(S.home); } else World && World.key(S.home.id); say(`Viewing on ${days[S.day].toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })} at ${times[S.time]}`, `${S.home.name}, ${S.home.area}. Your message is ready: press the green button to send it to our sales team.`);
      body(`<a class="go wa" target="_blank" rel="noopener" href="${askLink(S.home, days[S.day].toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) + ' at ' + times[S.time])}">Send on WhatsApp</a><button class="go" data-step="map">Back to the map</button>`);
    }
    $('q').focus({ preventScroll: true }); await wait(600); busy = false;
  }
  async function leave() { busy = true; $('say').classList.add('gone'); $('body').classList.add('out'); tags.forEach((t) => { t.gone = true; t.b.style.opacity = 0; }); await wait(240); }
  async function press(id) {
    if (busy) return; const h = HOMES.find((x) => x.id === id), card = [...document.querySelectorAll('.card')].find((c) => c.dataset.home === id);
    if (!h) { S.area = id; await leave(); return go('area'); }
    if (card) card.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', inline: 'center', block: 'nearest' }); open(h, card);
  }
  async function jump(to) { if (busy && to !== 'reset') return; Street.stop(); for (let i = 0; busy && i < 75; i++) await wait(100); if (to === 'reset') { S = fresh(); to = 'map'; } $('real').classList.remove('on'); await leave(); go(to); }

  // ---- the model opens onto the real building
  let turn = 0, rest = 0;
  function shot(n) {
    document.querySelectorAll('#shots img').forEach((x, k) => x.classList.toggle('on', k === n)); document.querySelectorAll('#views button').forEach((x, k) => x.setAttribute('aria-pressed', k === n));
    $('rcap').textContent = REAL[n][1]; clearTimeout(turn); if (!calm) turn = setTimeout(() => step === 'real' && shot((n + 1) % REAL.length), 6000);
  }
  async function real() {
    busy = true; const r = $('about').getBoundingClientRect(); $('say').classList.add('gone'); step = 'real';
    $('real').style.setProperty('--x', r.left + r.width / 2 + 'px'); $('real').style.setProperty('--y', r.bottom + 'px'); $('real').classList.add('on'); $('back').textContent = 'Back'; shot(0); $('rname').focus({ preventScroll: true }); await wait(1100); busy = false;
  }

  // ---- inside a place
  function grow(from, to, src, round) { // the small photo becomes the big one (and back)
    const z = $('zoom'); if (calm) return Promise.resolve(); z.src = src; z.style.display = 'block';
    const f = (r, rad) => ({ left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', borderRadius: rad });
    return z.animate([f(from, round[0]), f(to, round[1])], { duration: 750, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' }).finished.then(() => { setTimeout(() => { z.style.display = 'none'; z.getAnimations().forEach((a) => a.cancel()); }, 60); });
  }
  let opener = null;
  const hover2 = (id) => document.querySelectorAll('.card').forEach((c) => c.classList.toggle('hot', c.dataset.home === id));
  async function open(h, card) {
    if (document.documentElement.classList.contains('priv')) { parent.postMessage({ web: h.no ? 'apt-' + h.no : 'inside' }, '*'); return; }
    if (busy) return; busy = true; S.home = h; opener = card; S.day = S.time = -1; const was = false; clearTimeout(turn); if (h.win) { const side = h.back ? 'back' : 'front'; if (Street.face !== side) { hover2(h.id); if (!(await Street.turn(side))) { busy = false; return; } await wait(120); } Street.focus(h.id); await wait(850); } else if (World) { World.heat(h.id); World.focus(h.id); tags.forEach((t) => { t.gone = true; t.b.style.opacity = 0; }); await wait(650); }
    if (h.inside) { seen(true); busy = false; return Inside.open(); }
    $('pic').innerHTML = `<img src="${h.pics[0]}.jpg" alt="${WORD[h.pics[0]]}"><div id="thumbs">${h.pics.map((n, k) => `<button data-pic="${n}" aria-label="${WORD[n]}" aria-pressed="${!k}"><img src="${n}.jpg" alt=""></button>`).join('')}</div>`;
    $('info').innerHTML = `<h2 id="pname" tabindex="-1">${h.name}</h2><p>${h.beds ? h.beds + (h.beds > 1 ? ' bedrooms, ' : ' bedroom, ') : ''}${h.size}, ${h.beds ? (h.furn ? 'furnished, ' : 'unfurnished, ') : ''}${h.area}</p><p class="rent">${h.rent} a month</p><p>Choose a day to see it</p><div class="row">${days.map((d, n) => `<button class="chip" data-day="${n}" aria-pressed="false">${d.toLocaleDateString('en-GB', { weekday: 'short' })}<br><b>${d.getDate()}</b></button>`).join('')}</div><div class="row">${times.map((t, n) => `<button class="chip" data-time="${n}" aria-pressed="false">${t}</button>`).join('')}</div><button class="go" id="book" disabled>Book this viewing</button>`;
    [...$('info').children].forEach((c, n) => c.style.setProperty('--i', n));
    const win = h.win && document.querySelector(`[data-win="${h.id}"]`), img = win || (card && card.querySelector('img')), r = was || !img ? $('real').getBoundingClientRect() : img.getBoundingClientRect(), t = $('pic').getBoundingClientRect();
    const g = grow(r, t, h.pics[0] + '.jpg', [was ? '0px' : '14px', '0px']); setTimeout(() => $('sheet').classList.add('on'), calm ? 0 : 380); await g; $('real').classList.remove('on'); document.body.classList.remove('night'); $('pname').focus({ preventScroll: true }); step = 'area'; busy = false;
  }
  async function shut(then) {
    if (busy) return; busy = true; const win = S.home.win && document.querySelector(`[data-win="${S.home.id}"]`), img = win || (opener && opener.querySelector('img')), pic = $('pic').querySelector(':scope>img:last-of-type'); $('sheet').classList.remove('on');
    if (then) { await leave(); return go('key'); }
    $('body').classList.remove('out'); World && World.heat(null); document.body.classList.toggle('night', inStreet()); if (!inStreet()) World && World.area(S.area); $('say').classList.remove('gone'); $('back').textContent = 'Map'; labels(inStreet() ? null : World && World.tagsFor(S.area));
    if (img) { await grow($('pic').getBoundingClientRect(), img.getBoundingClientRect(), pic ? pic.src : img.src, ['0px', '14px']); Street.unfocus(); const f = win ? document.querySelector(`#pins [data-home="${S.home.id}"]`) : opener; if (f) f.focus({ preventScroll: true }); } busy = false;
  }

  document.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (ONLY609 && (b.id === 'inback' || b.id === 'inreset')) { if (b.id === 'inreset') location.reload(); return; }
    if (b.id === 'inback' || b.id === 'inreset') { const all = b.id === 'inreset'; Inside.close(); Street.unfocus(); if (all) { seen(false); $('reset').click(); } return; } if (b.closest('#in')) return; if (b.id === 'reset') { seen(false); turned(false); }
    if (b.id === 'flip') { if (busy) return; busy = true; Street.turn('front').then(() => { busy = false; }); return; } if (b.id === 'about') return busy || real(); if (b.id === 'inside') return jump('area'); if (d.view) return shot(+d.view); if (d.kind) return busy || filter(d.kind); if (d.beds) return busy || filter(S.kind, +d.beds, S.furn); if (d.furn) return busy || filter(S.kind, S.beds, d.furn); if (d.step) return jump(d.step); if (d.area) return d.area === S.area && step === 'area' ? 0 : press(d.area); if (d.home) return press(d.home);
    if (d.pic) { const n = new Image(); n.src = d.pic + '.jpg'; n.alt = WORD[d.pic]; n.className = 'new'; const old = [...$('pic').querySelectorAll(':scope>img')]; $('thumbs').before(n); setTimeout(() => old.forEach((o) => o.remove()), 1000); document.querySelectorAll('#thumbs button').forEach((x) => x.setAttribute('aria-pressed', x === b)); return; }
    for (const k of ['day', 'time']) if (d[k]) { S[k] = +d[k]; document.querySelectorAll(`[data-${k}]`).forEach((x) => x.setAttribute('aria-pressed', x === b)); $('book').disabled = S.day < 0 || S.time < 0; }
    if (b.id === 'book') shut(true); if (b.id === 'shut') shut(); if (b.id === 'back') jump(step === 'area' ? 'map' : 'area'); if (b.id === 'reset') { if (!resetting) { resetting = true; $('sheet').classList.remove('on'); jump('reset').then(() => { resetting = false; }); } }
  });
  function seen(v) { document.body.classList.toggle('seen609', v); try { v ? localStorage.setItem('seen609', 1) : localStorage.removeItem('seen609'); } catch (e) { /* private window */ } } // the NEW tag goes after the first press
  const turned = (v) => { document.body.classList.toggle('seenturn', v); try { v ? localStorage.setItem('seenturn', 1) : localStorage.removeItem('seenturn'); } catch (e) { /* private window */ } };
  Street.used = () => turned(true); Street.pick = press; Street.over = (id) => hover(id); try { turned(!!localStorage.getItem('seenturn')); } catch (e) { /* private window */ }
  try { document.body.classList.toggle('seen609', !!localStorage.getItem('seen609')); } catch (e) { /* private window */ }
  $('home').onclick = (e) => { e.preventDefault(); jump('reset'); };
  addEventListener('keydown', (e) => { if (!$('sheet').classList.contains('on')) return; if (e.key === 'Escape') shut(); if (e.key === 'Tab') { const f = [...$('sheet').querySelectorAll('button:not(:disabled)')], i = f.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } } });
  const over = (e) => { const c = e.target.closest && e.target.closest('.card'); if (step === 'area' && c && !$('sheet').classList.contains('on')) hover(c.dataset.home); const p = e.target.closest && e.target.closest('#pins [data-home]'); if (p) hover(p.dataset.home); };
  document.addEventListener('pointerover', over); document.addEventListener('focusin', over); addEventListener('resize', fit);

  $('shots').innerHTML = REAL.map((r) => `<img src="${r[0]}.jpg" alt="${r[1]}">`).join('');
  $('views').innerHTML = REAL.map((r, n) => `<button data-view="${n}" aria-label="${r[1]}"><img src="${r[0]}.jpg" alt=""></button>`).join('');
  const warm609 = () => { const w = window.requestIdleCallback || ((f) => setTimeout(f, 1)); setTimeout(() => w(() => Inside.load().catch(() => {}), { timeout: 4000 }), 2500); }; // 609 is made ready behind the map, so its 3D opens at once
  // the link sent to tenants (Faisal, 18 Dec 2026): 609.html (or ?609) opens straight inside apartment 609 and stays there: no map, no building, no Back
  if (ONLY609) { document.documentElement.classList.add('only609'); document.title = 'Apartment 609 · Liaqat Residences'; }
  const LARLINK = location.hash === '#lar'; // #lar: open straight on our building (used by the properties map)
  if (LARLINK && parent !== window) { const b = document.createElement('button'); b.id = 'tomap'; b.type = 'button'; b.textContent = '← Back to the map'; b.onclick = () => parent.postMessage('web-back', '*'); document.body.append(b); }
  // inside the private properties map: only the building as on the website, no sales parts (areas, filters, prices, Book a viewing); "Go inside" opens the map's own inside view
  if (LARLINK && parent !== window) { document.documentElement.classList.add('priv'); const g = document.createElement('button'); g.id = 'toin'; g.type = 'button'; g.textContent = 'Go inside'; g.onclick = () => parent.postMessage({ web: 'inside' }, '*'); document.body.append(g); }
  // Phone view / Desktop view (Faisal, 18 Dec 2026): one press shows the same place on a phone screen, and back. #street = the building, #609-N = inside 609 in room N
  const IN609 = /^#609(-(\d+))?$/.exec(location.hash), here = () => { if ($('in').classList.contains('on')) { const b = document.querySelector('#inrooms [aria-pressed="true"]'); return '#609' + (b ? '-' + b.dataset.in : ''); } return inStreet() ? '#street' : ''; };
  if (parent === window) { const pv = document.createElement('button'); pv.id = 'phonev'; pv.type = 'button'; pv.textContent = 'Phone view'; pv.onclick = () => { location.href = 'phone.html' + here(); }; document.body.append(pv); }
  else if (!LARLINK) { addEventListener('message', (e) => { if (e.data === 'where') e.source.postMessage({ here: here() }, '*'); }); }
  const go609 = () => { const b = [...document.querySelectorAll('#pins button')].find((x) => /609/.test(x.getAttribute('aria-label') || '')); if (!b) return setTimeout(go609, 400); b.click(); if (IN609[2] != null) { const t = () => { const r = document.querySelector(`#inrooms [data-in="${IN609[2]}"]`); if (r && $('in').classList.contains('open')) setTimeout(() => r.click(), 9500); else setTimeout(t, 400); }; t(); } };
  const open0 = () => setTimeout(() => { $('wait').classList.add('off'); go('map'); warm609(); if (LARLINK || IN609 || location.hash === '#street') setTimeout(() => press('Al Mouj Street'), 900); if (IN609) setTimeout(go609, 4200); }, calm ? 0 : Math.max(0, 3200 - performance.now())); // long enough to see the logo shine once
  S = fresh();
  if (ONLY609) { $('wait').classList.add('off'); if (World) { World.paused = true; World.ready = () => {}; } Inside.open(); } else
  if (World) {
    World.hover = hover; World.press = press; World.ready = open0;
    World.tick = () => tags.forEach(({ it, b, gone }) => { if (gone) return; const [x, y] = World.pin(it), w = b.offsetWidth / 2 + 8; b.style.opacity = it.pop > 0.7 ? '' : 0; b.style.pointerEvents = it.pop > 0.7 ? '' : 'none'; b.style.transform = `translate(${Math.max(w, Math.min(innerWidth - w, x))}px,${y}px) translate(-50%,-100%)`; });
  } else open0();
}
