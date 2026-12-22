/* ho-tro.js: điền phí giao và cách liên hệ lấy từ tiem.js, đánh dấu mục đang đọc. */
(function () {
  'use strict';
  const { $, $$, an, tien } = window.CHUNG, T = window.TIEM;
  const SO = { thuong: T.phiGiao.thuong, nhanh: T.phiGiao.nhanh, mien: T.mienPhiGiaoTu };
  $$('[data-tiem]').forEach(x => { x.textContent = tien(SO[x.dataset.tiem]); });
  $('#hoi-meo').innerHTML = window.CANH.meo;

  $('#hoi-lien').innerHTML = `<dl><dt>Gọi hoặc nhắn</dt><dd><a class="lien" href="tel:${an(T.dienThoai.replace(/\D/g, ''))}">${an(T.dienThoai)}</a></dd>
    <dt>Thư</dt><dd><a class="lien" href="mailto:${an(T.email)}">${an(T.email)}</a></dd>
    <dt>Tiệm ở</dt><dd>${an(T.diaChi)}</dd><dt>Giờ mở cửa</dt><dd>${an(T.gioMo)}</dd></dl>
    ${T.zalo || T.messenger ? `<div class="hang-nut">${T.zalo ? `<a class="nut" href="https://zalo.me/${encodeURIComponent(T.zalo)}" target="_blank" rel="noopener">Nhắn Zalo</a>` : ''}${T.messenger ? `<a class="nut" href="https://m.me/${encodeURIComponent(T.messenger)}" target="_blank" rel="noopener">Nhắn Messenger</a>` : ''}</div>` : ''}`;

  /* Mục nào đang nằm ở nửa trên màn hình thì gạch chân mục đó */
  const muc = $$('.hoi-muc a'), phan = muc.map(a => $(a.getAttribute('href')));
  let cho = 0;
  const danh = () => {
    cho = 0;
    const cuoi = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
    let i = phan.findLastIndex(p => p.getBoundingClientRect().top < innerHeight * .35);
    if (cuoi) i = phan.length - 1;
    muc.forEach((a, n) => { if (n === Math.max(0, i)) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  };
  addEventListener('scroll', () => { cho = cho || requestAnimationFrame(danh); }, { passive: true });
  danh();
})();
