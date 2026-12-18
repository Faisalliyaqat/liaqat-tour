// Plays a row of pictures (one small film file) exactly picture by picture, forwards, backwards and at any speed, so that a finger can turn the building.
// The file is plain H.264, cut into pieces of 6 pictures; AROUND in around.js says how long each picture is. Needs the browser's own VideoDecoder.
const Film = (url, sizes, w, h, round) => {
  const G = 6, N = sizes.length, off = [0], pieces = Math.ceil(N / G), cache = new Map(), wait = []; sizes.forEach((s, i) => off.push(off[i] + s));
  let data = null, loading = null, dec = null, busy = false, want = 0, dir = 1, left = 0, dead = false;
  const start = () => { dec = new VideoDecoder({ output: (f) => { const i = f.timestamp / 1000; left++; createImageBitmap(f).then((b) => { if (cache.has(i)) b.close(); else cache.set(i, b); }).catch(() => {}).finally(() => { f.close(); left--; }); }, error: () => { dec = null; } }); dec.configure({ codec: 'avc1.640028', codedWidth: w, codedHeight: h, optimizeForLatency: true }); };
  const far = (p, q) => { const d = Math.abs(p - q); return round ? Math.min(d, pieces - d) : d; }, has = (p) => { for (let i = p * G; i < Math.min(N, p * G + G); i++) if (!cache.has(i)) return false; return true; };
  async function pump() { // always the piece we look at first, then the next ones in the same direction
    if (busy || !data) return; busy = true;
    try {
      for (;;) {
        const p0 = Math.floor(want / G), list = [0, dir, 2 * dir, 3 * dir, -dir].map((k) => (round ? (p0 + k + pieces) % pieces : p0 + k)).filter((p) => p >= 0 && p < pieces), p = list.find((q) => !has(q)); if (p === undefined) break;
        if (!dec || dec.state !== 'configured') start();
        for (let i = p * G; i < Math.min(N, p * G + G); i++) dec.decode(new EncodedVideoChunk({ type: i % G ? 'delta' : 'key', timestamp: i * 1000, data: data.subarray(off[i], off[i + 1]) }));
        await dec.flush(); while (left) await new Promise((r) => setTimeout(r, 1));
        const now = Math.floor(want / G); cache.forEach((b, i) => { if (far(Math.floor(i / G), now) > 4) { b.close(); cache.delete(i); } });
        wait.splice(0).forEach((f) => f());
      }
    } catch (e) { dec = null; dead = true; } busy = false;
  }
  return {
    n: N, get ready() { return !!data && !dead; }, get bad() { return dead; },
    load() { return (loading = loading || (window.VideoDecoder ? fetch(url).then((r) => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then((b) => { data = new Uint8Array(b); return true; }) : Promise.reject()).catch(() => { dead = true; return false; })); },
    async first(i) { want = i; if (!(await this.load())) return false; pump(); for (let k = 0; k < 100 && !cache.has(i) && !dead; k++) await new Promise((r) => setTimeout(r, 20)); return cache.has(i); }, // ready to show this picture
    get(i, d) { want = i; if (d) dir = d > 0 ? 1 : -1; pump(); if (cache.has(i)) return cache.get(i); for (let k = 1; k < 16; k++) for (const s of [-dir, dir]) { const j = round ? (i + s * k + N) % N : i + s * k; if (cache.has(j)) return cache.get(j); } return null; },
    free() { cache.forEach((b) => b.close()); cache.clear(); },
  };
};
