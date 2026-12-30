// BẢN ĐIỆN THOẠI: đọc live thẳng qua Euler Stream, không cần máy tính. Tin nhận được đổi sang khuôn TikFinity rồi đưa vào onRaw như bản máy tính.
(() => {
const $ = i => document.getElementById(i), MK = 'quan_mobile_lao';
let ME = {}; try { ME = JSON.parse(localStorage.getItem(MK) || '{}') || {}; } catch (e) {}
const luuME = () => { try { localStorage.setItem(MK, JSON.stringify(ME)); } catch (e) {} };
const lamTen = s => String(s || '').trim().replace(/^.*tiktok\.com\/@?/i, '').replace(/^@/, '').split(/[/?#\s]/)[0];
MOBILE.post = o => { if (o.k === 'log') { const d = document.createElement('div'); d.textContent = new Date().toLocaleTimeString('vi') + '  ' + o.s; $('log').prepend(d); while ($('log').childNodes.length > 120) $('log').lastChild.remove(); } else if (o.k === 'state') { MOBILE.s = o; doNet(o.stat.fps); } };

// ---------- ĐỔI TIN EULER -> KHUÔN GAME ----------
const nhanRoi = new Set(), hinh = i => i && (Array.isArray(i.url) ? i.url[0] : i.url) || '';
function doiTin(type, d) {
  if (!d) return null; const u = d.user || {}, me = { uniqueId: u.uniqueId, nickname: u.nickname, profilePictureUrl: hinh(u.profilePicture) };
  const kieu = (((d.common || {}).displayText || {}).displayType || '') + ' ' + (((d.common || {}).displayText || {}).defaultPattern || '');
  switch (type) {
    case 'WebcastChatMessage': return { event: 'chat', data: { ...me, comment: d.comment } };
    case 'WebcastLikeMessage': return { event: 'like', data: { ...me, likeCount: d.likeCount, totalLikeCount: d.totalLikeCount } };
    case 'WebcastMemberMessage': return { event: 'member', data: me };
    case 'WebcastSocialMessage': return +d.action === 1 || /follow/i.test(kieu) ? { event: 'follow', data: me } : +d.action === 3 || /share/i.test(kieu) ? { event: 'share', data: me } : null;
    case 'WebcastSubNotifyMessage': return { event: 'subscribe', data: me };
    case 'WebcastGiftMessage': { const q = d.giftDetails || {}; return { event: 'gift', data: { ...me, giftId: d.giftId, giftName: q.giftName, diamondCount: q.diamondCount, giftType: q.giftType, repeatCount: d.repeatCount, repeatEnd: !!+d.repeatEnd, groupId: d.groupId, giftPictureUrl: hinh(q.giftImage) } }; }
    case 'WebcastRoomUserSeqMessage': return { event: 'roomUser', data: { viewerCount: d.viewerCount, topViewers: (d.ranksList || []).map(r => ({ user: r.user || {} })) } };
    case 'WebcastControlMessage': return +d.action === 3 || /ENDED/.test(d.action) ? { event: 'streamEnd', data: {} } : null;
  }
  return null;
}
function nhan(text) {
  let b; try { b = JSON.parse(text); } catch (e) { return; }
  for (const m of b.messages || (b.type ? [b] : [])) {
    const id = ((m.data || {}).common || {}).msgId; if (id && id !== '0') { if (nhanRoi.has(id)) continue; nhanRoi.add(id); if (nhanRoi.size > 4000) nhanRoi.delete(nhanRoi.values().next().value); } // nối lại thì không tính trùng quà cũ
    if (m.type === 'roomInfo') { tt('ok', '● Đã vào được buổi live của @' + ME.ten); continue; }
    const e = doiTin(m.type, m.data); if (!e) continue; nhanT = Date.now(); try { onRaw(e); } catch (x) { MOBILE.post({ k: 'log', s: '⚠ Lỗi xử lý: ' + x.message }); }
  }
}

// ---------- KẾT NỐI ----------
// mã đóng của Euler Stream -> [câu báo, số giây chờ rồi nối lại; 0 = dừng, chờ người dùng sửa]
const DONG = { 1011: ['Máy chủ Euler Stream trục trặc', 20], 4005: ['Buổi live đã kết thúc', 60], 4006: ['Lâu không có tin từ live', 8], 4400: ['Tên TikTok hoặc mã Euler Stream không hợp lệ', 0], 4401: ['Mã Euler Stream sai', 0], 4403: ['Mã này không được xem kênh đó', 0], 4404: ['Kênh chưa live. Bật live lên là game tự vào', 60], 4408: ['Rớt mạng', 5], 4429: ['Nối quá nhiều lần, chờ một chút', 90], 4500: ['TikTok ngắt kết nối', 10], 4555: ['Hết 8 tiếng một lần nối, đang nối lại', 2], 4556: ['Chưa lấy được thông tin buổi live', 30], 4557: ['Chưa lấy được thông tin buổi live', 30] };
let ws = null, henT = 0, moT = 0, hong = 0;
function tt(c, s) { stat.conn = s; stat.ok = c === 'ok'; $('tt').className = c; $('tt').textContent = s; }
function noi() { demoOnly=false;
  clearTimeout(henT); if (!ME.ten || !ME.ma) return tt('no', 'Chưa điền tên TikTok hoặc mã Euler Stream. Vẫn chạy thử được.'); if (ws) { const w = ws; ws = null; try { w.close(); } catch (e) {} }
  if(bots){cmd({k:'bots',v:0});document.querySelectorAll('[data-b]').forEach(x=>x.classList.remove('on'))}
  tt('', 'Đang nối vào live của @' + ME.ten + '…'); moT = Date.now(); let w; try { w = new WebSocket('wss://ws.eulerstream.com?uniqueId=' + encodeURIComponent(ME.ten) + '&apiKey=' + encodeURIComponent(ME.ma)); } catch (e) { return hen(20); } ws = w;
  w.onmessage = e => { if (ws !== w) return; hong = 0; if (typeof e.data === 'string') nhan(e.data); else if (e.data && e.data.text) e.data.text().then(nhan); };
  w.onclose = e => { if (ws !== w) return; ws = null; const [s, g] = DONG[e.code] || ['Mất kết nối', Math.min(60, 5 * ++hong)]; if (e.code === 4005) try { onRaw({ event: 'streamEnd', data: {} }); } catch (x) {} tt('no', '○ ' + s + (DONG[e.code] ? '' : ' (mã ' + e.code + ')') + (g ? '. Tự nối lại sau ' + g + ' giây.' : '. Kiểm tra lại rồi bấm Kiểm tra kết nối.')); MOBILE.post({ k: 'log', s: '○ ' + s + ' [' + e.code + ']' }); if (g) hen(g); };
}
function hen(g) { clearTimeout(henT); henT = setTimeout(noi, g * 1000); }

// ---------- GIỮ MÀN HÌNH SÁNG, TOÀN MÀN HÌNH, TIẾNG ----------
let demoOnly=false; let khoa = null, trong = false;
async function giuSang() { try { if (navigator.wakeLock && document.visibilityState === 'visible') khoa = await navigator.wakeLock.request('screen'); } catch (e) {} }
// GIỮ MÀN HÌNH DỌC: có trình duyệt Android coi toàn màn hình như xem video nên tự lật ngang. Khoá dọc; khoá không được mà máy vẫn lật thì bỏ toàn màn hình và nhớ lại cho lần sau
const doc2 = document, nam = () => innerWidth > innerHeight, daApp = () => matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches;
const khoaDoc = async () => { try { await screen.orientation.lock('portrait'); return true; } catch (e) { return false; } };
async function toanMan() {
  if (doc2.fullscreenElement) return khoaDoc(); if (daApp() && await khoaDoc()) return; if (ME.kfs) return;
  const e = doc2.documentElement, f = e.requestFullscreen || e.webkitRequestFullscreen, truoc = nam(); if (!f) return;
  try { await f.call(e, { navigationUI: 'hide' }); } catch (x) { return; } if (await khoaDoc()) return;
  setTimeout(() => { if (!truoc && nam()) { ME.kfs = 1; luuME(); try { (doc2.exitFullscreen || doc2.webkitExitFullscreen).call(doc2); } catch (x) {} } }, 1200);
}
function moTieng() { audio(); if (AC && AC.state !== 'running') AC.resume().catch(() => {}); if (ss) { try { ss.resume(); if (!moTieng.x) { moTieng.x = 1; const u = new SpeechSynthesisUtterance(' '); u.volume = 0; u.lang = 'vi-VN'; ss.speak(u); } } catch (e) {} } }
document.addEventListener('visibilitychange', () => { if (document.visibilityState !== 'visible') return; giuSang(); if (AC) AC.resume().catch(() => {}); if (!demoOnly && trong && !ws && Date.now() - moT > 8000 && !/ sai|không hợp lệ|không được xem/.test(stat.conn)) noi(); }); // bật live xong quay lại game: vào live ngay, khỏi chờ
document.addEventListener('contextmenu', e => { if (!$('bang').contains(e.target)) e.preventDefault(); });
// máy yếu: dưới 22 hình/giây suốt 8 giây thì hạ độ nét khung vẽ một bậc
let cham = 0; function doNet(f) { if (!trong || document.visibilityState !== 'visible' || !$('bang').hidden || f < 2) { cham = 0; return; } cham = f < 22 ? cham + 1 : 0; if (cham < 8 || KS <= .5) return; cham = 0; KS = KS > .8 ? .75 : KS > .7 ? .6 : .5; const c = $('c'); c.width = Math.round(1080 * KS); c.height = Math.round(1920 * KS); MOBILE.post({ k: 'log', s: 'Máy hơi chậm, đã giảm độ nét còn ' + Math.round(KS * 100) + '%' }); }

// ---------- BẢNG CÀI ĐẶT ----------
const luuC = () => { try { localStorage.setItem('quannuoc_lao', JSON.stringify(C)); } catch (e) {} cmd({ k: 'cfg', cfg: C }); };
$('ten').value = ME.ten || ''; $('ma').value = ME.ma || '';
const doc = () => { const t = lamTen($('ten').value), m = $('ma').value.trim(), doi = t !== ME.ten || m !== ME.ma; ME.ten = t; ME.ma = m; $('ten').value = t; luuME(); return doi; };
$('kt').onclick = () => { doc(); moTieng(); noi(); };
$('loa').onclick = () => { moTieng(); sfx('win'); const co = voices.length; speak('Cô chào cả nhà, mời cả nhà vào quán uống nước nha!', 2); if (!co) setTimeout(() => { if (!voices.length) tt('no', 'Máy chưa có giọng tiếng Việt. Xem mục giọng đọc trong hướng dẫn.'); }, 1500); };
$('vao').onclick = () => { const doi = doc(); moTieng(); trong = true; $('bang').hidden = true; giuSang(); toanMan(); if (doi || !ws) noi(); };
let giu = 0; const thoi = () => clearTimeout(giu); $('c').addEventListener('pointerdown', e => { const r = $('c').getBoundingClientRect(); if ((e.clientY - r.top) / r.height < .2) { thoi(); giu = setTimeout(() => { $('bang').hidden = false; $('bang').scrollTop = 0; }, 2000); } }); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) $('c').addEventListener(n, thoi);
document.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { cmd({ k: 'bots', v: +b.dataset.b }); document.querySelectorAll('[data-b]').forEach(x => x.classList.toggle('on', x === b && +b.dataset.b > 0)); });
document.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { const n = +b.dataset.q; cmd({ k: 'fake', ev: 'gift', x: { giftName: (QUA.find(q => q.c === n) || {}).n || 'Quà', diamondCount: n, repeatCount: 1, giftType: 0 } }); });
document.querySelectorAll('[data-ev]').forEach(b => b.onclick = () => { cmd({ k: 'ev', v: b.dataset.ev }); $('bang').hidden = trong; });
const hang = (ten, e, cha) => { const l = document.createElement('label'); l.className = 'h'; l.append(ten, e); cha.append(l); return e; };
C.menu.forEach((m, i) => { if (!i) return; const s = document.createElement('select'); QUA.forEach(q => s.add(new Option(`${q.v} · ${q.c} xu`, q.n))); s.value = m.g; s.onchange = () => { const q = QUA.find(o => o.n === s.value), M = C.menu; if (M.some((o, j) => j !== i && o.g === q.n)) { alert('Quà này đã gắn cho món khác.'); s.value = M[i].g; return; } M[i].g = q.n; M[i].c = q.c; luuC(); }; hang(m.n, s, $('menu')); });
for (const [k, n, t, mx] of [['shop', 'Tên quán', 't'], ['timTra', 'Số tim được 1 trà đá', 10, 99999], ['goal', 'Đủ mấy trà chanh thì mời cả quán', 5, 9999], ['event', 'Cách mấy giây có 1 sự kiện', 25, 3600], ['dovui','Đố vui tặng trà đá','c'],['doS','Khoảng cách đố vui (giây)',30,3600],['nhanh','Tốc độ nói','r'],['voice', 'Giọng cô chủ', 'c'], ['greet', 'Đọc tên người mới vào', 'c'], ['gio', 'Cô mời bấm giỏ hàng', 'c'], ['gioM', 'Tên hàng trong giỏ', 't'], ['rat', 'Ong bâu nước', 'c'], ['sing', 'Ca sĩ đường phố', 'c'], ['boypho', 'Boy phố', 'c'], ['hot', 'Buốt não', 'c'], ['raid', 'Trật tự tới', 'c'], ['rain', 'Trời mưa', 'c'], ['sfx', 'Âm lượng hiệu ứng', 'r'], ['music', 'Âm lượng nhạc', 'r'], ['badWords', 'Từ bị che', 't']]) {
  const e = document.createElement('input'); if (t === 'c') { e.type = 'checkbox'; e.checked = C[k]; } else if (t === 'r') { e.type = 'range'; e.min = 0; e.max = 1; e.step = .05; e.value = C[k]; } else { e.type = t === 't' ? 'text' : 'number'; e.value = C[k]; }
  e.onchange = () => { C[k] = t === 'c' ? e.checked : t === 'r' ? +e.value : t === 't' ? e.value : Math.min(mx, Math.max(t, +e.value || 0)); if (typeof t === 'number') e.value = C[k]; luuC(); }; hang(n, e, $('set'));
}
$('demo').onclick=()=>{demoOnly=true;trong=true;moTieng();clearTimeout(henT);if(ws){const w=ws;ws=null;w.close()}cmd({k:'bots',v:8});$('bang').hidden=true;tt('','Đang chạy thử với khách ảo.');giuSang();toanMan()};
$('quiz').onclick=()=>{cmd({k:'dovui'});$('bang').hidden=trong};
$('new').onclick=()=>{if(confirm('Xóa điểm và bắt đầu phiên mới?'))cmd({k:'phien'})};
const xong = setInterval(() => { if (!BGC) return; clearInterval(xong); $('vao').disabled = false; $('demo').disabled=false; tt('', ME.ten && ME.ma ? 'Sẵn sàng. Bấm Vào quán.' : 'Hình ảnh đã tải xong. Điền 2 ô ở trên, hoặc bấm Vào quán để xem thử.'); }, 300);
})();
