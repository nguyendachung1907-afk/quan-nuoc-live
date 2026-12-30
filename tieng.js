// ÂM THANH: nhạc nền + tiếng quán + hiệu ứng. Tất cả tự tổng hợp bằng máy, không dùng bản ghi của ai nên không dính bản quyền.
let AC = null, BUS = null, SM = null, tBase = null; // tBase: chỉ dùng khi kiểm thử (kết xuất ra file)
const now = () => tBase === null ? AC.currentTime : tBase, hz = m => 440 * Math.pow(2, (m - 69) / 12);

function audio() {
  if (AC || Q.has('pre')) return;
  try { AC = new AudioContext({ latencyHint: 'playback' }); setupAudio(); M.t = AC.currentTime + .2; setInterval(music, 90); } catch (e) { AC = null; post({ k: 'log', s: '⚠ Lỗi âm thanh: ' + e.message }); }
}
function setupAudio() {
  const G = (v, to) => { const g = AC.createGain(); g.gain.value = v; if (to) g.connect(to); return g; }, sr = AC.sampleRate;
  const buf = (d, f) => { const b = AC.createBuffer(1, sr * d | 0, sr), c = b.getChannelData(0); f(c, c.length); return b; };
  const lim = AC.createDynamicsCompressor(); lim.threshold.value = -9; lim.ratio.value = 12; lim.attack.value = .004; lim.release.value = .18; lim.connect(AC.destination);
  const mas = G(.9, lim), rev = AC.createConvolver(); rev.buffer = buf(1.5, (c, n) => { let y = 0; for (let i = 0; i < n; i++) { y += ((Math.random() * 2 - 1) - y) * .45; c[i] = y * Math.pow(1 - i / n, 3.2); } }); rev.connect(G(.55, mas));
  const duck = AC.createBiquadFilter(); duck.type = 'lowpass'; duck.frequency.value = 9000; duck.connect(mas);
  BUS = { duck, mus: G(0, duck), sfx: G(0, mas), amb: G(0, mas), siz: G(0, mas), rain: G(0, mas), night: G(0, mas) }; BUS.mus.connect(G(.22, rev)); BUS.sfx.connect(G(.2, rev));
  const pluck = f => { const N = Math.round(sr / f - .5), b = buf(1.8, (c, n) => { let y = 0; for (let i = 0; i < N; i++) { y += ((Math.random() * 2 - 1) - y) * .6; c[i] = y; } for (let i = N + 1; i < n; i++) c[i] = (c[i - N] + c[i - N - 1]) * .4985; let q = 0; for (let i = 0; i < n; i++) q = Math.max(q, Math.abs(c[i])); for (let i = 0; i < n; i++) c[i] *= .9 / q * Math.min(1, (n - i) / 2000); }); return { b, f: sr / (N + .5) }; };
  SM = {
    ns: buf(2, (c, n) => { for (let i = 0; i < n; i++) c[i] = Math.random() * 2 - 1; }),
    siz: buf(3, (c, n) => { let e = 0; for (let i = 0; i < n; i++) { if (Math.random() < .0012) e = .6 + Math.random(); e *= .9975; c[i] = (Math.random() * 2 - 1) * (.22 + e); } }), // xèo xèo, có tiếng mỡ nổ
    brown: buf(4, (c, n) => { let y = 0; for (let i = 0; i < n; i++) { y = y * .996 + (Math.random() * 2 - 1) * .06; c[i] = y; } for (let i = 0; i < 4000; i++) c[i] = c[i] * i / 4000 + c[n - 4000 + i] * (1 - i / 4000); }),
    vo: buf(2.6, (c, n) => { for (let k = 0; k < 230; k++) { const at = Math.pow(Math.random(), 1.35) * (n - 1500) | 0, v = .15 + Math.random() * .4, q = .35 + Math.random() * .3; let y = 0; for (let i = 0; i < 900; i++) { y += ((Math.random() * 2 - 1) - y) * q; c[at + i] += y * v * Math.exp(-i / 170); } } }), // vỗ tay
    hu: buf(1.9, (c, n) => { for (let k = 0; k < 16; k++) { const f0 = 170 + Math.random() * 230, d = Math.random() * .16, w = 4 + Math.random() * 3, r = Math.random() * 6; let p = Math.random(); for (let i = d * sr | 0; i < n; i++) { const t = i / sr - d, f = f0 * (1 + .32 * Math.min(1, t * 2.4) - .1 * t) * (1 + .012 * Math.sin(t * w * 6 + r)); p = (p + f / sr) % 1; c[i] += (p * 2 - 1) * .07 * Math.min(1, t * 14) * Math.pow(Math.max(0, 1 - i / n), .8); } } }), // cả quán reo
    pl: [110, 220, 440, 880].map(pluck)
  };
  const loop = (b, type, f, q, out, v = 1) => { const s = AC.createBufferSource(), l = AC.createBiquadFilter(); s.buffer = b; s.loop = true; l.type = type; l.frequency.value = f; l.Q.value = q; s.connect(l); l.connect(G(v, out)); s.start(); };
  loop(SM.siz, 'highpass', 3000, .5, BUS.siz); loop(SM.brown, 'bandpass', 380, .8, BUS.amb, .3); loop(SM.brown, 'bandpass', 1000, .8, BUS.amb, .4); loop(SM.ns, 'highpass', 1800, .3, BUS.rain, .5); loop(SM.brown, 'bandpass', 520, .6, BUS.rain, .8);
  try { AC.decodeAudioData(Uint8Array.from(atob(LAO_MP3), c => c.charCodeAt(0)).buffer).then(b => SM.laoB = b, () => post({ k: 'log', s: '⚠ Không đọc được tiếng thuốc lào' })); } catch (e) {}
  vol(1, true);
}
let duckK = 1;
function vol(k = 1, ngay) { // k nhỏ khi cô chủ đang nói: nhạc lùi ra sau từ từ rồi trở lại
  if (!AC) return; duckK = k; const t = now(), z = ngay ? .001 : k < 1 ? .08 : .45, s = (g, v) => g.setTargetAtTime(v, t, z);
  s(BUS.mus.gain, C.music * 3.3 * (k < 1 ? .38 : 1)); s(BUS.duck.frequency, k < 1 ? 2200 : 12000); s(BUS.sfx.gain, C.sfx * 1.2 * (k < 1 ? .6 : 1)); s(BUS.amb.gain, C.sfx * .3);
}

// ----- nhạc cụ -----
function env(t, a, d, v, out, pan) { const g = AC.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + d); if (pan) { const p = AC.createStereoPanner(); p.pan.value = pan; g.connect(p); p.connect(out); } else g.connect(out); return g; }
function osc(f, t, d, v, o = {}) { const s = AC.createOscillator(), a = env(t, o.a || .004, d, v, o.out || BUS.sfx, o.pan); s.type = o.type || 'sine'; s.frequency.setValueAtTime(f, t); if (o.f2) s.frequency.exponentialRampToValueAtTime(o.f2, t + (o.g || d)); if (o.vib) { const l = AC.createOscillator(), m = AC.createGain(); l.frequency.value = 5.3; m.gain.setValueAtTime(0, t); m.gain.linearRampToValueAtTime(f * .009, t + .25); l.connect(m); m.connect(s.frequency); l.start(t); l.stop(t + d); } if (o.lp) { const l = AC.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = o.lp; s.connect(l); l.connect(a); } else s.connect(a); s.start(t); s.stop(t + d + .02); }
function smp(b, t, d, v, o = {}) { const s = AC.createBufferSource(), a = env(t, o.a || .002, d, v, o.out || BUS.sfx, o.pan); s.buffer = b; s.playbackRate.value = o.r || 1; let x = s; for (const [ty, f, q] of o.fl || []) { const l = AC.createBiquadFilter(); l.type = ty; l.frequency.setValueAtTime(f, t); if (o.f2) l.frequency.exponentialRampToValueAtTime(o.f2, t + d); l.Q.value = q || .7; x.connect(l); x = l; } x.connect(a); s.start(t, o.off === undefined ? 0 : o.off); s.stop(t + d + .02); }
const nz = (t, d, v, ty, f, o = {}) => smp(SM.ns, t, d, v, Object.assign({ fl: [[ty, f, o.q]], off: Math.random() }, o));
const dan = (m, t, v, o = {}) => { const f = hz(m), p = SM.pl.reduce((a, b) => Math.abs(Math.log(b.f / f)) < Math.abs(Math.log(a.f / f)) ? b : a); smp(p.b, t, o.d || 1.3, v, Object.assign({ r: f / p.f, fl: [['lowpass', o.lp || 5200, .5]] }, o)); }; // đàn gảy
const sao = (m, t, d, v, o = {}) => { osc(hz(m), t, d, v, Object.assign({ a: .05, vib: 1 }, o)); osc(hz(m) * 2, t, d * .8, v * .22, Object.assign({ a: .06 }, o)); nz(t, .12, v * .25, 'bandpass', hz(m) * 2, Object.assign({ q: 3 }, o)); }; // sáo
const moc = (m, t, v, o = {}) => { osc(hz(m), t, .45, v, o); osc(hz(m) * 4, t, .1, v * .3, o); }; // mộc cầm
const chuong = (m, t, v, o = {}) => { osc(hz(m), t, 1.1, v, o); osc(hz(m) * 2.76, t, .5, v * .35, o); osc(hz(m) * 5.4, t, .2, v * .16, o); }; // chuông

// ----- NHẠC NỀN: 4 bài nối nhau, đông khách thì nhạc dày hơn, quẩy thì nhanh, trật tự tới thì căng -----
const _ = null, TR = [0, 2, 4, 7, 9], TH = [0, 3, 5, 7, 10]; // ngũ cung trưởng / thứ
const BAI = [
  { bpm: 90, goc: 60, th: TR, hop: [[0, 4, 7, 11], [-3, 0, 4, 7], [-7, -3, 0, 4], [-5, -1, 2, 5]], nc: dan,
    a: [4, _, 3, 4, 5, _, 4, _, 2, _, 3, 2, 1, _, 0, _, 2, _, 3, 4, 5, _, 7, _, 4, 3, 2, _, 3, _, _, _], b: [7, _, 7, 5, 4, _, 5, _, 7, _, 8, 7, 5, _, _, _, 5, _, 5, 4, 3, _, 4, _, 5, 4, 3, 2, 3, _, _, _] },
  { bpm: 98, goc: 57, th: TH, hop: [[0, 3, 7, 10], [-4, 0, 3, 7], [3, 7, 10, 14], [-2, 2, 5, 9]], nc: moc,
    a: [5, _, _, 5, 4, _, 3, _, 4, _, 5, _, 3, _, _, _, 5, _, _, 5, 6, _, 7, _, 6, 5, 4, _, 3, _, _, _], b: [7, 7, _, 6, 7, _, 5, _, 6, 6, _, 5, 6, _, 4, _, 5, 5, _, 4, 5, _, 3, _, 4, _, 3, 4, 5, _, _, _] },
  { bpm: 82, goc: 62, th: TR, hop: [[-3, 0, 4, 7], [2, 5, 9, 12], [-5, -1, 2, 5], [0, 4, 7, 11]], nc: sao,
    a: [2, _, _, _, 4, _, 5, _, 4, _, _, _, 3, _, 2, _, 3, _, _, _, 5, _, 4, _, 2, _, _, _, _, _, _, _], b: [5, _, _, _, 7, _, 6, 5, 6, _, _, _, 5, _, 4, _, 5, _, 4, _, 3, _, 2, _, 4, _, _, _, _, _, _, _] },
  { bpm: 106, goc: 65, th: TR, hop: [[-7, -3, 0, 4], [-5, -1, 2, 5], [-8, -5, -1, 2], [-3, 0, 4, 7]], nc: dan,
    a: [5, 4, 5, _, 7, _, 5, _, 4, 2, 4, _, 5, _, _, _, 5, 4, 5, _, 7, _, 8, _, 7, 5, 4, _, 5, _, _, _], b: [8, _, 7, 8, 9, _, 7, _, 5, _, 7, 5, 4, _, 5, _, 7, _, 5, 7, 8, _, 5, _, 4, 5, 4, 2, 4, _, _, _] }
];
const PHAN = 'iiiiaaaabbbbaaaabbbbxxxxaaaabbbb'; // mỗi chữ 1 ô nhịp: dạo, điệp khúc a, b, khoảng nghỉ
const M = { t: 0, n: 0, bai: 0, cang: 0 };
function music() {
  if (!AC || (tBase === null && AC.state !== 'running')) return; if (tBase === null && M.t < AC.currentTime - 1) M.t = AC.currentTime + .05; phoXa();
  while (M.t < now() + .35) { const cang = E.k === 'raid' && (E.st === 'warn' || E.st === 'count'); if (cang) { M.cang = 1; nhipCang(); } else { if (M.cang) { M.cang = 0; M.n -= M.n % 16; } nhip(); } }
}
function nhipCang() { // thót tim khi trật tự tới
  const i = M.c = ((M.c || 0) + 1) % 16, t = M.t, o = { out: BUS.mus }; osc(hz(33 + [0, 0, 1, 0][i >> 2]), t, .16, .3, Object.assign({ type: 'sawtooth', lp: 700 }, o)); if (i % 4 === 0) { osc(130, t, .18, .5, Object.assign({ f2: 42 }, o)); } if (i % 2) nz(t, .03, .22, 'highpass', 8000, o); if (i % 8 === 4) moc(69 + (i > 8 ? 1 : 0), t, .4, o); M.t += .115;
}
function nhip() { // 1 móc kép
  const S = BAI[M.bai], i = M.n % 16, bar = M.n >> 4, ph = PHAN[bar % 32], o = { out: BUS.mus }, t = M.t + (i % 2 ? .012 : 0), k = guests().length, quay = (typeof partyT !== 'undefined' && partyT > T) || E.k === 'sing', day = ph === 'x' ? 0 : ph === 'i' ? 1 : quay ? 4 : k > 9 ? 3 : k > 2 ? 2 : 1.5;
  const h = S.hop[bar % 4].map(x => x + S.goc), L = (a, b) => a[Math.floor(Math.random() * a.length)] + (b || 0);
  if (i === 0 || (i === 10 && day > 1)) h.forEach((m, j) => { const q = t + j * .014; osc(hz(m), q, i ? .7 : 1.9, .13, Object.assign({ a: .012, type: 'triangle', lp: 1500, pan: (j - 1.5) * .25 }, o)); osc(hz(m) * 2, q, .5, .05, o); });
  const bs = h[0] - (h[0] > 58 ? 24 : 12); if (i === 0 || i === 6 || (i === 10 && day >= 2) || (i === 14 && day >= 3)) osc(hz(i === 14 ? bs + 7 : bs), t, i === 0 ? .5 : .28, .3, Object.assign({ a: .008, type: 'sawtooth', lp: 620 }, o));
  if (day >= 1.5) { if (quay ? i % 4 === 0 : i === 0 || i === 7 || i === 10) osc(140, t, .15, .5, Object.assign({ f2: 44, g: .09 }, o)); if (i === 4 || i === 12) { nz(t, .13, .55, 'bandpass', 1700, Object.assign({ q: .8 }, o)); osc(210, t, .07, .22, Object.assign({ f2: 150 }, o)); } if (i === 15 && bar % 4 === 3) for (let j = 0; j < 3; j++) nz(t + j * .045, .05, .16 + j * .05, 'bandpass', 1500, o); }
  if (day >= 1 && (i % 2 === 0 || day >= 3)) nz(t, i % 4 === 2 ? .07 : .03, i % 4 === 2 ? .2 : .11, 'highpass', 6500, Object.assign({ pan: .2 }, o));
  if (day >= 3 && i % 2 === 0) dan(h[[0, 2, 1, 3, 2, 1, 3, 2][i / 2]] + 12, t, .24, Object.assign({ pan: -.35, d: .5 }, o)); // rải dày khi đông khách
  if ((ph === 'a' || ph === 'b') && i % 2 === 0) { const x = S[ph][(bar % 4) * 8 + i / 2]; if (x !== null) { const lap = bar % 32 > 15, m = S.goc + 12 * Math.floor(x / 5) + S.th[x % 5] + (S.goc < 61 ? 12 : 0), a = S[ph], p = (bar % 4) * 8 + i / 2; let dai = 1; while (dai < 6 && a[p + dai] === null) dai++; const c = lap && ph === 'a' ? sao : S.nc; if (c === sao) sao(m, t, dai * 30 / S.bpm * .95 + .1, .27, Object.assign({ pan: .12 }, o)); else { c(m, t, c === dan ? .62 : .42, Object.assign({ pan: .12 }, o)); if (day >= 3) c(m + 12, t, .15, Object.assign({ pan: .3 }, o)); } } }
  if (ph === 'x' && i % 4 === 0) moc(h[i / 4] + 12, t, .24, o); if (ph === 'x' && bar % 4 === 3 && i === 8) nz(t, 1.1, .16, 'bandpass', 500, Object.assign({ a: 1, f2: 6000 }, o)); // gió dẫn vào điệp khúc
  M.n++; M.t += 15 / S.bpm / (quay ? 1.16 : 1); if (M.n % 512 === 0) M.bai = (M.bai + 1) % BAI.length;
}

// ----- TIẾNG QUÁN XÁ -----
let xeT = 0, deT = 0, noiT = 0;
function phoXa() {
  const t = now(), s = (g, v, z) => g.setTargetAtTime(v, t, z), dem = 0; if (!xeT) xeT = t + 8; if (!deT) deT = t + 3;
  s(BUS.siz.gain, 0, .25); s(BUS.rain.gain, E.k === 'rain' ? C.sfx * .22 : 0, 1.2);
  if (t > xeT) { xeT = t + rnd(16, 38); const d = rnd(3, 5), dir = Math.random() < .5 ? -1 : 1, f = rnd(62, 95), g = AC.createGain(), p = AC.createStereoPanner(), l = AC.createBiquadFilter(), a = AC.createOscillator(), b = AC.createOscillator(); a.type = b.type = 'sawtooth'; a.frequency.setValueAtTime(f * 1.12, t); a.frequency.linearRampToValueAtTime(f * .86, t + d); b.frequency.setValueAtTime(f * 1.13 * 1.5, t); b.frequency.linearRampToValueAtTime(f * .86 * 1.5, t + d); l.type = 'lowpass'; l.frequency.value = 520; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.055, t + d / 2); g.gain.linearRampToValueAtTime(.0001, t + d); p.pan.setValueAtTime(-dir, t); p.pan.linearRampToValueAtTime(dir, t + d); a.connect(l); b.connect(l); l.connect(g); g.connect(p); p.connect(BUS.sfx); a.start(t); b.start(t); a.stop(t + d); b.stop(t + d); if (Math.random() < .4) for (const x of [0, .16]) { osc(415, t + d * .4 + x, .1, .03, { type: 'square', lp: 1500, pan: -dir * .3 }); osc(523, t + d * .4 + x, .1, .03, { type: 'square', lp: 1500, pan: -dir * .3 }); } } // xe máy chạy ngang, thỉnh thoảng bíp bíp
  if (t > deT) { deT = t + rnd(1.2, 4); if (dem > .5) { const x = rnd(-.8, .8); for (let i = 0; i < 3; i++) osc(4300, t + i * .06, .045, .018, { pan: x }); } }
  if (t > noiT) { noiT = t + rnd(.25, .8); const k = Math.min(1, guests().length / 14); if (Math.random() < k * .7) { const f = rnd(130, 260), x = rnd(-.7, .7); for (let i = 0; i < 3; i++) osc(f * rnd(.9, 1.15), t + i * .13, .15, .022, { a: .03, type: 'sawtooth', lp: rnd(500, 900), pan: x }); } } // tiếng rì rầm, đông khách thì rôm rả
}

// ----- HIỆU ỨNG -----
const lastS = {}; let timN = 0, timT = -9;
const PEN = [72, 74, 76, 79, 81, 84, 86, 88, 91, 93, 96]; // các tiếng cùng gam ngũ cung nên chồng lên nhạc vẫn êm
function sfx(n, x) {
  if (!AC || !BUS) return; const t = now(); if (t - (lastS[n] === undefined ? -9 : lastS[n]) < (n === 'tim' ? .07 : n === 'chat' ? .12 : .08)) return; lastS[n] = t;
  if (n === 'tim') { timN = t - timT < 1.6 ? Math.min(timN + 1, PEN.length - 1) : 0; timT = t; osc(hz(PEN[timN]), t, .16, .2, { f2: hz(PEN[timN]) * 1.03 }); osc(hz(PEN[timN]) * .5, t, .07, .2, { f2: hz(PEN[timN]) }); } // thả tim liên tục: nốt leo dần lên
  if (n === 'chat') osc(620, t, .07, .11, { f2: 940 });
  if (n === 'in') { chuong(79, t, .16, { pan: -.2 }); chuong(84, t + .11, .16, { pan: .2 }); } // chuông cửa
  if (n === 'moi') { chuong(76, t, .1); chuong(81, t + .09, .1); }
  if (n === 'hoi') { moc(84, t, .2); moc(88, t + .08, .2); moc(91, t + .16, .22); }
  if (n === 'serve') { osc(2350, t, .12, .13); osc(3720, t, .07, .07); nz(t, .05, .3, 'bandpass', 2400); if (x) nz(t + .05, .45, .13, 'highpass', 4200); } // đặt đĩa
  if (n === 'tra') { for (let i = 0; i < 5; i++) { const f = rnd(2600, 4400); osc(f, t + i * rnd(.05, .085), .13, .1, { pan: rnd(-.3, .3) }); } nz(t + .02, .4, .13, 'bandpass', 900, { f2: 2100, a: .05, q: 2 }); } // đá lanh canh + rót nước
  if (n === 'gift') { const c = x || 1, k = c >= 500 ? 3 : c >= 99 ? 2 : c >= 10 ? 1 : 0, s = [[84, 88, 91], [79, 84, 88, 91, 96], [72, 76, 79, 84, 88, 91, 96], [60, 67, 72, 76, 79, 84, 88, 91, 96]][k], g = [.065, .065, .06, .07][k];
    s.forEach((m, i) => { chuong(m, t + i * g, .17, { pan: (i % 2 ? .3 : -.3) }); if (k) dan(m - 12, t + i * g, .3); }); const e = t + s.length * g; if (k > 0) for (let i = 0; i < 6 + k * 5; i++) osc(rnd(3200, 7000), e + i * .05, .16, .035, { pan: rnd(-.8, .8) });
    if (k > 1) { [60, 64, 67, 72].forEach(m => osc(hz(m), e, 1.1, .085, { a: .02, type: 'sawtooth', lp: 2200 })); osc(95, e, .4, .6, { f2: 40 }); reo(e + .05, .55); } if (k > 2) { [65, 69, 72, 77].forEach(m => osc(hz(m), e + .55, .5, .085, { type: 'sawtooth', lp: 2400 })); [67, 71, 74, 79].forEach(m => osc(hz(m), e + .95, .45, .085, { type: 'sawtooth', lp: 2600 })); [72, 76, 79, 84].forEach(m => osc(hz(m), e + 1.35, 1.6, .1, { type: 'sawtooth', lp: 3000 })); osc(95, e + 1.35, .5, .7, { f2: 38 }); reo(e + 1.35, .8); votay(e + 1.5, .7); } }
  if (n === 'siz') { nz(t, 1.1, .45, 'highpass', 3600, { a: .03 }); for (let i = 0; i < 7; i++) nz(t + rnd(.05, .8), .025, .4, 'bandpass', rnd(2500, 6000)); }
  if (n === 'chit') for (let i = 0; i < 4; i++) osc(rnd(2600, 3200), t + i * .1, .07, .09, { f2: 3900, pan: rnd(-.5, .5) });
  if (n === 'bop') { nz(t - 0, .16, .25, 'bandpass', 700, { f2: 2600, a: .12 }); nz(t + .15, .1, .9, 'bandpass', 1100); osc(190, t + .15, .18, .55, { f2: 55 }); osc(500, t + .3, .3, .12, { f2: 1200, vib: 1 }); } // dép bay vù rồi BỐP
  if (n === 'coi') for (let j = 0; j < 2; j++) for (let i = 0; i < 9; i++) osc(i % 2 ? 2750 : 2500, t + j * .5 + i * .035, .045, .12, { type: 'triangle' });
  if (n === 'dzo') { reo(t, .9); for (let i = 0; i < 7; i++) { const f = rnd(2300, 4200); osc(f, t + .28 + i * .045, .32, .1, { pan: rnd(-.7, .7) }); osc(f * 1.51, t + .28 + i * .045, .15, .05); } osc(110, t + .28, .22, .5, { f2: 48 }); }
  if (n === 'win') { [67, 72, 76, 79].forEach((m, i) => { osc(hz(m), t + i * .11, .2, .14, { type: 'sawtooth', lp: 2600 }); chuong(m + 12, t + i * .11, .12); }); [72, 76, 79, 84].forEach(m => osc(hz(m), t + .46, 1.2, .1, { type: 'sawtooth', lp: 2800 })); osc(100, t + .46, .4, .6, { f2: 42 }); reo(t + .5, .6); votay(t + .55, .8); }
  if (n === 'lao' && SM.laoB) { const s = AC.createBufferSource(), a = AC.createGain(); s.buffer = SM.laoB; a.gain.value = .5; s.connect(a); a.connect(BUS.sfx); s.start(t, .1); } // tiếng rít điếu cày thật: lao-mp3.js (từ goc\*.mp3)
  if (n === 'bung') { for (let i = 0; i < 4; i++) osc(rnd(70, 95), t + i * .17, .2, .4, { type: 'sawtooth', f2: rnd(45, 130), lp: 380 }); osc(900, t + .85, .5, .12, { f2: 260 }); }
}
function reo(t, v) { smp(SM.hu, t, 1.8, v * .9, { a: .04, fl: [['bandpass', 850, .55], ['lowpass', 3200, .5]] }); smp(SM.hu, t + .03, 1.7, v * .45, { a: .05, r: 1.24, fl: [['bandpass', 1900, 1]], pan: .4 }); }
function votay(t, v) { smp(SM.vo, t, 2.5, v * .7, { a: .05, pan: -.25 }); smp(SM.vo, t + .02, 2.5, v * .6, { a: .05, r: 1.13, pan: .3 }); }
