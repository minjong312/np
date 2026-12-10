// 배경 음악 후보 2곡을 직접 합성해서 wav로 저장 (외부 음원 없음). 사용: node render.mjs
import { writeFileSync } from 'fs';
const SR = 44100, TAU = Math.PI * 2, hz = m => 440 * 2 ** ((m - 69) / 12);
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
class Mix {
  constructor(sec) { this.n = Math.ceil(sec * SR); this.L = new Float32Array(this.n); this.R = new Float32Array(this.n); this.S = new Float32Array(this.n); }
  // 루프용: 끝을 넘는 꼬리는 처음으로 감아 넣어 이음매 없이 반복
  add(t, buf, vol, pan = 0, send = 0) { const o = Math.round(t * SR), l = vol * Math.cos((pan + 1) * Math.PI / 4), r = vol * Math.sin((pan + 1) * Math.PI / 4);
    for (let i = 0; i < buf.length; i++) { const k = (((o + i) % this.n) + this.n) % this.n; this.L[k] += buf[i] * l; this.R[k] += buf[i] * r; this.S[k] += buf[i] * vol * send; } }
}
const mk = (d, f) => { const n = Math.ceil(d * SR), b = new Float32Array(n); for (let i = 0; i < n; i++) b[i] = f(i / SR, i); return b; };
const fadeOut = (b, s = 0.008) => { const k = Math.min(b.length, s * SR); for (let i = 0; i < k; i++) b[b.length - 1 - i] *= i / k; return b; };
const lp = (b, fc) => { let y = 0, z = 0; return b.map((x, i) => { const a = 1 - Math.exp(-TAU * (typeof fc === 'function' ? fc(i / SR) : fc) / SR); y += a * (x - y); z += a * (y - z); return z; }); };
const hp = (b, fc) => { const l = lp(b, fc); return b.map((x, i) => x - l[i]); };
// 계단 잡음(aliasing) 줄인 톱니파·사각파
const blep = (p, d) => p < d ? (p /= d, p + p - p * p - 1) : p > 1 - d ? (p = (p - 1) / d, p * p + p + p + 1) : 0;
const saw = (p, d) => 2 * p - 1 - blep(p, d);
const pulse = (p, d, w) => saw(p, d) - saw((p + 1 - w) % 1, d) + (2 * w - 1);
const noise = d => mk(d, () => rnd());

function reverb(x, fb, damp) { // 작은 방 울림
  const out = new Float32Array(x.length);
  for (const D of [1557, 1617, 1491, 1422, 1277, 1356]) { const q = new Float32Array(D); let s = 0, k = 0;
    for (let pass = 0; pass < 2; pass++) for (let i = 0; i < x.length; i++) { const v = q[k]; s = v + (s - v) * damp; q[k] = x[i] + s * fb; k = (k + 1) % D; if (pass) out[i] += v / 6; } }
  for (const D of [556, 225]) { const q = new Float32Array(D); let k = 0; for (let i = 0; i < x.length; i++) { const v = q[k], y = v - out[i] * 0.5; q[k] = out[i] + v * 0.5; k = (k + 1) % D; out[i] = y; } }
  return out;
}
function save(name, m, wet, fb, damp) {
  const r = reverb(m.S, fb, damp); let e = 0;
  for (let i = 0; i < m.n; i++) { m.L[i] += r[i] * wet; m.R[i] += r[(i + 397) % m.n] * wet; e += (m.L[i] ** 2 + m.R[i] ** 2) / 2; }
  const g = 0.16 / Math.sqrt(e / m.n); let pk = 0; // 두 곡을 같은 크기로 맞춤
  const b = Buffer.alloc(44 + m.n * 4); b.write('RIFF', 0); b.writeUInt32LE(36 + m.n * 4, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22);
  b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(m.n * 4, 40);
  const lim = x => { const a = Math.abs(x); return a < 0.7 ? x : Math.sign(x) * (0.7 + 0.28 * Math.tanh((a - 0.7) / 0.28)); };
  let over = 0;
  for (let i = 0; i < m.n; i++) { const l = m.L[i] * g, q = m.R[i] * g; pk = Math.max(pk, Math.abs(l), Math.abs(q)); if (Math.abs(l) > 0.7) over++; b.writeInt16LE(lim(l) * 32767, 44 + i * 4); b.writeInt16LE(lim(q) * 32767, 46 + i * 4); }
  writeFileSync(name, b); console.log(name, (m.n / SR).toFixed(1) + 's', 'peak', pk.toFixed(2), 'limited', (over / m.n * 100).toFixed(2) + '%');
}

// ===== A. 전자음: 2000년대 콘솔 게임풍, 150 BPM =====
{
  const B = 60 / 150, bars = 32, m = new Mix(bars * 4 * B);
  const osc = (f, d, o) => { const ps = o.det.map((_, i) => (i * 0.37) % 1); return fadeOut(mk(d, t => { const env = Math.min(1, t / (o.a || 0.004)) * Math.exp(-t * (o.k || 0)) * Math.min(1, Math.max(0, (d - t) / 0.03));
    let s = 0; o.det.forEach((c, i) => { const fr = f * 2 ** (c / 1200) * (1 + (o.vib && t > 0.18 ? 0.006 * Math.sin(TAU * 6 * t) : 0)), dt = fr / SR; ps[i] = (ps[i] + dt) % 1; s += o.w ? pulse(ps[i], dt, o.w) : saw(ps[i], dt); }); return s / o.det.length * env; })); };
  const kick = mk(0.28, t => Math.sin(TAU * (48 * t + 9 * (1 - Math.exp(-t * 32)))) * Math.exp(-t * 11) + (t < 0.004 ? rnd() * 0.4 : 0));
  const sn = hp(noise(0.2), 1200).map((x, i) => x * Math.exp(-i / SR * 20) * 0.9 + Math.sin(TAU * 190 * i / SR) * Math.exp(-i / SR * 30) * 0.6);
  const hat = hp(noise(0.05), 7500).map((x, i) => x * Math.exp(-i / SR * 90)), ohat = hp(noise(0.16), 7000).map((x, i) => x * Math.exp(-i / SR * 22));
  const crash = hp(noise(1.6), 4500).map((x, i) => x * Math.exp(-i / SR * 2.6));
  const CH = { F: [41, 57, 60, 65], G: [43, 59, 62, 67], Em: [40, 59, 64, 67], Am: [45, 60, 64, 69], C: [36, 60, 64, 67], E: [40, 59, 64, 68] };
  const verse = ['Am', 'Am', 'F', 'G', 'Am', 'Am', 'F', 'E'], chorus = ['F', 'G', 'Em', 'Am', 'F', 'G', 'C', 'C'];
  const RF = { Am: [76, 76, 79, 81, 84, 81, 79, 76], F: [77, 77, 81, 84, 84, 81, 79, 77], G: [74, 74, 79, 83, 86, 83, 79, 74], E: [76, 76, 80, 83, 88, 83, 80, 76] }, RT = [0, 0.5, 0.75, 1.25, 2, 2.5, 2.75, 3.25];
  const HOOK = [
    [[0, 81, .75], [.75, 79, .75], [1.5, 77, .5], [2, 76, 1], [3, 72, 1]], [[0, 74, .75], [.75, 76, .75], [1.5, 77, .5], [2, 79, 2]],
    [[0, 83, .75], [.75, 81, .75], [1.5, 79, .5], [2, 76, 1], [3, 79, 1]], [[0, 81, 1.5], [1.5, 76, .5], [2, 72, 1], [3, 76, 1]],
    [[0, 81, .75], [.75, 79, .75], [1.5, 77, .5], [2, 76, 1], [3, 72, 1]], [[0, 74, .75], [.75, 79, .75], [1.5, 83, .5], [2, 86, 1], [3, 83, 1]],
    [[0, 84, 1.5], [1.5, 83, .5], [2, 79, 1], [3, 76, 1]], [[0, 79, .5], [.5, 81, .5], [1, 83, .5], [1.5, 84, 2.2]]];
  const lead = (t, n, b, v, w) => { const s = lp(osc(hz(n), b * B * 0.95, { det: [-9, 0, 9], vib: 1, k: 0.8, w }), 6500); m.add(t, s, v, 0.05, 0.25); m.add(t + B * 0.75, s, v * 0.25, 0.6); m.add(t + B * 1.5, s, v * 0.12, -0.6); };
  for (let b = 0; b < bars; b++) {
    const sec = b >> 3, i = b % 8, cho = sec % 2 === 1, [bass, ...tri] = CH[(cho ? chorus : verse)[i]], t0 = b * 4 * B, at = x => t0 + x * B, fill = i === 7;
    for (let q = 0; q < 4; q++) { m.add(at(q), kick, 0.95); if (q % 2) m.add(at(q), sn, 0.5, 0, 0.15); m.add(at(q + 0.5), ohat, 0.17, 0.2); }
    for (let q = 0; q < 16; q++) m.add(at(q / 4), hat, q % 2 ? 0.1 : 0.15, -0.25);
    if (fill) [2.5, 3, 3.25, 3.5, 3.75].forEach((x, k) => m.add(at(x), sn, 0.25 + k * 0.06, 0, 0.15));
    if (i === 0) m.add(t0, crash, 0.22, 0, 0.1);
    for (let q = 0; q < 8; q++) m.add(at(q / 2), lp(osc(hz(bass + (q % 2 ? 12 : 0)), B * 0.44, { det: [-4, 4], k: 3 }), t => 300 + 1500 * Math.exp(-t * 14)), 0.5);
    for (let q = 0; q < 16; q++) if (cho || sec === 2) m.add(at(q / 4), osc(hz([tri[0], tri[1], tri[2], tri[0] + 12][q % 4] + 12), B * 0.24, { det: [0], w: 0.25, k: 9 }), 0.085, q % 2 ? 0.65 : -0.65, 0.2);
    (cho ? [0.5, 1.5, 2.5, 3.5] : [0, 1.5, 3]).forEach(x => tri.forEach((n, k) => m.add(at(x), lp(osc(hz(n), B * (cho ? 0.42 : 0.35), { det: [-14, -5, 6, 13], k: 3 }), 3800), 0.13, (k - 1) * 0.5, 0.2)));
    if (cho) HOOK[i].forEach(([x, n, l]) => { lead(at(x), n, l, 0.24); if (sec === 3) lead(at(x), n - 12, l, 0.11, 0.5); });
    else RF[verse[i]].forEach((n, k) => lead(at(RT[k]), n, 0.3, 0.2, 0.5));
  }
  save('A-electronic.wav', m, 0.5, 0.78, 0.35);
}

// ===== B. 전자음 없이: 빠른 집시 재즈풍 (기타·콘트라베이스·마림바·브러시 드럼), 184 BPM 스윙 =====
{
  const B = 60 / 184, bars = 32, m = new Mix(bars * 4 * B);
  // 줄 튕김 물리 모델 (Karplus-Strong)
  const pluck = (n, d, bright, decay, pos = 0.18) => { const f = hz(n), P = SR / f, N = Math.floor(P - 0.5), fr = P - 0.5 - N, q = new Float32Array(N + 1);
    let y = 0; for (let i = 0; i <= N; i++) { y += bright * (rnd() - y); q[i] = y; } const c = Math.max(1, Math.round(N * pos)), src = q.slice(); let mean = 0; for (let i = 0; i <= N; i++) { q[i] = src[i] - src[(i + c) % (N + 1)]; mean += q[i]; } mean /= N + 1; let mx = 0; for (let i = 0; i <= N; i++) { q[i] -= mean; mx = Math.max(mx, Math.abs(q[i])); }
    const L = N + 1, h = new Float32Array(Math.ceil(d * SR)), g = 10 ** (-3 / (f * decay));
    for (let i = 0; i < h.length; i++) { if (i < L) { h[i] = q[i] / mx; continue; } const a = i - N, s0 = h[a] || 0, s1 = h[a - 1] || 0, s2 = h[a - 2] || 0; h[i] = g * ((1 - fr) * (s0 + s1) / 2 + fr * (s1 + s2) / 2); }
    return fadeOut(h, 0.025); };
  const body = b => { const l = lp(b, 240); return b.map((x, i) => x * 0.8 + l[i] * 0.9); }; // 기타 통 울림
  const mar = n => mk(0.5, t => { const f = hz(n); return (Math.sin(TAU * f * t) * Math.exp(-t * 8) + 0.3 * Math.sin(TAU * f * 3.93 * t) * Math.exp(-t * 26) + 0.1 * Math.sin(TAU * f * 9.5 * t) * Math.exp(-t * 60)) * Math.min(1, t / 0.0015); });
  const brush = hp(lp(noise(0.16), 6500), 900).map((x, i) => x * Math.min(1, i / SR / 0.006) * Math.exp(-i / SR * 24));
  const tap = hp(lp(noise(0.06), 7000), 2500).map((x, i) => x * Math.min(1, i / SR / 0.003) * Math.exp(-i / SR * 60));
  const thump = mk(0.22, t => Math.sin(TAU * (62 * t + 1.6 * (1 - Math.exp(-t * 40)))) * Math.exp(-t * 17)).map((x, i) => x + (i < 300 ? rnd() * 0.06 : 0));
  const CH = { C: [36, 55, 60, 64, 69], A7: [33, 55, 61, 64, 69], Dm: [38, 57, 62, 65, 69], G7: [31, 55, 59, 65, 71], E7: [40, 56, 62, 64, 71], Am: [33, 57, 60, 64, 69], D7: [38, 54, 60, 62, 69], F: [41, 57, 60, 65, 69], Fd: [42, 57, 60, 63, 69] };
  const FIFTH = { Fd: 6 }, third = { C: 4, A7: 4, Dm: 3, G7: 4, E7: 4, Am: 3, D7: 4, F: 4, Fd: 3 };
  const pA = ['C', 'C', 'A7', 'A7', 'Dm', 'G7', 'C', 'G7'], pA2 = ['C', 'C', 'A7', 'A7', 'Dm', 'G7', 'C', 'C'], pB = ['F', 'Fd', 'C', 'A7', 'D7', 'D7', 'G7', 'G7'];
  // 멜로디 [박, 음, 길이]: 반 박은 스윙으로 밀림
  const MA = [
    [[0, 76, .5], [.5, 79, .5], [1, 81, .5], [1.5, 79, 1], [2.5, 76, .5], [3, 72, 1]], [[.5, 74, .5], [1, 76, .5], [1.5, 79, 1.5], [3, 76, 1]],
    [[0, 73, .5], [.5, 76, .5], [1, 79, .5], [1.5, 81, 1], [2.5, 79, .5], [3, 76, 1]], [[0, 75, .5], [.5, 76, .5], [1, 73, 1], [2, 69, 2]],
    [[0, 74, .5], [.5, 77, .5], [1, 81, .5], [1.5, 77, 1], [2.5, 74, .5], [3, 77, 1]], [[0, 79, .5], [.5, 77, .5], [1, 74, .5], [1.5, 71, 1], [2.5, 74, .5], [3, 77, 1]],
    [[0, 76, 1], [1, 79, .5], [1.5, 84, 2]], [[0, 83, .5], [.5, 81, .5], [1, 79, .5], [1.5, 77, .5], [2, 74, .5], [2.5, 71, .5], [3, 74, 1]]];
  const MAend = [[0, 72, 1], [1.5, 79, .5], [2, 72, 1]];
  const MB = [
    [[0, 81, 1], [1, 84, .5], [1.5, 81, 1], [2.5, 77, .5], [3, 81, 1]], [[0, 81, 1], [1, 84, .5], [1.5, 81, 1], [2.5, 78, .5], [3, 75, 1]],
    [[0, 76, .5], [.5, 79, .5], [1, 84, 1], [2, 83, .5], [2.5, 84, .5], [3, 79, 1]], [[0, 81, .5], [.5, 79, .5], [1, 76, 1], [2, 73, 1], [3, 76, 1]],
    [[0, 78, .5], [.5, 81, .5], [1, 84, .5], [1.5, 81, 1], [2.5, 78, .5], [3, 74, 1]], [[.5, 74, .5], [1, 78, .5], [1.5, 81, .5], [2, 84, 1], [3, 81, 1]],
    [[0, 83, .5], [.5, 81, .5], [1, 79, .5], [1.5, 77, .5], [2, 79, .5], [2.5, 77, .5], [3, 74, .5], [3.5, 71, .5]], [[0, 74, .5], [.5, 75, .5], [1, 76, .5], [1.5, 77, .5], [2, 78, .5], [2.5, 79, 1]]];
  const sw = x => { const f = x % 1; return Math.floor(x) + (f ? 0.64 : 0); }, hum = () => rnd() * 0.004;
  const secs = [[pA, 'g'], [pA2, 'g'], [pB, 'm'], [pA2, 'gm']];
  for (let b = 0; b < bars; b++) {
    const [pr, who] = secs[b >> 3], i = b % 8, name = pr[i], [bass, ...ch] = CH[name], nx = CH[(pr[i + 1] || secs[((b >> 3) + 1) % 4][0][0])][0], t0 = b * 4 * B, at = x => t0 + sw(x) * B + hum();
    const fifth = bass + (FIFTH[name] || 7), walk = [bass, bass + third[name], fifth, nx + (nx > bass ? -1 : 1)];
    walk.forEach((n, q) => m.add(at(q), body(pluck(n < 33 ? n + 12 : n, B * 1.15, 0.22, 1.4, 0.3)), q % 2 ? 0.5 : 0.6, -0.1, 0.08));
    for (let q = 0; q < 4; q++) { const ac = q % 2; // 짧게 끊는 리듬 기타 (2·4박 세게)
      ch.forEach((n, k) => m.add(at(q) + k * 0.006, body(pluck(n, ac ? B * 0.42 : B * 0.6, 0.5, 0.5)), ac ? 0.2 : 0.12, 0.45, 0.12));
      m.add(at(q), ac ? brush : thump, ac ? 0.42 : 0.55, -0.2, 0.12); m.add(at(q), tap, 0.1, -0.4); m.add(at(q + 0.5), tap, 0.13, -0.4); }
    if (i === 7) [2, 2.5, 3, 3.5].forEach((x, k) => m.add(at(x), brush, 0.25 + k * 0.06, -0.2, 0.12));
    const mel = pr === pB ? MB[i] : pr === pA2 && i === 7 ? MAend : pr === pA2 && i === 6 ? MA[6] : MA[i];
    mel.forEach(([x, n, l]) => {
      if (who.includes('g')) m.add(at(x), body(pluck(n, Math.max(l, 0.8) * B * 1.1, 0.75, 1.3)), 0.62, -0.25, 0.22);
      if (who.includes('m')) { m.add(at(x), mar(n), who === 'm' ? 0.42 : 0.2, 0.25, 0.25); if (who === 'm') m.add(at(x), body(pluck(n - 12, l * B, 0.6, 0.9)), 0.28, -0.3, 0.15); }
    });
  }
  save('B-acoustic.wav', m, 0.55, 0.74, 0.45);
  // 줄 모델 음정 확인 (센트 오차)
  for (const n of [40, 57, 72, 84]) { const b = pluck(n, 0.6, 0.6, 1.5), f = hz(n); let best = 0, bf = 0; for (let c = -40; c <= 40; c++) { const w = TAU * f * 2 ** (c / 1200) / SR; let re = 0, im = 0; for (let i = 2000; i < 24000; i++) { re += b[i] * Math.cos(w * i); im += b[i] * Math.sin(w * i); } if (re * re + im * im > best) { best = re * re + im * im; bf = c; } } console.log('tuning', n, bf + 'c'); }
}
