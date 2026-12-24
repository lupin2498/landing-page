/* phoi-do.js: bảng chọn cúc cho cả bộ và sáu bộ tiệm phối sẵn. Phần trượt nằm ở phoi.js. */
window.KHO.san(function () {
  'use strict';
  const { $, $$, an, tien, tim, hinhMon, bangCuc, chonCuc, cucCuaBan, itDong } = window.CHUNG;

  /* Thêm một bộ: [chỗ mặc, lời bình, áo, màu áo, quần hoặc váy, màu, màu tường].
     Cặp áo và quần phải có trong danh sách TREN và DUOI của phoi.js. */
  const BO = [
    ['Đi học, trời mát', 'Trắng với nâu, hai màu không bao giờ cãi nhau.', 'so-mi-la-sen-mo', 0, 'chan-vay-hat-de', 0, 'troi'],
    ['Văn phòng hai mươi ba độ', 'Cài kín cúc thì cardigan thành áo, khỏi khoác thêm.', 'cardigan-khoai-mon', 1, 'quan-ong-rong-thuy-thu', 1, 'kem'],
    ['Cà phê cuối tuần', 'Trông như sắp ra biển, thật ra chỉ ra đầu phố.', 'ao-henley-keo-keo', 0, 'quan-ong-rong-thuy-thu', 0, 'hong'],
    ['Chụp ảnh với hoa', 'Áo caro nổi lên, váy kem lùi lại cho nó nổi.', 'so-mi-la-sen-mo', 1, 'chan-vay-xep-ly-quat-giay', 1, 'bo'],
    ['Đi chợ sáng Chủ Nhật', 'Áo rộng, quần ngắn, túi đựng vừa tiền lẻ.', 'so-mi-rong-chu-nhat', 0, 'quan-short-chay-cho', 0, 'troi'],
    ['Trời trở lạnh', 'Hai lớp nhung tăm, ấm từ vai xuống gối.', 'ao-khoac-nhung-tam-se-lanh', 0, 'chan-vay-hat-de', 2, 'tim']
  ];
  const cho = $('#bo'), con = BO.filter(b => tim(b[2]) && tim(b[4])); // bộ nào có món đã cất thì thôi
  if (!con.length) cho.closest('section').hidden = true;
  const hinh = b => `<span class="bo-tren">${hinhMon(tim(b[2]), b[3], { nhan: false, ve: true })}</span><span class="bo-duoi">${hinhMon(tim(b[4]), b[5], { nhan: false, ve: true, moc: false })}</span>`;
  cho.innerHTML = con.map((b, i) => {
    const a = tim(b[2]), d = tim(b[4]);
    return `<li style="--nen:${window.NEN[b[6]]};--dai:${(.62 + window.VE.DANG[d.dang].cao / 400).toFixed(3)}">${window.CHUNG.DAY}<div class="bo-hinh" aria-hidden="true">${hinh(b)}</div>
      <div class="bo-chu"><h3>${an(b[0])}</h3><p>${an(b[1])}</p><p class="bo-mon">${an(a.ten)}, ${an(d.ten)}</p>
      <button class="nut nut-nho" type="button" data-bo="${i}">Thử bộ này, ${tien(a.gia + d.gia)}</button></div></li>`;
  }).join('');
  cho.addEventListener('click', e => {
    const n = e.target.closest('[data-bo]');
    if (!n) return;
    const b = con[+n.dataset.bo];
    $('#phoi-khu').scrollIntoView({ behavior: itDong.matches ? 'auto' : 'smooth' });
    window.PHOI.chonCap([b[2], b[3]], [b[4], b[5]]);
    $('.phoi-truot').focus({ preventScroll: true });
  });

  const bang = bangCuc($('#bang-cuc'), { ten: 'cuc', tieuDe: 'Khâu chiếc nào?', chon: cucCuaBan() || 'ca-chua', khiDoi: chonCuc });
  document.addEventListener('tiem:cuc', e => { bang.dat(e.detail); $$('.bo-hinh', cho).forEach((h, i) => { h.innerHTML = hinh(con[i]); }); });
});
