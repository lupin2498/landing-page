/* chung.js: phần dùng chung cho mọi trang.
   Đầu trang, chân trang, giỏ hàng, chiếc cúc khách đã chọn, và ô sản phẩm. */
(function () {
  'use strict';
  const { mon, bong, mauVai, cucSvg, CUC, DANG, pha } = window.VE;
  const T = window.TIEM, HANG = window.HANG, KHO = window.KHO;

  /* ---------- tiện ích ---------- */
  const $ = (s, g = document) => g.querySelector(s);
  const $$ = (s, g = document) => [...g.querySelectorAll(s)];
  const an = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const tien = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + 'đ';
  const khongDau = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
  const itDong = matchMedia('(prefers-reduced-motion: reduce)');
  const kho = {
    lay(k, macDinh) { try { const v = localStorage.getItem('tc_' + k); return v == null ? macDinh : JSON.parse(v); } catch { return macDinh; } },
    ghi(k, v) { try { localStorage.setItem('tc_' + k, JSON.stringify(v)); } catch { /* trình duyệt chặn lưu thì thôi */ } }
  };
  const thamSo = k => new URLSearchParams(location.search).get(k);
  const tim = ma => HANG.find(h => h.ma === ma);
  const linkSp = (ma, mau) => `san-pham.html?sp=${encodeURIComponent(ma)}${mau ? '&mau=' + mau : ''}`;
  const bao = (ten, chiTiet) => document.dispatchEvent(new CustomEvent('tiem:' + ten, { detail: chiTiet }));

  /* ---------- chiếc cúc đi lạc ---------- */
  const cucCuaBan = () => { const k = kho.lay('cuc', null); return CUC[k] ? k : null; };
  const chonCuc = k => { if (!CUC[k]) return; kho.ghi('cuc', k); datBieuTuong(); bao('cuc', k); };
  const cucCua = sp => sp.cuc ? cucCuaBan() || sp.cuc : null; // món tự treo có thể không khâu cúc
  const goiCuc = k => 'cúc ' + CUC[k].ten.replace(/^Cúc /, ''); // "cúc Mèo mun", còn "Cúc hoạ mi" thì không lặp chữ cúc

  /* Bảng mười hai chiếc cúc để chọn. ten là tên nhóm nút, khiDoi(k) chạy khi khách đổi cúc. */
  function bangCuc(cho, { ten, tieuDe, chon, khiDoi }) {
    const loi = k => `<b>${an(CUC[k].ten)}</b> ${an(CUC[k].chat)}`;
    cho.innerHTML = `<fieldset class="bang-cuc"><legend>${an(tieuDe)}</legend>
      <div class="bang-cuc-o">${Object.keys(CUC).map(k => `<label title="${an(CUC[k].ten)}"><input type="radio" name="${ten}" value="${k}"${k === chon ? ' checked' : ''}><span class="an">${an(CUC[k].ten)}</span>${cucSvg(k)}</label>`).join('')}</div>
      <p class="bang-cuc-ten">${loi(chon)}</p></fieldset>`;
    const dat = k => { $('.bang-cuc-ten', cho).innerHTML = loi(k); };
    cho.addEventListener('change', e => { if (e.target.name === ten) { dat(e.target.value); khiDoi(e.target.value); } });
    return { dat(k) { const o = $(`input[value="${k}"]`, cho); if (o) { o.checked = true; dat(k); } } };
  }

  /* Ô tăng giảm số lượng */
  const dau = d => `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="${d}" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>`;
  const oSoLuong = (n, nhan) => `<div class="sl" role="group" aria-label="${an(nhan)}"><button type="button" data-sl="-1" aria-label="Bớt một"${n <= 1 ? ' disabled' : ''}>${dau('M4 10H16')}</button><output>${n}</output><button type="button" data-sl="1" aria-label="Thêm một"${n >= 20 ? ' disabled' : ''}>${dau('M10 4V16M4 10H16')}</button></div>`;

  /* Size khách đã đo, nhớ lại để lần sau khỏi hỏi. Nửa trên và nửa dưới có thể khác size nên nhớ riêng. */
  const NUA = { ao: 'tren', khoac: 'tren', vay: 'duoi', quan: 'duoi', dam: 'lien', ngu: 'lien' };
  const sizeCuaBan = loai => { const s = (kho.lay('size', null) || {})[NUA[loai]]; return window.SIZE.some(z => z.s === s) ? s : null; };
  const nhoSize = s => kho.ghi('size', typeof s === 'string' ? { tren: s, duoi: s, lien: s } : s);
  const hetSize = (sp, mau) => sp.mau[mau].het || (sp.het || {})[sp.mau[mau].ten] || [];

  /* ---------- giỏ hàng ---------- */
  const hopLe = d => d && tim(d.ma) && tim(d.ma).mau[d.mau] && window.SIZE.some(z => z.s === d.size) && (!d.cuc || CUC[d.cuc]) && Number.isInteger(d.sl) && d.sl > 0;
  const khopCuc = d => { const c = tim(d.ma).cuc; return { ...d, cuc: c ? d.cuc || c : null }; }; // tiệm có thể vừa thêm hoặc bỏ cúc của món này
  const khoa = d => [d.ma, d.mau, d.size, d.cuc, d.viTri ?? ''].join('|');
  const gio = {
    lay() { const g = kho.lay('gio', []); return Array.isArray(g) ? g.filter(hopLe).map(khopCuc) : []; },
    ghi(g) { kho.ghi('gio', g); bao('gio', g); },
    them(d) {
      const g = gio.lay(), cu = g.find(x => khoa(x) === khoa(d));
      if (cu) cu.sl = Math.min(20, cu.sl + (d.sl || 1)); else g.push({ sl: 1, ...d });
      gio.ghi(g);
    },
    sua(i, sl) { const g = gio.lay(); if (!g[i]) return; if (sl < 1) g.splice(i, 1); else g[i].sl = Math.min(20, sl); gio.ghi(g); },
    xoaHet() { gio.ghi([]); },
    dem: () => gio.lay().reduce((a, d) => a + d.sl, 0),
    tong: () => gio.lay().reduce((a, d) => a + d.sl * tim(d.ma).gia, 0)
  };
  /* Phí giao: giao thường được miễn khi đơn đủ mức, giao nhanh thì luôn tính */
  const phiGiao = (tong, kieu) => kieu === 'nhanh' ? T.phiGiao.nhanh : tong >= T.mienPhiGiaoTu ? 0 : T.phiGiao.thuong;

  /* ---------- đầu trang ---------- */
  const TRANG = [
    ['cua-hang.html', 'Cửa hàng'], ['uom-thu.html', 'Ướm thử'], ['phoi-do.html', 'Phối đồ'], ['chon-size.html', 'Chọn size'],
    ['chuyen-cuc.html', 'Chuyện chiếc cúc'], ['ho-tro.html', 'Hỗ trợ']
  ];
  const dangO = location.pathname.split('/').pop() || 'index.html';
  const muc = TRANG.map(([h, t]) => `<a href="${h}"${h === dangO || (h === 'cua-hang.html' && dangO === 'san-pham.html') ? ' aria-current="page"' : ''}>${t}</a>`).join('');
  /* Lối vào trang Treo đồ: luôn có ở chân trang, còn trên đầu trang thì chỉ hiện khi đang là bản mẫu hoặc trên máy của chủ tiệm */
  const laChu = T.banMau || KHO.XEM_THU || !!KHO.doc('chu', 0);
  const mocNho = '<svg viewBox="0 0 28 22" aria-hidden="true"><path d="M14 9V7.6C14 6 16.6 6 16.6 3.8A2.6 2.6 0 0 0 11.4 3.6M14 9L26 17.4C27 18.2 26.6 19.6 25.4 19.6H2.6C1.4 19.6 1 18.2 2 17.4Z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const loiChu = laChu ? `<a class="loi-chu" href="treo-do.html"${dangO === 'treo-do.html' ? ' aria-current="page"' : ''}>${mocNho}Treo đồ</a>` : '';
  const dangTen = T.ten.length > 18 || /\S{10}/.test(T.ten) ? ' ten-dai' : T.ten.length > 10 ? ' ten-vua' : '';

  function dauTrang() {
    document.body.insertAdjacentHTML('afterbegin', `
      <a class="bo-qua" href="#noi-dung">Tới nội dung chính</a>
      <header class="dau">
        <a class="ten${dangTen}" href="index.html"><span class="ten-cuc" data-cuc-cua-ban>${cucSvg(cucCuaBan() || 'ca-chua')}</span><span>${an(T.ten)}</span></a>
        <nav class="dau-muc" aria-label="Các trang">${muc}</nav>${loiChu}
        <button class="dau-mo" type="button" aria-expanded="false" aria-controls="menu">Menu</button>
        <a class="dau-gio" href="gio-hang.html"${dangO === 'gio-hang.html' ? ' aria-current="page"' : ''}><span>Giỏ</span><b data-dem-gio></b></a>
      </header>
      <nav class="menu" id="menu" aria-label="Các trang (điện thoại)" hidden>${muc}${loiChu}</nav>
      <div class="bao" role="status" aria-live="polite"></div>`);
    const mo = $('.dau-mo'), menu = $('#menu');
    const dat = m => { menu.hidden = !m; mo.setAttribute('aria-expanded', m); mo.textContent = m ? 'Đóng' : 'Menu'; };
    mo.addEventListener('click', () => dat(menu.hidden));
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { dat(false); mo.focus(); } });
    if (KHO.xong) demGio();
    datBieuTuong();
  }
  document.addEventListener('tiem:hang', demGio);
  document.addEventListener('tiem:hang-moi-ve', () => { // bản xem thử: kho chung có đồ mới hơn bản đang hiện
    if (dangO === 'treo-do.html') return;
    hienBao('<span class="bao-chu"><b>Tiệm vừa treo thêm đồ</b>Trang này đang hiện bản cũ hơn.</span><button class="nut nut-nho" type="button" data-tai-lai>Xem đồ mới</button>', 15000);
    $('[data-tai-lai]').addEventListener('click', () => location.reload());
  });
  function demGio() {
    const n = gio.dem();
    $$('[data-dem-gio]').forEach(b => { b.textContent = n; b.closest('a').setAttribute('aria-label', n ? `Giỏ hàng, ${n} món` : 'Giỏ hàng, đang trống'); });
  }
  function datBieuTuong() { // biểu tượng trên thẻ trình duyệt cũng là chiếc cúc đang chọn
    let l = $('link[rel="icon"]');
    if (!l) { l = document.createElement('link'); l.rel = 'icon'; document.head.append(l); }
    l.type = 'image/svg+xml';
    l.href = 'data:image/svg+xml,' + encodeURIComponent(cucSvg(cucCuaBan() || 'ca-chua').replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '));
    document.documentElement.style.setProperty('--cuc-ban', `url("${l.href}")`); // nút kéo trên thước dây dùng luôn hình này
  }
  document.addEventListener('tiem:gio', demGio);
  document.addEventListener('tiem:cuc', e => {
    $$('[data-cuc-cua-ban]').forEach(x => { x.innerHTML = cucSvg(e.detail); });
    $$('.o').forEach(veO);
  });

  /* ---------- chân trang ---------- */
  function chanTrang() {
    const nhan = [
      T.zalo && `<a href="https://zalo.me/${encodeURIComponent(T.zalo)}">Nhắn Zalo</a>`,
      T.messenger && `<a href="https://m.me/${encodeURIComponent(T.messenger)}">Nhắn Messenger</a>`
    ].filter(Boolean).join('');
    document.body.insertAdjacentHTML('beforeend', `
      <footer class="chan">
        <svg class="chan-chi" viewBox="0 0 1440 130" preserveAspectRatio="xMaxYMin slice" aria-hidden="true" focusable="false">
          <path d="M1460 34C1360 8 1310 96 1210 84C1110 72 1150 14 1090 20C1030 26 1070 100 980 84C930 75 900 46 850 58" fill="none" stroke="#E5412D" stroke-width="3" stroke-linecap="round"/>
          <g transform="translate(850 58) rotate(72) scale(1.15)">${window.CANH.kim}</g></svg>
        <div class="khung chan-luoi">
          <div class="chan-dau"><p class="chan-ten${dangTen}">${an(T.ten)}</p><p>Rơi mất cúc thì nhắn tiệm. Khâu lại miễn phí, kể cả khi áo đã cũ.</p>${nhan ? `<p class="chan-nhan">${nhan}</p>` : ''}</div>
          <nav aria-label="Mua sắm"><h2>Mua sắm</h2><span data-loai-chan></span></nav>
          <nav aria-label="Giúp bạn"><h2>Giúp bạn</h2><a href="uom-thu.html">Ướm thử</a><a href="chon-size.html">Chọn size</a><a href="ho-tro.html#giao-hang">Giao hàng</a><a href="ho-tro.html#doi-tra">Đổi trả</a><a href="ho-tro.html#dut-cuc">Đứt cúc</a><a href="chuyen-cuc.html">Chuyện chiếc cúc</a></nav>
          <address><h2>Ghé tiệm</h2><p>${an(T.diaChi)}</p><p>Mở cửa ${an(T.gioMo)}</p><a href="tel:${T.dienThoai.replace(/\D/g, '')}">${an(T.dienThoai)}</a><a href="mailto:${an(T.email)}">${an(T.email)}</a></address>
        </div>
        <div class="khung chan-mau">${T.banMau ? '<p data-ban-mau>Đây là bản mẫu.</p>' : ''}<a href="treo-do.html">Dành cho chủ tiệm: treo đồ mới</a></div>
      </footer>`);
    KHO.san(() => { const b = $('[data-ban-mau]'); if (b) b.textContent = `Đây là bản mẫu. ${KHO.anMau() ? 'Địa chỉ và số điện thoại đều' : 'Địa chỉ, số điện thoại và mười bốn món vẽ tay đều'} là ví dụ.`; });
    KHO.san(() => { $('[data-loai-chan]').outerHTML = Object.entries(window.LOAI).filter(([k]) => HANG.some(h => h.loai === k)).map(([k, t]) => `<a href="cua-hang.html?loai=${k}">${t}</a>`).join('') || '<a href="cua-hang.html">Cả tiệm</a>'; });
  }

  /* ---------- ô sản phẩm treo trên dây ---------- */
  const DAY = '<svg class="o-day" viewBox="0 0 100 24" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M0 3Q50 21 100 3" fill="none" stroke="#E5412D" stroke-width="2.5" vector-effect="non-scaling-stroke"/></svg>';
  /* Dây phơi trống, chỉ còn kẹp: dùng khi không có món nào để hiện */
  const dayTrong = `<div class="day-trong" aria-hidden="true"><svg viewBox="0 0 100 60" preserveAspectRatio="none"><path d="M0 2Q50 58 100 2" fill="none" stroke="#E5412D" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>${[[28, -9], [41, 5], [57, -4], [70, 8]].map(([x, g]) => `<svg class="kep" viewBox="-12 -24 24 54" style="left:${x}%;top:${(2 + 112 * (x / 100) * (1 - x / 100)).toFixed(1)}px;rotate:${g}deg"><path d="M-7-20H7L9 6L6 26H-6L-9 6Z" fill="#C98B4B"/><path d="M-7-20H0V26H-6L-9 6Z" fill="#E8B064"/><path d="M-9 0H9" stroke="#8C8490" stroke-width="4"/></svg>`).join('')}</div>`;

  /* Mỗi màu của món tự treo có dáng riêng (ảnh đã cắt nền), hàng vẽ thì cả món chung một dáng */
  const dangCua = (sp, mau) => (sp.mau[mau] || sp.mau[0]).dang || sp.dang;
  const coDang = (sp, mau) => dangCua(sp, mau) !== 'trong'; // treo móc và ướm thử được
  const coAnh = m => Array.isArray(m.anh) && m.anh.length > 0 && !m.dang;
  const tenHinh = (sp, m) => `${m.dang || m.anh ? 'Ảnh' : 'Hình vẽ'} ${sp.ten}, màu ${m.ten}`;
  const hinhMon = (sp, mau, o = {}) => { // màu nào có ảnh chụp thì dùng ảnh, trừ khi gọi với ve: true
    const m = sp.mau[mau] || sp.mau[0];
    if (coAnh(m) && !(o.ve && coDang(sp, mau))) return `<img src="${an(m.anh[0])}" alt="${o.nhan === false ? '' : an(sp.ten + ', màu ' + m.ten)}" loading="lazy">`;
    const k = o.cuc === undefined ? cucCua(sp) : o.cuc;
    return mon(dangCua(sp, mau), m.vai, { cuc: k, viTri: o.viTri, chamDuoc: o.chamDuoc && !!k, moc: o.moc, khung: o.khung, nhan: o.nhan === false ? '' : an(tenHinh(sp, m) + (k ? `, một chiếc ${goiCuc(k)}` : '')) });
  };
  const mauBong = nen => pha(nen, '#3D0F24', .13);

  function o(sp, op = {}) {
    const m = op.mau || 0;
    return `<article class="o${op.to ? ' o-to' : ''}" data-ma="${sp.ma}" data-mau="${m}" style="--nen:${sp.mau[m].nen}">
      ${sp.moi && !op.anNhan ? `<span class="o-nhan">${sp.tuTreo ? 'Mới treo' : 'Mới may'}</span>` : ''}
      <a class="o-hinh" href="${linkSp(sp.ma, m)}" tabindex="-1" aria-hidden="true"></a>
      <div class="o-chu">
        <h3><a href="${linkSp(sp.ma, m)}">${an(sp.ten)}</a></h3>
        ${op.to ? `<p class="o-ta">${an(sp.moTa)}</p>` : ''}
        <p class="o-gia">${tien(sp.gia)}</p>
        <div class="o-mau" role="group" aria-label="Màu của ${an(sp.ten)}">${sp.mau.map((x, i) => `<button type="button" data-doi-mau="${i}" aria-pressed="${i === m}" aria-label="${an(x.ten)}" title="${an(x.ten)}">${mauVai(x.vai, 30)}</button>`).join('')}</div>
        <button class="o-them" type="button" data-mo-size aria-expanded="false" aria-label="Thêm nhanh ${an(sp.ten)} vào giỏ"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 3V17M3 10H17" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></button>
      </div>
      <div class="o-size" hidden><p>Lấy size nào?</p><div>${window.SIZE.map(z => `<button type="button" data-them-size="${z.s}">${z.s}</button>`).join('')}</div></div>
    </article>`;
  }
  function veO(el) {
    const sp = tim(el.dataset.ma), m = +el.dataset.mau, het = hetSize(sp, m), quen = sizeCuaBan(sp.loai);
    el.style.setProperty('--nen', sp.mau[m].nen);
    $('.o-hinh', el).innerHTML = coAnh(sp.mau[m]) ? `<span class="o-anh">${hinhMon(sp, m)}</span>` : `${DAY}<span class="o-mon">${bong(dangCua(sp, m), mauBong(sp.mau[m].nen))}${hinhMon(sp, m, { nhan: false })}</span>`;
    $$('a', el).forEach(a => { a.href = linkSp(sp.ma, m); });
    $$('[data-doi-mau]', el).forEach((b, i) => b.setAttribute('aria-pressed', i === m));
    $$('[data-them-size]', el).forEach(b => { b.disabled = het.includes(b.dataset.themSize); b.classList.toggle('quen', b.dataset.themSize === quen); });
  }
  const doO = (cho, ds, op = {}) => {
    cho.innerHTML = ds.map((sp, i) => o(sp, typeof op === 'function' ? op(sp, i) : op)).join('');
    const os = $$('.o', cho), so = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
    os.forEach(veO);
    if ($('.o-to', cho)) return;
    // hai ô cạnh nhau trùng màu tường thì ô sau đổi sang màu khác, miễn là vẫn nổi món đồ
    const cot = getComputedStyle(cho).gridTemplateColumns.split(' ').length, nen = [];
    os.forEach((el, i) => {
      const m = tim(el.dataset.ma).mau[+el.dataset.mau], vai = so(m.vai.nen), tranh = [i % cot ? nen[i - 1] : null, nen[i - cot]];
      const noi = c => so(c).reduce((a, v, k) => a + Math.abs(v - vai[k]), 0) > 90;
      nen[i] = [m.nen, ...Object.values(window.NEN).filter(noi)].find(c => !tranh.includes(c)) || m.nen;
      if (nen[i] !== m.nen) { el.style.setProperty('--nen', nen[i]); const b = $('.o-mon .bong g', el); if (b) { b.setAttribute('fill', mauBong(nen[i])); b.setAttribute('stroke', mauBong(nen[i])); $('.bong > path', el)?.setAttribute('stroke', mauBong(nen[i])); } }
    });
  };
  /* Ô lấp chỗ trống cuối lưới: con mèo và lời nhắn. Lưới đổi số cột thì ô này tự giãn theo. */
  const doLuoi = new ResizeObserver(d => d.forEach(x => dayLuoi(x.target)));
  function dayLuoi(luoi) {
    const o = $('.o-meo', luoi);
    if (!o) return;
    const cot = getComputedStyle(luoi).gridTemplateColumns.split(' ').length, so = $$('.o', luoi).length + $$('.o-to', luoi).length * 3, thua = (cot - so % cot) % cot; // ô to chiếm chỗ bốn ô nhỏ
    o.hidden = !thua; o.style.gridColumn = `span ${thua || 1}`; o.classList.toggle('rong', thua > 1);
  }
  function themNhan(luoi) {
    luoi.insertAdjacentHTML('beforeend', `<div class="o-meo"><p><b>Chưa thấy món ưng ý?</b>Nhắn kiểu đồ bạn đang tìm, tiệm may được thì may.</p><a class="lien" href="ho-tro.html#lien-he">Nhắn tiệm</a>${window.CANH.phunSon}${window.CANH.meo}</div>`);
    dayLuoi(luoi); doLuoi.observe(luoi);
  }

  document.addEventListener('click', e => {
    const el = e.target.closest('.o');
    if (!el) return;
    const doi = e.target.closest('[data-doi-mau]'), mo = e.target.closest('[data-mo-size]'), them = e.target.closest('[data-them-size]');
    if (doi) { el.dataset.mau = doi.dataset.doiMau; veO(el); }
    if (mo) {
      const h = $('.o-size', el), dangMo = h.hidden;
      $$('.o-size').forEach(x => { x.hidden = true; });
      $$('[data-mo-size]').forEach(x => x.setAttribute('aria-expanded', 'false'));
      h.hidden = !dangMo; mo.setAttribute('aria-expanded', dangMo);
      if (dangMo) ($('.quen:not(:disabled)', h) || $('[data-them-size]:not(:disabled)', h))?.focus({ preventScroll: true });
    }
    if (them) {
      const sp = tim(el.dataset.ma);
      themVaoGio({ ma: sp.ma, mau: +el.dataset.mau, size: them.dataset.themSize, cuc: cucCua(sp), viTri: DANG[dangCua(sp, +el.dataset.mau)].lac });
      $('.o-size', el).hidden = true;
      const n = $('[data-mo-size]', el); n.setAttribute('aria-expanded', 'false'); n.focus({ preventScroll: true });
    }
  });

  /* Dòng chữ về chiếc cúc của một món trong giỏ: "cúc Mèo mun, chiếc thứ 2". Món không khâu cúc thì rỗng. */
  const tenKhau = d => {
    if (!d.cuc) return '';
    const D = DANG[dangCua(tim(d.ma), d.mau)];
    return goiCuc(d.cuc) + (D.cuc.length > 1 ? `, chiếc thứ ${(D.cuc[d.viTri] ? d.viTri : D.lac) + 1}` : '');
  };

  /* ---------- báo đã thêm vào giỏ ---------- */
  let hen;
  function themVaoGio(d) {
    gio.them(d);
    const sp = tim(d.ma);
    hienBao(`<span class="bao-hinh" style="background:${sp.mau[d.mau].nen}">${hinhMon(sp, d.mau, { cuc: d.cuc, viTri: d.viTri, moc: false, nhan: false })}</span>
      <span class="bao-chu"><b>Đã bỏ vào giỏ</b>${an(sp.ten)}, size ${an(d.size)}${d.cuc ? ', ' + an(goiCuc(d.cuc)) : ''}</span><a class="nut nut-nho" href="gio-hang.html">Xem giỏ</a>`);
  }
  function hienBao(html, lau = 4800) {
    const b = $('.bao');
    b.innerHTML = `<div class="bao-to">${html}</div>`;
    clearTimeout(hen);
    hen = setTimeout(() => { b.innerHTML = ''; }, lau);
  }

  /* Số đo gợi ý size: trả về size nhỏ nhất vừa hết các số đã nhập */
  function goiYSize({ cao, nang, nguc, eo, mong }) {
    const S = window.SIZE, tim1 = (v, k) => { const i = S.findIndex(z => v <= z[k][1]); return i < 0 ? S.length : i; };
    const theo = [];
    if (nguc) theo.push(['vòng ngực', tim1(nguc, 'nguc')]);
    if (eo) theo.push(['vòng eo', tim1(eo, 'eo')]);
    if (mong) theo.push(['vòng mông', tim1(mong, 'mong')]);
    let i;
    if (theo.length) i = Math.max(...theo.map(t => t[1]));
    else {
      i = tim1(nang, 'nang');
      // người thấp hơn bảng mà cân nặng sát mép trên thì lấy lên một size cho đỡ căng
      if (cao && i < S.length && cao < S[i].cao[0] - 2 && nang > S[i].nang[1] - 1.5) i++;
      if (cao && i < S.length - 1 && cao > S[i].cao[1] + 3) i++;
    }
    return { i, size: S[i]?.s || null, theo, vuotCo: i >= S.length };
  }

  window.CHUNG = { $, $$, an, tien, khongDau, kho, itDong, thamSo, tim, linkSp, cucCuaBan, chonCuc, cucCua, goiCuc, gio, o, doO, themNhan, hinhMon, mauBong, themVaoGio, hienBao, goiYSize, chanTrang, DAY,
    bangCuc, oSoLuong, sizeCuaBan, nhoSize, hetSize, coAnh, dangCua, coDang, dayTrong, phiGiao, mocNho, tenKhau };
  dauTrang();
})();
