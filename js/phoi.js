/* phoi.js: hai hàng đồ trượt ngang, hàng trên là áo, hàng dưới là quần và váy.
   Cặp đứng giữa là bộ đang chọn. Dùng ở trang chủ và trang Phối đồ. */
window.KHO.san(function () {
  'use strict';
  const { $, $$, an, tien, tim, itDong, cucCua, hienBao, gio, linkSp, hinhMon, thamSo, hetSize, sizeCuaBan, dangCua, coDang } = window.CHUNG;
  const { DANG } = window.VE;
  const cho = $('#phoi');
  if (!cho) return;

  const TREN = [['cardigan-khoai-mon', 1], ['so-mi-rong-chu-nhat', 0], ['ao-khoac-nhung-tam-se-lanh', 0], ['so-mi-la-sen-mo', 1], ['gile-len-bap', 0], ['ao-henley-keo-keo', 1], ['so-mi-la-sen-mo', 2],
    ['cardigan-khoai-mon', 0], ['so-mi-rong-chu-nhat', 1], ['ao-khoac-nhung-tam-se-lanh', 1], ['ao-henley-keo-keo', 0], ['gile-len-bap', 2], ['so-mi-la-sen-mo', 0]];
  const DUOI = [['chan-vay-hat-de', 0], ['quan-ong-rong-thuy-thu', 0], ['chan-vay-xep-ly-quat-giay', 0], ['quan-ong-rong-thuy-thu', 1], ['quan-short-chay-cho', 1], ['chan-vay-hat-de', 1], ['quan-short-chay-cho', 2],
    ['chan-vay-xep-ly-quat-giay', 1], ['quan-ong-rong-thuy-thu', 2], ['quan-short-chay-cho', 0], ['chan-vay-hat-de', 2], ['chan-vay-xep-ly-quat-giay', 2]];
  /* Đồ tự treo đứng đầu hàng, sau đó tới hàng vẽ còn bày trong tiệm. Hàng nào ít quá thì lặp lại cho đủ một vòng. */
  const DEM = 3, tuTreo = (...loai) => window.HANG.filter(h => h.tuTreo && loai.includes(h.loai)).flatMap(h => h.mau.map((_, i) => [h.ma, i])).filter(([ma, m]) => coDang(tim(ma), m)); // mỗi đầu hàng có thêm 3 bản sao để cuộn vòng không hết
  const HANG2 = [[...tuTreo('ao', 'khoac'), ...TREN.filter(x => tim(x[0]))], [...tuTreo('vay', 'quan'), ...DUOI.filter(x => tim(x[0]))]], chon = [0, 0];
  if (!HANG2[0].length || !HANG2[1].length) { // chưa đủ áo và quần váy để ghép
    const khu = cho.closest('.phoi-khu, #phoi-khu') || cho;
    if (document.querySelector('#bo')) cho.innerHTML = `<div class="khung"><p>Tiệm chưa treo đủ cả áo lẫn quần váy để phối. <a class="lien" href="cua-hang.html">Xem những món đang có</a></p></div>`; else khu.hidden = true;
    return;
  }
  HANG2.forEach(h => { const n = h.length; while (h.length < DEM + 1) h.push(h[h.length % n]); });

  const muiTen = q => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${q ? 'M8 4L17 12L8 20' : 'M16 4L7 12L16 20'}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  // đồ chụp có thể rộng hơn khung 400, vẫn vẽ đúng cỡ như các món khác rồi cho phần tay áo tràn ra ngoài
  const khung = (sp, m) => sp.tuTreo ? `0 0 400 ${DANG[dangCua(sp, m)].cao + 14}` : undefined;
  const hang = (h, ten, lop) => `<div class="phoi-hang ${lop}"><div class="phoi-truot" tabindex="0" role="group" aria-label="${ten}. Dùng phím mũi tên trái phải để đổi.">${[...h.slice(-DEM), ...h, ...h.slice(0, DEM)].map(([ma, m]) => {
    const sp = tim(ma);
    return `<div class="phoi-mon"><span class="phoi-hinh" data-ma="${ma}" data-mau="${m}">${hinhMon(sp, m, { moc: lop === 'tren', nhan: false, ve: true, khung: khung(sp, m) })}</span></div>`;
  }).join('')}</div>
    <button class="phoi-nut truoc" type="button" aria-label="${ten}: món trước">${muiTen(0)}</button><button class="phoi-nut sau" type="button" aria-label="${ten}: món sau">${muiTen(1)}</button></div>`;

  cho.innerHTML = `<div class="phoi-san"><i class="phoi-giua" aria-hidden="true"></i><i class="phoi-day" aria-hidden="true"></i>${hang(HANG2[0], 'Áo', 'tren')}${hang(HANG2[1], 'Quần và váy', 'duoi')}</div>
    <div class="khung phoi-ket" aria-live="polite"></div>`;
  const truot = $$('.phoi-truot', cho), ket = $('.phoi-ket', cho);
  const rong = t => t.firstElementChild.getBoundingClientRect().width;
  const mon2 = i => { const [ma, m] = HANG2[i][chon[i]]; return { sp: tim(ma), m }; };

  const oSize = (i, sp, m, giu) => {
    const het = hetSize(sp, m), id = 'size-' + (i ? 'duoi' : 'tren'), con = window.SIZE.map(z => z.s).filter(s => !het.includes(s));
    const v = [giu, sizeCuaBan(sp.loai), 'M', ...con].find(s => con.includes(s)); // giữ size đang chọn, không thì size đã đo, không nữa thì M
    return `<label for="${id}">Size<select id="${id}">${window.SIZE.map(z => `<option${z.s === v ? ' selected' : ''}${het.includes(z.s) ? ' disabled' : ''}>${z.s}</option>`).join('')}</select></label>`;
  };
  function veKet() {
    const giu = ['tren', 'duoi'].map(x => $('#size-' + x)?.value), d = [0, 1].map(mon2);
    ket.innerHTML = d.map(({ sp, m }, i) => `<div class="phoi-dong"><p><a href="${linkSp(sp.ma, m)}">${an(sp.ten)}</a><span>${an(sp.mau[m].ten)}, ${tien(sp.gia)}</span></p>${oSize(i, sp, m, giu[i])}</div>`).join('')
      + `<div class="phoi-chot"><button class="nut nut-vien" type="button" data-tu-chon>Chọn giùm tôi</button><button class="nut" type="button" data-lay-bo>Lấy cả bộ, ${tien(d[0].sp.gia + d[1].sp.gia)}</button><a class="lien" href="uom-thu.html?mac=${d.map(({ sp, m }) => `${sp.ma}.${m}`).join(',')}">Ướm bộ này lên người</a></div>`;
  }

  /* Trượt tới món thứ n (được phép lố ra bản sao ở hai đầu, dừng rồi thì nhảy về món thật).
     Tạm tắt bắt dính lúc tự chạy để chuyển động không bị giật. */
  const dangTruot = [0, 0], dung = [0, 0];
  const veDung = i => { const t = truot[i]; t.scrollLeft = (chon[i] + DEM) * rong(t); };
  function toi(i, n, lau = 420) {
    const t = truot[i], so = HANG2[i].length, dich = (n + DEM) * rong(t), dau = t.scrollLeft;
    chon[i] = (n + so) % so; veKet();
    clearTimeout(dung[i]); // lần vuốt trước còn đang chờ chốt món thì bỏ, kẻo nó chốt nhầm món giữa đường
    cancelAnimationFrame(dangTruot[i]); dangTruot[i] = 0;
    if (itDong.matches) return veDung(i);
    t.style.scrollSnapType = 'none';
    const bd = performance.now(), chay = g => {
      const p = Math.min(1, Math.max(0, (g - bd) / lau)), e = 1 - (1 - p) ** 4;
      t.scrollLeft = dau + (dich - dau) * e;
      if (p < 1) { dangTruot[i] = requestAnimationFrame(chay); return; }
      dangTruot[i] = 0; veDung(i); t.style.scrollSnapType = '';
    };
    dangTruot[i] = requestAnimationFrame(chay);
  }
  truot.forEach((t, i) => {
    t.addEventListener('scroll', () => { // khách tự vuốt: chờ dừng hẳn rồi mới chốt món
      if (dangTruot[i]) return;
      clearTimeout(dung[i]);
      dung[i] = setTimeout(() => {
        const so = HANG2[i].length, n = Math.round(t.scrollLeft / rong(t)) - DEM, that = (n + so) % so;
        if (that !== chon[i]) { chon[i] = that; veKet(); }
        if (n !== that) veDung(i);
      }, 130);
    }, { passive: true });
    t.addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); toi(i, chon[i] + (e.key === 'ArrowRight' ? 1 : -1)); } });
    $$('.phoi-mon', t).forEach((m, n) => m.addEventListener('click', () => { if (n - DEM !== chon[i]) toi(i, n - DEM); }));
    const h = t.parentElement;
    $('.truoc', h).addEventListener('click', () => toi(i, chon[i] - 1));
    $('.sau', h).addEventListener('click', () => toi(i, chon[i] + 1));
  });

  const dai = (i, cu) => { let n; do n = Math.floor(Math.random() * HANG2[i].length); while (n === cu || Math.abs(n - cu) < 3); return n; };
  ket.addEventListener('click', e => {
    if (e.target.closest('[data-tu-chon]')) {
      const a = dai(0, chon[0]), b = dai(1, chon[1]);
      toi(0, a, 1300); toi(1, b, 1900);
      $('[data-tu-chon]', ket)?.focus({ preventScroll: true });
    }
    if (e.target.closest('[data-lay-bo]')) {
      const d = [0, 1].map(mon2), s = [$('#size-tren').value, $('#size-duoi').value];
      d.forEach(({ sp, m }, i) => gio.them({ ma: sp.ma, mau: m, size: s[i], cuc: cucCua(sp), viTri: DANG[dangCua(sp, m)].lac }));
      hienBao(`<span class="bao-chu"><b>Đã bỏ cả bộ vào giỏ</b>${an(d[0].sp.ten)} size ${s[0]} và ${an(d[1].sp.ten)} size ${s[1]}</span><a class="nut nut-nho" href="gio-hang.html">Xem giỏ</a>`);
    }
  });
  document.addEventListener('tiem:cuc', () => $$('.phoi-hinh', cho).forEach(h => { const sp = tim(h.dataset.ma), m = +h.dataset.mau; h.innerHTML = hinhMon(sp, m, { moc: !!h.closest('.tren'), nhan: false, ve: true, khung: khung(sp, m) }); }));

  /* Mở trang với một món cho sẵn: phoi-do.html?mon=ma-san-pham */
  const san = thamSo('mon');
  if (san) HANG2.forEach((h, i) => { const n = h.findIndex(x => x[0] === san); if (n >= 0) chon[i] = n; });
  const datLai = () => truot.forEach((t, i) => { if (!dangTruot[i]) veDung(i); });
  veKet(); datLai();
  const doCo = new ResizeObserver(datLai);
  doCo.observe(cho);

  window.PHOI = { toi, HANG2, chonCap(a, b) { const n = HANG2[0].findIndex(x => x[0] === a[0] && x[1] === a[1]), m = HANG2[1].findIndex(x => x[0] === b[0] && x[1] === b[1]); if (n >= 0) toi(0, n, 900); if (m >= 0) toi(1, m, 1200); } };
});
