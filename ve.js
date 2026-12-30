// ===== CÔNG CỤ VẼ + ÂM THANH + GIỌNG ĐỌC =====
const W = 1080, H = 1920, cv = document.getElementById('c');
let g = cv.getContext('2d');
const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos;
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, pickOne = a => a[Math.floor(Math.random() * a.length)];
const UI = '"Baloo 2", "Segoe UI", sans-serif', SIGN = window.MOBILE ? 'Lobster, "Baloo 2", cursive' : '"Bien Quan", "Baloo 2", cursive'; // SIGN: chữ biển quán, UI: mọi chữ còn lại
const CREAM = '#f2fff9', PAPER = '#f8fffb', INK = '#0c3d37', GOLD = '#ffe45c', AMBER = '#ff9f3a', CHILI = '#0a7a68';
function rr(x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
function ell(x, y, a, b, c) { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, TAU); g.fill(); }
function txt(s, x, y, size, fill, o = {}) {
  const f = z => `${o.w || 600} ${z}px ${o.f || UI}`; g.font = f(size); g.textAlign = o.a || 'left'; g.textBaseline = 'middle';
  if (o.max) { const k = g.measureText(s).width; if (k > o.max) g.font = f(Math.floor(size * Math.max(.5, o.max / k))); }
  if (o.s) { g.lineJoin = 'round'; g.lineWidth = o.s; g.strokeStyle = o.sc || 'rgba(0,0,0,.75)'; g.strokeText(s, x, y); }
  g.fillStyle = fill; g.fillText(s, x, y);
}
// ----- khung dùng chung: xanh ngọc viền vàng chanh (tin quan trọng) và kem viền nâu nhạt (tin thường) -----
function panelR(x, y, w, h, r) { shade(1, 18, .42); const q = g.createLinearGradient(0, y, 0, y + h); q.addColorStop(0, '#17a78f'); q.addColorStop(1, '#07655a'); g.fillStyle = q; rr(x, y, w, h, r); g.fill(); shade(0); g.strokeStyle = GOLD; g.lineWidth = 2; rr(x + 4, y + 4, w - 8, h - 8, r - 4); g.stroke(); }
function panelC(x, y, w, h, r) { shade(1, 14, .36); g.fillStyle = 'rgba(248,255,251,.96)'; rr(x, y, w, h, r); g.fill(); shade(0); g.strokeStyle = '#8fd3c0'; g.lineWidth = 2; g.stroke(); }
function chip(s, x, y, z, max) { g.font = `700 ${z}px ${UI}`; const w = Math.min(max, g.measureText(s).width + z * 1.3), h = z * 1.62; g.fillStyle = CHILI; rr(x - w / 2, y - h / 2, w, h, h / 2); g.fill(); txt(s, x, y + z * .06, z, CREAM, { a: 'center', w: 700, max: w - z }); }
function bar(x, y, w, h, f, s, z) { g.fillStyle = 'rgba(2,50,44,.6)'; rr(x, y, w, h, h / 2); g.fill(); f = clamp(f, 0, 1); if (f > 0) { g.save(); rr(x + 3, y + 3, w - 6, h - 6, h / 2); g.clip(); const q = g.createLinearGradient(0, y, 0, y + h); q.addColorStop(0, '#ffc93d'); q.addColorStop(1, '#ff8f2b'); g.fillStyle = q; g.fillRect(x, y, w * f, h); g.restore(); } txt(s, x + w / 2, y + h / 2 + z * .06, z, '#fff', { a: 'center', w: 700, s: 4, sc: 'rgba(3,58,50,.85)', max: w - 30 }); }
function alertBox(fn) { const z = 1 + sin(T * 8) * .012; g.save(); g.translate(540, 214); g.scale(z, z); panelR(-504, -96, 1008, 200, 26); fn(); g.restore(); }
function wrap(s, size, max, lines, o = {}) { // cắt chữ thành nhiều dòng
  g.font = `${o.w || 600} ${size}px ${o.f || UI}`; const out = []; let l = '';
  for (const w of String(s).split(/\s+/)) { const t = l ? l + ' ' + w : w; if (g.measureText(t).width > max && l) { out.push(l); l = w; if (out.length === lines) break; } else l = t; }
  if (out.length < lines) out.push(l); else out[lines - 1] = cut(out[lines - 1], [...out[lines - 1]].length - 1);
  return out.map(q => { while (g.measureText(q).width > max && q.length > 2) q = q.slice(0, -2) + '…'; return q; });
}
function cut(s, n) { const a = [...String(s)]; return a.length > n ? a.slice(0, n - 1).join('') + '…' : String(s); }
function layer(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; const o = g; g = c.getContext('2d'); fn(); g = o; return c; }
function glow(x, y, r, col, a = 1) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= a; const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, col); q.addColorStop(1, 'transparent'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); }
function shade(on, b = 14, a = .35) { g.shadowColor = on ? `rgba(0,0,0,${a})` : 'transparent'; g.shadowBlur = on ? b : 0; g.shadowOffsetY = on ? 4 : 0; }

// ----- ảnh -----
const IMG = {}; const NAMES = ['nen', 'khach1', 'khach2', 'nhanvien', 'khach1t', 'khach2t', 'giangho', 'khach3', 'khach3t', 'khach4', 'khach4t', 'khach5', 'khach5t', 'khach6', 'khach6t', 'dieu']; for (const n of ['khach1', 'khach2', 'nhanvien']) BOX[n + 't'] = BOX[n]; // ...t = bản tay không
const loadImgs = () => Promise.all(QUA.map(q => new Promise(ok => { const i = giftImg(q.n); if (!i) return ok(); i.onload = i.onerror = ok; }))).then(() => Promise.all(NAMES.map(n => new Promise((ok, no) => { const i = new Image(); i.onload = () => { IMG[n] = i; ok(); }; i.onerror = () => no(new Error('Thiếu ảnh img/' + n + '.png')); i.src = `img/${n}.${n === "gach" ? "jpg" : "png"}`; }))))
  .then(() => new Promise(ok => { const i = new Image(); i.onload = () => { const z = n => layer(n * 4, n * 2, () => { g.imageSmoothingQuality = 'high'; g.drawImage(i, 0, 0, n * 4, n * 2); }); IMG.mon = z(124); IMG.monS = z(64); ok(); }; i.onerror = ok; i.src = 'img/mon.png'; }))
  .then(() => new Promise(ok => { const i = new Image(); i.onload = () => { IMG.vui = i; ok(); }; i.onerror = ok; i.src = 'img/vui.png'; }));
let VUI = [[276,344],[276,344],[215,344],[227,344],[144,344],[164,344],[178,344],[344,317],[332,344],[304,344],[344,344],[293,344]], O_THROW = .47; // cỡ [rộng, cao] từng hình trong img/vui.png, ghi ở sprites.js // ảnh món 4x2 ô, có thì dùng
// hình quà TikTok: lấy theo tên trong qua.js, quà lạ thì dùng hình TikTok gửi kèm
const GI = {}; function giftImg(name, url) { const q = QUA.find(o => o.n === name || o.v === name), s = q ? q.f : url; if (!s || !/^(img\/|https:)/.test(s)) return null; if (!GI[s]) { if (Object.keys(GI).length > 150) return null; const i = new Image(); i.referrerPolicy = 'no-referrer'; i.src = s; GI[s] = i; } return GI[s]; }
function drawGift(im, x, y, z) { if (!im || !im.complete || !im.naturalWidth) return false; g.drawImage(im, x - z / 2, y - z / 2, z, z); return true; }
// vẽ 1 nhân vật: x = giữa thân, y = gót chân
function spr(sheet, i, x, y, s, flip, rot = 0, sy = 1) {
  const b = BOX[sheet][i], cx = (i % 4) * 256 + 128; g.save(); g.translate(x, y); if (rot) g.rotate(rot); g.scale(flip ? -s : s, s * sy);
  g.drawImage(IMG[sheet], b[0], b[1], b[2], b[3], sheet === 'nhanvien' ? b[0] - cx : clamp(b[0] - cx, -b[2] * .62, -b[2] * .38), -b[3], b[2], b[3]); g.restore();
}

// ----- ảnh đại diện -----
function face0(name, hue) { return layer(72, 72, () => { g.fillStyle = `hsl(${hue} 45% 48%)`; g.beginPath(); g.arc(36, 36, 36, 0, TAU); g.fill(); txt((([...name.replace(/[^\p{L}\p{N}]/gu, '')][0]) || '?').toUpperCase(), 36, 39, 40, '#fff', { a: 'center', w: 700 }); }); }
function faceImg(im) { return layer(96, 96, () => { g.beginPath(); g.arc(48, 48, 48, 0, TAU); g.clip(); const s = Math.min(im.width, im.height); g.drawImage(im, (im.width - s) / 2, (im.height - s) / 2, s, s, 0, 0, 96, 96); }); }
function ava(p, x, y, r) { g.fillStyle = CREAM; g.beginPath(); g.arc(x, y, r + 2.5, 0, TAU); g.fill(); g.drawImage(p.av, x - r, y - r, r * 2, r * 2); }

// ----- món ăn (vẽ tạm bằng tay, tự thay bằng img/mon.png nếu có) -----
function ball(x, y, a, b, c1, c2, c3, rot = 0) {
  g.save(); g.translate(x, y); g.rotate(rot); const q = g.createRadialGradient(-a * .3, -b * .45, a * .08, 0, 0, Math.max(a, b) * 1.1); q.addColorStop(0, c1); q.addColorStop(.45, c2); q.addColorStop(1, c3);
  g.fillStyle = q; g.beginPath(); g.ellipse(0, 0, a, b, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(-a * .32, -b * .5, a * .26, b * .13, -.3, 0, TAU); g.fill(); g.restore();
}
function stick(x, y0, y1) { const q = g.createLinearGradient(x - 3, 0, x + 3, 0); q.addColorStop(0, '#f0d49a'); q.addColorStop(1, '#a87a3c'); g.fillStyle = q; rr(x - 2.4, y0, 4.8, y1 - y0, 2); g.fill(); }
function sauce(x, y, w) { g.strokeStyle = '#c4160c'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i <= 8; i++) g.lineTo(x - w / 2 + i * w / 8, y + (i % 2 ? 4 : -4)); g.stroke(); }
function plate(y, a) { ell(0, y + 5, a, a * .3, 'rgba(0,0,0,.28)'); const q = g.createLinearGradient(0, y - a * .3, 0, y + a * .3); q.addColorStop(0, '#fdfdfb'); q.addColorStop(1, '#c9ccd0'); ell(0, y, a, a * .29, q); ell(0, y - 1, a * .78, a * .2, '#e9ebec'); }
const FOOD = [
  () => { g.fillStyle = 'rgba(0,0,0,.2)'; ell(0, 42, 26, 7, 'rgba(0,0,0,.25)'); const q = g.createLinearGradient(-26, 0, 26, 0); q.addColorStop(0, '#a85a12'); q.addColorStop(.3, '#e39a35'); q.addColorStop(.7, '#c97a1e'); q.addColorStop(1, '#7d3d0b'); g.beginPath(); g.moveTo(-25, -30); g.lineTo(25, -30); g.lineTo(19, 42); g.lineTo(-19, 42); g.closePath(); g.fillStyle = q; g.fill(); for (const [x, y, r] of [[-9, -18, .3], [9, -12, -.4], [-4, 2, .8], [8, 14, .2]]) { g.save(); g.translate(x, y); g.rotate(r); g.fillStyle = 'rgba(255,240,210,.55)'; rr(-8, -8, 16, 16, 4); g.fill(); g.restore(); } g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-27, -42); g.lineTo(-19, 42); g.lineTo(19, 42); g.lineTo(27, -42); g.stroke(); g.beginPath(); g.ellipse(0, -42, 27, 6, 0, 0, TAU); g.stroke(); },
  () => { for (const [x, r] of [[-15, -.16], [15, .12]]) { g.save(); g.translate(x, 0); g.rotate(r); stick(0, 20, 52); ball(0, -8, 14, 37, '#ffb38a', '#d4532b', '#7d2110'); for (let i = -2; i < 3; i++) { g.strokeStyle = 'rgba(90,20,8,.55)'; g.lineWidth = 3; g.beginPath(); g.moveTo(-10, -6 + i * 12); g.lineTo(9, -13 + i * 12); g.stroke(); } sauce(0, -20, 14); g.restore(); } },
  () => { for (const [x, r] of [[-17, -.14], [17, .14]]) { g.save(); g.translate(x, 0); g.rotate(r); stick(0, -46, 54); for (let i = 0; i < 4; i++) ball(0, -32 + i * 21, 15, 12.5, '#ffe9a8', '#dc9a3a', '#8a4a12'); g.restore(); } },
  () => { plate(30, 48); for (const [x, y, r] of [[-22, 16, .3], [4, 20, -.2], [24, 14, .5], [-10, 2, -.4], [14, 0, .2], [0, -12, .1]]) ball(x, y, 21, 9.5, '#ffd98c', '#cf8428', '#7d400d', r); sauce(0, -6, 30); },
  () => { for (const [x, r] of [[-20, -.2], [0, 0], [20, .2]]) { g.save(); g.translate(x, 0); g.rotate(r); stick(0, -48, 54); for (let i = 0; i < 4; i++) ball(rnd(0) + (i % 2 ? 2 : -2), -34 + i * 19, 13.5, 11, '#e08a4a', '#8f3a16', '#3f1406', i % 2 ? .3 : -.3); g.restore(); } g.fillStyle = '#5da83a'; for (const [x, y] of [[-14, -20], [8, -4], [18, -30], [-24, 8]]) { rr(x, y, 7, 4, 2); g.fill(); } },
  () => { plate(32, 50); for (const [x, r] of [[-18, -.5], [16, .4]]) { g.save(); g.translate(x, 8); g.rotate(r); ball(0, 8, 15, 24, '#f6b25a', '#b35a1c', '#58230a'); for (const k of [-.5, 0, .5]) { g.save(); g.translate(0, -12); g.rotate(k); ball(0, -14, 5, 18, '#f6b25a', '#a84f18', '#58230a'); g.restore(); } g.restore(); } sauce(0, 22, 40); },
  () => { plate(30, 58); for (let i = 0; i < 7; i++) { g.save(); g.translate(-36 + i * 12, 14); g.rotate(-.42 + i * .14); stick(0, -58, 12); for (let j = 0; j < 3; j++) ball(0, -44 + j * 17, 10, 9, ...[['#ffb38a', '#d4532b', '#7d2110'], ['#ffe9a8', '#dc9a3a', '#8a4a12'], ['#e08a4a', '#8f3a16', '#3f1406']][i % 3]); g.restore(); } for (const x of [-30, -8, 14, 34]) ball(x, 30, 12, 6, '#d6f0a0', '#6fae3f', '#2f6a1c'); },
  () => { glow(0, 0, 62, '#ffb63a', .9); g.save(); g.scale(.92, .92); FOOD[6](); g.restore(); g.font = '34px "Segoe UI Emoji"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('👑', 0, -46); }
];
FOOD.splice(2, 0, () => { g.save(); g.rotate(.5); stick(0, -50, 50); g.restore(); }); // hình tạm khi thiếu img/mon.png
const FH = [0.75,0.944,0.87,0.944,0.944,0.944,0.956,0.956]; // món cao bao nhiêu phần của ô ảnh
function foodOn(k, x, y, w) { // đặt món nằm trên mặt phẳng, y = đáy món
  if (!IMG.mon) return food(k, x, y - w * .42, w * .8); const c = IMG.monS.width / 4, sq = 1, h = w * FH[k] * sq, sy = (k >> 2) * c + c * (1 - FH[k]) / 2;
  ell(x, y - w * .03, w * .24, w * .07, 'rgba(20,10,5,.35)'); g.drawImage(IMG.monS, k % 4 * c, sy, c, c * FH[k], x - w / 2, y - h, w, h);
}
let foodCache = null;
function food(k, x, y, s) { // s = cỡ (100 = 1 ô 120px)
  if (!foodCache) foodCache = FOOD.map(f => layer(280, 280, () => { g.translate(140, 140); g.scale(2, 2); f(); }));
  if (IMG.mon) { const w = IMG.mon.width / 4, h = IMG.mon.height / 2; g.drawImage(IMG.mon, k % 4 * w, (k >> 2) * h, w, h, x - s * .62, y - s * .62, s * 1.24, s * 1.24); return; }
  g.drawImage(foodCache[k], x - s * .7, y - s * .7, s * 1.4, s * 1.4);
}

// ---------- GIỌNG CÔ CHỦ ----------
let voices = [], vq = [], speaking = false, noVoice = false, spT = 0; const ss = window.speechSynthesis;
if (ss) { const f = () => { voices = ss.getVoices(); }; f(); ss.onvoiceschanged = f; }
function speak(s, pri = 0) {
  if (!C.voice || Q.has('pre') || (!pri && vq.length > 1)) return; s = String(s).replace(/[^\p{L}\p{N}\s.,:!?%]/gu, ' ').replace(/\s+/g, ' ').trim(); if (!s) return;
  const o = { s, t: Date.now(), pri }; if (pri > 1) vq.unshift(o); else vq.push(o); vq.length = Math.min(vq.length, 4); talk();
}
let luotNoi = 0;
function dungNoi() { luotNoi++; try { ss && ss.cancel(); } catch (e) {} }
function talk() {
  vq = vq.filter(o => Date.now() - o.t < (o.pri > 1 ? 12000 : o.pri ? 7000 : 4000)); // câu đã cũ thì bỏ, không nói trễ lệch với màn hình
  if (speaking || !vq.length) return; const o = vq.shift(), id = ++luotNoi; speaking = true; spT = Date.now(); vol(.4);
  const done = () => { if (id !== luotNoi) return; luotNoi++; speaking = false; vol(); talk(); };
  setTimeout(() => { if (id === luotNoi) { dungNoi(); speaking = false; vol(); talk(); } }, 14000);
  mayNoi(o, id, done);
}
function giong() { const c = GIONG.find(x => x.k === C.voiceName) || GIONG[0], v = voices.find(x => c.v.test(x.name)); return v || voices.find(x => GIONG[0].v.test(x.name)) || voices.find(x => /^vi/i.test(x.lang)); }
function mayNoi(o, id, done) {
  const v = giong();
  if (!ss || !v && !window.MOBILE) { vq = []; if (!noVoice && T > 5) { noVoice = true; post({ k: 'log', s: '⚠ Chưa có giọng đọc tiếng Việt. Hãy chạy bằng file CHAY QUAN.bat (Microsoft Edge, có mạng).' }); } return done(); }
  const u = new SpeechSynthesisUtterance(o.s); if (v) u.voice = v; u.lang = v ? v.lang.replace('_', '-') : 'vi-VN';
  u.rate = .95 + C.nhanh * .34 + (vq.length ? .15 : 0);
  u.onend = u.onerror = done; try { ss.speak(u); } catch (e) { done(); }
}
