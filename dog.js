"use strict";
// 犬の声を計算で作る。短い音は「ワン」、長い音は「ワォーン」。1音につき1回鳴く。
const Dog = (() => {
  const rate = 24000, LEVEL = 0.16;
  const bump = (f, c, w) => Math.exp(-(((f - c) / w) ** 2));
  const mix = (a, b, x) => a + (b - a) * Math.max(0, Math.min(1, x));
  function render(midi, dur) {
    const N = Math.max(Math.round(dur * rate), 1200), out = new Float32Array(N), len = N / rate;
    const f0 = 440 * Math.pow(2, (midi - 69) / 12), howl = len > 0.7;
    const H = Math.min(28, Math.floor(7000 / f0)), amp = new Float32Array(H + 1);
    const rise = Math.min(howl ? 0.12 : 0.045, len * 0.25), fall = Math.min(howl ? 0.18 : 0.06, len * 0.25);
    const open = Math.min(0.07, len * 0.35);                  // 「ワ」と口が開くまで
    let ph = 0, seed = 1, lp = 0, bp = 0;
    for (let i = 0; i < N; i++) {
      const t = i / rate, left = len - t;
      if (i % 96 === 0) {
        // 口の形：ウ → ア →（遠吠えは オ）→ ン
        const a = t / open, close = 1 - left / fall;
        let f1 = mix(380, 950, a), f2 = mix(800, 1500, a);
        if (howl) { const o = (t - open) / 0.25; f1 = mix(f1, 560, o); f2 = mix(f2, 950, o); }
        f1 = mix(f1, 350, close); f2 = mix(f2, 900, close);
        const bright = howl ? mix(0.5, 0.12, t / 0.3) : 0.5;
        for (let h = 1; h <= H; h++) {
          const f = h * f0;
          amp[h] = (h === 1 ? 0.4 : 0) + bump(f, f1, 300) + 0.8 * bump(f, f2, 380) + bright * bump(f, 2900, 800);
        }
      }
      let bend = 0;
      if (t < rise) bend = -5 * (1 - t / rise) ** 2;          // 下から一気に上がる
      else if (left < fall) bend = -4 * (1 - left / fall) ** 2; // 終わりは下がる
      else if (howl && t > 0.4) bend = 0.2 * Math.sin(2 * Math.PI * 5 * (t - 0.4));
      ph += 2 * Math.PI * f0 * Math.pow(2, bend / 12) / rate;
      let v = 0;
      for (let h = 1; h <= H; h++) v += amp[h] * Math.sin(h * ph);
      const rough = Math.exp(-t / 0.05);                      // 吠え始めのざらつき
      v *= 1 + 0.5 * rough * Math.sin(ph / 2);
      seed = (seed * 16807) % 2147483647;
      const n = seed / 1073741823.5 - 1;
      lp += 0.35 * (n - lp); bp += 0.08 * (lp - bp);
      v += (lp - bp) * (2.2 * rough + 0.15);                  // 息の音
      const decay = howl ? 1 : Math.exp(-2.5 * Math.max(0, t - open));
      out[i] = Math.tanh(v * 0.8) * Math.min(1, t / 0.005) * decay * Math.min(1, left / Math.min(0.05, len * 0.3));
    }
    let e = 0, pk = 0;
    const n = Math.min(N, Math.round(rate * 0.3));
    for (let i = 0; i < N; i++) { if (i < n) e += out[i] * out[i]; pk = Math.max(pk, Math.abs(out[i])); }
    const g = Math.min(LEVEL / (Math.sqrt(e / n) || 1), 0.85 / (pk || 1));
    for (let i = 0; i < N; i++) out[i] *= g;
    return out;
  }
  // ドレミの声と同じ呼び出し方にそろえる（素材の読み込みは不要）
  return { load: () => Promise.resolve(), render: (name, midi, dur) => render(midi, dur), rate };
})();
if (typeof module !== "undefined") module.exports = Dog;
