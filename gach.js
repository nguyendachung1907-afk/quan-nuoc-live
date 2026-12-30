// ===== NỀN GẠCH VỈA HÈ: vẽ bằng code, không kéo giãn ảnh nên luôn nét =====
function gach(h) { // h = chiều cao dải nền; một phối cảnh thẳng duy nhất từ chân tường ra lề đường
  let sd = 7; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647, rr2 = (a, b) => a + R() * (b - a);
  const VY = -1500, CX = 540, y0 = 0, D = y => (y - VY) / (y0 - VY), w0 = 56, X = (i, y) => CX + i * w0 * D(y);
  const mang = (n, m, a, lo, hi) => layer(n, m, () => { const d = g.createImageData(n, m); for (let k = 0; k < d.data.length; k += 4) { const v = R() < .5 ? lo : hi; d.data[k] = v[0]; d.data[k + 1] = v[1]; d.data[k + 2] = v[2]; d.data[k + 3] = R() * a; } g.putImageData(d, 0, 0); });
  g.fillStyle = '#b39c80'; g.fillRect(0, 0, W, h); // màu mạch gạch
  const ys = [y0]; for (let y = y0, z = 29; y < h;) { y += z * D(y) * D(y); ys.push(y); }
  ys.slice(0, -1).forEach((a, r) => { const b = ys[r + 1], m = .8 * D(a); for (let i = -12; i < 12; i++) {
    const x1 = X(i, a) + m, x2 = X(i + 1, a) - m, x3 = X(i + 1, b) - m, x4 = X(i, b) + m, c = (i + r) & 1, L = rr2(-2.2, 2.2) + (c ? 3 : -2), hu = c ? rr2(36, 41) : rr2(19, 24), sa = c ? 52 : 46;
    const p = () => { g.beginPath(); g.moveTo(x1, a + m); g.lineTo(x2, a + m); g.lineTo(x3, b - m); g.lineTo(x4, b - m); g.closePath(); };
    const q = g.createLinearGradient(0, a, 0, b); q.addColorStop(0, `hsl(${hu} ${sa}% ${81 + L}%)`); q.addColorStop(1, `hsl(${hu} ${sa - 3}% ${78 + L}%)`); g.fillStyle = q; p(); g.fill();
    g.lineWidth = 1.1; g.strokeStyle = 'rgba(255,250,236,.5)'; g.beginPath(); g.moveTo(x4, b - m); g.lineTo(x1, a + m); g.lineTo(x2, a + m); g.stroke(); g.strokeStyle = 'rgba(92,74,52,.3)'; g.beginPath(); g.moveTo(x2, a + m); g.lineTo(x3, b - m); g.lineTo(x4, b - m); g.stroke();
  } });
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; // vân đá mềm nhiều cỡ
  for (const [n, a] of [[10, 16], [90, 20], [420, 22]]) g.drawImage(mang(n, Math.round(n * h / W), a, [120, 98, 70], [255, 248, 232]), 0, 0, W, h);
  // nắng xuyên tán lá: đốm sáng mềm trên bóng râm nhạt
  const bong = layer(W, h, () => { g.fillStyle = 'rgba(92,84,104,.3)'; g.fillRect(0, 0, W, h); g.globalCompositeOperation = 'destination-out'; g.filter = 'blur(7px)'; for (let c = 0; c < 40; c++) { const cx = rr2(-40, W + 40), cy = rr2(-20, h + 20); for (let k = 0; k < 9; k++) { g.fillStyle = `rgba(0,0,0,${rr2(.45, .95)})`; g.beginPath(); g.ellipse(cx + rr2(-120, 120), cy + rr2(-46, 46), rr2(16, 58), rr2(8, 21), rr2(-.35, .1), 0, TAU); g.fill(); } } g.filter = 'none'; });
  g.globalCompositeOperation = 'multiply'; g.drawImage(bong, 0, 0); g.globalCompositeOperation = 'source-over';
}
// Đặt lại xe, bánh, thùng đá lên nền gạch. T0 = lớp tường + xe đã vẽ; toạ độ bên dưới tính theo ảnh nen.png
function datXe(T0) {
  const X = x => BX + x * BW, Y = y => BY + y * BS;
  const bong = (x, y, rx, ry, a, bl) => { g.save(); g.beginPath(); g.rect(0, Y(993), W, H); g.clip(); g.filter = `blur(${bl}px)`; g.fillStyle = `rgba(48,36,34,${a})`; g.beginPath(); g.ellipse(X(x), Y(y), rx, ry, 0, 0, TAU); g.fill(); g.restore(); };
  const q = g.createLinearGradient(0, Y(993), 0, Y(993) + 26); q.addColorStop(0, 'rgba(48,36,34,.5)'); q.addColorStop(1, 'rgba(48,36,34,0)'); g.fillStyle = q; g.fillRect(0, Y(993), W, 26); // chân tường
  bong(500, 1040, 262, 26, .55, 9); bong(325, 1106, 62, 7, .6, 4); bong(793, 1093, 30, 5, .6, 3); bong(930, 1072, 62, 9, .6, 4);
  const poly = a => { a.forEach(([x, y], k) => k ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y))); g.closePath(); };
  const cat = fn => { g.save(); g.beginPath(); fn(); g.clip(); g.drawImage(T0, 0, BY); g.restore(); };
  cat(() => poly([[141, 964], [158, 964], [158, 985], [862, 985], [866, 1000], [866, 1013], [850, 1016], [176, 1019], [162, 1019], [156, 1002], [141, 985]])); // thân xe
  cat(() => poly([[860, 985], [1007, 985], [1001, 1066], [994, 1073], [894, 1075], [853, 1043], [851, 1018]])); // thùng đá
  cat(() => poly([[757, 1010], [826, 1010], [824, 1040], [760, 1040]])); cat(() => g.ellipse(X(792), Y(1055.5), 37.5 * BW, 36.5 * BS, 0, 0, TAU)); // bánh nhỏ
  cat(() => g.ellipse(X(321), Y(1004.5), 105 * BW, 104 * BS, 0, 0, TAU)); // bánh lớn
}
