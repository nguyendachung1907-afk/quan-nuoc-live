// ===== CÁC SỰ KIỆN HÀI =====
// mỗi sự kiện: start() trả về true nếu chạy được, step(dt), hear(p, k) xử lý bình luận, draw(L) xếp lớp theo y, top() vẽ trên cùng, hud() bảng báo
const LANE = r => ROW[r].y + 46; // lối đi trước mỗi hàng bàn
const nameOf = p => p.npc ? 'khách' : p.name;
const EMO = ['🐝', '🐝', '🐝', '🐝', '🕺', '🕺', '🔊', '🩴', '🦆', '🦆', '🐥', '👩‍🍳'];
function vsp(i, x, y, h, flip, rot = 0, mid) { // h = chiều cao; mid: xoay quanh giữa thân
  g.save(); g.translate(x, mid ? y - h / 2 : y); if (rot) g.rotate(rot); if (flip) g.scale(-1, 1); const y0 = mid ? -h / 2 : -h;
  if (IMG.vui) { const c = IMG.vui.width / 4, [w0, h0] = VUI[i], w = h * w0 / h0; g.drawImage(IMG.vui, i % 4 * c + (c - w0) / 2, (i >> 2) * c + (c - h0) / 2, w0, h0, -w / 2, y0, w, h); }
  else { g.scale(-1, 1); g.font = `${h * .8}px "Segoe UI Emoji"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(EMO[i], 0, y0 + h / 2); }
  g.restore();
}
function victims(n, plate) { const v = folk.filter(p => p.st === 'sit' && p.seat && !p.seat.stand && (!plate || p.plates.some(e => laNuoc(e.k)))).sort(() => Math.random() - .5); return v.sort((a, b) => !!a.npc - !!b.npc).slice(0, n); }
function follow(o, dt, v) { const w = o.path[0]; if (!w) return true; const dx = w[0] - o.x, dy = w[1] - o.y, d = Math.hypot(dx, dy), s = v * dt; if (Math.abs(dx) > 3) o.dir = dx > 0 ? 1 : -1; if (d <= s) { o.x = w[0]; o.y = w[1]; o.path.shift(); } else { o.x += dx / d * s; o.y += dy / d * s; } return !o.path.length; }
function flame(x, y, s, dir) { for (let i = 0; i < 4; i++) { const k = (T * 3 + i * .27) % 1; g.globalAlpha = 1 - k; txt('❄️', x + dir * (12 + k * 70) * s, y - k * 26 * s + sin(T * 20 + i) * 4, (26 + k * 40) * s, '#fff', { a: 'center', f: '"Segoe UI Emoji"' }); } g.globalAlpha = 1; }
const say2 = (o, s, t = 3) => { o.say = s; o.sayT = T + t; };
const title2 = (a, b, i, h = 118) => alertBox(() => { if (i !== undefined) vsp(i, -390, 62, h, false, sin(T * 7) * .06); txt(a, 70, -36, 58, GOLD, { a: 'center', f: SIGN, w: 400, max: 700 }); txt(b, 70, 30, 34, CREAM, { a: 'center', w: 700, max: 720 }); });

const FUN = {
  // ----- ong bâu nước ngọt, gõ "đuổi" thì cô chủ quạt cho bay đi -----
  rat: {
    start() {
      const v = victims(3, true); if (!v.length) return false; this.shoe = []; this.hit = 0; this.lost = 0; while (v.length < 3 && v.length < folk.length) v.push(v[0]);
      this.r = v.map((p, i) => { const s = p.seat, x0 = s.x < 540 ? W + 110 : -110; return { v: p, x: x0, y: s.y + 12 + i * 3, dir: x0 < 0 ? 1 : -1, tx: s.x, sp: Math.abs(s.x - x0) / (10 + i * 1.8), st: 'sneak', seed: i * 2.1, wait: i * .7 }; });
      sfx('chit'); owner(noi('ratMo'), 3, 3, 6); return true;
    },
    hear(p, k) {
      if (!/ (duoi|quat|xuy|xui|ong|bay) /.test(k)) return false; const a = this.r.filter(r => r.st === 'sneak' && !r.aim && r.x > -60 && r.x < W + 60).sort((a, b) => Math.abs(a.x - a.tx) - Math.abs(b.x - b.tx))[0]; if (!a) return false;
      a.aim = p; O.throwT = T + .8; this.shoe.push({ r: a, t: 0 }); return true;
    },
    step(dt) {
      for (const s of this.shoe) { s.t += dt * 2.2; if (s.t >= 1 && !s.d) { s.d = 1; const r = s.r, p = r.aim; if (r.st === 'sneak') { r.st = 'ko'; r.t = 2.6; this.hit++; sfx('bop'); pop(r.x, r.y - 110, 'VÙ!', GOLD, 46); if (here(p)) { order(p, 0, 1, true); pop(p.x, p.y - 200, 'Đuổi ong giỏi!', GOLD, 34); } owner(noi('ratHit', { n: p.name }), 2, 2); } } }
      this.shoe = this.shoe.filter(s => s.t < 1);
      for (const r of this.r) {
        if (r.wait > 0) { r.wait -= dt; continue; }
        if (r.st === 'sneak') { const stop = sin(T * 1.7 + r.seed) > .75; if (!stop || Math.abs(r.x - r.tx) < 60) r.x += r.dir * r.sp * 1.25 * dt; if (Math.random() < dt * .25) say2(r, pickOne(['Vo ve vo ve…', 'Ngọt quá trời!', 'Suỵt! Đừng la!', 'Cho ong xin một ngụm!']), 2); if ((r.x - r.tx) * r.dir > 0) { const p = r.v; if (here(p) && p.plates.some(e => laNuoc(e.k))) { const i = p.plates.map(e => !!laNuoc(e.k)).lastIndexOf(true); if (p.plates[i].n > 1) p.plates[i].n--; else p.plates.splice(i, 1); talkUp(p, pickOne(['Trả ly nước đây ong ơi!', 'Ủa, nước của tôi đâu?', 'Ong cũng mê trà hả trời!']), 4); this.lost++; } r.st = 'eat'; r.t = 2; say2(r, pickOne(['Ngon! Mai ghé tiếp!', 'Quán 5 sao!', 'Cảm ơn nha!']), 2.2); sfx('chit'); } }
        else if (r.st === 'eat') { if ((r.t -= dt) < 0) r.st = 'run'; }
        else if (r.st === 'run') r.x += r.dir * 520 * dt;
        else if (r.st === 'ko') r.t -= dt;
      }
      this.r = this.r.filter(r => r.st === 'ko' ? r.t > 0 : r.wait > 0 || r.x > -200 && r.x < W + 200);
      if (!this.r.length && !this.shoe.length) { E.k = ''; owner(this.lost ? noi('ratHut') : noi('ratXong'), this.lost ? 3 : 2, 2); }
    },
    draw(L) { // xếp theo chiều sâu: người ngồi hàng trước che chuột, không vẽ đè lên người
      for (const r of this.r) if (!(r.wait > 0)) L.push([r.y, () => { const f = r.dir < 0; shadow(r.x, r.y, .8, 48); if (r.st === 'ko') { vsp(3, r.x, r.y - Math.max(0, r.t - 2.2) * 160, 100, f, sin(T * 6) * .12); } else if (r.st === 'eat') vsp(2, r.x, r.y, 96, f, sin(T * 12) * .04); else { const q = r.st === 'run' ? 18 : 9; vsp(r.st === 'run' ? 0 : 1, r.x, r.y - 26 - sin(T * q * .6 + r.seed) * 9, 92, f, sin(T * q + r.seed) * .05); } }]);
    },
    top() {
      for (const r of this.r) if (!(r.wait > 0) && T < r.sayT) bubble(r.say, r.x, r.y - (r.st === 'eat' ? 106 : 128), { z: 25 });
      for (const s of this.shoe) { const k = s.t, x = 672 + (s.r.x - 672) * k, y = 577 + (s.r.y - 60 - 577) * k - sin(k * Math.PI) * 90; txt('💨', x, y, 46 + k * 40, '#fff', { a: 'center', f: '"Segoe UI Emoji"' }); }
    },
    hud() { title2('Ong bâu nước ngọt!', 'Gõ “đuổi” để cô chủ quạt ong đi', 1, 120); }
  },
  // ----- ca sĩ đường phố, gõ "nhảy" -----
  sing: {
    start() { if (folk.length < 3) return false; E.t = 26; this.x = W + 140; this.y = YD; this.path = [[800, YD]]; this.n = 0; this.dir = -1; this.i = 0; this.lt = 0; owner(noi('singMo'), 2, 2, 5); return true; },
    hear(p, k) { if (!/ (nhay+|quay+|hat|nhac|len) /.test(k)) return false; if (!here(p)) return false; p.dance = T + 9; this.n++; pop(p.x, p.y - 210, pickOne(['Quẩy lên!', 'Cháy quá!', 'Nhảy đi nào!']), GOLD, 34); return true; },
    step(dt) {
      E.t -= dt; follow(this, dt, E.t > 4 ? 200 : 260); partyT = T + .3;
      if (E.t > 4 && !this.path.length && (this.lt -= dt) < 0) { this.lt = 3.6; say2(this, ['♪ Trà đá vỉa hè, ngồi hoài hông về…', '♪ Ly này chưa hết, ly kia gọi liền…', '♪ Trà chanh chua ngọt, uống cùng ai đây…', '♪ Cô Thắm pha khéo, mát cả phố này…', '♪ Ai yêu thì hãy thả tim giùm em…'][this.i++ % 5], 3.4); if (this.i % 2) folk.filter(p => p.npc && p.st === 'sit').forEach(p => { if (Math.random() < .5) p.dance = T + 5; }); }
      if (E.t <= 4 && !this.bye) { this.bye = 1; say2(this, 'Cảm ơn cả nhà! Mai em lại ghé nha!', 3.5); this.path = [[-160, YD]]; confetti(); owner(this.n > 2 ? noi('singVui') : noi('singNhat'), 2, 2); if (this.n > 2) folk.forEach(q => { if (q.st === 'sit' && !q.npc) served({ p: q, k: 0, n: 1 }); }); }
      if (E.t < -3) { E.k = ''; this.bye = 0; }
    },
    draw(L) { L.push([this.y, () => { const h = 256, m = !this.path.length, b = Math.abs(sin(T * 5.6)); shadow(this.x, this.y, .88, 60); shadow(this.x + 115, this.y, .78, 48); vsp(m && Math.floor(T / 1.8) % 2 ? 5 : 4, this.x, this.y - b * 8, h, this.dir < 0 && !m, m ? sin(T * 5.6) * .04 : 0); vsp(6, this.x + 115, this.y, 131 + b * 6, false); }]); },
    top() { if (!this.path.length) for (let i = 0; i < 6; i++) { const k = (T * .5 + i / 6) % 1; g.globalAlpha = 1 - k; txt(i % 2 ? '🎵' : '🎶', this.x + 115 + sin(i * 2 + T * 2) * 60, this.y - 146 - k * 150, 28, '#fff', { a: 'center', f: '"Segoe UI Emoji"' }); } g.globalAlpha = 1; if (T < this.sayT) bubble(this.say, this.x + 95, this.y - 266, { z: 26, max: 290 }); },
    hud() { if (E.t > 19) title2('Ca sĩ tới rồi!', 'Gõ “nhảy” để quẩy cùng cả quán', 4, 160); }
  },
  // ----- uống nhanh quá bị buốt não, gõ "ấm" -----
  hot: {
    start() { const p = victims(1, true)[0]; if (!p) return false; this.p = p; E.t = 17; p.hot = 1; this.w = new Set(); this.need = clamp(Math.ceil(guests().length / 5), 1, 4); talkUp(p, 'Lạnh quá! Buốt não rồiii!', 4); go(p, [[p.x, p.y + 45]], 'run', 2.3); sfx('tra'); owner(noi('hotMo', { n: nameOf(p) }), 3, 3, 6); return true; },
    end(s, by) { const p = this.p; p.hot = 0; if (here(p) && p.st === 'run') back(p); E.k = ''; talkUp(p, s, 4); if (by) { owner(noi('hotCuu', { n: by.name, q: nameOf(p) }), 2, 3); pop(p.x, p.y - 200, 'Ấm rồiii!', '#ffd9a0', 44); sfx('tra'); order(by, 0, 1, true); order(p, 0, 1, true); } },
    hear(p, k) { if (!/ (am|nong|gung|cuu) /.test(k)) return false; if (p === this.p) { talkUp(p, 'Trà ấm! Ai cứu tôi với!', 3); return true; } enter(p); this.w.add(p); pop(this.p.x, this.p.y - 210, '+1 ly trà ấm', '#ffd9a0', 34); if (this.w.size >= this.need) this.end('Sống rồi! Cảm ơn ' + p.short + '!', p); return true; },
    step(dt) { E.t -= dt; const p = this.p; if (!here(p) || p.st === 'out') { p.hot = 0; E.k = ''; return; } if (p.st === 'run' && !p.path.length) { const r = Math.floor(rnd(ROW.length)); const y = LANE(r), x = rnd(120, W - 120); p.path = Math.abs(y - p.y) > 20 ? [[p.x < 540 ? 364 : 716, p.y], [p.x < 540 ? 364 : 716, y], [x, y]] : [[x, y]]; if (Math.random() < .6) talkUp(p, pickOne(['LẠNH! LẠNH!', 'Buốt tận óc luôn!', 'Đông đá cái đầu rồi!', 'Mẹ ơi cứu con!']), 2); } if (E.t <= 0) { owner(noi('hotHet'), 2, 2); this.end('Phù… não rã đông rồi!'); } },
    top() { const p = this.p, s = scaleAt(p.y); if (here(p)) flame(p.x + p.dir * 14 * s, p.y - (p.st === 'run' ? 272 : 182) * s, s * 1.15, p.dir); },
    hud() { const p = this.p; title2('Buốt não rồi!', `Gõ “ấm” để cứu ${p.npc ? 'khách' : p.short} · ${this.w.size}/${this.need} ly`); txt('🥶', 150, 214 + sin(T * 8) * 6, 84, '#fff', { a: 'center', f: '"Segoe UI Emoji"' }); }
  },
  // ----- boy phố ghé quán làm ồn, cả phòng THẢ TIM là hai anh ngại quá tự về. KHÔNG ném / đánh / giật đồ / doạ (TikTok từng cảnh cáo bạo lực) -----
  boypho: {
    start() {
      if (folk.length < 3) return false; E.t = 25; this.n = 0; this.st = 'in'; this.need = raidNeed();
      this.g = [['Đại Bàng', 0, -120, 385], ['Sói', 4, W + 120, 735]].map(([ten, b, x, x1], i) => ({ ten, b, x, y: YD, dir: i ? -1 : 1, path: [[x1, YD]], seed: i * 1.9, sayT: -9 }));
      say2(this.g[0], 'Boy phố tới rồi đây!', 3.5); sfx('in'); owner(noi('boyMo'), 3, 3, 6); return true;
    },
    hear() { return false; },
    tim(n) {
      if (this.st === 'bye') return; this.n += n; for (let i = 0; i < Math.min(3, n); i++) { const o = pickOne(this.g); hearts.push({ x: o.x + rnd(-40, 40), y: o.y - rnd(60, 200), l: 1, s: rnd(24, 40), v: rnd(60, 130), w: rnd(6) }); }
      if (this.n >= this.need) { confetti(); sfx('win'); this.ve('Nhiều tim quá, ngại ghê! Tụi em về đây!', 'Bye cả nhà nha!'); owner(noi('boyWin'), 2, 3, 5); }
    },
    ve(a, b) { this.st = 'bye'; say2(this.g[0], a, 3.5); say2(this.g[1], b, 3.5); this.g[0].path = [[-200, YD]]; this.g[1].path = [[W + 200, YD]]; },
    step(dt) {
      E.t -= dt; let het = true; for (const o of this.g) if (!follow(o, dt, 190)) het = false;
      if (this.st === 'in' && het) { this.st = 'eat'; this.g[0].dir = 1; this.g[1].dir = -1; }
      if (this.st === 'eat' && Math.random() < dt * .6 && this.g.every(q => T > q.sayT)) say2(pickOne(this.g), pickOne(['Boy phố là phải ngầu!', 'Quán này đông vui ghê!', 'Cho tụi anh xin tí chú ý!', 'Tóc anh đẹp không mấy em?', 'Ai thả tim là anh ngại đó nha!']), 2.6);
      if (E.t <= -4 && this.st !== 'bye') { this.ve('Đứng mỏi chân rồi, về thôi!', 'Mai tụi anh ghé tiếp!'); owner(noi('boyVe'), 2, 2); } // chờ thêm 4 giây đếm tim tới muộn
      if (this.st === 'bye' && this.g.every(o => !o.path.length)) E.k = '';
    },
    draw(L) { for (const o of this.g) L.push([o.y, () => { const s = scaleAt(o.y), di = o.path.length > 0, t = T * 5.7 + o.seed; shadow(o.x, o.y, s, 60); spr('giangho', o.b + (di ? walkFrame(t) : Math.floor(T / 1.4 + o.seed) % 2 ? 3 : 0), o.x, o.y - (di ? Math.abs(sin(t * Math.PI / 2)) * 5 : 0), s, o.dir < 0); }]); },
    top() { for (const o of this.g) if (o.x > 20 && o.x < W - 20 && T < o.sayT) bubble(o.say, o.x, o.y - 345 * scaleAt(o.y), { z: 24 }); },
    hud() { if (this.st === 'bye') return; alertBox(() => { txt('Thả tim để boy phố đi!', -20, -36, 54, GOLD, { a: 'center', f: SIGN, w: 400, max: 760 }); txt(E.t > 0 ? Math.ceil(E.t) + 's' : 'đếm…', 432, -36, 44, CREAM, { a: 'center', w: 800, max: 110 }); bar(-455, 12, 910, 46, this.n / this.need, `${Math.min(this.n, this.need)} / ${this.need} tim`, 28); }); }
  },
};
let partyT = -9; // >T: cả quán nhún theo nhạc
