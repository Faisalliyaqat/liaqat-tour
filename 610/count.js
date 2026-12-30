// Counts people, not openings: each phone or computer is counted once and remembers it (no name, no personal detail is kept).
// On the PC copy, or with ?test in the address, a separate test number is used.
(() => {
  const test = !/github\.io$/.test(location.hostname) || /[?&]test\b/.test(location.search), key = test ? 'lar610-test' : 'lar610-people', mark = 'counted-' + key;
  const go = async () => {
    let s; try { s = localStorage; if (s.getItem(mark)) return; s.setItem(mark, '1'); } catch (e) { return; }   // no memory: do not count, or every opening would add one
    try { const r = await fetch('https://abacus.jasoncameron.dev/hit/liaqat-lar-tour/' + key, { cache: 'no-store', referrerPolicy: 'no-referrer' }); if (!r.ok) throw 0; } catch (e) { s.removeItem(mark); }   // no answer: try again next time
  };
  addEventListener('load', () => setTimeout(go, 3000));
})();
