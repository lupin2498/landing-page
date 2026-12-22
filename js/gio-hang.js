/* gio-hang.js: xem lại, đổi size, thêm bớt số lượng trước khi đặt. */
(function () {
  'use strict';
  const { $, an, tien, tim, gio, hinhMon, linkSp, oSoLuong, hetSize, hienBao, phiGiao, goiCuc } = window.CHUNG;
  const { DANG } = window.VE;
  const { SIZE, TIEM } = window;
  const cho = $('#gio');

  /* Thanh giao miễn phí: mỗi mũi khâu là một phần đường tới mức miễn phí */
  function muiKhau(tong) {
    const so = 22, dat = Math.min(so, Math.floor(tong / TIEM.mienPhiGiaoTu * so)), con = TIEM.mienPhiGiaoTu - tong, x = 8 + dat * 17;
    return `<div class="mui"><p>${con > 0 ? `Thêm <b>${tien(con)}</b> nữa là được giao miễn phí.` : '<b>Đơn này được giao miễn phí.</b>'}</p>
      <svg viewBox="0 0 400 34" aria-hidden="true" focusable="false">${Array.from({ length: so }, (_, i) => `<path d="M${10 + i * 17} 17h9" stroke="${i < dat ? '#E5412D' : '#3D0F24'}" stroke-opacity="${i < dat ? 1 : .22}" stroke-width="4" stroke-linecap="round"/>`).join('')}${con > 0 ? `<g transform="translate(${x} 17) rotate(-90) scale(.5)">${window.CANH.kim}</g>` : ''}</svg></div>`;
  }

  function dong(d, i) {
    const sp = tim(d.ma), m = sp.mau[d.mau], het = hetSize(sp, d.mau), D = DANG[sp.dang];
    return `<li class="mon-gio" data-i="${i}">
      <a class="mon-gio-hinh" href="${linkSp(sp.ma, d.mau)}" tabindex="-1" aria-hidden="true" style="--nen:${m.nen}">${hinhMon(sp, d.mau, { cuc: d.cuc, viTri: d.viTri, nhan: false })}</a>
      <div class="mon-gio-chu"><h2><a href="${linkSp(sp.ma, d.mau)}">${an(sp.ten)}</a></h2>
        <p>${an(m.ten)}. ${an(goiCuc(d.cuc).replace('c', 'C'))}, chiếc thứ ${(D.cuc[d.viTri] ? d.viTri : D.lac) + 1}.</p>
        <label>Size<select data-size aria-label="Size của ${an(sp.ten)}">${SIZE.map(z => `<option${z.s === d.size ? ' selected' : ''}${het.includes(z.s) ? ' disabled' : ''}>${z.s}</option>`).join('')}</select></label></div>
      <div class="mon-gio-so">${oSoLuong(d.sl, 'Số lượng ' + sp.ten)}<button class="nut-chu" type="button" data-bo aria-label="Bỏ ${an(sp.ten)} khỏi giỏ">Bỏ ra</button></div>
      <p class="mon-gio-gia">${tien(sp.gia * d.sl)}</p>
    </li>`;
  }

  function ve(giuFocus) {
    const ds = gio.lay();
    if (!ds.length) {
      cho.className = 'trong-tron gio-trong';
      cho.innerHTML = `${window.CHUNG.dayTrong}<h1>Giỏ đang trống</h1><p>Chưa có món nào. Bắt đầu từ một chiếc áo, hoặc bắt đầu từ một chiếc cúc cũng được.</p><div class="hang-nut"><a class="nut" href="cua-hang.html">Xem quần áo</a><a class="nut nut-vien" href="index.html#hop-cuc">Mở hộp cúc</a></div>`;
      return;
    }
    const tong = gio.tong(), phi = phiGiao(tong, 'thuong');
    cho.className = 'khung gio-khu';
    cho.innerHTML = `<h1>Giỏ của bạn</h1>
      <div class="gio-luoi"><ul class="gio-ds">${ds.map(dong).join('')}</ul>
      <aside class="hoa-don" aria-label="Tạm tính">
        ${muiKhau(tong)}
        <dl><dt>Tiền hàng, ${gio.dem()} món</dt><dd>${tien(tong)}</dd><dt>Giao thường</dt><dd>${phi ? tien(phi) : 'Miễn phí'}</dd><dt class="cong">Tạm tính</dt><dd class="cong">${tien(tong + phi)}</dd></dl>
        <a class="nut" href="thanh-toan.html">Điền chỗ nhận hàng</a>
        <p>Bước này chưa trả tiền. Tiệm gọi xác nhận rồi mới gửi.</p>
      </aside></div>`;
    if (giuFocus) $(giuFocus, cho)?.focus({ preventScroll: true });
  }

  cho.addEventListener('click', e => {
    const li = e.target.closest('.mon-gio');
    if (!li) return;
    const i = +li.dataset.i, d = gio.lay()[i], sl = e.target.closest('[data-sl]');
    if (sl) { gio.sua(i, d.sl + +sl.dataset.sl); ve(`[data-i="${i}"] [data-sl="${sl.dataset.sl}"]:not(:disabled)`); }
    if (e.target.closest('[data-bo]')) {
      const truoc = gio.lay();
      gio.sua(i, 0); ve(`[data-i="${Math.max(0, i - 1)}"] [data-bo]`);
      hienBao(`<span class="bao-chu"><b>Đã bỏ ra</b>${an(tim(d.ma).ten)}, size ${an(d.size)}</span><button class="nut nut-nho" type="button" data-lay-lai>Lấy lại</button>`, 7000);
      $('[data-lay-lai]').addEventListener('click', () => { gio.ghi(truoc); ve(`[data-i="${i}"] a`); $('.bao').innerHTML = ''; });
    }
  });
  cho.addEventListener('change', e => {
    if (!e.target.matches('[data-size]')) return;
    const i = +e.target.closest('.mon-gio').dataset.i, g = gio.lay(), d = { ...g[i], size: e.target.value };
    g.splice(i, 1);
    // đổi xong mà giống hệt một dòng đang có thì gộp làm một
    const trung = g.find(x => ['ma', 'mau', 'size', 'cuc', 'viTri'].every(k => x[k] === d[k]));
    if (trung) trung.sl = Math.min(20, trung.sl + d.sl); else g.splice(i, 0, d);
    gio.ghi(g); ve(`[data-i="${Math.min(i, g.length - 1)}"] [data-size]`);
  });
  ve();
})();
