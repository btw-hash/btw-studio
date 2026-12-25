// Every sound is made here, note by note: no samples, nothing borrowed. MUSIC = false takes the music and its button out.
export const MUSIC = true;
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
// four calm bars, low voices under two or three high ones, and the notes a small bell may pick from
const BAR = 9.6, SONG = [
  { bass: 38, pad: [50, 57, 60, 64], bell: [76, 81, 72, 79] },  // D minor 9
  { bass: 34, pad: [53, 57, 62, 65], bell: [74, 77, 81, 72] },  // B flat, major 7
  { bass: 41, pad: [53, 60, 64, 67], bell: [79, 72, 76, 84] },  // F, major 9
  { bass: 36, pad: [52, 55, 62, 67], bell: [74, 79, 71, 76] },  // C, with the ninth
];
const STEPS = [[0.6, 0], [3.0, 1], [4.2, 2], [7.2, 3]], STEPS2 = [[1.2, 1], [4.8, 0], [6.6, 2]];

export function sounds(ac) {
  const out = ac.createGain(), lim = ac.createDynamicsCompressor(), wet = ac.createConvolver(), noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
  lim.threshold.value = -14; lim.ratio.value = 4; lim.attack.value = 0.004; lim.release.value = 0.2; out.connect(lim).connect(ac.destination);
  { const d = noise.getChannelData(0); let s = 7; for (let i = 0; i < d.length; i++) { s = (s * 16807) % 2147483647; d[i] = s / 1073741823.5 - 1; } }
  { // a small wooden room: noise that dies away and loses its top
    const n = Math.round(ac.sampleRate * 2.6), r = ac.createBuffer(2, n, ac.sampleRate); let s = 11;
    for (let c = 0; c < 2; c++) { const d = r.getChannelData(c); let y = 0; for (let i = 0; i < n; i++) { const k = i / n; s = (s * 16807) % 2147483647; y += (s / 1073741823.5 - 1 - y) * (0.42 - 0.34 * k); d[i] = y * (1 - k) ** 2.6 * Math.min(1, i / 240); } }
    wet.buffer = r;
  }
  const room = ac.createGain(); room.gain.value = 0.9; wet.connect(room).connect(out);
  const bus = (g, send) => { const b = ac.createGain(), w = ac.createGain(); b.gain.value = g; w.gain.value = send; b.connect(out); b.connect(w).connect(wet); return b; };
  const ticks = bus(0.55, 0.1), taps = bus(0.6, 0.22), music = bus(0.0001, 0.55);
  // a rounded blow: it swells in a few thousandths of a second instead of snapping on
  const env = (t, a, g, l) => { const q = ac.createGain(); q.gain.setValueAtTime(0, t); q.gain.linearRampToValueAtTime(g, t + a); q.gain.setTargetAtTime(0, t + a, l); return q; };
  const hush = (t, f, q0, a, g, l, to, off) => { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), c = ac.createBiquadFilter(), q = env(t, a, g, l); s.buffer = noise; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q0; c.type = 'lowpass'; c.frequency.value = f * 1.7; s.connect(b).connect(c).connect(q).connect(to); s.start(t, off); s.stop(t + a + l * 7); };
  const tone = (t, f, a, g, l, to, type = 'sine') => { const s = ac.createOscillator(), q = env(t, a, g, l); s.type = type; s.frequency.value = f; s.connect(q).connect(to); s.start(t); s.stop(t + a + l * 7); };
  let k = 0, last = -9;
  return {
    // the watch: a soft tick and a slightly lower tock
    tick(t, tock) { const v = 1 + 0.12 * Math.sin(k++ * 2.4), o = (k * 0.137) % 0.8; hush(t, tock ? 1350 : 1620, 1.1, 0.004, 0.5 * v, 0.011, ticks, o); tone(t, tock ? 620 : 730, 0.004, 0.07 * v, 0.014, ticks); hush(t + 0.024, tock ? 980 : 1120, 1.2, 0.004, 0.16 * v, 0.012, ticks, o + 0.1); },
    // a part finds its seat: the larger, the lower
    tap(t, big) { if (t - last < 0.07) return; last = t; const f = 1900 - 1250 * big; hush(t, f, 0.9, 0.005, 0.34 + 0.2 * big, 0.016 + 0.016 * big, taps, (k++ * 0.171) % 0.8); tone(t, 420 - 235 * big, 0.005, 0.1 + 0.2 * big, 0.03 + 0.04 * big, taps); },
    // the music, from bar n, laid down ahead of time
    bar(t, n) {
      const c = SONG[n % 4], low = ac.createBiquadFilter(); low.type = 'lowpass'; low.Q.value = 0.3; low.frequency.setValueAtTime(420, t); low.frequency.linearRampToValueAtTime(860, t + BAR * 0.5); low.frequency.linearRampToValueAtTime(420, t + BAR + 3); low.connect(music);
      const hold = (m, g, type, cents) => { const s = ac.createOscillator(), q = ac.createGain(), p = ac.createStereoPanner ? ac.createStereoPanner() : ac.createGain(); s.type = type; s.frequency.value = hz(m); s.detune.value = cents; if (p.pan) p.pan.value = cents / 12; q.gain.setValueAtTime(0, t); q.gain.linearRampToValueAtTime(g, t + 3.2); q.gain.setValueAtTime(g, t + BAR - 0.6); q.gain.linearRampToValueAtTime(0, t + BAR + 3); s.connect(q).connect(p).connect(low); s.start(t); s.stop(t + BAR + 3.1); };
      hold(c.bass, 0.13, 'sine', 0); hold(c.bass + 12, 0.05, 'triangle', 0);
      for (const m of c.pad) { hold(m, 0.068, 'triangle', -5); hold(m, 0.068, 'triangle', 5); }
      for (const [d, i] of n % 2 ? STEPS2 : STEPS) { const m = c.bell[(i + (n >> 2)) % 4]; tone(t + d, hz(m), 0.014, 0.055, 0.7, music); tone(t + d, hz(m) * 2, 0.01, 0.012, 0.28, music); }
    },
    BAR, play(t, on) { const g = music.gain; g.cancelScheduledValues(t); g.setValueAtTime(Math.max(0.0001, g.value), t); g.exponentialRampToValueAtTime(on ? 0.62 : 0.0001, t + (on ? 2.5 : 0.7)); },
  };
}
