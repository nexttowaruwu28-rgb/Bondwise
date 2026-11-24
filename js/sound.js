/* sound.js – efek suara dibuat langsung dengan Web Audio API (tanpa file audio).
   Suara baru aktif setelah pengguna menyentuh layar, sesuai aturan browser. */
const Sound = (() => {
  const KEY = 'bondwise_sound';
  let ctx = null, on = true;
  try { on = localStorage.getItem(KEY) !== 'off'; } catch {}

  function ac() {
    if (!ctx) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ctx = new A(); }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(f, t0, d, type = 'sine', vol = .16, slide) {
    const a = ac(); if (!a) return;
    const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + t0;
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + d + .03);
  }
  const sfx = {
    tap:     () => tone(680, 0, .06, 'triangle', .09),
    correct: () => [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * .09, .24, 'sine', .17)),
    wrong:   () => { tone(230, 0, .2, 'sawtooth', .09, 150); tone(170, .17, .32, 'sawtooth', .09, 105); },
    win:     () => [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => tone(f, i * .1, .34, 'triangle', .17))
  };
  return {
    play(n) { if (on && sfx[n]) try { sfx[n](); } catch {} },
    isOn: () => on,
    toggle() { on = !on; try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch {} if (on) sfx.tap(); return on; }
  };
})();
