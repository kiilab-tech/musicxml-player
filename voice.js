"use strict";
// 声の素材（voice/ の doremi と odoke）を、指定した高さ・長さに作り直す。
// 素材は一定の高さ（f0）で作ってあるので、1周期ごとの波を切り出して並べ直せば、
// 声の質を保ったまま高さと長さを変えられる（PSOLA）。
function makeVoice(file, bendAt) {   // bendAt(秒, 長さ) → 高さのずらし（半音）
  let data = null, loading = null;
  const LEVEL = 0.16;
  function parseWav(ab) {
    const v = new DataView(ab);
    let p = 12;
    while (p + 8 <= v.byteLength) {
      const id = v.getUint32(p), len = v.getUint32(p + 4, true);
      if (id === 0x64617461) {            // "data"
        const n = len >> 1, out = new Float32Array(n);
        for (let i = 0; i < n; i++) out[i] = v.getInt16(p + 8 + i * 2, true) / 32768;
        return out;
      }
      p += 8 + len + (len & 1);
    }
    throw new Error("音声ファイルが読めません");
  }
  // 1周期ごとの波の山の位置
  function findMarks(s, hold, P0) {
    const peak = (c, w) => {
      let b = c, m = -Infinity;
      for (let i = Math.max(0, c - w); i <= Math.min(s.length - 1, c + w); i++) if (s[i] > m) { m = s[i]; b = i; }
      return b;
    };
    const first = peak(hold, P0 >> 1), marks = [first];
    for (let c = first + P0; c < s.length; c += P0) { c = peak(c, 8); marks.push(c); }
    for (let c = first - P0; c >= 0; c -= P0) { c = peak(c, 8); marks.unshift(c); }
    return marks;
  }
  function setData(json, wav) {
    const all = parseWav(wav), P0 = Math.round(json.rate / json.f0), names = {};
    for (const k in json.names) {
      const [pos, len, hold] = json.names[k], s = all.subarray(pos, pos + len);
      names[k] = { s, hold, marks: findMarks(s, hold, P0) };
    }
    data = { rate: json.rate, P0, names };
  }
  function load() {
    if (!loading) {
      const get = u => fetch(u).then(r => { if (!r.ok) throw new Error("HTTP " + r.status); return r; });
      loading = Promise.all([get(`voice/${file}.json`).then(r => r.json()), get(`voice/${file}.wav`).then(r => r.arrayBuffer())])
        .then(([j, w]) => setData(j, w));
      loading.catch(() => { loading = null; });
    }
    return loading;
  }
  function render(name, midi, dur) {
    const { rate, P0, names } = data, { s, hold, marks } = names[name];
    const N = Math.max(Math.round(dur * rate), 1200), L = s.length;
    const P = rate / (440 * Math.pow(2, (midi - 69) / 12));
    const out = new Float32Array(N);
    let mi = 0;
    for (let t = 0; t < N; t += bendAt ? P / Math.pow(2, bendAt(t / rate, N / rate) / 12) : P) {
      // 長い音は母音で伸ばし、短い音は全体を縮める
      let x;
      if (N <= L) x = t * L / N;
      else if (t < hold) x = t;
      else if (t < hold + N - L) x = hold;
      else x = t - (N - L);
      while (mi + 1 < marks.length && Math.abs(marks[mi + 1] - x) <= Math.abs(marks[mi] - x)) mi++;
      const c = marks[mi], i0 = Math.max(0, Math.ceil(t - P0)), i1 = Math.min(N - 1, Math.floor(t + P0));
      for (let i = i0; i <= i1; i++) {
        const d = i - t, y = c + d, k = Math.floor(y);
        if (k < 0 || k + 1 >= L) continue;
        out[i] += (0.5 + 0.5 * Math.cos(Math.PI * d / P0)) * (s[k] + (s[k + 1] - s[k]) * (y - k));
      }
    }
    // どの高さでも同じくらいの大きさにそろえる
    const mid = N <= L ? hold * N / L : hold + (N - L) / 2;
    const a = Math.max(0, Math.floor(mid - 480)), b = Math.min(N, Math.floor(mid + 480));
    let e = 0, pk = 0;
    for (let i = a; i < b; i++) e += out[i] * out[i];
    let g = LEVEL / (Math.sqrt(e / (b - a)) || 1);
    for (let i = 0; i < N; i++) pk = Math.max(pk, Math.abs(out[i]));
    g = Math.min(g, 0.9 / (pk || 1));
    for (let i = 0; i < N; i++) out[i] *= g;
    return out;
  }
  return { load, setData, render, get rate() { return data.rate; } };
}
const Doremi = makeVoice("doremi");
// おどけ声：下からすくい上げて入り、長い音は少し揺らす
const Odoke = makeVoice("odoke", (t, len) => {
  const s = Math.min(0.07, len * 0.3);
  if (t < s) return -4 * (1 - t / s);
  return t > 0.25 ? 0.3 * Math.sin(2 * Math.PI * 6.5 * (t - 0.25)) : 0;
});
if (typeof module !== "undefined") module.exports = { Doremi, Odoke };
