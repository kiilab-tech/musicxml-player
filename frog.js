"use strict";
// カエルの鳴き声を計算で作る。音の高さの倍音に、のどの震え（細かい断続）と、
// 口の開き方の変化（「ケ」→「ロ」）を付ける。1音につき1回鳴くのでリズムは楽譜どおり。
const Frog = (() => {
  const rate = 24000, LEVEL = 0.15;
  const bump = (f, c, w) => Math.exp(-(((f - c) / w) ** 2));
  function render(midi, dur) {
    const N = Math.max(Math.round(dur * rate), 1200), out = new Float32Array(N);
    const f0 = 440 * Math.pow(2, (midi - 69) / 12);
    const H = Math.min(24, Math.floor(6000 / f0)), amp = new Float32Array(H + 1);
    const len = N / rate, scoop = Math.min(0.05, len * 0.25), open = Math.min(0.16, len * 0.6);
    let ph = 0, croak = 0;
    for (let i = 0; i < N; i++) {
      const t = i / rate;
      if (i % 120 === 0) {
        const m = Math.min(1, t / open);          // 0=ケ、1=ロ
        const f1 = 550 + 50 * m, f2 = 2100 - 1000 * m;
        for (let h = 1; h <= H; h++) {
          const f = h * f0;
          amp[h] = (h === 1 ? 0.35 : 0) + bump(f, f1, 260) + 0.8 * bump(f, f2, 350) + 0.25 * bump(f, 3000, 600);
        }
      }
      const bend = t < scoop ? -2.5 * (1 - t / scoop) : 0;   // 下からすくい上げる
      ph += 2 * Math.PI * f0 * Math.pow(2, bend / 12) / rate;
      croak += (42 - 12 * Math.min(1, t / 0.6)) / rate;      // のどの震え：だんだんゆっくり
      const c = croak % 1, pulse = 0.18 + 0.82 * Math.min(1, c / 0.08) * Math.exp(-3 * c);
      const env = Math.min(1, t / 0.006) * Math.exp(-0.7 * t) * Math.min(1, (len - t) / 0.03);
      let v = 0;
      for (let h = 1; h <= H; h++) v += amp[h] * Math.sin(h * ph);
      out[i] = v * pulse * env;
    }
    let e = 0, pk = 0;
    const n = Math.min(N, rate * 0.4);
    for (let i = 0; i < N; i++) { if (i < n) e += out[i] * out[i]; pk = Math.max(pk, Math.abs(out[i])); }
    const g = Math.min(LEVEL / (Math.sqrt(e / n) || 1), 0.85 / (pk || 1));
    for (let i = 0; i < N; i++) out[i] *= g;
    return out;
  }
  return { render, rate };
})();
if (typeof module !== "undefined") module.exports = Frog;
