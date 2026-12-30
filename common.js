// Cài đặt mặc định dùng chung cho bảng điều khiển và màn hình quán
const DEF = {
  port: 21213,
  shop: 'Trà Đá Cô Thắm', owner: 'cô Thắm',
  // món: tên, số xu tối thiểu của 1 quà, tên quà TikTok trong qua.js, điểm
  menu: [
    { n: 'Trà đá', c: 0, g: '', p: 1 },
    { n: 'Trà chanh', c: 1, g: 'Rose', p: 2 },
    { n: 'Thuốc lào', c: 5, g: 'Finger Heart', p: 4 },
    { n: 'Trà tắc', c: 10, g: 'Rosa', p: 8 },
    { n: 'Trà sữa', c: 30, g: 'Doughnut', p: 15 },
    { n: 'Trà đào', c: 99, g: 'Paper Crane', p: 30 },
    { n: 'Trà sữa Khổng Lồ', c: 199, g: 'Sunglasses', p: 50 },
    { n: 'Trà chanh Khổng Lồ', c: 500, g: 'Money Gun', p: 80 }
  ],
  menuV: 3, npc: 0, idle: 240, goal: 20, goalV: 2, timTra: 100, timV: 2, gut: 30, event: 55,
  rat: true, sing: true, boypho: true, hot: true, raid: true, rain: true, night: false,
  gio: false, gioS: 40, gioV: 2, gioM: 'trà và đồ uống',
  dovui: true, doS: 90, voice: true, voiceName: '', nhanh: .5, greet: true, sfx: 0.7, music: 0.2,
  badWords: 'địt,lồn,cặc,buồi,đĩ,đụ,cứt,vcl,vkl,đmm,dmm,clmm,cmm,fuck'
};
const LAO = 2, laNuoc = k => k && k !== LAO; // món số 2 là thuốc lào, không phải đồ uống
// GIỌNG CÔ CHỦ: chỉ giọng nữ AI, cả buổi live dùng đúng 1 giọng. k: mã lưu, n: tên hiện, v: tìm trong giọng của Edge
const GIONG = [
  { k: '', n: 'Hoài My (giọng đang dùng)', v: /HoaiMy|Hoài My/i },
  { k: 'ava', n: 'Ava (giọng Mỹ đọc tiếng Việt)', v: /\bAva.*Multiling/i },
  { k: 'emma', n: 'Emma (giọng Mỹ đọc tiếng Việt)', v: /\bEmma.*Multiling/i },
  { k: 'vivienne', n: 'Vivienne (giọng Pháp đọc tiếng Việt)', v: /\bVivienne.*Multiling/i }
];
function loadCfg() {
  let c = {};
  // cài đặt lưu riêng; lần đầu lấy theo bản Quán Nước cũ, trừ thực đơn
  try { const r = localStorage.getItem('quannuoc_lao'); c = JSON.parse(r || localStorage.getItem('quannuoc') || '{}') || {}; if (!r) delete c.menu; } catch (e) {}
  if (!GIONG.some(x => x.k === c.voiceName)) delete c.voiceName; if (c.gioV !== DEF.gioV) { delete c.gioS; c.gioV = DEF.gioV; } // mức mới: 40 giây mời giỏ hàng 1 lần
  if (c.goalV !== DEF.goalV) { delete c.goal; c.goalV = DEF.goalV; } // mốc mới: 20 trà chanh thì cô mời cả quán trà đá
  if (c.timV !== DEF.timV) { delete c.timTra; c.timV = DEF.timV; } // mức mới: 100 tim = 1 trà đá
  c = Object.assign(JSON.parse(JSON.stringify(DEF)), c);
  c.menu.forEach((m, i) => { if (!QUA.some(q => q.n === m.g)) { m.g = DEF.menu[i].g; m.c = DEF.menu[i].c; } }); return c; // món nào cũng gắn 1 quà thật
}
function noMark(s) {
  return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase();
}
