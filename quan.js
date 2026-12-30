// ===== QUÁN NƯỚC VỈA HÈ =====
const Q = new URLSearchParams(location.search);
let C = loadCfg(), T = 0, paused = false, panel = window.opener;
let KS = 1; // độ nét khung vẽ, điện thoại yếu tự hạ xuống
const post = o => { if (window.MOBILE) return MOBILE.post && MOBILE.post(o); try { panel && panel.postMessage(o, '*'); } catch (e) {} };
const stat = { conn: 'Đang tìm TikFinity…', ok: false, viewers: 0, fps: 0, cmt: 0, like: 0, fol: 0, coin: 0, xien: 0, tra: 0, xx: 0, luot: 0 };

// ---------- MẶT BẰNG ----------
const scaleAt = y => clamp(.7 + (y - 1017) * .0001, .69, .77);
// 5 hàng x 3 bàn x 2 ghế = 30 chỗ (2026-12-24, bớt 1 hàng để phóng to). YS: lối phụ quán, YD: chỗ đứng chờ, YL: lối đi ngang, DL: lối trước mỗi hàng
const YS = 894, YD = 904, YL = 934, DL = 36;
const ROW = [1017, 1175, 1333, 1491, 1649].map(y => ({ y, s: scaleAt(y) })), TX = [190, 540, 890], SEATS = [];
ROW.forEach((r, i) => TX.forEach((x, j) => [-1, 1].forEach(d => SEATS.push({ x: x + d * 88, y: r.y, s: r.s, d, row: i, tx: x, p: null }))));
const STAND = [838, 1000, 361, 520].map(x => ({ x, y: 862, s: .6, d: x < 540 ? -1 : 1, stand: true, p: null }));
let hideT = 0; // >0: bàn ghế đang được giấu đi

// ---------- KHÁCH ----------
const P = new Map(), folk = [], NPCN = ['Khách quen', 'Khách vãng lai'];
let badRe = null;
function buildBad() { const w = C.badWords.split(',').map(s => s.trim()).filter(Boolean).map(s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')); badRe = w.length ? new RegExp('(^|[^\\p{L}])(' + w.join('|') + ')(?=$|[^\\p{L}])', 'giu') : null; }
buildBad();
function clean(s) { s = String(s || '').normalize('NFC').replace(/https?:\S+|www\.\S+/gi, '').replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, ''); return badRe ? s.replace(badRe, '$1***') : s; }
function person(o) { return Object.assign({ x: 0, y: 0, st: 'off', path: [], dir: 1, seat: null, plates: [], eat: 0, gut: 0, say: '', sayT: -9, act: T, last: T, seed: rnd(9), jump: 0, ftT: -99, likes: 0, paid: 0, t0: 0, coins: 0 }, o); }
// NAM / NỮ: TikTok không cho biết giới tính nên chỉ đoán theo tên hiển thị, không rõ thì ngẫu nhiên; khách gõ "nam" / "nữ" để tự chọn, game nhớ lại
// nhân vật: 0-3 khach1, 4-7 khach2 (bỏ 4 chú áo nâu, 6 cô áo tím vì user không muốn người già), 8-11 khach3, 12-15 khach4, 16-19 khach5, 20-23 khach6 (khách trẻ mới)
const NV = { m: [1, 3, 7, 9, 11, 13, 15, 17, 19, 21, 23], f: [0, 2, 5, 8, 10, 12, 14, 16, 18, 20, 22] }, ALLC = [...NV.m, ...NV.f];
let CHON = {}; try { CHON = JSON.parse(localStorage.getItem('quannuoc_nv') || '{}') || {}; } catch (e) {}
function setCh(p, ch) { p.ch = ch; p.sxK = false; if (!p.id || /^thu_/.test(p.id)) return; delete CHON[p.id]; CHON[p.id] = ch; const k = Object.keys(CHON); if (k.length > 3000) delete CHON[k[0]]; try { localStorage.setItem('quannuoc_nv', JSON.stringify(CHON)); } catch (e) {} }
const DIEM = new Map(), boP = (k, q) => { if (q.eat > 0) DIEM.set(k, q.eat); P.delete(k); }; // DIEM: số điểm của khách đã dọn khỏi bộ nhớ, quay lại thì trả đủ
function who(u) {
  let p = P.get(u.id);
  if (!p) {
    let h = 0; for (const c of u.id) h = (h * 31 + c.charCodeAt(0)) >>> 0; const name = clean(u.name).trim() || 'Bạn xem', sx = guessSex(u.name || '', u.id);
    p = person({ id: u.id, name, short: cut(name, 13), av: face0(name, h * 137 % 360), ch: ALLC.includes(CHON[u.id]) ? CHON[u.id] : sx ? NV[sx][h % NV[sx].length] : ALLC[h % ALLC.length], sxK: !sx && !CHON[u.id], isNew: true }); if (TIM[u.id] && nhoTim(u.id)) p.likes = TIM[u.id][0] % C.timTra || 0; p.eat = DIEM.get(u.id) || 0; DIEM.delete(u.id); P.set(u.id, p);
    if (P.size > 3000) for (const [k, q] of P) { if (q.st === 'off' && T - q.last > 900) boP(k, q); if (P.size < 2500) break; }
  }
  if (u.pic && u.pic !== p.pic) { p.pic = u.pic; const im = new Image(); im.referrerPolicy = 'no-referrer'; im.onload = () => p.av = faceImg(im); im.src = u.pic; }
  p.last = T; return p;
}
const here = p => p.st !== 'off', guests = () => folk.filter(p => !p.npc);
// XẾP GHẾ. Chỉ bình luận (hoặc tặng quà) mới được vào ngồi. Vắng: ngồi tới khi thoát live.
// Kín chỗ mà có người chờ: người tặng quà luôn được ưu tiên; người chỉ bình luận ngồi ít nhất 20 giây rồi nhường cho người chờ kế tiếp theo thứ tự.
// Người tặng quà ngồi ít nhất 30 giây, chỉ nhường cho người tặng nhiều hơn.
const MINSIT = 20, MINPAID = 30; let yT = -9, O_WAIT = [];
// THỨ TỰ ƯU TIÊN (user chốt 2026-12-23): quà to > quà nhỏ > thả đủ tim được trà > chỉ bình luận; cùng hạng thì ai chờ trước vào trước
const TIMSIT = 60, hang = p => p.paid > 0 ? 1 + p.paid : p.tim ? .5 : 0;
// UỐNG TRÀ: uống lần lượt từng ly, mỗi ly 60 giây; từ 6 ly trở lên uống nhanh hơn để cả bàn xong trong khoảng 5 phút. Còn ly thì người bình luận không giành ghế được
const LYS = 60, LYMAX = 300, ANS = [LYS, 90, 120, 150, 180, 240, 360, 480], ANMAX = [LYMAX, 360, 420, 480, 540, 600, 720, 900], uong = (n, k = 0) => Math.min(ANS[k], ANMAX[k] / Math.max(1, n)), soLy = p => p.plates.reduce((a, q) => a + (q.k ? 0 : q.n), 0);
const minSit = q => q.paid ? MINPAID : MINSIT, quota = q => 60 + 20 * Math.sqrt(q.paid); // gọi món (tặng quà) được ngồi lâu: hoa hồng ~1 phút 20, 30 xu ~3 phút, 199 xu ~6 phút, 500 xu ~8 phút; còn đang ăn (món trên bàn) thì không phải nhường
const pending = () => new Set([...O.q, ...O.ready, ...STAFF.map(w => w.o), ...(O.cook ? O.cook.b : [])].filter(Boolean).map(o => o.p));
// ai phải nhường ghế cho người đang chờ (v = số xu người chờ đã tặng):
//  - người chỉ bình luận: ngồi đủ 20 giây là nhường, ai vào trước nhường trước
//  - người tặng ít hơn người chờ: ngồi đủ 30 giây là nhường
//  - người tặng quà đã hết giờ ngồi của mức quà: nhường cho người tặng quà khác; im lặng (không tim, không bình luận) quá 90 giây thì nhường cả người bình luận (thường là đã thoát live)
// luôn chọn người ưu tiên THẤP NHẤT: chỉ bình luận → thả tim (ít ly trước) → tặng quà nhỏ. Người thấp hơn vừa vào, chưa ngồi yên thì chờ vài giây chứ không đuổi người cao hơn thay
const hangN = q => !q.paid && q.tim && !soLy(q) && q.t0 && T - Math.max(q.t0, q.timT || 0) >= TIMSIT ? 0 : hang(q); // người thả tim uống hết ly rồi thì ngang người chỉ bình luận
function yielder(v) { const pd = pending(), c = folk.filter(q => { if (q.npc || !q.seat || q.seat.stand || q.st !== 'sit' || !q.t0 || pd.has(q) || T - q.t0 < (v > 0 && !q.paid ? 5 : minSit(q))) return false; if (!q.paid) return v > 0 || !soLy(q) && (!q.tim || T - Math.max(q.t0, q.timT || 0) >= TIMSIT); const an = q.plates.length > 0, het = !an && T - Math.max(q.t0, q.gT || 0) >= quota(q); return q.paid < v && !an || het && (v > 0 || T - q.act > 90); }).sort((a, b) => hangN(a) - hangN(b) || soLy(a) - soLy(b) || a.t0 - b.t0)[0]; return c && hangN(c) > 0 && folk.some(q => !q.npc && q.seat && !q.seat.stand && !q.paid && hangN(q) < hangN(c) && (v > 0 || !soLy(q)) && !pd.has(q) && (q.st === 'walk' || q.st === 'sit')) ? undefined : c; }
const waiting = () => folk.filter(q => q.seat && q.seat.stand && q.st === 'sit').concat(O_WAIT.map(w => w.p));
function freeSeat(npc, v) {
  const f = SEATS.filter(s => !s.p); if (npc) return f.length > 6 ? pickOne(f) : null;
  if (f.length) { const m = Math.min(...f.map(s => s.row)); return pickOne(f.filter(s => s.row === m)); } // ngồi hàng trên trước vì hàng dưới bị bình luận TikTok che
  const o = folk.find(p => p.npc && p.seat && p.st === 'sit') || (hideT <= 0 && yielder(v)); if (!o) return null;
  const s = o.seat, tim = o.tim, ly = o.npc ? 0 : soLy(o); if (!o.npc) talkUp(o, ly ? `Nhường ghế chút, cô giữ ${ly} ly cho nha!` : 'Nhường ghế nha, bình luận để vào lại!', 4); leave(o); if (ly) { o.tim = tim; o.wq = luot(); O_WAIT.push({ p: o, t: T }); } yT = T; return s; // còn ly thì tự xếp hàng vào lại, không cần bình luận
}
function queueStep() { // người đang chờ (đứng hoặc chưa vào được) lần lượt vào ghế, quà to trước
  O_WAIT = O_WAIT.filter(w => T - w.t < (w.p.paid ? 900 : 240) && (!here(w.p) || w.p.st === 'out')); if (T - yT < .5 || hideT > 0) return;
  // hai lớp chờ: vài người đứng cạnh quầy vào ghế trước, chỗ đứng trống thì người chờ kế tiếp mới ra quầy đứng
  const hon = (a, b) => hang(b) - hang(a) || (a.wq || 0) - (b.wq || 0), sau = O_WAIT.map(w => w.p).filter(q => !here(q)).sort(hon)[0];
  if (sau && !SEATS.some(q => !q.p) && STAND.some(q => !q.p || q.p.st === 'sit' && hang(q.p) < hang(sau))) enter(sau, false, false, 'dung');
  const dung = STAND.filter(q => q.p).map(q => q.p), p = dung.length ? dung.filter(q => q.st === 'sit' || q.st === 'walk').sort(hon)[0] : O_WAIT.map(w => w.p).sort(hon)[0]; if (!p) return; // quà to trước, cùng hạng thì ai chờ trước vào trước
  if (here(p) && p.seat && p.seat.stand) { const s = freeSeat(false, p.paid); if (!s) return; if (p.seat) p.seat.p = null; p.seat = s; s.p = p; p.t0 = 0; go(p, [[p.x, YL], [s.x < p.x ? s.tx + 175 : s.tx - 175, YL], [s.x < p.x ? s.tx + 175 : s.tx - 175, s.y + DL], [s.x, s.y + DL], [s.x, s.y]]); }
  else enter(p, false, false, true); yT = T;
}
let soLuot = 0; const luot = () => T + ++soLuot * 1e-6; // giờ bắt đầu chờ, tới cùng lúc vẫn phân biệt trước sau
const side = x => x < 540 ? -110 : W + 110;
function go(p, pts, st, fast) { p.path = pts; p.st = st || 'walk'; p.fast = fast || 1; }
function enter(p, soft, vip, goi) { // goi: queueStep đã gọi tới lượt // khách bước vào quán
  const ret = p.st === 'out'; if (here(p) && !ret) return true; if (ret && p.npc) return false; const xep = !goi && !p.npc && !SEATS.some(q => !q.p) && waiting().some(q => q !== p && hang(q) >= hang(p)); let s = xep || goi === 'dung' ? null : freeSeat(p.npc, p.paid); // kín chỗ mà đã có người chờ ngang hạng hoặc cao hơn: xếp hàng, không chen (kể cả người vừa nhường ghế bình luận lại)
  if (!s && !p.npc) { s = (goi || !O_WAIT.some(w => w.p !== p && hang(w.p) >= hang(p))) && STAND.find(q => !q.p) || null; if (!s) { const q = STAND.map(q => q.p).filter(q => q && q.st === 'sit' && hang(q) < hang(p)).sort((a, b) => hang(a) - hang(b) || soLy(a) - soLy(b) || b.wq - a.wq)[0]; if (q) { s = q.seat; const v = q.paid, m = q.tim; leave(q); q.paid = v; q.tim = m; q.wq = q.wq || luot(); O_WAIT.push({ p: q, t: T }); } } if (!s) { const w = O_WAIT.find(w => w.p === p); if (w) w.t = T; else { if (O_WAIT.length >= 200) O_WAIT.splice(O_WAIT.findIndex(w => !w.p.paid) >>> 0, 1); p.wq = luot(); O_WAIT.push({ p, t: T }); } } } if (!s) return false; const wq = s.stand ? (O_WAIT.some(w => w.p === p) ? p.wq : luot()) : 0; O_WAIT = O_WAIT.filter(w => w.p !== p);
  p.seat = s; s.p = p; p.plates = p.con && T - p.conT < 900 ? [{ k: 0, n: p.con, t: uong(p.con), d: uong(p.con), b: 5 }] : []; if (p.plates.length) p.tim = 1; p.con = 0; p.goi = 1; p.conM = []; p.gut = 0; p.act = T; p.t0 = 0; p.wq = wq; if (!ret) { p.x = side(s.x); p.y = s.y + DL; } { const L = p.x < 540 ? 365 : 715; go(p, [...(ret ? [[L, p.y], [L, s.y + DL]] : []), [s.x, s.y + DL], [s.x, s.y]], 'walk', s.stand ? 1.6 : 1); } if (!folk.includes(p)) folk.push(p); if (!p.npc && !ret) { stat.luot++; sfx('in'); }
  if (p.due && p.due.length) { const d = p.due; p.due = []; for (const o of d) order(p, o.k, o.n, true, o.from); } // món đã tặng lúc còn chờ ghế: giờ mới vào bếp
  return true;
}
function leave(p, fast) { if (!p.npc && p.seat && p.plates.length) { p.con = soLy(p); p.conT = T; p.conM = p.plates.filter(q => q.k); p.plates = []; p.goi = 0; } p.paid = 0; p.tim = 0; const s = p.seat; if (s) { s.p = null; p.seat = null; } go(p, [[p.x, p.y + DL], [side(p.x), p.y + DL]], 'out', fast); }
function back(p) { const s = p.seat; if (s) go(p, [[s.x, s.y + DL], [s.x, s.y]], 'walk', 1.5); else { p.st = 'out'; p.path = [[side(p.x), p.y]]; } }
function talkUp(p, s, t = 4.5, auto) { if (auto && folk.filter(q => T < q.sayT).length > 3) return; p.say = cut(s, 46); p.sayT = T + t; }
function walkStep(p, dt) {
  const w = p.path[0]; if (!w) return true; const dx = w[0] - p.x, dy = w[1] - p.y, d = Math.hypot(dx, dy), v = 175 * (p.fast || 1) * dt * scaleAt(p.y) / .64; if (Math.abs(dx) > 3) p.dir = dx > 0 ? 1 : -1;
  if (d <= v) { p.x = w[0]; p.y = w[1]; p.path.shift(); } else { p.x += dx / d * v; p.y += dy / d * v; } return !p.path.length;
}

// Hiểu lời khách nói về giới tính: "nữ", "nữ nha cô", "em là con gái mà", "đổi sang nam", "sao em lại là nam" (nghĩa là game chọn sai), "sai giới tính rồi"
function chonSex(k, nu, s = '') { // k: câu không dấu có dấu cách 2 đầu, nu: đang là nhân vật nữ
  if (/năm|nấm|nằm|nắm|trái|trải|gãi|gài|nụ/i.test(s.normalize('NFC'))) return '';
  const t = k.trim().replace(/ (nha|nhe|nhé|a|ah|ma|co|co oi|co tham|chu|di|oi|voi|luon|day|do|roi|vay|the|ta|hen|z|hihi|haha|hehe|please|pls)(?= |$)/g, '').replace(/^(co oi|co|da|a|u|uh) /, '').trim(), X = '(nam|trai|con trai|dan ong|boy|male|nu|gai|con gai|phu nu|girl|female)', TOI = '(toi|tui|to|em|minh|con|chau|anh|chi|tao|t|e|m|c)', g = s => /^(nam|trai|con trai|dan ong|boy|male)$/.test(s) ? 'm' : 'f', kia = nu ? 'm' : 'f'; let r;
  if (/^(anh|chi|em) (trai|gai)$/.test(t)) return '';
  if (/(sai|nham|nhầm|lon) (roi )?(gioi tinh|nhan vat nam|nhan vat nu)/.test(t)) return kia;
  if (r = t.match(new RegExp('^(sao |tai sao |ua sao |ua )' + TOI + '?.{0,12}?(la|thanh|ra|bien thanh) ' + X + '$'))) return g(r[4]) === 'm' ? 'f' : 'm';
  if (r = t.match(new RegExp('^' + TOI + ' (khong|ko|k|hong|dau) (phai )?(la )?' + X + '$'))) return g(r[5]) === 'm' ? 'f' : 'm';
  if (r = t.match(new RegExp('^(?:' + TOI + ' )?(?:la |muon |muon lam |lam |chon |chon lam |doi |doi sang |doi thanh |doi nhan vat |doi nguoi |doi nhan vat sang |doi nguoi sang |doi qua |cho (?:em|toi|tui|minh|con) (?:lam |la |thanh |sang )?|gioi tinh |nhan vat |chon nhan vat )?' + X + '$')))  return g(r[2]); return '';
}

// ---------- CÔ CHỦ + BẾP + PHỤ QUÁN ----------
const O = { pose: 0, poseT: 0, say: '', sayT: -9, q: [], cook: null, ready: [], late: [], card: null, ban: [], banT: 0 };
const STAFF = [0, 1, 2].map(i => ({ x: 520 + i * 60, y: YS, st: 'idle', path: [], dir: 1, seed: i, o: null, home: 520 + i * 60 }));
// voice: 0 không đọc, 1 thường (đông thì bỏ), 2 quan trọng, 3 khẩn. ngan: câu đọc ngắn hơn khi cô đang bận nói
function owner(s, pose = 2, voice = 1, t = 4.5, ngan) { O.say = s; O.sayT = T + t; O.pose = pose; O.poseT = T + Math.min(t, 3); if (voice) speak(ngan && (speaking || vq.length) ? ngan : s, voice - 1); }
const giftTen = m => giftImg(m.g) ? ((QUA.find(q => q.n === m.g) || {}).v || m.g) : 'quà ' + m.c + ' xu'; // tên quà tiếng Việt, quà chưa có hình thì nói số xu
function order(p, k, n, gift, from) {
  if (!enter(p, false, gift)) { if (gift) { p.due = p.due || []; if (!p.due.length) p.dueT = T; const d = p.due.find(q => q.k === k && q.from === from); if (d) d.n += n; else p.due.push({ k, n, from }); } return; } // chưa có ghế: giữ đơn, có ghế là làm ngay, không mất đơn
  const same = O.q.find(q => q.p === p && q.k === k && q.gift === gift); if (same) { if (gift) same.n += n; return; }
  const o = { p, k, n, gift, from }; if (gift) { const v = q => C.menu[q.k].c * q.n, i = O.q.findIndex(q => !q.gift || v(q) < v(o)); i < 0 ? O.q.push(o) : O.q.splice(i, 0, o); } else if (O.q.length < 8 && O.ready.length < 8) O.q.push(o);
}
function keepDue(o) { if (!o.gift || o.p.npc) return; const p = o.p; p.due = p.due || []; if (!p.due.length) p.dueT = T; const d = p.due.find(q => q.k === o.k && q.from === o.from); if (d) d.n += o.n; else p.due.push({ k: o.k, n: o.n, from: o.from }); } // khách bị mời đứng dậy lúc món chưa tới: giữ món, ngồi lại là mang ra
// ĐIỂM TÍNH HẠNG VUA TRÀ: cứ 1 xu = 5 điểm nên quà nào cũng công bằng; trà đá = 1 điểm (làm tròn trăm cho món từ 80 xu)
const diem = k => { const v = 5 * (k ? C.menu[k].c : 0); return k ? Math.max(5, v >= 400 ? Math.round(v / 100) * 100 : v) : 1; }, soX = n => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, '.');
function served(o) { // món đã tới bàn: giữ đủ mọi loại món khách đã gọi, không bỏ món nào
  const p = o.p; if (!here(p) || p.st === 'out') return keepDue(o); const m = C.menu[o.k], e = p.plates.find(q => q.k === o.k); if (e) { e.n += o.n; e.d = uong(e.n, o.k); e.t = Math.min(e.t, e.d); } else { p.plates.push({ k: o.k, n: o.n, t: uong(o.n, o.k), d: uong(o.n, o.k), b: 5 }); } for (const q of p.plates) if (q.k && q.n < 2) q.t = Math.max(q.t, 40); if (!o.k && o.gift && p.tim) p.timT = T;
  const pt = (o.gift ? m.p : Math.min(1, m.p)) * o.n; dx = (o.gift && !o.mien ? diem(o.k) : 1) * o.n; p.eat += dx; if (o.k !== LAO) p.gut += pt; if (o.k) stat.xien += o.n; else if (o.gift) stat.tra += o.n; if (o.k === 1 && o.gift) stat.xx += o.n; sfx('tra'); pop(p.x, p.y - 190 * scaleAt(p.y), o.k ? '+' + soX(dx) + ' điểm' : 'mát lạnh!', GOLD);
  if (o.from && o.from !== p) talkUp(p, 'Cảm ơn ' + o.from.short + ' đã mời nha!', 4, 1); else if (Math.random() < .5) talkUp(p, pickOne(o.k === LAO ? ['Cho xin mồi lửa cô ơi!', 'Để làm một bi cho tỉnh!', 'Điếu cày đây rồi!'] : !o.k ? ['Mát quá cô ơi!', 'Trà đá đúng vị luôn!', 'Đã khát ghê!'] : ['Ngon quá cô ơi!', 'Mát tới tận óc!', 'Uống là ghiền luôn!', 'Cho con thêm đá!', 'Đúng vị vỉa hè!']), 3, 1);
}
function kitchen(dt) {
  if (hideT > 0) { for (const w of STAFF) { if (w.o) { O.ready.push(w.o); w.o = null; } if (w.st !== 'idle') { if (w.st !== 'home') { w.st = 'home'; w.path = [[w.home, YS]]; } w.fast = 2.6; if (walkStep(w, dt)) { w.st = 'idle'; w.dir = 1; } } } return; }
  // đông đơn thì cô nướng nhiều phần một lượt, nướng nhanh hơn: không để khách chờ lâu
  if (!O.cook && O.q.length) { const b = O.q.splice(0, clamp(1 + Math.floor(O.q.length / 2), 1, 6)); O.cook = { o: b[0], b, t: clamp(1.8 - O.q.length * .25, .3, 1.8) }; O.pose = b.some(o => o.k) ? 0 : 1; O.poseT = 0; }
  if (O.cook && (O.cook.t -= dt) <= 0) { O.ready.push(...O.cook.b); O.cook = null; }
  for (const w of STAFF) {
    if (w.st === 'idle') {
      const i = O.ready.findIndex(o => o.p.st === 'sit' && o.p.seat || o.p.st === 'off' || o.p.st === 'out' && !o.p.seat); if (i < 0) continue; const o = O.ready.splice(i, 1)[0]; if (o.p.st !== 'sit') { keepDue(o); continue; } if (w !== STAFF[0] && O.ready.length < 1 && STAFF[0].st === 'idle') { O.ready.push(o); continue; }
      const s = o.p.seat, X = s.stand ? s.x - s.d * 58 : s.x - s.d * 30; w.o = o; w.st = 'go'; w.path = s.row > 0 ? [[X < w.x ? s.tx - 175 : s.tx + 175, w.y + 20], [X < w.x ? s.tx - 175 : s.tx + 175, s.y + 28], [X, s.y + 28]] : [[X, s.y + 24]]; w.fast = 1.8 + Math.min(1.6, (O.ready.length + O.q.length) * .2);
    } else if (w.st === 'go') { if (walkStep(w, dt)) { w.st = 'put'; w.t = .5; w.dir = w.o.p.seat ? w.o.p.seat.d * -1 : 1; if (here(w.o.p) && w.o.p.x < w.x) w.dir = -1; } }
    else if (w.st === 'put') { if ((w.t -= dt) <= 0) { const row = w.o.p.seat && w.o.p.seat.row; served(w.o); O.ready = O.ready.filter(o => { if (o.p.st === 'sit' && o.p.seat && o.p.seat.row === row) { served(o); return false; } return true; }); w.o = null; w.st = 'home'; w.path = [[w.x < 365 || w.x > 540 && w.x < 715 ? 365 : 715, w.y], [w.x < 365 || w.x > 540 && w.x < 715 ? 365 : 715, YL - 10], [w.home, YS]]; w.fast = 2.2; } }
    else if (w.st === 'home' && walkStep(w, dt)) { w.st = 'idle'; w.dir = 1; }
  }
}

// ---------- SỰ KIỆN VUI ----------
const E = { k: '', t: 0, next: 45, i: 0, off: [], likes: 0, need: 0, rain: 0 };
const EV = ['rat', 'sing', 'boypho', 'hot', 'raid', 'rain']; // boypho = thả tim cho boy phố đi, không bạo lực; bản ném ghế đã bỏ vì TikTok cảnh cáo
function startEv(k) {
  if (E.k) return false;
  if (FUN[k]) { E.k = k; if (FUN[k].start()) return true; E.k = ''; return false; }
  if (k === 'raid') {
    if (folk.length < 4) return false; E.k = 'raid'; E.st = 'warn'; E.t = RAID_T; E.likes = 0; E.need = raidNeed(); sfx('coi'); owner(noi('raidMo'), 3, 3, 8);
    E.off = [0, 1].map(i => ({ x: W + 130 + i * 110, y: 884 + i * 30, dir: -1, seed: i, path: [[790 + i * 140, 884 + i * 30]], fast: .42 })); return true;
  }
  if (k === 'rain') { E.k = 'rain'; E.t = 24; owner(noi('rain'), 2, 2, 6); return true; }
  return false;
}
// TRẬT TỰ: cả phòng thả tim xin chú bỏ qua. Đủ tim: chú quay về, quán bán tiếp. Thiếu tim: cả quán ôm ghế chạy.
// Số tim cần tính theo tốc độ thả tim thật của phòng trong 1 phút qua (phòng đông cần nhiều hơn, phòng vắng ít thôi).
// TikTok gom tim lại gửi chậm vài giây, nên hết giờ vẫn chờ thêm vài giây để đếm nốt tim tới muộn.
const RAID_T = 25, RAID_CHO = 4; let LK = [];
function raidNeed() { LK = LK.filter(l => T - l[0] < 60); const r = LK.reduce((a, l) => a + l[1], 0) / 60; return clamp(Math.round(Math.max(30, r * RAID_T * .55, stat.viewers * .2) / 10) * 10, 30, 600); }
function raidAdd(n) {
  if (E.k !== 'raid' || E.st !== 'warn' && E.st !== 'count') return; E.likes += n; if (E.likes < E.need) return;
  E.st = 'win'; E.t = 7; sfx('win'); confetti(); owner(noi('raidWin'), 2, 3, 6);
  E.off[0].say = pickOne(['Thấy cả phòng xin quá, lần này chú bỏ qua!', 'Thôi được, tim nhiều thế chú tha!']); E.off[0].sayT = T + 4;
  for (const w of E.off) { w.path = [[W + 220, w.y]]; w.fast = .9; }
  folk.forEach(p => { if (p.st === 'sit' && Math.random() < .4) talkUp(p, pickOne(['Hú hồn!', 'Cảm ơn chú!', 'Uống tiếp thôi!', 'Thả tim cứu quán thành công!']), 4); });
}
function events(dt) {
  if (!E.k) { E.next -= dt; if (E.next <= 0) { for (let i = 0; i < EV.length && !E.k; i++) { const k = EV[E.i++ % EV.length]; if (C[k]) startEv(k); } E.next = E.k ? C.event * rnd(.8, 1.25) : 15; } }
  hideT = Math.max(0, hideT - dt); E.rain += ((E.k === 'rain' ? 1 : 0) - E.rain) * dt * 1.2;
  if (FUN[E.k]) FUN[E.k].step(dt);
  if (E.k === 'rain' && (E.t -= dt) <= 0) E.k = '';
  if (E.k === 'raid') {
    E.t -= dt; for (const w of E.off) { const d = walkStep(w, dt); if (E.st === 'lose') w.stop = d; }
    if (E.st === 'warn' && Math.floor(E.t) !== E.tk) { E.tk = Math.floor(E.t); if (E.tk % 5 === 0) sfx('coi'); }
    if (E.st === 'warn' && E.t <= 0) { E.st = 'count'; E.t = RAID_CHO; }
    if (E.st === 'count' && E.t <= 0) { E.st = 'lose'; E.t = 7; hideT = 6.4; sfx('coi'); owner(noi('raidThua'), 3, 3, 6); folk.forEach(p => { if (p.st === 'sit' || p.st === 'walk') go(p, [[p.x, p.y + 30], [side(p.x) + (p.x < 540 ? -rnd(120) : rnd(120)), p.y + 30]], 'run', 2.7); }); E.off[0].say = 'Từ từ, coi chừng đổ nước!'; E.off[0].sayT = T + 4; }
    if (E.t <= 0 && (E.st === 'win' || E.st === 'lose')) { const w = E.st; E.k = ''; folk.forEach(p => { if (p.st === 'fake') p.st = 'sit'; }); if (w === 'win') { E.bye = 8; } else { folk.forEach(p => { if (p.st === 'run') back(p); }); owner(noi('raidXong'), 2, 2); E.off.forEach(o => { o.path = [[W + 200, o.y]]; o.fast = 1.2; }); E.bye = 6; } }
  }
  if (E.bye > 0) { E.bye -= dt; for (const w of E.off) walkStep(w, dt); }
}
let goalAt = 0;

// ---------- XỬ LÝ BÌNH LUẬN / QUÀ ----------
const pk = (...a) => a.find(v => v !== undefined && v !== null && v !== ''), streak = new Map();
// dò trên: chữ bỏ dấu + '|' + chữ còn dấu. Tên tắt dễ nhầm (trà/trả, chanh/chảnh, sữa/sửa) thì phải có dấu hoặc đứng một mình
const ASK = [[/thuoc lao|dieu cay|(hut|rit|lam|ban|xin|goi) (1 |mot |dieu |bi )*(thuoc|dieu|bi) | thuốc \|/, LAO], [/sua khong lo|sữa (to|bự) /, 6], [/khổng lồ|(tra|chanh|ly|coc) khong lo|dai gia/, 7], [/tra sua|\|.* sữa | sua \|/, 4], [/tra chanh|\|.* chanh | chanh \|/, 1], [/tra tac|tra quat|\|.* (tắc|quất) (?!đường)| tac \|/, 3], [/tra dao|\|.* đào | dao \|/, 5], [/tra da | trà | tra \|/, 0], [/\|.* nước | nuoc \|| khat | uong (di|gi) /, 1]];
const askText = s => ' ' + noMark(s).replace(/[^a-z0-9]+/g, ' ').trim() + ' | ' + String(s).normalize('NFC').toLowerCase().replace(/[^\p{L}0-9]+/gu, ' ').trim() + ' ';
function askDish(s) { const t = askText(s).replace(/ (kiểm|điều|thanh) tra /g, ' '), one = !/ .* \|/.test(t.replace(/^ /, '')); for (const [r, i] of ASK) { const m = r.exec(t); if (m && (!/ \|$/.test(m[0]) || one || / (cho|ly|coc|phan|goi|them|1|mot|em|co) \S+ \|/.test(t))) return i; } return -1; }
function comment(p, s) {
  const k = ' ' + noMark(s).replace(/[^a-z0-9@._ ]/g, ' ').replace(/\s+/g, ' ').trim() + ' ', was = here(p); p.act = T; enter(p); if (!s) return; talkUp(p, s); sfx('chat');
  if (FUN[E.k] && FUN[E.k].hear(p, k)) return; if (giaiDo(p, k)) return; if (/ (xin|tha|bo qua|chay|nup) /.test(k)) raidAdd(4);
  if (/ (d?z+o+|1 ?2 ?3|(cung|nang|can) ly) /.test(k) || /^ (do+|vo+|yo+|z+|dz+) $/.test(k)) return dzo(p);
  if (/ tinh tien | ve day | di ve /.test(k)) { if (p.st === 'sit') { owner(noi('tien', { n: p.name, t: Math.max(5, p.eat) }), 2, 1); leave(p); } return; }
  const sx = chonSex(k, NV.f.includes(p.ch), s); if (sx) { if (!NV[sx].includes(p.ch)) setCh(p, pickOne(NV[sx])); else setCh(p, p.ch); return; }
  if (/ doi (nv|nhan vat|nguoi) /.test(k)) { setCh(p, pickOne((NV.m.includes(p.ch) ? NV.m : NV.f).filter(c => c !== p.ch))); return; }
  if (/ doi cho /.test(k) && p.st === 'sit' && !hideT) { const f = SEATS.filter(q => !q.p); if (f.length) { const n = pickOne(f); p.seat.p = null; p.seat = n; n.p = p; go(p, [[p.x, p.y + DL], [n.x, n.y + DL], [n.x, n.y]]); } return; }
  const m = k.match(/ (?:moi|tang|bao) @?([a-z0-9._ ]{2,40})/);
  if (m && !/ca quan/.test(k)) { const sach = x => noMark(x).replace(/[^a-z0-9._ ]/g, ' ').replace(/\s+/g, ' ').trim(), t = m[1].trim(), hop = x => { const a = sach(x.name), b = noMark(x.id); return b && (t + ' ').startsWith(b + ' ') ? 100 : a && (t + ' ').startsWith(a + ' ') ? 50 + a.length : a.startsWith(t) ? 1 : 0; }, q = guests().filter(x => x !== p && hop(x)).sort((a, b) => hop(b) - hop(a))[0]; if (q) { p.inv = q; p.invT = T + 90; owner(noi('ban', { n: p.name, q: q.name }), 2, 1); return; } }
  const i = askDish(s); if (i >= 0) { if (T - p.ftT > 3 || p.ftI !== i) { p.ftT = T; p.ftI = i; const d = C.menu[i], s = noi(i ? 'hoi' : 'hoi0', { n: p.name, q: giftTen(d), t: C.timTra, m: d.n.toLowerCase() }); owner(s, 2, 1, 5.5); O.card = { p, s, t: T, k: i }; O.hoi = { p, k: i, g: d.g, t: T }; sfx('hoi'); O.sayT = T; } return; } // món nào cũng phải tặng quà, riêng trà đá thì thả đủ tim
  if (was && / (hi|hello|alo|chao|xin chao) /.test(k)) greet(p, true); else camOn(p, 'cmt');
}
function greet(p, f) { if (!f && !p.isNew) return; p.isNew = false; const s = noi('hi', { n: p.name }); owner(s, 2, C.greet ? 1 : 0); O.card = { p, s, t: T }; }
let dzoT = -99;
function dzo(p) { if (T - dzoT < 8) return; dzoT = T; sfx('dzo'); folk.forEach(q => { if (q.st === 'sit') q.jump = .9 + rnd(.3); }); big('Zôôô!', `${p.short} hô cả quán`); speak(noi('dzo'), 1); }
function gift(p, each, n, name, url) {
  p.act = T; const coins = Math.max(1, each) * n, L = C.menu; let k = L.findIndex(m => m.g && (!each || each >= m.c) && [m.g, (QUA.find(q => q.n === m.g) || {}).v].some(q => q && noMark(q) === noMark(name).trim()));
  if (k < 0) { k = 1; L.forEach((m, i) => { if (i && each >= m.c && m.c >= L[k].c) k = i; }); } // quà lạ: lấy món đắt nhất mà giá quà đủ
  const to = p.inv && T < p.invT && here(p.inv) ? p.inv : p; to.paid += coins; to.gT = T; if (to !== p) { p.paid += coins; enter(p); } p.inv = null; p.isNew = false; sfx('gift', coins);
  const cu = O.ban.find((b, i) => b.p === p && b.name === name && b.k === k && (i > 0 || b.t < 2)); // tặng liên tiếp cùng quà: gộp số lượng, không xếp hàng dài
  if (cu) cu.n += n; else { O.ban.push({ p, name, n, k, t: 0, im: giftImg(name, url) }); if (O.ban.length > 6) O.ban.splice(1, O.ban.length - 6); }
  if (!cu || k > 3) { const s = noi('q' + k, { n: p.name }); owner(s, 2, k > 3 ? 3 : 2, 6, noi('qn', { n: p.name })); O.card = { p, s, t: T, k }; }
  order(to, k, n, true, to !== p ? p : null); to.eat += Math.max(0, 5 * coins - diem(k) * n); // quà lạ giá lẻ: phần xu dư cũng được cộng điểm
}
// SỔ TIM: nhớ số tim lẻ của từng người 6 tiếng, đóng mở lại game không bị đếm lại từ 0
let TIM = {}, timDirty = false; const nhoTim = id => !Q.has('pre') && !Q.has('test') && !/^thu_/.test(id);
if (!Q.has('pre') && !Q.has('test')) { try { TIM = JSON.parse(localStorage.getItem('quannuoc_tim') || '{}') || {}; } catch (e) {} for (const k in TIM) if (!(Date.now() - TIM[k][1] < 216e5)) delete TIM[k];
  setInterval(() => { if (!timDirty) return; timDirty = false; const k = Object.keys(TIM); if (k.length > 4000) k.sort((a, b) => TIM[a][1] - TIM[b][1]).slice(0, k.length - 3000).forEach(i => delete TIM[i]); try { localStorage.setItem('quannuoc_tim', JSON.stringify(TIM)); } catch (e) {} }, 3000); }
// BÙ TIM: live đông TikTok không gửi hết tin thả tim. So tổng tim cả phòng với số tim game nhận được để biết hụt bao nhiêu phần, rồi cộng bù theo tỉ lệ (tối đa gấp 3)
const BU = { base: 0, last: 0, got: 0, t: -99, le: 0 };
function buTim(n, tong) {
  if (!(tong > 0)) return n; if (!BU.last || T - BU.t > 30 || tong < BU.last * .5) { BU.base = BU.last = tong; BU.got = 0; BU.t = T; return n; }
  BU.last = Math.max(BU.last, tong); BU.got += n; BU.t = T; if (BU.got > 1500) { BU.got /= 2; BU.base = BU.last - (BU.last - BU.base) / 2; }
  const k = BU.got < 50 ? 1 : clamp((BU.last - BU.base) / BU.got, 1, 3); BU.le += n * k; const r = Math.floor(BU.le + 1e-6); BU.le -= r; return Math.max(n, r);
}
// mỗi người cứ đủ C.timTra tim (100) là được 1 trà đá; đếm riêng từng người, không cộng chung
function timTra(p, n) {
  const M = C.timTra, a = p.likes; p.likes += n; const ly = Math.floor(p.likes / M) - Math.floor(a / M);
  if (p.id && nhoTim(p.id)) { TIM[p.id] = [p.likes % M, Date.now()]; timDirty = true; } if (ly > 0) post({ k: 'log', s: `🥤 ${p.name}: đủ ${M} tim, tặng ${ly} trà đá` });
  if (ly > 0) { p.isNew = false; p.tim = 1; p.timT = T; order(p, 0, ly, true); sfx('hoi'); if (here(p)) pop(clamp(p.x, 170, W - 170), p.y - 215 * scaleAt(p.y), `${M} tim = 1 trà đá!`, GOLD, 32); }
  else if (here(p) && Math.floor(p.likes / (M / 4)) > Math.floor(a / (M / 4))) pop(clamp(p.x, 170, W - 170), p.y - 215 * scaleAt(p.y), `${p.likes % M}/${M} tim`, '#ffb3b3', 28);
  return ly > 0;
}
function like(p, n, tong) { p.act = T; sfx('tim'); const duTra = timTra(p, buTim(n, tong)); LK.push([T, n]); if (LK.length > 400) LK.splice(0, 100); raidAdd(n); if (E.k === 'boypho') FUN.boypho.tim(n); // thả tim: được cảm ơn, chưa có ghế (bình luận mới được vào ngồi)
  if (!duTra) camOn(p, 'tim'); if (here(p)) for (let i = 0; i < Math.min(3, n); i++) hearts.push({ x: p.x + rnd(-20, 20), y: p.y - 210 * scaleAt(p.y), l: 1, s: rnd(22, 38), v: rnd(60, 130), w: rnd(6) }); if (hearts.length > 70) hearts.splice(0, 10); }
// TikTok không báo ai thoát, chỉ báo số người đang xem: khách nhiều hơn số đó thì người vắng tên / im lâu nhất đứng dậy về
let overT = 0; const real = () => guests().filter(p => !/^thu_/.test(p.id) && (p.st === 'sit' || p.st === 'walk' || p.st === 'fake' || p.st === 'run' && !p.wc && !(E.k === 'raid' || E.k === 'hot')));
// QUÁ ĐÔNG, chờ ghế hơn 20 giây: cô gói món mang về luôn, khách tặng quà không bao giờ bị lỡ món
// gói toàn trà đá thì chỉ hiện chữ, cô không đọc (người xem thả tim nhiều, đọc hết thì không nói được gì khác)
function mangVe(p) { const d = p.due; p.due = []; let s = ''; for (const o of d) { const m = C.menu[o.k]; p.eat += diem(o.k) * o.n; if (o.k) stat.xien += o.n; else stat.tra += o.n; if (o.k === 1) stat.xx += o.n; s += (s ? ', ' : '') + (o.n > 1 ? o.n + ' ' : '') + m.n.toLowerCase(); }
  sfx('serve', 1); pop(716, 740, '🛍 ' + p.short + ': mang về', GOLD, 30); if (d.every(o => !o.k)) return; const c = noi('kin', { n: p.name, s }); owner(c, 2, 2, 6, noi('kinn', { n: p.name })); O.card = { p, s: c, t: T, k: d[d.length - 1].k }; }
// TỰ SỬA mỗi giây: live dài 3–4 tiếng không để khách nào kẹt đứng / kẹt ghế
// KHÁCH RỜI ĐI mà trên bàn còn đồ (thoát live, tính tiền, chờ ghế lâu quá): cô gói hết mang về. Có món quà thì cô đọc tên, chỉ có trà đá thì hiện chữ. Quay lại trong 15 phút vẫn uống tiếp số ly còn
function goiVe(p) { p.goi = 1; const L = [...(p.conM || []).map(q => ({ k: q.k, n: q.n })), ...(p.con ? [{ k: 0, n: p.con }] : [])]; p.conM = []; if (!L.length) return; const s = L.map(q => (q.n > 1 ? q.n + ' ' : '') + C.menu[q.k].n.toLowerCase()).join(', ');
  sfx('serve', 1); pop(716, 740, `🛍 ${p.short}: mang về ${s}`, GOLD, 30); pops[pops.length - 1].l = 2.4; if (L.some(q => q.k)) owner(noi('goi', { n: p.name, s }), 2, 2, 6, noi('goin', { n: p.name })); }
function heal() {
  for (const p of P.values()) if (p.goi === 0 && !p.seat && (p.st === 'off' || p.st === 'out') && !O_WAIT.some(w => w.p === p)) { goiVe(p); break; }
  for (const s of [...SEATS, ...STAND]) if (s.p && (s.p.seat !== s || !here(s.p) || s.p.st === 'out')) s.p = null;
  for (let i = folk.length - 1; i >= 0; i--) {
    const p = folk[i]; if (folk.indexOf(p) !== i || p.st === 'off') { folk.splice(i, 1); continue; }
    if (p.seat && p.seat.p !== p) { if (p.seat.p) { p.seat = null; if (p.st !== 'out' && p.st !== 'run') leave(p); } else p.seat.p = p; }
    if ((p.st === 'sit' || p.st === 'walk' || p.st === 'fake') && !p.seat) { leave(p); continue; }
    if (p.st === 'fake' && hideT <= 0 && E.k !== 'raid') p.st = 'sit'; // kẹt "giả vờ" sau trật tự
    if (p.st === 'walk' && !p.path.length) p.path = [[p.seat.x, p.seat.y]];
    if (p.st === 'run' && !p.path.length && !p.wc && E.k !== 'raid' && !(E.k === 'hot' && FUN.hot.p === p)) back(p); // chạy xong mà không ai gọi về
    if (p.st === 'out') { p.outT = (p.outT || 0) + 1; if (p.outT > 25) { p.st = 'off'; p.outT = 0; folk.splice(i, 1); } } else p.outT = 0;
    if (!isFinite(p.x) || !isFinite(p.y)) { p.x = side(540); p.y = YL; if (p.seat) { p.seat.p = null; p.seat = null; } p.st = 'off'; folk.splice(i, 1); }
  }
  for (const w of STAFF) { w.stuck = w.st !== 'idle' && w.x === w.lx && w.y === w.ly && w.st !== 'put' ? (w.stuck || 0) + 1 : 0; w.lx = w.x; w.ly = w.y; if (w.stuck > 4 || !isFinite(w.x)) { if (w.o) O.ready.push(w.o); w.o = null; w.x = w.home; w.y = YS; w.path = []; w.st = 'idle'; w.stuck = 0; } }
  if (E.k === 'boypho' && !(E.t > -25)) E.k = '';
  if (O.cook && !(O.cook.t < 30)) { O.ready.push(...(O.cook.b || [O.cook.o])); O.cook = null; }
  if (E.k === 'raid' && !(E.t > -20)) { E.k = ''; hideT = 0; folk.forEach(p => { if (p.st === 'fake') p.st = 'sit'; else if (p.st === 'run') back(p); }); }
  if (speaking && Date.now() - spT > 15000) { dungNoi(); speaking = false; vol(); } // giọng đọc treo
  // khách không có mặt mà còn món nợ (kể cả người đã rời hàng chờ): quà chờ 20 giây thì gói mang về; trà đá do thả tim thì chờ có ghế tới 90 giây
  for (const p of new Set([...O_WAIT.map(w => w.p), ...P.values()])) if (p.due && p.due.length && !here(p) && T - (p.dueT || 0) > (p.due.some(d => d.k) || !p.tim ? 20 : 90)) { mangVe(p); break; }
  if (P.size > 1500) for (const [k, q] of P) { if (q.st === 'off' && !folk.includes(q) && !O_WAIT.some(w => w.p === q) && T - q.last > 300 && !(q.due && q.due.length)) boP(k, q); if (P.size < 1200) break; }
}
const vang = p => T - p.act > 180 && !p.plates.length; // im lặng quá 3 phút, bàn trống: nhiều khả năng đã thoát live, về trước
function roomSync(n, top) {
  const g = real(), now = new Set(top); for (const p of g) if (now.has(p.id)) p.top = 1; else if (p.top === 1) p.top = -1;
  const over = g.length - n; if (over <= 0) { overT = 0; return; } if (!overT) overT = T; const w = T - overT; if (n && w < 4) return;
  g.filter(p => !n || T - p.act > 8 && (!now.has(p.id) || w > 25)).sort((a, b) => now.has(a.id) - now.has(b.id) || vang(b) - vang(a) || hang(a) - hang(b) || !!a.plates.length - !!b.plates.length || (a.top || 0) - (b.top || 0) || a.act - b.act).slice(0, over).forEach(p => leave(p));
}
// người mới bấm vào live: cô chủ gọi tên mời vào quán, lần lượt, đông thì gộp 3 tên một câu
let DEN = [], DAPQ = [];
function camOn(p, k) { if (/^(tim|fol|share)$/.test(k) && !here(p)) k += '2'; p.isNew = false; p.co = p.co || {}; if (T - (p.co[k] || -999) < 30) return; p.co[k] = T; DEN = DEN.filter(d => d.p !== p || !/moi|lai/.test(d.k)); DEN.push({ p, t: T, k }); if (DEN.length > 12) DEN.shift(); } // cùng 1 người: 30 giây mới cảm ơn lại
// ---------- CÔ CHỦ MỜI BẤM GIỎ HÀNG ----------
let gioT = Q.has('test') ? 1e9 : 30;
function moiGio() { O.gioN = (O.gioN || 0) + 1; gioT = T + C.gioS * rnd(.85, 1.2); owner(noi('gio', { m: C.gioM || 'trà và đồ uống' }), 2, 2, 6.5); }
function gioStep() { // tới giờ thì đợi cô rảnh miệng mới mời; đợi quá 6 giây thì chen vào, trừ lúc trật tự / sự kiện đang cần khách bình luận
  if (!C.gio || T < gioT || hideT > 0 || E.k && E.k !== 'rain') return;
  if (T < gioT + 6 && (T < O.sayT + .4 || speaking || O.ban.length || O.hoi && T - O.hoi.t < 6)) return; moiGio();
}
// LÚC RẢNH: cứ C.doS giây cô đố vui một câu tặng trà đá
const DOT = 32; // giây chờ đáp án (hình live tới người xem trễ vài giây nên để dài)
let tamT = Q.has('test') ? 1e9 : 40, DOV = null, DOC = null, doTui = [], saiT = -99;
function doVui() { // hiện câu đố lên màn hình, ai bình luận đúng trước được 1 trà đá
  if (!doTui.length) doTui = DO.map((_, i) => i).sort(() => Math.random() - .5); const i = doTui.pop(); DOV = { i, t: T, con: DOT }; tamT = T + DOT; sfx('hoi'); owner(noi('doMo') + ' ' + DO[i].q, 2, 2, 8);
}
function tamStep(dt) {
  if (DOV && DOV.con > 0) { if (hideT <= 0 && E.k !== 'raid') DOV.con -= dt; return; } // đang chờ đáp án
  if (!DOV && (!C.dovui || T < tamT || !guests().length)) return; if (T < O.sayT + 1 || speaking || O.ban.length || hideT > 0 || E.k && E.k !== 'rain' || O.hoi && T - O.hoi.t < 5) return;
  if (!DOV) return doVui(); tamT = T + C.doS * rnd(.85, 1.2); owner(DO[DOV.i].a, 2, 2, 5.5); DOV = null;
}
function giaiDo(p, k) {
  const ngan = k.trim().split(' ').length <= 8 && !/ (tha|ban|tang) (\w+ )?tim /.test(k), nay = (s, c) => { if (here(p)) pop(clamp(p.x, 170, W - 170), p.y - 215 * scaleAt(p.y), s, c, 34); }, noiSau = s => { if (T - saiT > 9) { saiT = T; p.isNew = false; DAPQ.push({ p, s, t: T }); } };
  if (!DOV) { if (DOC && ngan && p !== DOC.p && T - DOC.t < 12 && DO[DOC.i].r.test(k)) { nay('Đúng mà chậm xíu!', CREAM); noiSau(noi('cham', { n: p.name })); return true; } return false; }
  if (ngan && DO[DOV.i].r.test(k)) {
    DOC = { i: DOV.i, p, t: T }; DOV = null; tamT = T + C.doS; p.isNew = false; nay('Đúng rồi! +1 trà đá', GOLD); sfx('win'); confetti(); owner(noi('dung', { n: p.name }), 2, 3, 6.5); order(p, 0, 1, true); post({ k: 'log', s: `🥤 ${p.name}: đáp đúng câu đố, tặng 1 trà đá` }); return true;
  }
  if (ngan && /^ (la )?(con|cai|qua|trai|cay|hoa|nui|quan|xa|lich|benh|duong|cau) /.test(k) && !/^ (con|cai) (muon|nay|kia|gi) /.test(k)) { nay('Chưa đúng, đoán nữa đi!', CREAM); noiSau(noi('sai', { n: p.name })); return true; } // đoán sai: không nhầm thành gọi món
  return false;
}
function inviteStep() {
  if (!DEN.length && !DAPQ.length) return; DAPQ = DAPQ.filter(d => T - d.t < 20); DEN = DEN.filter(d => T - d.t < 45 && (!/moi|lai/.test(d.k) || !here(d.p))); if (!DEN.length && !DAPQ.length || T < O.sayT + .4 || speaking || O.ban.length || hideT > 0 || E.k === 'raid') return;
  if (DAPQ.length && !(O.vuaDap && DEN.length)) { const d = DAPQ.shift(); O.vuaDap = 1; owner(d.s, 2, 1, 5.5); O.card = { p: d.p, s: d.s, t: T }; return; } O.vuaDap = 0; // trả lời bình luận xen kẽ với mời khách / cảm ơn
  const k = DEN[0].k, g = DEN.filter(d => d.k === k).slice(0, DEN.length > 2 ? 3 : 1), a = g.map(d => d.p); DEN = DEN.filter(d => !g.includes(d));
  const s = noi(k, { n: a.length > 1 ? a.slice(0, -1).map(p => p.short).join(', ') + ' và ' + a[a.length - 1].short : a[0].name }); owner(s, 2, !/moi|lai/.test(k) || C.greet ? 1 : 0, 4.5); O.card = { p: a[0], s, t: T };
}
// PHIÊN LIVE: trong 1 phiên điểm giữ nguyên, sang phiên khác xoá hết. Nhận ra phiên mới: mã phòng đổi; hoặc có báo tắt live rồi im hơn 30 giây mới có tin lại; hoặc 15 phút liền không có tin nào
const PLIVE = { room: '', het: 0, tin: 0 };
function phienMoi() {
  DIEM.clear(); TIM = {}; timDirty = true; streak.clear(); O_WAIT = []; BU.last = BU.le = 0; DEN = []; O.ban = []; O.card = null;
  const bo = o => o.p.npc; O.q = O.q.filter(bo); O.ready = O.ready.filter(bo); for (const o of [...STAFF.map(w => w.o), O.cook && O.cook.o]) if (o && !o.p.npc) o.gift = false;
  for (const p of [...folk]) if (!p.npc && p.st !== 'out') leave(p);
  for (const p of P.values()) if (!p.npc) { p.eat = p.likes = p.paid = p.coins = p.con = p.gut = 0; p.conM = []; p.due = []; p.goi = 1; p.isNew = true; }
  for (const k of ['cmt', 'like', 'fol', 'coin', 'xien', 'tra', 'xx', 'luot']) stat[k] = 0; goalAt = C.goal; TOP = []; king = null; topT = -9; post({ k: 'log', s: '🔄 Phiên live mới: đã xoá hết điểm' });
}
function xetPhien(d, t = Date.now()) {
  const r = String(pk(d.roomId, (d.common || {}).roomId) || ''), im = PLIVE.tin ? t - PLIVE.tin : 0, h = PLIVE.het ? t - PLIVE.het : 0; PLIVE.tin = t;
  if (r && PLIVE.room) { if (r !== PLIVE.room) phienMoi(); PLIVE.het = 0; } else if (h > 3e4 || im > 9e5) { phienMoi(); PLIVE.het = 0; } else if (h > 5e3) PLIVE.het = 0; // tin về lại ngay: chỉ rớt mạng, vẫn phiên cũ
  if (r) PLIVE.room = r;
}
function onRaw(m) {
  const d = m.data || {}, u = d.user || {}, ev = m.event; if (['chat', 'gift', 'like', 'member', 'follow', 'share', 'subscribe', 'roomUser'].includes(ev) && !/^thu_/.test(d.uniqueId || '')) xetPhien(d); if (ev === 'roomUser') { stat.viewers = +d.viewerCount || 0; if (d.viewerCount !== undefined) roomSync(stat.viewers, (d.topViewers || []).map(v => { const q = v.user || v; return String(pk(q.uniqueId, q.userId, '')); })); return; }
  if (ev === 'liveStatusChange' && d.isLive === false || ev === 'streamEnd') { PLIVE.het = PLIVE.het || Date.now(); real().forEach(p => { leave(p); p.goi = 1; }); return; }
  const id = pk(d.uniqueId, u.uniqueId, d.userId, u.userId); if (!id || !['chat', 'gift', 'like', 'member', 'follow', 'share', 'subscribe'].includes(ev)) return;
  const pp = u.profilePicture || {}, p = who({ id: String(id), name: pk(d.nickname, u.nickname, id), pic: pk(d.profilePictureUrl, u.profilePictureUrl, pp.url, (pp.urls || [])[0]) });
  if (ev === 'chat') { const s = clean(pk(d.comment, d.text, '')).trim(); stat.cmt++; post({ k: 'log', s: `💬 ${p.name}: ${s}` }); comment(p, s); }
  else if (ev === 'like') { const n = clamp(+pk(d.likeCount, d.count, 1) || 1, 1, 1000); stat.like += n; like(p, n, +pk(d.totalLikeCount, d.totalLikes, d.total, 0) || 0); }
  else if (ev === 'gift') {
    const gd = d.giftDetails || {}, x = d.extendedGiftInfo || {}, type = +pk(d.giftType, gd.giftType, x.type, 0), rc = Math.max(1, +pk(d.repeatCount, 1) || 1), end = [true, 1, '1', 'true'].includes(d.repeatEnd), each = Math.max(0, +pk(d.diamondCount, gd.diamondCount, x.diamond_count, 0) || 0);
    let n = rc; if (type === 1) { const key = [id, pk(d.giftId, gd.giftName, ''), pk(d.groupId, '')].join('|'), o = streak.get(key), prev = o && rc >= o.rc && T - o.t < 60 ? o.rc : 0; n = rc - prev; if (end) streak.delete(key); else streak.set(key, { rc, t: T }); if (streak.size > 500) streak.delete(streak.keys().next().value); }
    if (n <= 0) return; stat.coin += each * n; p.coins += each * n; const nm = clean(pk(d.giftName, gd.giftName, x.name, 'quà')); post({ k: 'log', s: `🎁 ${p.name}: ${nm} x${n} (${each * n} xu)` }); gift(p, each, n, nm, pk(d.giftPictureUrl, gd.giftPictureUrl, (gd.giftImage || {}).giftPictureUrl, ''));
  } else if (ev === 'follow' || ev === 'subscribe') { stat.fol++; p.act = T; camOn(p, 'fol'); }
  else if (ev === 'share') { p.act = T; camOn(p, 'share'); }
  else if (ev === 'member' && !here(p) && (!p.moi || T - p.moi > 600)) { const k = p.moi ? 'lai' : 'moi'; p.moi = Math.max(1, T); sfx('moi'); DEN.push({ p, t: T, k }); if (DEN.length > 12) DEN.shift(); } // vào xem thôi thì chưa có ghế
}
let nhanT = 0; // lần cuối nhận tin từ buổi live
function connect() {
  if (window.MOBILE) return; // bản điện thoại nối bằng m.js
  let ws; try { ws = new WebSocket(`ws://127.0.0.1:${C.port}/`); } catch (e) { return setTimeout(connect, 3000); } ws.onopen = () => { stat.conn = 'ĐÃ KẾT NỐI TikFinity'; stat.ok = true; };
  ws.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch (x) { return; } if (!/^(config|state_update)$/.test(m.event)) nhanT = Date.now(); try { onRaw(m); } catch (x) { post({ k: 'log', s: '⚠ Lỗi xử lý sự kiện: ' + x.message }); } }; ws.onclose = () => { stat.conn = 'Chưa kết nối – hãy mở TikFinity Desktop'; stat.ok = false; setTimeout(connect, 3000); };
}

// ---------- HIỆU ỨNG ----------
let hearts = [], pops = [], conf = [], smoke = [], leaves = [], bigT = null;
function pop(x, y, s, c, z = 32) { if (pops.length > 24) pops.shift(); pops.push({ x, y, s, c, z, l: 1 }); }
function big(a, b) { bigT = { a, b, t: 0 }; }
function confetti() { for (let i = 0; i < 120; i++) conf.push({ x: rnd(W), y: rnd(-600, 0), vx: rnd(-40, 40), vy: rnd(260, 460), r: rnd(6, 12), c: pickOne(['#ffe45c', '#17a78f', '#ff8f2b', '#ff7ab8', '#fff']), a: rnd(6), l: 5 }); if (conf.length > 300) conf.splice(0, 100); }

function step(dt) {
  T += dt; const hour = folk.filter(p => p.npc).length;
  if (T > (O.npcT || 0)) { O.npcT = T + rnd(2.5, 7); const want = Math.min(C.npc, Math.max(0, SEATS.length - 2 - guests().length)); if (hour < want && hideT <= 0 && !(E.k === 'raid' && E.st !== 'win')) { const n = person({ npc: true, ch: pickOne(ALLC), stay: rnd(60, 160) }); if (enter(n)) n.wish = T + rnd(7, 14); } }
  for (const p of [...folk]) {
    p.jump = Math.max(0, p.jump - dt);
    if (p.st === 'walk') { if (walkStep(p, dt)) { p.st = 'sit'; p.dir = -p.seat.d; p.sit = T; if (!p.seat.stand && !p.t0) p.t0 = T; if (hideT > 0) p.st = 'fake'; } }
    else if (p.st === 'out') { if (walkStep(p, dt)) { p.st = 'off'; folk.splice(folk.indexOf(p), 1); } }
    else if (p.st === 'run') { if (walkStep(p, dt) && p.wc) { p.wc -= dt; if (p.wc <= 0) { p.wc = 0; back(p); talkUp(p, 'Nhẹ cả người! Cho xin thêm ly nữa!', 4); } } }
    else if (p.st === 'sit') {
      for (const q of p.plates) { q.t -= dt; if (q.t <= 0 && q.n > 1) { q.n--; q.t += q.d || LYS; } } p.plates = p.plates.filter(q => q.t > 0);
      if (p.npc) { if (p.wish && T > p.wish) { p.wish = T + rnd(35, 60); if (O.q.length < 3) order(p, 0, 1); } if ((p.stay -= dt) < 0) leave(p); else if (Math.random() < dt * .012) talkUp(p, pickOne(['Cô ơi trà này ngon ghê!', 'Quán này mát có tiếng đó!', 'Uống xong mai tính!', 'Ghế thấp mà ngồi đã ghê!', 'Cho thêm đá cô ơi!']), 3.5, 1); }
      else {
        if (p.sxK && T - p.sit > 7 && T > p.sayT) { p.sxK = false; talkUp(p, 'Gõ nam hoặc nữ để chọn nhân vật!', 6, 1); } // tên không rõ nam nữ: nhắc 1 lần
        if (!p.seat.stand && p.gut >= C.gut && T - p.sit > 3 && p.plates.length && !E.k && Math.random() < dt * .25) { p.gut = 0; talkUp(p, 'Uống nhiều quá… mắc quá! Tránh đường!', 4); sfx('bung'); p.wc = 5; go(p, [[p.x, p.y + DL], [side(p.x), p.y + DL]], 'run', 3); owner(noi('bung', { n: p.name }), 3, 1); }
        else if (T - p.act > C.idle * .75 && !p.asked) { p.asked = 1; owner(noi('them', { n: p.name }), 2, 0); } else if (T - p.act < 5) p.asked = 0;
      }
    }
  }
  queueStep(); gioStep(); inviteStep(); tamStep(dt); kitchen(dt); events(dt);
  if (!goalAt) goalAt = C.goal; if (stat.xx >= goalAt) { goalAt = (Math.floor(stat.xx / C.goal) + 1) * C.goal; big('Cô mời cả quán!', `đủ ${goalAt - C.goal} trà chanh, mời trà đá`); confetti(); sfx('win'); owner(noi('goal'), 2, 3); folk.forEach(q => { if (q.st === 'sit') { const e = stat.xien; served({ p: q, k: 0, n: 1, gift: false }); stat.xien = e; } }); }
  if (T > O.poseT && T > (O.idT || 0)) { O.idT = T + rnd(2.5, 5); if (!O.cook) O.pose = O.pose === 1 ? 0 : 1; }
  if (O.ban.length && O.hoi) O.hoi.t = Math.max(O.hoi.t, Math.min(T, O.hoi.t + dt)); // chờ bảng cảm ơn xong mới tính giờ
  if (O.ban.length) { O.ban[0].t += dt; if (O.ban[0].t > (O.ban.length > 4 ? .9 : O.ban.length > 2 ? 1.6 : 3.4)) O.ban.shift(); }
  if ((O.healT = (O.healT || 0) - dt) <= 0) { O.healT = 1; heal(); }
  for (const h of hearts) { h.y -= h.v * dt; h.l -= dt * .7; } hearts = hearts.filter(h => h.l > 0); for (const q of pops) { q.y -= 55 * dt; q.l -= dt * .8; } pops = pops.filter(q => q.l > 0);
  for (const q of conf) { q.x += q.vx * dt; q.y += q.vy * dt; q.l -= dt; } conf = conf.filter(q => q.l > 0 && q.y < H);
  for (const q of smoke) { q.y -= 80 * dt; q.x += (q.v + sin(T * 1.5 + q.r) * 12) * dt; q.r += 24 * dt; q.l -= dt * .42; } smoke = smoke.filter(q => q.l > 0);
  if (Math.random() < dt * .35) leaves.push({ x: rnd(W), y: 180, v: rnd(60, 110), s: rnd(9, 15), w: rnd(6), c: pickOne(['#e83fa8', '#f27cc6', '#7fae3c']), e: rnd(1000, 1650) }); for (const q of leaves) { if (q.y < q.e) { q.y += q.v * dt; q.x += sin(T * 2 + q.w) * 40 * dt; } else q.s -= dt * 2; } leaves = leaves.filter(q => q.s > 1); laoStep(dt);
  if (bigT && (bigT.t += dt) > 2.8) bigT = null; if (bots) botStep(dt);
}

// ---------- HÚT THUỐC LÀO ----------
// mỗi vòng 11,6 giây, khớp tiếng mp3: 0-5 rít (than đỏ) → 5-5,4 nín → 5,4-8 nhả khói → 8-9,8 say lảo đảo → nghỉ
let khoi = [], laoT = -9; const HOC = [15, 22]; // hai nhân vật áo đồng phục đeo ba lô: không cho cầm điếu, đổi sang người lớn cùng giới
const hutThuoc = p => p.st === 'sit' && p.seat && !p.seat.stand && p.plates.some(q => q.k === LAO);
// miệng từng nhân vật khi ngồi: [x, y] trên tờ ảnh ...t
const MIENG = { 0: [913, 116], 1: [914, 497], 2: [914, 889], 3: [915, 1270], 5: [937, 505], 7: [943, 1287], 8: [902, 168], 9: [911, 566], 10: [908, 942], 11: [901, 1326], 12: [910, 169], 13: [911, 564], 14: [910, 952], 15: [916, 1341], 16: [908, 176], 17: [911, 560], 18: [913, 949], 19: [911, 1322], 20: [909, 181], 21: [915, 552], 22: [909, 940], 23: [917, 1325] };
function mieng(p) { const b = BOX[SH(p.ch) + 't'][p.ch % 4 * 4 + 3], m = MIENG[p.ch] || [b[0] + b[2] * .62, b[1] + b[3] * .18]; return [clamp(b[0] - 896, -b[2] * .62, -b[2] * .38) + m[0] - b[0], m[1] - b[1] - b[3]]; }
const nhipLao = p => (T - p.hutT) % 11.6, DAI = 122, GOC = .3; // DAI: điếu dài bao nhiêu, GOC: độ nghiêng
function laoStep(dt) {
  for (const p of folk) {
    if (!hutThuoc(p)) { p.hutT = 0; continue; } if (!p.hutT) p.hutT = T - rnd(1);
    if (HOC.includes(p.ch)) p.ch = pickOne((NV.m.includes(p.ch) ? NV.m : NV.f).filter(c => !HOC.includes(c)));
    const c = nhipLao(p), s = scaleAt(p.y) * NORM(p.ch), [mx, my] = mieng(p), d = p.dir < 0 ? -1 : 1;
    if (c < .3 && T - laoT > 6.5) { laoT = T; sfx('lao'); }
    if (c > 5.4 && c < 8 && Math.random() < dt * 11 * sin((c - 5.4) / 2.6 * Math.PI)) khoi.push({ x: p.x + d * (mx + 5) * s, y: p.y + my * s, vx: d * rnd(26, 60), vy: -rnd(16, 38), r: rnd(6, 10), l: 1, a: rnd(.5, .8), w: rnd(6) });
    if (c < 5 && Math.random() < dt * 4) khoi.push({ x: p.x + d * (mx + 36) * s, y: p.y + (my + 67) * s, vx: rnd(-5, 5), vy: -rnd(20, 34), r: 3, l: .7, a: .4, w: rnd(6) });
    if (c > 8 && c - dt <= 8 && Math.random() < .45) talkUp(p, pickOne(['Phê quá cô ơi!', 'Say thuốc rồi, từ từ…', 'Rít một hơi tỉnh cả người!', 'Ơ… sao quán quay quay vậy?', 'Đã! Cho xin ngụm trà đá!']), 3, 1);
  }
  for (const q of khoi) { q.x += (q.vx + sin(T * 1.6 + q.w) * 9) * dt; q.y += q.vy * dt; q.vx *= 1 - dt * .9; q.r += 13 * dt; q.l -= dt * .42; } khoi = khoi.filter(q => q.l > 0); if (khoi.length > 260) khoi.splice(0, khoi.length - 260);
}
let KHOI = null;
function veKhoi() { if (!khoi.length) return; if (!KHOI) KHOI = layer(96, 96, () => { const q = g.createRadialGradient(48, 48, 2, 48, 48, 48); q.addColorStop(0, 'rgba(244,247,248,.95)'); q.addColorStop(.5, 'rgba(236,241,243,.5)'); q.addColorStop(1, 'rgba(230,236,240,0)'); g.fillStyle = q; g.fillRect(0, 0, 96, 96); });
  for (const q of khoi) { g.globalAlpha = q.a * Math.min(1, q.l * 1.4); g.drawImage(KHOI, q.x - q.r * 1.7, q.y - q.r * 1.7, q.r * 3.4, q.r * 3.4); } g.globalAlpha = 1; }
function veDieu(p, x, y, s, rot) { // điếu cày vẽ TRƯỚC người nên đầu gối, bàn tay che phần đuôi: nhìn như đang giữ điếu
  const c = nhipLao(p), [mx, my] = mieng(p), z = DAI / 564, keo = c < 5.4 || c > 9.8 ? 0 : 1; // nhả khói thì hạ điếu ra khỏi miệng
  g.save(); g.translate(x, y); if (rot) g.rotate(rot); g.scale(p.dir < 0 ? -s : s, s); g.translate(mx + 2 + keo * 13, my + 2 + keo * 10); g.rotate(-GOC + keo * .06); g.drawImage(IMG.dieu, -100 * z, -18 * z, 260 * z, 600 * z);
  if (c < 5) glow(63 * z, 335 * z, 12 + sin(T * 22) * 2, '#ff7a1a', .95); g.restore();
}

// ---------- VẼ ----------
let BGC = null; const LEN = 32; // cả khung hình dịch lên bấy nhiêu, tránh phần dưới bị TikTok che
// thu nhỏ cả góc quán cho vừa tỉ lệ người (BW ngang, BS dọc). Chỉ lật gương phần gốc cây bên trái và mẩu tường trơn bên phải (51 px, chưa tới cây quạt)
const BS = .58, BW = .67, BX = 202, BY = 187; // BY cộng LEN: cả khung dịch lên LEN mà cảnh quán vẫn đứng đúng chỗ
function buildBG() { BGC = layer(W, H + LEN, () => {
  const i = IMG.nen, y1 = 1250, h1 = y1 * BS, x1 = BX + 1024 * BW, t = BY / BS; g.imageSmoothingQuality = 'high';
  const wall = () => { g.drawImage(i, 0, 0, 1024, y1, BX, 0, 1024 * BW, h1); g.drawImage(i, 1015, 0, 8, y1, x1 - 1, 0, 60, h1); // tường chính + nối thêm mẩu tường trơn
    g.save(); g.scale(-1, 1); g.drawImage(i, 0, 0, 88, y1, -BX - 1, 0, BX / 2 + 1.5, h1); g.restore(); g.drawImage(i, 0, 0, 88, y1, 0, 0, BX / 2 + 1, h1); // mép trái lật gương
    const w = W - x1 + 6, r = layer(w, h1, () => { const k = w / 2; g.save(); g.scale(-1, 1); g.drawImage(i, 0, 0, 88, y1, -k - .5, 0, k + 1, h1); g.restore(); g.drawImage(i, 0, 0, 88, y1, k, 0, k, h1); g.globalCompositeOperation = 'destination-in'; const q = g.createLinearGradient(0, 0, 50, 0); q.addColorStop(0, 'transparent'); q.addColorStop(1, '#000'); g.fillStyle = q; g.fillRect(0, 0, w, h1); }); g.drawImage(r, x1 - 6, 0); };
  const T0 = layer(W, h1, wall); g.save(); g.translate(0, BY); g.scale(1, -1); g.drawImage(T0, 0, 0, W, t * BS, 0, 0, W, BY); g.restore(); g.drawImage(T0, 0, BY);
  const y0 = Math.round(BY + 993 * BS); g.drawImage(layer(W, 1636 - y0, () => gach(1636 - y0)), 0, y0); datXe(T0); // nền gạch chạy tới chân tường, xe đặt lên trên
  g.drawImage(i, 0, 1312, 1024, 224, 0, 1632, W, 320);
}); }
function fade(h, fn, n = 70) { const c = layer(W, h, fn), o = g; g = c.getContext('2d'); g.globalCompositeOperation = 'destination-in'; const q = g.createLinearGradient(0, 0, 0, n); q.addColorStop(0, 'transparent'); q.addColorStop(1, '#000'); g.fillStyle = q; g.fillRect(0, 0, W, h); g = o; return c; }

const SH = c => 'khach' + (1 + (c >> 2)), NORM = c => c >= 4 && c < 8 ? .91 : 1;
function walkFrame(t) { return [0, 1, 2, 1][Math.floor(t) & 3]; }
let BONG = null; // bóng đổ mềm, vẽ sẵn 1 lần: đậm ở chân, tan dần ra ngoài
function shadow(x, y, s, w = 62) {
  if (!BONG) BONG = layer(160, 48, () => { g.scale(1, .3); const q = g.createRadialGradient(80, 80, 4, 80, 80, 80); q.addColorStop(0, 'rgba(28,12,6,.66)'); q.addColorStop(.45, 'rgba(28,12,6,.46)'); q.addColorStop(.78, 'rgba(28,12,6,.14)'); q.addColorStop(1, 'rgba(28,12,6,0)'); g.fillStyle = q; g.fillRect(0, 0, 160, 160); });
  const rw = w * s * 1.3, rh = 18 * s; g.drawImage(BONG, x - rw, y - 4 * s - rh, rw * 2, rh * 2);
}
function drawPerson(p) {
  const s = scaleAt(p.y) * NORM(p.ch), r = (p.ch % 4) * 4, sh = SH(p.ch), dn = p.dance > T, hop = p.jump > 0 ? Math.abs(sin(p.jump * 9)) * 34 : dn ? Math.abs(sin(T * 8 + p.seed)) * 30 : partyT > T ? Math.abs(sin(T * 5.6 + p.seed * .4)) * 9 : 0, lean = dn ? sin(T * 8 + p.seed) * .13 : 0;
  if (p.st === 'sit' && !p.seat.stand) { shadow(p.x, p.y, s, 74); const hut = p.hutT && hutThuoc(p), c = hut ? nhipLao(p) : 0, say = hut && c > 8 && c < 9.8 ? sin((c - 8) * 7) * .06 : 0, e = p.plates.length && !hut ? sin(T * 3.4 + p.seed) : sin(T * 1.3 + p.seed) * .5; if (hut) veDieu(p, p.x, p.y - hop, s, e * .014 + lean + say); spr(sh + 't', r + 3, p.x, p.y - hop, s, p.dir < 0, e * .014 + lean + say, 1 + e * .008); if (hut) { const n = p.plates.find(q => q.k === LAO).n; if (n > 1) txt('x' + n, p.x + p.dir * 74 * s, p.y - 188 * s, 17, GOLD, { a: 'center', w: 800, s: 4 }); } }
  else if (p.st === 'sit' || p.st === 'fake') { shadow(p.x, p.y, s, 48); spr(sh, r + 1, p.x, p.y - hop - (p.st === 'fake' ? Math.abs(sin(T * 4 + p.seed)) * 14 : 0), s, p.dir < 0); }
  else { const f = p.fast || 1, t = T * 5.2 * Math.min(2, f) + p.seed; shadow(p.x, p.y, s, 60); spr(sh, r + walkFrame(t), p.x, p.y - Math.abs(sin(t * Math.PI / 2)) * 5 * f, s, p.dir < 0, f > 2 ? p.dir * .1 : 0); if (p.st === 'run' && !p.wc && E.k === 'raid') spr('nhanvien', 15, p.x + p.dir * 34, p.y - 120 * s, s * .43, false, p.dir * .3); }
}
function tag(p) {
  const cho = p.seat && p.seat.stand, ngoi = p.st === 'sit' && p.seat && !cho, y = cho ? p.y - 226 * scaleAt(p.y) * 1.5 : p.y - (ngoi ? 57 : 28), big1 = p === king; g.font = `600 20px ${UI}`; const w = Math.min(153, g.measureText(p.short).width + 43 + (big1 ? 23 : 0)), x = clamp(p.x - 0 - w / 2, 4, W - w - 4); shade(1, 8, .4); g.fillStyle = cho ? GOLD : big1 ? CHILI : 'rgba(6,62,55,.92)'; rr(x, y - 14.5, w, 29, 14.5); g.fill(); shade(0); g.strokeStyle = big1 ? GOLD : 'rgba(255,228,92,.45)'; g.lineWidth = 2; g.stroke();
  ava(p, x + 15, y, 11); txt(p.short, x + 32, y + 1, 20, cho ? INK : CREAM, { max: w - 39 - (big1 ? 23 : 0) }); if (big1) txt('👑', x + w - 28, y, 17, '#fff', { f: '"Segoe UI Emoji"' });
}
function bubble(s, x, y, o = {}) { // bóng thoại, y = đỉnh đuôi
  const z = o.z || 21, L = wrap(s, z, o.max || 215, 2); g.font = `600 ${z}px ${UI}`; const w = Math.max(...L.map(l => g.measureText(l).width)) + 34, h = L.length * z * 1.3 + 20, bx = clamp(x - w / 2, o.l || 8, W - w - 8); if (o.t && bx < 280) y = Math.max(y, o.t + h + 12); shade(1); g.fillStyle = PAPER; rr(bx, y - h - 12, w, h, 18); g.fill(); shade(0); g.beginPath(); g.moveTo(clamp(x - 10, bx + 14, bx + w - 34), y - 13); g.lineTo(clamp(x, bx + 22, bx + w - 22), y); g.lineTo(clamp(x + 10, bx + 34, bx + w - 14), y - 13); g.fill(); L.forEach((l, i) => txt(l, bx + w / 2, y - h - 12 + 10 + z * .68 + i * z * 1.3, z, INK, { a: 'center' }));
}
let king = null, TOP = [], topT = -9; const vuaT = [-9, -9, -9]; // vuaT: lúc hạng đó đổi chủ, để loé sáng
// VUA TRÀ: top 3 của khách đang ở quán (ngồi, đứng chờ ghế). Rời quán là gỡ khỏi bảng ngay, người dưới lên thay; quay lại lúc nào trong phiên live thì lên lại với số điểm cũ. Phiên live khác thì xoá hết (phienMoi)
function topXien() { if (T - topT < .5 && T >= topT) return; topT = T; const co = new Set([...folk.filter(p => p.st !== 'out' && p.st !== 'off'), ...O_WAIT.map(w => w.p)]), cu = TOP; TOP = [...P.values()].filter(p => p.eat > 0 && co.has(p)).sort((a, b) => b.eat - a.eat).slice(0, 3); TOP.forEach((p, i) => { if (p !== cu[i]) vuaT[i] = T; }); king = TOP[0] || null; }
const KIM = [['#fff6c4', '#ffd045', '#d18a12', '#8a4b00'], ['#ffffff', '#d5dce4', '#94a0ad', '#56616e'], ['#ffe6cc', '#e6a067', '#a45d2b', '#6a3410']]; // vàng, bạc, đồng: sáng, chính, tối, viền
function sao4(x, y, r, a) { if (a <= 0) return; g.save(); g.globalAlpha *= a; g.translate(x, y); g.fillStyle = '#fffbe0'; g.beginPath(); for (let i = 0; i < 8; i++) { const q = i * Math.PI / 4, k = i % 2 ? r * .2 : r; g.lineTo(sin(q) * k, -cos(q) * k); } g.closePath(); g.fill(); g.restore(); }
function vuongMien(x, y, w, rot) { // vương miện vẽ tay: vàng, 3 viên đá
  g.save(); g.translate(x, y); g.rotate(rot); const h = w * .62, q = g.createLinearGradient(0, -h, 0, 0); q.addColorStop(0, '#fff3a8'); q.addColorStop(.5, '#ffc928'); q.addColorStop(1, '#c97a08');
  g.beginPath(); g.moveTo(-w / 2, 0); g.lineTo(-w * .56, -h * .72); g.lineTo(-w * .24, -h * .4); g.lineTo(0, -h); g.lineTo(w * .24, -h * .4); g.lineTo(w * .56, -h * .72); g.lineTo(w / 2, 0); g.closePath(); shade(1, 6, .45); g.fillStyle = q; g.fill(); shade(0); g.strokeStyle = '#7d4300'; g.lineWidth = 1.6; g.lineJoin = 'round'; g.stroke();
  ell(0, -h * .24, w * .085, w * .1, '#e0262c'); ell(-w * .27, -h * .2, w * .06, w * .07, '#2f8fe0'); ell(w * .27, -h * .2, w * .06, w * .07, '#2f8fe0'); for (const [a, b] of [[-w * .56, -h * .74], [0, -h * 1.02], [w * .56, -h * .74]]) ell(a, b, w * .065, w * .065, '#fff3a8'); g.restore();
}
function bangVua() { // bảng treo ở gốc cây, luôn hiện
  const x = 32, y = 506, w = 226, h = 244, vang = g.createLinearGradient(x, y, x + w, y + h); vang.addColorStop(0, '#fff0a0'); vang.addColorStop(.5, '#d9921a'); vang.addColorStop(1, '#ffe27a');
  g.save(); g.shadowColor = `rgba(255,190,50,${.55 + .3 * sin(T * 3)})`; g.shadowBlur = 20; g.fillStyle = vang; rr(x, y, w, h, 20); g.fill(); g.restore();
  const nen = g.createLinearGradient(0, y, 0, y + h); nen.addColorStop(0, '#10917c'); nen.addColorStop(1, '#04403a'); g.fillStyle = nen; rr(x + 8, y + 8, w - 16, h - 16, 14); g.fill();
  // bóng đèn chạy quanh khung
  const den = (px, py, i) => { const s = (i + Math.floor(T * 5)) % 3 === 0; if (s) glow(px, py, 9, '#ffe9a0', .8); ell(px, py, 2.6, 2.6, s ? '#fffdf0' : '#a8620c'); }; let k = 0;
  for (let i = 0; i < 10; i++) den(x + 18 + i * 21.1, y + 4, k++); for (let i = 0; i < 10; i++) den(x + w - 4, y + 21 + i * 22.4, k++); for (let i = 9; i >= 0; i--) den(x + 18 + i * 21.1, y + h - 4, k++); for (let i = 9; i >= 0; i--) den(x + 4, y + 21 + i * 22.4, k++);
  const cx = x + w / 2, ct = g.createLinearGradient(0, y + 12, 0, y + 44); ct.addColorStop(0, '#fffbd0'); ct.addColorStop(.55, '#ffcf3a'); ct.addColorStop(1, '#f0921a'); txt('Vua Trà', cx, y + 29, 33, ct, { a: 'center', f: SIGN, w: 400, max: 130, s: 5, sc: '#063a33' });
  for (const d of [-1, 1]) sao4(cx + d * 82, y + 28, 9 + 2 * sin(T * 4 + d), .7 + .3 * sin(T * 4 + d));
  [[48, 82], [134, 47], [185, 47]].forEach(([dy, ch], i) => {
    const p = TOP[i], K = KIM[i], c = y + dy + ch / 2, x0 = x + 13, cw = w - 26, moi = clamp(1 - (T - vuaT[i]) / 1.1, 0, 1); g.save(); if (moi > 0) { const z = 1 + sin(moi * Math.PI) * .09; g.translate(cx, c); g.scale(z, z); g.translate(-cx, -c); }
    const q = g.createLinearGradient(x0, y + dy, x0 + cw * .8, y + dy + ch * 1.4); q.addColorStop(0, K[0]); q.addColorStop(.35, K[1]); q.addColorStop(.62, K[0]); q.addColorStop(1, K[2]); g.fillStyle = q; rr(x0, y + dy, cw, ch, 12); g.fill();
    g.save(); rr(x0, y + dy, cw, ch, 12); g.clip(); const r = i ? 16.5 : 22, ax = x0 + (i ? 26 : 32), ay = i ? c : c + 7;
    if (!i) { g.fillStyle = 'rgba(255,255,255,.34)'; for (let j = 0; j < 12; j++) { const a = T * .5 + j * TAU / 12; g.beginPath(); g.moveTo(ax, ay); g.lineTo(ax + cos(a) * 230, ay + sin(a) * 230); g.lineTo(ax + cos(a + .24) * 230, ay + sin(a + .24) * 230); g.fill(); } }
    const sx = x0 - 70 + ((T * .42 + 1 - i * .2) % 1.25) * (cw + 140) / 1; g.globalAlpha = .75; const v = g.createLinearGradient(sx - 26, 0, sx + 26, 0); v.addColorStop(0, 'rgba(255,255,255,0)'); v.addColorStop(.5, 'rgba(255,255,255,.95)'); v.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = v; g.transform(1, 0, -.35, 1, .35 * c, 0); g.fillRect(sx - 26, y + dy - 4, 52, ch + 8); g.restore(); // vệt sáng quét qua
    g.strokeStyle = K[3]; g.lineWidth = 1.5; rr(x0, y + dy, cw, ch, 12); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.65)'; g.lineWidth = 1.2; rr(x0 + 2.5, y + dy + 2.5, cw - 5, ch - 5, 10); g.stroke();
    ell(ax, ay, r + 5, r + 5, K[3]); ell(ax, ay, r + 3.6, r + 3.6, K[0]); if (p) ava(p, ax, ay, r); else { ell(ax, ay, r, r, 'rgba(70,35,15,.55)'); txt('?', ax, ay + 2, r * 1.2, K[0], { a: 'center', w: 800 }); }
    if (!i) vuongMien(ax, ay - r - 1 + sin(T * 3) * 1.6, 37, sin(T * 2.2) * .07); const bx = ax + r * .78, by = ay + r * .78; ell(bx, by, i ? 9 : 11, i ? 9 : 11, K[3]); txt(i + 1, bx, by + 1.2, i ? 15 : 18, '#fff', { a: 'center', w: 800 });
    const tx = ax + r + (i ? 14 : 14), tm = x0 + cw - 7 - tx; if (p) { txt(p.short, tx, c - (i ? 9 : 14), i ? 22 : 27, '#2c0f05', { w: 800, max: tm }); if (i) txt(soX(p.eat) + ' điểm', tx, c + 12, 17, '#5c1408', { w: 700, max: tm }); else { const s = soX(p.eat) + ' điểm'; g.font = `800 20px ${UI}`; const pw = Math.min(tm, g.measureText(s).width + 22); g.fillStyle = CHILI; rr(tx - 2, c + 3, pw, 27, 13.5); g.fill(); txt(s, tx - 2 + pw / 2, c + 17.5, 20, '#ffe9a0', { a: 'center', w: 800, max: pw - 14 }); } } else txt('đang chờ bạn', tx, c + 1, i ? 19 : 21, '#4a2412', { w: 700, max: tm });
    if (moi > 0) { g.globalAlpha = moi * moi * .65; g.fillStyle = '#fff'; rr(x0, y + dy, cw, ch, 12); g.fill(); g.globalAlpha = 1; } g.restore();
  });
  for (let i = 0; i < 6; i++) { const t = T * .8 + i * .37, n = Math.floor(t), f = t - n, a = sin(f * Math.PI), u = (n * 73 + i * 41) % 100 / 100, z = (n * 37 + i * 59) % 100 / 100; sao4(x + 22 + u * (w - 44), y + 54 + z * 70, 5 + 6 * a, a); } // lấp lánh trên thẻ hạng 1
}
// BÀY MÓN: khách gọi bao nhiêu loại thì bày đủ bấy nhiêu. 1-2 loại đặt thẳng lên bàn; từ 3 loại có kệ gỗ nhỏ, mỗi tầng 2 món (7 loại = 4 tầng)
function bayMon(ps, x, y, s, rong) { // x = giữa phần bàn của khách, y = mặt bàn, rong = được dùng cả bàn (người đối diện chưa có món): mỗi tầng 3 món, hình to hơn
  const n = ps.length; if (!n) return; const C1 = rong && n > 2 ? 3 : 2, u = s / .74 * (rong && n > 2 ? 1.16 : 1), cot = 28 * u, tang = 37 * u, z = n > 2 ? 43 : 48, hang = Math.ceil(n / C1), so = [], rongKe = cot * C1 + 4;
  if (hang > 1) { const top = y - (hang - 1) * tang; g.fillStyle = '#6b3d1c'; for (const sx of [-1, 1]) g.fillRect(x + sx * (rongKe / 2 - 1.5) - 1.5, top - 3, 3, y - top + 3); }
  for (let h = hang - 1; h >= 0; h--) { const yy = y - h * tang, L = ps.slice(h * C1, (h + 1) * C1);
    if (h) { g.fillStyle = '#b87a42'; rr(x - rongKe / 2 - 2, yy - 5, rongKe + 4, 6, 2); g.fill(); g.fillStyle = '#7d4a22'; g.fillRect(x - rongKe / 2 - 1, yy, rongKe + 2, 2.5); }
    L.forEach((q, i) => { const fx = x + (i - (L.length - 1) / 2) * cot; foodOn(q.k, fx, yy - (h ? 2 : 0), (n === 1 ? 58 : z) * (q.k > 5 ? 1.14 : 1) * u); if (q.n > 1) so.push([q.n, fx, yy - 2]); }); }
  for (const [m, fx, fy] of so) txt('x' + m, fx, fy, (n > 2 ? 15 : 17) * (rong && n > 2 ? 1.12 : 1), GOLD, { a: 'center', w: 800, s: 4, max: cot });
}
function draw() {
  g.setTransform(KS, 0, 0, KS, 0, -LEN * KS); g.globalAlpha = 1; g.drawImage(BGC, 0, 0);
  const cx = 672, bob = sin(T * (O.pose === 1 ? 9 : 3)) * (O.pose === 3 ? 5 : 2.5); // cô chủ đứng sau xe
  if (O.throwT > T && IMG.vui) vsp(11, cx + 7, 651, VUI[11][1] * O_THROW * .845, false, sin((O.throwT - T) * 9) * .07); else spr('nhanvien', O.pose, cx + (O.pose === 3 ? sin(T * 30) * 3 : 0), 651 + bob, .44, false, O.pose === 2 ? sin(T * 7) * .025 : 0);
  g.drawImage(BGC, 532, 639, 280, 50, 532, 639, 280, 50); // quầy che phần dưới
  for (const q of smoke) { g.globalAlpha = q.l * .2; ell(q.x, q.y, q.r, q.r * .9, '#f4ead8'); } g.globalAlpha = 1;
  const L = [], hid = clamp(hideT > .4 ? 1 - (hideT > 6 ? (hideT - 6) * 1 : 0) : hideT / .4, 0, 1);
  if (hid < 1) ROW.forEach((r, i) => TX.forEach(x => { L.push([r.y - 11, () => { g.globalAlpha = 1 - hid; shadow(x, r.y - 11, r.s, 48); spr('nhanvien', 14, x, r.y - 8, r.s * .6); g.globalAlpha = 1; }]); L.push([r.y + 16, () => { g.globalAlpha = 1 - hid; for (const s of SEATS) if (s.tx === x && s.row === i && s.p && s.p.st === 'sit') { const ps = s.p.plates.filter(q => q.k !== LAO), kia = SEATS.some(z => z !== s && z.tx === x && z.row === i && z.p && z.p.st === 'sit' && z.p.plates.some(q => q.k !== LAO)), ca = !kia && ps.length > 2; bayMon(ps, x + s.d * (ca ? 8 : 29), r.y - 6 - 158 * r.s * .6 - (ps.length > 2 ? 3 : 0), r.s, ca); } g.globalAlpha = 1; }]); }));
  if (hid < 1) for (const s of SEATS) if (!s.p || s.p.st !== 'sit') L.push([s.y - 1, () => { g.globalAlpha = 1 - hid; shadow(s.x, s.y, s.s, 38); spr('nhanvien', 15, s.x, s.y, s.s * .43); g.globalAlpha = 1; }]);
  for (const p of folk) L.push([p.y, () => { drawPerson(p); if (p.st === 'sit' && p.seat && p.seat.stand) bayMon(p.plates, p.x + p.dir * 44, p.y - 150 * scaleAt(p.y), .74); }]);
  for (const w of STAFF) if (hideT <= 0 || w.st !== 'idle') L.push([w.y + (w.st === 'put' ? 4 : 0), () => { if (w.st === 'idle' && w !== STAFF[0]) return; const s = scaleAt(w.y) * .95, t = T * 6.5 + w.seed; shadow(w.x, w.y, s); const di = w.st !== 'put' && w.st !== 'idle', f = w.st === 'put' ? 7 : di ? 4 + walkFrame(t) : 5, n = di ? Math.abs(sin(t * Math.PI / 2)) * 5 : 0; spr('nhanvien', f, w.x, w.y - n, s, w.dir < 0); if (w.o) foodOn(w.o.k, w.x + w.dir * (f === 7 ? 70 : 42) * s, w.y - n - (f === 7 ? 130 : 238) * s, (w.o.k > 5 ? 120 : 92) * s); }]);
  if (FUN[E.k] && FUN[E.k].draw) FUN[E.k].draw(L);
  if (E.k === 'raid' || E.bye > 0) for (const w of E.off) L.push([w.y, () => { const s = scaleAt(w.y) * .98, t = T * 5 + w.seed; shadow(w.x, w.y, s); const st = !w.path.length || (E.st === 'warn' && E.t % 4 < 1.2); spr('nhanvien', st ? 11 : 8 + walkFrame(t), w.x, w.y - (st ? 0 : Math.abs(sin(t * Math.PI / 2)) * 4), s, w.dir < 0); }]);
  L.sort((a, b) => a[0] - b[0]).forEach(q => q[1]()); veKhoi();
  for (const q of leaves) { g.save(); g.translate(q.x, q.y); g.rotate(q.w + (q.y < q.e ? T * 2 : 0)); ell(0, 0, q.s, q.s * .45, q.c); g.restore(); }
  // trời tối dần rồi sáng lại, mưa
  const n = E.rain * .45; // chỉ có ban ngày (user bỏ ngày đêm 2026-12-22) if (n > .02) { g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgba(48,52,105,${n * .72})`; g.fillRect(0, 0, W, H); g.restore(); for (const [x, y] of [[362, 428], [748, 441]]) { glow(x, y, 330, '#ffb04a', n * .75); glow(x, y, 90, '#fff0c0', n * .8); } glow(560, 960, 640, '#c96a1f', n * .3); }
  if (E.rain > .03) { g.strokeStyle = `rgba(215,228,245,${.42 * E.rain})`; g.lineWidth = 2; g.beginPath(); for (let i = 0; i < 130; i++) { const x = (i * 97.3 + T * 160) % (W + 80) - 40, y = (i * 311.7 + T * 1900) % (H + 100) - 60; g.moveTo(x, y); g.lineTo(x - 7, y + 46); } g.stroke(); for (let i = 0; i < 26; i++) { const k = (T * 2.2 + i * .37) % 1; g.strokeStyle = `rgba(230,240,255,${(1 - k) * .4 * E.rain})`; g.beginPath(); g.ellipse((i * 263 + Math.floor(T * 2.2 + i * .37) * 131) % W, 1000 + (i * 97 + Math.floor(T * 2.2 + i * .37) * 57) % 800, k * 22, k * 7, 0, 0, TAU); g.stroke(); } }
  topXien(); const V = [...folk].sort((a, b) => a.y - b.y);
  const rats = E.k === 'rat' ? FUN.rat.r : [];
  for (const p of V) if (!p.npc && p.x > -10 && p.x < W + 10) { g.globalAlpha = rats.some(r => Math.abs(r.x - p.x) < 130 && Math.abs(r.y - p.y - 14) < 12) ? .22 : 1; tag(p); } g.globalAlpha = 1;
  for (const p of V) if (T < p.sayT && p.x > 20 && p.x < W - 20) bubble(p.say, p.x, p.y - (p.st === 'sit' && !p.seat.stand ? 235 : p.seat && p.seat.stand ? 372 : 305) * scaleAt(p.y), { l: p.seat && p.seat.stand && p.x > 270 ? 282 : 8, t: p.y > 940 ? 766 : 0 }); // t: không chui dưới bảng Vua Trà
  if (FUN[E.k] && FUN[E.k].top) FUN[E.k].top();
  for (const w of E.off) if (T < w.sayT && E.k === 'raid') bubble(w.say, w.x, w.y - 340 * scaleAt(w.y), { z: 28 });
  for (const h of hearts) { g.globalAlpha = Math.min(1, h.l * 1.6); txt('❤️', h.x + sin(T * 3 + h.w) * 12, h.y, h.s, '#f33', { a: 'center', f: '"Segoe UI Emoji"' }); } g.globalAlpha = 1;
  for (const q of pops) { g.globalAlpha = Math.min(1, q.l * 2); txt(q.s, clamp(q.x, 90, W - 90), q.y, q.z, q.c, { a: 'center', w: 800, s: 7 }); } g.globalAlpha = 1;
  if (T < O.sayT) bubble(O.say, cx, O.ban.length || O.hoi && T - O.hoi.t < 6 ? 503 : 497, O.ban.length || O.hoi && T - O.hoi.t < 6 ? { z: 21, max: 1024 } : { z: 27, max: O.say.length > 70 ? 900 : 560 });
  hud(); for (const q of conf) { g.save(); g.translate(q.x, q.y); g.rotate(q.a + T * 4); g.fillStyle = q.c; g.fillRect(-q.r, -q.r / 2, q.r * 2, q.r); g.restore(); }
  if (bigT) { const k = clamp(Math.min(bigT.t * 5, (2.8 - bigT.t) * 4), 0, 1), z = 1 + (1 - k) * .6; g.save(); g.globalAlpha = k; g.translate(540, 830); g.rotate(-.04); g.scale(z, z); txt(bigT.a, 0, 0, 150, GOLD, { a: 'center', f: SIGN, w: 400, s: 26, sc: '#07564c', max: 980 }); txt(bigT.b, 0, 104, 44, CREAM, { a: 'center', w: 700, s: 11, sc: '#07564c', max: 900 }); g.restore(); }
}
function hud() {
  // bảng hiệu + thực đơn gộp một khối
  panelR(36, 52, 1008, 266, 26); txt(C.shop, 66, 89, 46, GOLD, { f: SIGN, w: 400, max: 500 });
  bar(596, 70, 424, 38, (stat.xx - (goalAt - C.goal)) / C.goal, `${stat.xx}/${goalAt || C.goal} trà chanh · cô mời trà đá`, 23);
  g.fillStyle = PAPER; rr(48, 122, 984, 184, 17); g.fill();
  if (!hud.z || hud.key !== C.menu.map(m => m.n).join()) { hud.key = C.menu.map(m => m.n).join(); g.font = `700 24px ${UI}`; hud.z = Math.min(24, Math.floor(24 * 116 / Math.max(...C.menu.map(m => g.measureText(m.n).width)))); hud.z = Math.max(15, hud.z); }
  C.menu.forEach((m, i) => {
    const x = 109.5 + i * 123; if (i) { g.fillStyle = 'rgba(10,122,104,.2)'; g.fillRect(x - 62, 142, 2, 144); }
    if (O.cook && O.cook.o.k === i) { g.fillStyle = 'rgba(255,159,58,.32)'; rr(x - 57, 127, 114, 174, 13); g.fill(); }
    food(i, x, 176, 86); txt(m.n, x, 236, hud.z, INK, { a: 'center', w: 700, max: 116 });
    if (!i) { txt('❤️', x - 24, 277, 32, '#e2392b', { a: 'center', f: '"Segoe UI Emoji"' }); txt(C.timTra, x - 2, 278, 28, CHILI, { w: 800, max: 56 }); return; } // trà đá: chỉ bằng tim
    if (drawGift(giftImg(m.g), x, 276, 54)) return; // chip(giftImg(m.g) ? m.g : m.c + ' xu', x, 276, 19, 104);
  });
  // cảm ơn quà
  if (O.ban.length) {
    const b = O.ban[0], k = clamp(b.t * 5, 0, 1), y = 326 - (1 - k) * 40, M = b.im ? 420 : 530; g.save(); g.globalAlpha = k; panelR(110, y, 860, 112, 24); ava(b.p, 178, y + 56, 38);
    txt('Quán cảm ơn', 238, y + 24, 21, GOLD, { w: 600 }); txt(b.p.name, 238, y + 56, 37, CREAM, { w: 800, max: M }); txt(`${b.name} × ${b.n} · ${C.menu[b.k].n}`, 238, y + 89, 23, '#d3f7ea', { w: 500, max: M });
    if (drawGift(b.im, 744, y + 56, 88)) txt('→', 812, y + 56, 34, GOLD, { a: 'center', w: 700 }); food(b.k, 894, y + 56, 88); g.restore();
  }
  else if (O.hoi && T - O.hoi.t < 6) { // khách gõ món mất phí: chỉ rõ cần bấm quà nào
    const b = O.hoi, k = clamp((T - b.t) * 5, 0, 1), y = 326 - (1 - k) * 40; g.save(); g.globalAlpha = k; panelR(110, y, 860, 118, 24); ava(b.p, 178, y + 59, 38);
    txt(b.p.name, 238, y + 27, 27, CREAM, { w: 700, max: 400 }); txt('Muốn ' + C.menu[b.k].n.toLowerCase() + '?', 238, y + 58, 25, '#d3f7ea', { w: 600, max: 400 }); txt(b.k ? 'Tặng ' + giftTen(C.menu[b.k]) : `Thả ${C.timTra} tim`, 238, y + 91, 34, GOLD, { w: 800, max: 400 });
    const z = 98 + sin(T * 6) * 7; if (b.k ? drawGift(giftImg(b.g), 724, y + 59, z) : (txt('❤️', 724, y + 61, z * .72, '#e2392b', { a: 'center', f: '"Segoe UI Emoji"' }), 1)) txt('→', 808, y + 59, 38, GOLD, { a: 'center', w: 700 }); food(b.k, 894, y + 59, 90); g.restore();
  }
  else if (DOV) { // câu đố đang chờ đáp án
    panelR(40, 326, 1000, 70, 30); txt('Đố vui', 72, 362, 34, GOLD, { f: SIGN, w: 400, max: 110 }); txt(DO[DOV.i].q, 196, 362, 29, CREAM, { w: 700, max: 560 }); food(0, 796, 360, 56); txt('1 trà đá', 826, 362, 25, GOLD, { w: 700, max: 112 }); txt(DOV.con > 0 ? Math.ceil(DOV.con) + 's' : 'hết!', 988, 362, 28, CREAM, { a: 'center', w: 800, max: 70 });
  }
  else { // hướng dẫn nhận trà miễn phí, luôn hiện khi không có bảng quà
    panelC(40, 326, 1000, 62, 31); const em = { a: 'center', f: '"Segoe UI Emoji"' }, z = 30 + Math.max(0, sin(T * 4)) * 4;
    txt('💬', 78, 358, z, INK, em); txt('Bình luận', 104, 359, 26, INK, { w: 700, max: 122 }); txt('→', 246, 357, 30, CHILI, { a: 'center', w: 800 }); txt('vào ngồi', 268, 359, 26, CHILI, { w: 800, max: 108 });
    g.fillStyle = '#8fd3c0'; g.fillRect(390, 340, 2, 34); txt('❤️', 424, 358, z, '#e2392b', em); txt(C.timTra + ' tim', 450, 359, 26, INK, { w: 700, max: 96 }); txt('→', 566, 357, 30, CHILI, { a: 'center', w: 800 }); txt('1 trà đá', 588, 359, 26, CHILI, { w: 800, max: 112 });
    g.fillStyle = '#8fd3c0'; g.fillRect(714, 340, 2, 34); txt('🎁', 750, 358, 28, INK, em); txt('Tặng quà gọi món', 778, 359, 26, INK, { w: 700, max: 240 });

  }
  // bảng Vua Trà: phóng 110%, đỉnh ngay dưới bóng thoại của cô (491); vẽ sẵn ra khung riêng 20 lần/giây cho nhẹ máy
  if (!hud.bv) hud.bv = layer(292, 312, () => {}); if (!(T - hud.bt < .05 && T >= hud.bt)) { hud.bt = T; const o = g; g = hud.bv.getContext('2d'); try { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 292, 312); g.setTransform(1.1, 0, 0, 1.1, -15.2, -536.6); g.save(); bangVua(); g.restore(); } finally { g = o; } } g.drawImage(hud.bv, 4, 474);
  // báo động: phủ lên thực đơn trong lúc cần cả phòng cùng làm
  if (E.k === 'raid' && (E.st === 'warn' || E.st === 'count')) alertBox(() => { txt('Thả tim xin trật tự bỏ qua', -20, -36, 54, GOLD, { a: 'center', f: SIGN, w: 400, max: 760 }); txt(E.st === 'count' ? 'đếm…' : Math.ceil(E.t) + 's', 432, -36, 44, CREAM, { a: 'center', w: 800, max: 110 }); bar(-455, 12, 910, 46, E.likes / E.need, `${Math.min(E.likes, E.need)} / ${E.need} tim`, 28); });
  if (FUN[E.k]) FUN[E.k].hud();
  // bảng gợi ý lệnh dưới cùng, luôn hiện
  const y = 1812; panelC(40, y, 1000, 122, 24);
  [['bình luận', 'vào ghế ngồi'], ['zo', 'cả quán nâng ly'], ['mời @bạn', 'đãi món'], ['đổi chỗ', 'sang bàn khác'], ['nam / nữ', 'chọn nhân vật'], ['tính tiền', 'ra về']].forEach(([a, b], i) => { const x = 130 + i * 164; chip(a, x, y + 41, 27, 154); txt(b, x, y + 90, 22, INK, { a: 'center', w: 600, max: 156 }); });
}

// ---------- NGƯỜI XEM ẢO + BẢNG ĐIỀU KHIỂN ----------
let bots = 0, botAcc = 0; const BN = ['Minh Anh', 'Tuấn Kiệt', 'Bé Na', 'Hoàng Long', 'Thu Trang', 'Chị Hoa Tạp Hoá', 'Quốc Bảo', 'Ngọc Hân', 'Anh Ba Miền Tây', 'Linh Chi', 'Đức Phúc', 'Mai Phương', 'Cô Tư', 'Khánh Vy', 'Hải Đăng', 'Bảo Ngọc'];
const GIFTS = ['Rose', 'Rose', 'Rose', 'Rose', 'Finger Heart', 'Finger Heart', 'Rosa', 'Doughnut', 'Perfume', 'Paper Crane', 'Sunglasses', 'Money Gun'].map(n => QUA.find(q => q.n === n)).map(q => [q.n, q.c]);
function fake(ev, i, x = {}) { if (i === undefined) i = Math.floor(rnd(Math.max(8, bots))); onRaw({ event: ev, data: Object.assign({ uniqueId: 'thu_' + i, nickname: BN[i % BN.length] + (i >= BN.length ? ' ' + i : '') }, x) }); }
function botStep(dt) { botAcc += dt * bots * .07; while (botAcc > 1) { botAcc--; const r = Math.random(); if (r < .5) fake('chat', undefined, { comment: pickOne(['trà chanh', 'cho 1 ly cô ơi', 'trà sữa', 'trà đá', 'thuốc lào', 'ngon quá', 'zo', 'đuổi', 'nhảy', 'ấm', 'trà đào', 'quán ở đâu vậy cô', 'cho xin cái ghế', 'haha', 'trà tắc', 'mời Minh Anh']) }); else if (r < .8) fake('like', undefined, { likeCount: Math.floor(rnd(1, 15)) }); else if (r < .92) fake('member'); else if (r < .95) fake('follow'); else { const q = pickOne(GIFTS); fake('gift', undefined, { giftName: q[0], diamondCount: q[1], repeatCount: 1, giftType: 0 }); } } }
addEventListener('message', e => { if (window.opener && e.source === window.opener && e.data) { panel = e.source; cmd(e.data); } });
function cmd(m) {
  audio();
  if (m.k === 'cfg') { C = Object.assign(loadCfg(), m.cfg); buildBad(); vol(); goalAt = (Math.floor(stat.xx / C.goal) + 1) * C.goal; }
  if (m.k === 'phien') phienMoi(); if (m.k === 'pause') paused = !paused; if (m.k === 'bots') { bots = m.v; if (!bots) { folk.forEach(p => { if (/^thu_/.test(p.id || '') && p.st !== 'out') leave(p); }); for (const p of P.values()) if (/^thu_/.test(p.id)) p.eat = 0; topT = -9; } } if (m.k === 'fake') fake(m.ev, m.i, m.x); if (m.k === 'say') owner(m.v, 2, 3, 6); if (m.k === 'dovui') { if (DOV) DOV = null; doVui(); } if (m.k === 'thu') { dungNoi(); vq = []; speaking = false; owner(noi('hi', { n: 'cả nhà' }), 2, 3, 5); }
  if (m.k === 'gio') moiGio(); if (m.k === 'ev' && !startEv(m.v)) post({ k: 'log', s: E.k ? '⚠ Đang có sự kiện khác, chờ xong rồi bấm lại.' : '⚠ Quán đang ít khách hoặc chưa ai có món, chưa chạy được sự kiện này.' });
}
addEventListener('pointerdown', () => { audio(); if (AC) AC.resume(); });
setInterval(() => post({ k: 'state', im: stat.ok && Date.now() - nhanT > 45000, stat, folk: folk.length, guests: guests().length, wait: O.q.length + O.ready.length, paused, bots }), 1000);

function selfTest() {
  const r = [], ok = (n, a, b) => { if (a !== b) r.push(`${n}: ${a} khác ${b}`); }; bots = 0; for (const k of EV) C[k] = false; E.k = ''; const c0 = stat.coin, f = (rc, end) => onRaw({ event: 'gift', data: { uniqueId: 'z', nickname: 'Z', giftId: 5655, giftName: 'Rose', giftType: 1, diamondCount: 1, repeatCount: rc, repeatEnd: end } });
  f(1, false); f(3, false); f(7, false); f(7, true); ok('combo', stat.coin - c0, 7); const z = P.get('z'); for (let i = 0; i < 1200; i++) step(1 / 30); ok('đã phục vụ đủ 7 trà chanh', z.eat, 35);
  for (let i = 0; i < 40; i++) fake('chat', 100 + i, { comment: 'hi' }); for (let i = 0; i < 300; i++) step(1 / 30); fake('gift', 999, { giftName: 'G', diamondCount: 30, repeatCount: 2 }); for (let i = 0; i < 1500; i++) step(1 / 30); ok('hết ghế vẫn phục vụ quà', P.get('thu_999').eat, 300);
  for (const [s, w] of [['zo', 1], ['Zô', 1], ['dzôôô', 1], ['123', 1], ['cụng ly', 1], ['do', 1], ['quán ở đó', 0], ['vợ tôi thích', 0], ['trà đá', 0]]) { dzoT = -99; comment(z, s); ok('zo ' + s, dzoT > 0 ? 1 : 0, w); }
  { const a = who({ id: 'kin', name: 'Kin Cho' }); comment(a, 'trà đào'); ok('kín chỗ không hứa trà', !here(a) && /trà đá/.test(O.card.s) ? 1 : 0, 0); }
  for (const p of [...folk]) if (p !== z && p.seat) leave(p); for (let i = 0; i < 400; i++) step(1 / 30);
  const a = who({ id: 'kx', name: 'Khong Xu' }); for (const s of ['trà chanh', 'trà đào', 'trà sữa khổng lồ', 'thuốc lào', 'cho ly trà sữa']) { let mon = 0, tra = 0; if (here(a)) leave(a); for (let i = 0; i < 400; i++) step(1 / 30); comment(a, s); for (let i = 0; i < 900; i++) { step(1 / 30); if ([...O.q, ...O.ready, ...STAFF.map(w => w.o), O.cook && O.cook.o].some(o => o && o.p === a && o.k)) mon = 1; if (a.plates.some(e => !e.k)) tra = 1; } ok('gõ ' + s + ' ra món', mon, 0); ok('gõ ' + s + ' không ra trà', tra, 0); }
  fake('gift', 77, { giftName: 'Doughnut', diamondCount: 30, repeatCount: 1 }); { let mon = 0; for (let i = 0; i < 900; i++) { step(1 / 30); if (P.get('thu_77').plates.some(e => e.k === 4)) mon = 1; } ok('tặng Doughnut ra trà sữa', mon, 1); }
  { real().forEach(p => leave(p)); const run = s => { for (let i = 0; i < s * 30; i++) step(1 / 30); }, ru = (n, ...t) => onRaw({ event: 'roomUser', data: { viewerCount: n, topViewers: t.map(i => ({ user: { uniqueId: i } })) } }), at = i => here(P.get(i)) && P.get(i).st !== 'out' ? 1 : 0; run(10);
    for (const i of ['va', 'vb', 'vc']) onRaw({ event: 'member', data: { uniqueId: i, nickname: i } }); run(5); ok('chỉ vào xem chưa ngồi', at('va') + at('vb') + at('vc'), 0);
    for (const i of ['va', 'vb', 'vc']) onRaw({ event: 'chat', data: { uniqueId: i, nickname: i, comment: 'hay' } }); run(12); ok('bình luận thì ngồi', at('va') + at('vb') + at('vc'), 3); ok('ngồi chỉ có trà', ['va', 'vb', 'vc'].some(i => P.get(i).plates.some(e => e.k)) ? 1 : 0, 0);
    ru(3, 'va', 'vb', 'vc'); run(2); ru(3, 'va', 'vb', 'vc'); ok('đang xem thì ở lại', at('va') + at('vb') + at('vc'), 3); ru(2, 'va', 'vc'); run(5); ru(2, 'va', 'vc'); run(.2); ok('người thoát đứng dậy', at('vb'), 0); ok('người khác ở lại', at('va') + at('vc'), 2);
    run(5); ru(0); run(.2); ok('hết người xem', at('va') + at('vc'), 0); }
  { const b = who({ id: 'tr', name: 'Tra' }), dem = (f, s = 15) => { let c = 0; const o = b.plates.reduce((x, e) => x + e.n, 0); f(); for (let i = 0; i < s * 30; i++) step(1 / 30); return b.plates.reduce((x, e) => x + (e.k ? 100 : 1) * e.n, 0) - o; }, on = (ev, x) => () => onRaw({ event: ev, data: Object.assign({ uniqueId: 'tr', nickname: 'Tra' }, x) }), ve = () => { leave(b); b.plates = []; for (let i = 0; i < 400; i++) step(1 / 30); };
    ok('vào xem không có trà', dem(on('member'), 4), 0); ok('tim không có trà', dem(on('like', { likeCount: 5 })), 0); ok('tim chưa được ngồi', b.seat ? 1 : 0, 0); ok('follow chưa được ngồi', (dem(on('follow')), b.seat ? 1 : 0), 0); ok('gõ trà đá không có trà miễn phí', dem(on('chat', { comment: 'cho em trà đá' })), 0); ok('bình luận thì được ngồi', b.seat ? 1 : 0, 1); ok('tặng hoa hồng ra 1 trà chanh', dem(on('gift', { giftName: 'Rose', diamondCount: 1, repeatCount: 1 })), 100); ve();
    ok('bình luận khác không có trà', dem(on('chat', { comment: 'hay' })), 0); ok('bình luận được ngồi', b.seat ? 1 : 0, 1); ok('chia sẻ không ra nước', dem(on('share')), 0); ok('tặng Bắn tim ra 1 thuốc lào', dem(on('gift', { giftName: 'Finger Heart', diamondCount: 5, repeatCount: 1 })), 100); }
  { const clr = () => { O_WAIT = []; O.late = []; [...folk].forEach(p => { if (p.seat) leave(p); }); O_WAIT = []; run(12); }, run = s => { for (let i = 0; i < s * 30; i++) step(1 / 30); }, ch = i => onRaw({ event: 'chat', data: { uniqueId: i, nickname: i, comment: 'hay' } }), q = (i, c) => onRaw({ event: 'gift', data: { uniqueId: i, nickname: i, giftName: 'Q' + c, diamondCount: c, repeatCount: 1 } }), gh = i => { const p = P.get(i); return p && p.seat && !p.seat.stand ? 1 : 0; }, dem = (a, n) => { let c = 0; for (let i = 0; i < n; i++) c += gh(a + i); return c; };
    clr(); for (let i = 0; i < SEATS.length; i++) ch('f' + i); run(14); ok('đủ ghế', dem('f', SEATS.length), SEATS.length); run(400); ok('vắng thì ngồi mãi', dem('f', SEATS.length), SEATS.length);
    clr(); for (let i = 0; i < SEATS.length; i++) ch('g' + i); run(4); q('g0', 30); ch('m0'); run(4); ok('chưa đủ 20 giây thì chưa nhường', dem('g', SEATS.length), SEATS.length); run(30); ok('khách mới có ghế', gh('m0'), 1); ok('chỉ 1 người nhường', dem('g', SEATS.length), SEATS.length - 1);
    for (let i = 1; i < 12; i++) ch('m' + i); run(70); ok('khách mới vào hết', dem('m', 12), 12); ok('người tặng quà giữ ghế', gh('g0'), 1);
    goalAt = 1e9; clr(); for (let i = 0; i < SEATS.length; i++) q('h' + i, 5); run(8); for (let i = 0; i < 6; i++) ch('n' + i); run(3); q('nho', 1); q('vua', 99); q('to', 199); for (let i = 0; i < 1500 && gh('to') + gh('vua') < 2; i++) run(.1); ok('quà to có ghế', gh('to') + gh('vua'), 2); ok('quà bé hơn phải chờ', gh('nho') + dem('n', 6), 0); ok('món vẫn tới người chờ', P.get('to').plates.length + P.get('to').eat > 0 ? 1 : 0, 1); clr(); }
  for (const [s, w] of [['Thanh Tùng', 'm'], ['Thu Trang', 'f'], ['Hoàng Yến', 'f'], ['Chị Hoa Tạp Hoá', 'f'], ['Anh Ba Miền Tây', 'm'], ['Hiếu(MrBue)', 'm'], ['Nguyễn Văn Linh', 'm'], ['Minh Anh', 'f'], ['Anh Thư', 'f'], ['Minh Tiến', 'm'], ['Thủy Tiên', 'f'], ['user8837261', ''], ['🌸🌸', '']]) ok('đoán ' + s, guessSex(s), w);
  { const p = who({ id: 'thu_sx', name: 'Minh Anh' }); comment(p, 'nữ'); ok('chọn nữ', NV.f.includes(p.ch) ? 1 : 0, 1); comment(p, 'Nam'); ok('chọn nam', NV.m.includes(p.ch) ? 1 : 0, 1); const c = p.ch; comment(p, 'đổi người'); ok('đổi người vẫn là nam', NV.m.includes(p.ch) && p.ch !== c ? 1 : 0, 1); comment(p, 'nữ'); const d = p.ch; comment(p, 'tôi yêu việt nam'); ok('việt nam không đổi', p.ch, d); }
  { DEN = []; O.ban = []; O.sayT = T; for (const n of ['An', 'Bi', 'Cu', 'Do']) onRaw({ event: 'member', data: { uniqueId: 'den_' + n, nickname: n } }); const noi = []; let cu = ''; for (let i = 0; i < 900; i++) { speaking = false; step(1 / 30); if (O.say !== cu) noi.push(cu = O.say); } const t = noi.join(' | '); ok('mời đủ tên', ['An', 'Bi', 'Cu', 'Do'].every(n => t.includes(n)) ? 1 : t, 1); ok('mời có nhắc bình luận', noi.some(s => /ình luận/.test(s)) ? 1 : 0, 1); }
  { const nghe = (ev, x, re, ten) => { DEN = []; O.ban = []; O.sayT = T; const i = 'co_' + ten; onRaw({ event: ev, data: Object.assign({ uniqueId: i, nickname: ten }, x) }); let c = 0, cu = ''; for (let j = 0; j < 450; j++) { if (O.say !== cu && re.test(O.say) && O.say.includes(ten)) c++; cu = O.say; speaking = false; step(1 / 30); } return c ? 1 : 0; }; ok('cảm ơn tim', nghe('like', { likeCount: 3 }, /tim/, 'Xoài'), 1); ok('cảm ơn bình luận', nghe('chat', { comment: 'quán đẹp quá' }, /ảm ơn/, 'Ổi'), 1); ok('cảm ơn follow', nghe('follow', {}, /ảm ơn.*follow/, 'Mít'), 1); }
  for (const [s, w] of [['trà', 0], ['Trà!', 0], ['tra', 0], ['cho em ly trà', 0], ['cho ly tra', 0], ['trà đá', 0], ['tra da', 0], ['trả lại đây', -1], ['kiểm tra', -1], ['trà chanh', 1], ['tra chanh', 1], ['chanh', 1], ['chảnh ghê', -1], ['nước', 1], ['trà tắc', 3], ['tra tac', 3], ['tắc đường quá', -1], ['trà sữa', 4], ['tra sua', 4], ['cho em trà sữa', 4], ['sữa', 4], ['sửa đi', -1], ['trà đào', 5], ['tra dao', 5], ['đào', 5], ['trà sữa khổng lồ', 6], ['tra sua khong lo', 6], ['trà chanh khổng lồ', 7], ['tra chanh khong lo', 7], ['ly khổng lồ', 7], ['không lo đâu', -1], ['bao cả quán', -1], ['thuốc lào', 2], ['thuoc lao', 2], ['cho em điếu cày', 2], ['hút thuốc', 2], ['làm bi thuốc', 2], ['uống thuốc chưa', -1], ['bi giờ mấy giờ', -1], ['bao nhiêu', -1], ['quán đẹp quá', -1], ['chào cô', -1], ['cả nhà ơi', -1]]) ok('món "' + s + '"', askDish(s), w);
  { const thu = (q, c, n) => { const i = 'qua_' + q + n, p = who({ id: i, name: i }), e0 = p.eat; onRaw({ event: 'gift', data: { uniqueId: i, nickname: i, giftName: q, diamondCount: c, repeatCount: n } }); let k = -1; for (let j = 0; j < 1200 && k < 0; j++) { step(1 / 30); if (p.plates.length) k = p.plates[0].k * 1000 + p.plates[0].n; } ok('điểm ' + q, p.eat - e0, c * n < 80 || c < 80 ? 5 * c * n : Math.round(5 * c / 100) * 100 * n); leave(p); return k; }; for (const p of [...folk]) if (p.seat) leave(p); O_WAIT = []; for (let i = 0; i < 300; i++) step(1 / 30); for (const [q, c, n, w] of [['Rose', 1, 1, 1001], ['Finger Heart', 5, 3, 2003], ['Rosa', 10, 1, 3001], ['Doughnut', 30, 1, 4001], ['Paper Crane', 99, 1, 5001], ['Sunglasses', 199, 1, 6001], ['Money Gun', 500, 1, 7001], ['Finger Heart', 5, 200, 2200], ['Galaxy', 1000, 1, 7001]]) ok('quà ' + q + ' x' + n, thu(q, c, n), w);
    const h = who({ id: 'hs', name: 'Hoc Sinh' }); h.ch = 15; onRaw({ event: 'gift', data: { uniqueId: 'hs', nickname: 'Hoc Sinh', giftName: 'Finger Heart', diamondCount: 5, repeatCount: 1 } }); let kh = 0; for (let i = 0; i < 1200; i++) { step(1 / 30); if (khoi.length > 5) kh = 1; if (hutThuoc(h) && HOC.includes(h.ch)) r.push('học sinh hút'); } ok('có khói', kh, 1); }
  ok('từ xấu', clean('đồ vcl nhé'), 'đồ *** nhé'); for (const s of SEATS) if (s.p && s.p.seat !== s) r.push('ghế lệch'); for (const p of folk) if (p.seat && p.seat.p !== p) r.push('khách lệch ghế'); if (new Set(folk).size !== folk.length) r.push('khách trùng');
  return r.length ? 'SAI: ' + r.join(' | ') : 'TEST OK';
}
Promise.all([loadImgs(), window.MOBILE ? Promise.race([document.fonts.load('60px Lobster', 'Trà Đá Cô Thắm ạ').catch(() => {}), new Promise(k => setTimeout(k, 4000))]) : document.fonts.load('60px "Bien Quan"', 'Trà Đá Cô Thắm ạ').catch(() => {}), ...['500', '600', '700', '800'].map(w => document.fonts.load(w + ' 24px "Baloo 2"', 'Trà Đá Cô Thắm ạ'))]).then(() => {
  buildBG(); if (Q.has('bots')) bots = +Q.get('bots');
  for (let i = 0; i < Math.min(5, C.npc); i++) { const n = person({ npc: true, ch: ALLC[i * 3 % ALLC.length], stay: rnd(60, 160) }); if (enter(n)) { n.x = n.seat.x; n.y = n.seat.y; n.path = []; n.wish = T + rnd(2, 9); } }
  if (Q.has('pre')) { // kiểm thử: chạy nhanh N giây rồi vẽ 1 khung
    const n = Math.round(+Q.get('pre') * 30), at = n - Math.round(30 * (+Q.get('at') || 2)); let e = '', seen = {}; try { for (let i = 0; i < n; i++) { if (i === at) { if (Q.has('gift')) fake('gift', 3, { giftName: (QUA.find(q => q.c === +Q.get('gift')) || { n: 'Quà lạ' }).n, diamondCount: +Q.get('gift'), repeatCount: 1 }); if (Q.has('ev')) { E.k = ''; e = String(startEv(Q.get('ev'))); } } step(1 / 30); if (E.k) seen[E.k + (E.k === 'raid' ? '.' + E.st : '')] = Math.round(T); } if (Q.has('test')) e = selfTest(); draw(); } catch (x) { e = x.stack; }
    document.title = JSON.stringify({ e, gio: O.gioN || 0, noi: O.say, seen, folk: folk.length, g: guests().length, wait: O.q.length + O.ready.length, wc: folk.filter(p => p.wc).length, stat }); return;
  }
  audio(); connect(); let last = performance.now(), fr = 0; setInterval(() => { stat.fps = fr; fr = 0; }, 1000); let loiT = -99; const baoLoi = (x, o) => { window.LOI = (o || '') + x.message; if (T - loiT > 20) { loiT = T; post({ k: 'log', s: '⚠ Lỗi ' + (o || '') + ': ' + x.message + ' (game tự chạy tiếp)' }); } try { heal(); } catch (e) {} };
  // khung hình nào lỗi thì bỏ qua khung đó, vòng chạy không bao giờ dừng (trước đây 1 lỗi nhỏ làm đứng cả quán)
  const loop = n => { requestAnimationFrame(loop); fr++; const dt = Math.min(.05, Math.max(0, (n - last) / 1000)); last = n; if (!paused) try { step(dt); } catch (x) { baoLoi(x, 'step '); } try { draw(); } catch (x) { baoLoi(x, 'vẽ '); try { for (let i = 0; i < 12; i++) g.restore(); g.globalAlpha = 1; } catch (e) {} } }; requestAnimationFrame(loop);
  setInterval(() => { if (performance.now() - last > 3000 && !paused) try { step(.05); } catch (x) { baoLoi(x, 'step '); } }, 1000); // cửa sổ bị che mà trình duyệt ngừng vẽ: vẫn cho quán chạy
}).catch(e => { g.fillStyle = '#fff'; g.font = '40px sans-serif'; g.fillText(e.message, 40, 200); document.getElementById('tt').textContent='Lỗi tải quán: '+e.message; });
