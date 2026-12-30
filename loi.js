// ===== TẤT CẢ LỜI CÔ CHỦ =====
// Sửa / thêm câu thoải mái. {n} = tên khách.
const NOI = {
  // ----- khách chào / vào quán -----
  hi: ['{n} ghé quán à, ngồi đi con, có trà mát lạnh nha!', '{n} vào rồi, cô mời chọn một ly nào!', 'Ghế xanh của {n} đây, ngồi chờ cô rót nước nha!', 'Chào {n}, uống nhiều đá hay ít đá nào?', 'A {n} tới rồi, đúng lúc cô vừa pha trà xong!', 'Chào {n}, ngồi chơi thoải mái nha con!'],
  moi: ['{n} ơi, vào quán ngồi chơi! Bình luận bất kì là có ghế nha!', 'Chào {n}! Bình luận một câu là cô mời vào ghế ngồi liền!', '{n} mới ghé hả? Bình luận đi, cô xếp ghế cho ngồi nè!', 'Chào {n}! Bình luận vào ngồi đi, lát cô đố vui tặng trà đá nha!', '{n} ghé quán kìa! Bình luận một câu vào ngồi chơi với cả nhà nha!'],
  lai: ['{n} quay lại rồi! Bình luận vào ngồi tiếp nha con!', 'Chào {n} ghé lại quán! Bình luận một câu là có ghế liền!'],
  // ----- cảm ơn -----
  tim: ['Cô cảm ơn {n} đã thả tim nha!', '{n} thả tim nhiệt tình ghê, cô cảm ơn nhiều!', 'Cảm ơn tim của {n} nha!', 'Cảm ơn {n} thả tim ủng hộ quán!'],
  tim2: ['Cô cảm ơn {n} đã thả tim! Bình luận bất kì để vào quán ngồi nha!', 'Cảm ơn tim của {n}! Bình luận một câu là có ghế liền!'],
  fol: ['Cảm ơn {n} đã follow quán nha!', 'Cảm ơn {n} đã follow, mai nhớ ghé tiếp nha!'],
  fol2: ['Cảm ơn {n} đã follow quán! Bình luận bất kì để vào ngồi nha!'],
  share: ['Cảm ơn {n} rủ thêm bạn tới quán!', 'Cảm ơn {n} đã chia sẻ quán nha!'],
  share2: ['Cảm ơn {n} chia sẻ quán! Bình luận bất kì để vào ngồi nha!'],
  cmt: ['Cảm ơn {n} đã bình luận nha!', '{n} nói chuyện vui ghê, cô cảm ơn nha!', 'Cô cảm ơn {n} ghé quán bình luận nha!', 'Cảm ơn {n}, ngồi chơi lâu lâu nha!', 'Cảm ơn {n}, lát cô đố vui có trà đá đó nha!'],
  // ----- gõ tên món (phải nói rõ quà / số tim) -----
  hoi: ['{n} ơi, tặng {q} là có {m} liền!'],
  hoi0: ['{n} ơi, thả {t} tim là có {m} liền!'],
  // ----- tặng quà gọi món: q1 trà chanh, q2 thuốc lào, q3 trà tắc ... q7 trà chanh khổng lồ, qn câu ngắn khi cô đang bận nói -----
  q1: ['{n} gọi trà chanh, cô vắt chanh tươi liền nha!', 'Trà chanh cho {n}, chua chua ngọt ngọt mát lạnh!'],
  q2: ['Điếu cày của {n} đây, châm lửa cho con nè!', '{n} gọi thuốc lào, rít từ từ kẻo say nha!'],
  q3: ['Cảm ơn {n}, trà tắc của con đây, mát lạnh luôn!', '{n} gọi trà tắc, có liền có liền!'],
  q4: ['Trà sữa của {n} đây, cô cho thêm trân châu nha!', '{n} gọi trà sữa, có liền có liền!'],
  q5: ['Cảm ơn {n}, trà đào của con đây, thơm lừng luôn nha!', '{n} sành uống ghê, trà đào ra liền!'],
  q6: ['Trà sữa khổng lồ cho {n} đây! Uống tới mai chưa hết!', '{n} chịu chơi ghê, trà sữa khổng lồ ra liền!'],
  q7: ['Trà chanh khổng lồ cho {n} đây! Uống tới mai chưa hết!', '{n} chịu chơi ghê, trà chanh khổng lồ ra liền!'],
  qn: ['Cảm ơn {n}!', 'Cảm ơn {n} nhiều nha!'],
  // ----- chuyện trong quán -----
  tien: ['{n} hết {t} nghìn, cô ghi sổ nha, mai ghé tiếp!', 'Của {n} là {t} nghìn, cảm ơn con, mai ghé nha!'],
  ban: ['{n} muốn mời {q}! Tặng quà bây giờ là món về bàn {q} nha!'],
  bung: ['{n} uống khoẻ quá, chạy đi vệ sinh không kịp luôn!'],
  them: ['{n} ơi, uống thêm gì không con?'],
  kin: ['Quán kín ghế, cô gói {s} mang về cho {n} nha!'],
  kinn: ['Quán kín ghế, cô gói mang về cho {n} nha!'],
  goi: ['Cô gói {s} mang về cho {n} nha, mai ghé tiếp!'],
  goin: ['Cô gói đồ mang về cho {n} nha!'],
  dzo: ['Một hai ba, dzô!'],
  goal: ['Bán được nhiều trà chanh quá, cô mời cả quán trà đá nha!'],
  // ----- sự kiện: câu mở đầu phải nói rõ cần làm gì -----
  ratMo: ['Ong bâu nước ngọt kìa! Gõ đuổi để cô quạt giùm!'],
  ratHit: ['{n} chỉ chuẩn quá, cô quạt cái ong bay mất tiêu!', 'Ong chóng mặt rồi! Thưởng {n} ly trà đá!', 'Quạt cô Thắm mạnh hơn máy lạnh! Cảm ơn {n}!'],
  ratHut: ['Hụt mất! Mai cô mua quạt to hơn!', 'Ong uống mà không trả tiền luôn trời!'],
  ratXong: ['Ong bay hết rồi! Cả quán uống tiếp nào!'],
  singMo: ['Có ca sĩ tới hát nè! Gõ nhảy để quẩy cùng nha!'],
  singVui: ['Hát hay nhảy đẹp, cô cho mỗi đứa ly trà đá!'],
  singNhat: ['Hát dở mà vui quá trời!'],
  hotMo: ['{n} uống nhanh quá buốt não rồi! Gõ ấm để cứu!'],
  hotCuu: ['{n} cứu {q} kịp lúc! Cô tặng hai đứa trà đá!'],
  hotHet: ['Hết buốt rồi hả? Lần sau uống từ từ thôi nha!'],
  boyMo: ['Boy phố tới làm ồn kìa! Cả nhà thả tim để hai anh đi giùm cô nha!'],
  boyWin: ['Boy phố đi rồi! Cảm ơn cả nhà thả tim giúp quán!'],
  boyVe: ['Hai anh về rồi, cả nhà uống tiếp nha!'],
  raidMo: ['Trật tự tới! Cả nhà thả tim xin chú bỏ qua cho quán đi!'],
  raidWin: ['Dạ con cảm ơn chú! Cảm ơn cả nhà thả tim xin giùm quán!'],
  raidThua: ['Chạy đi bà con ơi! Ôm ghế chạy!'],
  raidXong: ['Êm rồi, quay lại uống tiếp đi mấy đứa!'],
  rain: ['Mưa rồi bà con ơi, ngồi nép vào bạt, uống trà ngắm mưa nha!'],
  // ----- mời giỏ hàng -----
  gio: ['Cả nhà ơi, thích {m} thì bấm vào giỏ hàng góc dưới màn hình ủng hộ cô nha!', 'Ngồi quán mà buồn miệng thì mở giỏ hàng, có {m} cho cả nhà đó!', 'Cô có để {m} trong giỏ hàng, ai thích thì bấm vào mua ủng hộ cô với!', 'Xem live mà khát nước quá thì bấm giỏ hàng, rinh {m} về nhà nha!', 'Ai chưa ghé giỏ hàng thì bấm vào xem thử {m} nha, cô cảm ơn cả nhà!', 'Bà con ơi, giỏ hàng ở góc dưới màn hình đó, bấm vào có {m} liền!', 'Cảm ơn cả nhà đã ghé quán! Tiện tay bấm giỏ hàng xem {m} giúp cô nha!'],
  // ----- đố vui tặng trà đá (câu đố ở bảng DO bên dưới) -----
  doMo: ['Cô đố cả nhà, đúng có trà đá!', 'Đố vui tặng trà đá nha!'],
  dung: ['Đúng rồi! Cô tặng {n} ly trà đá!', '{n} trả lời đúng rồi, trà đá của con đây!', 'Chính xác! Thưởng {n} ly trà đá nha!'],
  cham: ['{n} cũng đúng mà chậm một chút, chờ câu sau nha!'],
  sai: ['Chưa đúng {n} ơi, đoán lại đi con!', '{n} đoán gần đúng rồi, thử lại nha!']
};
// ĐỐ VUI. q: câu đố, r: đáp án (dò trên chữ không dấu, có dấu cách hai đầu), a: câu cô nói khi hết giờ. Thêm câu mới: chép 1 dòng rồi sửa
const DO = [
  { q: 'Con gì đập thì sống, không đập thì chết?', r: /(trai|con|qua) tim |^ tim $/, a: 'Hết giờ! Đáp án là trái tim nha!' },
  { q: 'Con đường nào dài nhất?', r: /duong doi/, a: 'Hết giờ! Đáp án là đường đời nha!' },
  { q: 'Bệnh gì mà bác sĩ phải bó tay?', r: /gay (xuong )?tay/, a: 'Hết giờ! Đáp án là gãy tay nha!' },
  { q: 'Cái gì của mình mà người khác xài nhiều hơn?', r: /cai ten |^ ten $|ten (cua )?minh/, a: 'Hết giờ! Đáp án là cái tên nha!' },
  { q: 'Lịch nào dài nhất?', r: /lich su/, a: 'Hết giờ! Đáp án là lịch sử nha!' },
  { q: 'Xã nào đông dân nhất?', r: /xa hoi/, a: 'Hết giờ! Đáp án là xã hội nha!' },
  { q: 'Quần nào rộng nhất?', r: /quan dao/, a: 'Hết giờ! Đáp án là quần đảo nha!' },
  { q: 'Hoa gì biết đi, biết nói, biết cười?', r: /hoa hau|hoa khoi/, a: 'Hết giờ! Đáp án là hoa hậu nha!' },
  { q: 'Núi nào bị chặt ra từng khúc?', r: /thai son/, a: 'Hết giờ! Đáp án là núi Thái Sơn nha!' },
  { q: 'Cái gì càng lau thì càng ướt?', r: / khan |gie lau/, a: 'Hết giờ! Đáp án là cái khăn nha!' },
  { q: 'Mua về thì đen, dùng thì đỏ, bỏ đi thì xám?', r: /(cuc|hon|cai|la) than |^ than |than (cui|da|hoa|to ong) /, a: 'Hết giờ! Đáp án là cục than nha!' },
  { q: 'Cái gì có cổ mà không có đầu?', r: /(cai|chiec|la) ao |^ ao $| chai |binh hoa|cai (binh|lo) /, a: 'Hết giờ! Đáp án là cái áo nha!' },
  { q: 'Cái gì có răng mà không biết cắn?', r: / luoc |cai cua /, a: 'Hết giờ! Đáp án là cái lược nha!' },
  { q: 'Cái gì càng thắp càng ngắn?', r: /(cay|den) (nen|nhang|huong) |^ (la )?(nen|nhang|huong) $/, a: 'Hết giờ! Đáp án là cây nến nha!' },
  { q: 'Con gì đi đâu cũng cõng nhà theo?', r: / oc |con rua |^ rua $/, a: 'Hết giờ! Đáp án là con ốc sên nha!' },
  { q: 'Quả gì không ai ăn mà ai cũng giành nhau đá?', r: /(qua|trai|^) (bong|banh|cau) /, a: 'Hết giờ! Đáp án là quả bóng nha!' },
  { q: 'Cái gì đi lên đi xuống mà vẫn nằm yên một chỗ?', r: /cau thang|bac thang/, a: 'Hết giờ! Đáp án là cầu thang nha!' },
  { q: 'Cái gì lúc nào cũng sắp tới mà không bao giờ tới?', r: /ngay mai|tuong lai/, a: 'Hết giờ! Đáp án là ngày mai nha!' },
  { q: 'Cầu gì bảy màu mà không ai đi qua được?', r: /cau vong/, a: 'Hết giờ! Đáp án là cầu vồng nha!' },
  { q: 'Con sông nào không có một giọt nước?', r: /ban do/, a: 'Hết giờ! Đáp án là con sông trên bản đồ nha!' },
  { q: 'Con gì hai càng tám cẳng, cả đời bò ngang?', r: /con cua |^ (la )?cua $|con (ghe|cay) /, a: 'Hết giờ! Đáp án là con cua nha!' },
  { q: 'Bỏ ngoài nướng trong, ăn ngoài bỏ trong là gì?', r: / bap |(trai|qua|cay|bap) ngo |^ ngo $/, a: 'Hết giờ! Đáp án là bắp ngô nha!' },
  { q: 'Vừa bằng hạt đỗ mà ăn giỗ cả làng?', r: / ruoi /, a: 'Hết giờ! Đáp án là con ruồi nha!' },
  { q: 'Cái gì mình cười nó cũng cười, mình khóc nó cũng khóc?', r: / guong |cai kieng /, a: 'Hết giờ! Đáp án là cái gương nha!' }
];
// rút câu không lặp lại cho tới khi nói hết cả nhóm
const TUI = {};
function noi(k, o = {}, i) {
  const L = NOI[k]; if (i === undefined) { let t = TUI[k]; if (!t || !t.length) { t = L.map((_, j) => j); for (let j = t.length - 1; j > 0; j--) { const r = Math.floor(Math.random() * (j + 1)); [t[j], t[r]] = [t[r], t[j]]; } if (t.length > 1 && t[t.length - 1] === TUI[k + '_']) t.unshift(t.pop()); TUI[k] = t; } i = t.pop(); TUI[k + '_'] = i; }
  return L[i].replace(/\{(\w)\}/g, (_, c) => o[c]);
}
