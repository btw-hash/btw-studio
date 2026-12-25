// The sounds of the bench: real recordings only, quiet and few. Same calls as before: sounds(ac) -> { tick, tap, bar, BAR, play }.
// Optional: tap's third argument (the part's name) and wind(t), see film.patch.
export const MUSIC = true;     // false takes the music and its button out
export const TRACK = 'piano';
export const WATCH = 'tick1';  // 'tick1' | 'tick2': which real watch is running

// only the parts that matter are heard; [what the part is called, the recording, its share of loudness, seconds it may follow another]
const HEARD = [
  [/^Case/, 'case', 1, 0.3], [/^Strap/, 'strap', 1, 0.3], [/^Crown$/, 'crown', 1, 0.3], [/stem/i, 'pull', 1, 0.4], [/screw|fastener/i, 'screw', 1, 0.9],
  [/plate|bridge|^Crystal/i, 'touch', 1, 0.7], [/^Dial|^Register/, 'touch', 0.7, 0.8], [/^Balance and|wheel|^Barrel$/i, 'wheel', 1, 0.7], [/hand$/, 'wheel', 0.7, 0.9],
];
const rule = (name, big) => { if (!name) return big > 0.6 ? ['', 'touch', 0.8, 0.9] : ['', 'wheel', 0.8, 1.1]; return HEARD.find(([r]) => r.test(name)); };
const bytes = (s) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u.buffer; };
const FILES = { piano: () => import('./sound/music-piano.js?v=ffdc8c81') };

export function sounds(ac, first = TRACK) {
  const G = (v, to) => { const g = ac.createGain(); g.gain.value = v; if (to) g.connect(to); return g; };
  const lim = ac.createDynamicsCompressor(); lim.threshold.value = -6; lim.ratio.value = 8; lim.attack.value = 0.002; lim.release.value = 0.12; lim.connect(ac.destination);
  const music = G(0.0001, lim), small = G(1, lim), room = ac.createConvolver();
  { // a small quiet room, hardly there
    const n = Math.round(ac.sampleRate * 0.22), r = ac.createBuffer(2, n, ac.sampleRate); let s = 11;
    for (let c = 0; c < 2; c++) { const d = r.getChannelData(c); let y = 0; for (let i = 0; i < n; i++) { s = (s * 16807) % 2147483647; y += (s / 1073741823.5 - 1 - y) * 0.5; d[i] = y * Math.exp(-7 * i / n) * Math.min(1, i / 400); } }
    room.buffer = r; small.connect(G(0.1)).connect(room); room.connect(lim);
  }
  let strip = null, MAP = null, track = first, watch = WATCH, src = null, on = false, beat = 0, last = -9, rest = 0, windTo = -9; const tunes = {}, was = {};
  const ready = import('./sound/bench.js?v=ffdc8c81').then(async (m) => { MAP = m.MAP; strip = await ac.decodeAudioData(bytes(m.default)); });
  function hit(kind, t, g = 1, pan = 0, take = -1) { // one take as it was recorded: no change of pitch, never the same one twice in a row
    if (!strip) return null; const l = MAP[kind]; let i = take; if (i < 0) { i = Math.floor(Math.random() * l.length); if (l.length > 1 && i === was[kind]) i = (i + 1) % l.length; } was[kind] = i;
    const [at, len, v] = l[i], s = ac.createBufferSource(), q = G(v * g * (0.88 + Math.random() * 0.24)); s.buffer = strip; s.connect(q);
    if (pan && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = pan; q.connect(p).connect(small); } else q.connect(small); s.start(t, at, len); return { s, q, len };
  }
  const load = (k) => tunes[k] || (tunes[k] = FILES[k]().then(async (m) => ({ buf: await ac.decodeAudioData(bytes(m.default)), loop: m.LOOP })));
  async function start(t) {
    if (src && src.k === track) return; const k = track, me = src = { k }, d = await load(k); if (src !== me) return;
    const s = ac.createBufferSource(), q = G(0, music), n = Math.max(ac.currentTime, t); s.buffer = d.buf; s.loop = true; [s.loopStart, s.loopEnd] = d.loop; s.connect(q); q.gain.setValueAtTime(0, n); q.gain.linearRampToValueAtTime(1, n + 1.5); s.start(n, d.loop[0]); me.s = s; me.q = q;
  }
  const drop = (m) => { if (!m || !m.s) return; const n = ac.currentTime; m.q.gain.cancelScheduledValues(n); m.q.gain.setValueAtTime(m.q.gain.value, n); m.q.gain.linearRampToValueAtTime(0, n + 1); m.s.stop(n + 1.05); };
  return {
    ready,
    // one swing there and back: two neighbouring beats of a real watch, in the order they were recorded
    tick(t) { const n = MAP ? MAP[watch].length : 2; hit(watch, t, 0.6, 0, beat % n); hit(watch, t + 0.2, 0.6, 0, (beat + 1) % n); beat += 2; },
    tap(t, big, name) { const r = rule(name, big); if (!r || t - last < r[3] + rest) return; last = t; rest = Math.random() * 0.45; hit(r[1], t, r[2], Math.random() * 0.24 - 0.12); },
    turn() {},
    wind(t) { if (t < windTo) return; const h = hit('wind', t); if (h) windTo = t + h.len + 0.12 + Math.random() * 0.25; },
    play(t, v) { on = !!v; if (on) start(t); const g = music.gain; g.cancelScheduledValues(t); g.setValueAtTime(Math.max(0.0001, g.value), t); g.exponentialRampToValueAtTime(on ? 0.3 : 0.0001, t + (on ? 3 : 1)); },
    bar(t) { if (on) start(t); }, BAR: 9.6,
    // for the listening page
    hit, load, track(k) { if (k === track) return; drop(src); src = null; track = k; if (on) start(ac.currentTime); }, watch(k) { watch = k; },
  };
}
