/* san-pham.js: trang của một món. Mở bằng san-pham.html?sp=ma-san-pham&mau=0
   Khách chạm vào chiếc cúc nào trên hình thì chiếc đi lạc dời tới chỗ đó. */
window.KHO.san(function () {
  'use strict';
  const { $, $$, an, tien, khongDau, thamSo, tim, doO, hinhMon, mauBong, cucCua, chonCuc, bangCuc, oSoLuong, sizeCuaBan, nhoSize, hetSize, coAnh, goiYSize, themVaoGio, linkSp, itDong, dangCua, coDang } = window.CHUNG;
  const { bong, mauVai, DANG } = window.VE;
  const { HANG, LOAI, SIZE, TIEM } = window;

  const sp = tim(thamSo('sp')), cho = $('#sp');
  if (!sp) {
    $('#sp-ky').remove(); $('#sp-cung').remove();
    cho.className = 'trong-tron';
    cho.innerHTML = `${window.CHUNG.dayTrong}<h1>Món này không còn trên dây</h1><p>Có thể tiệm đã bán hết, hoặc đường link bị thiếu một đoạn.</p><a class="nut" href="cua-hang.html">Xem những món đang có</a>`;
    document.title = 'Không tìm thấy món này | ' + TIEM.ten;
    return;
  }

  const tt = { mau: sp.mau[+thamSo('mau')] ? +thamSo('mau') : 0, size: null, cuc: cucCua(sp), viTri: 0, sl: 1, xem: 0 };
  const D = () => DANG[dangCua(sp, tt.mau)]; // đồ chụp thật thì mỗi màu một dáng
  tt.viTri = D().lac;
  const quen = sizeCuaBan(sp.loai);
  if (quen && !hetSize(sp, tt.mau).includes(quen)) tt.size = quen;
  document.title = `${sp.ten} | ${TIEM.ten}`;
  $('meta[name="description"]').content = [sp.moTa || sp.ten + '.', sp.vai && sp.vai + '.', tien(sp.gia) + '.'].filter(Boolean).join(' ');

  /* ---------- khung trang ---------- */
  cho.innerHTML = `
    <section class="sp-san" aria-label="Hình ${an(sp.ten)}"><div class="sp-dinh">
      <svg class="sp-day" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M0 0Q50 60 100 0" fill="none" stroke="#E5412D" stroke-width="3.5" vector-effect="non-scaling-stroke"/></svg>
      <div class="sp-hinh"></div>
      <p class="sp-nhac"></p>
      <div class="sp-anh-nho" hidden></div></div>
    </section>
    <form class="sp-mua" novalidate>
      <p class="duong"><a href="cua-hang.html">Cửa hàng</a> / <a href="cua-hang.html?loai=${sp.loai}">${LOAI[sp.loai]}</a></p>
      <h1>${an(sp.ten)}</h1>
      <p class="sp-gia">${tien(sp.gia)}</p>
      ${sp.moTa ? `<p class="sp-ta">${an(sp.moTa)}</p>` : ''}

      <fieldset class="chon chon-mau"><legend>Màu <span data-ten-mau></span></legend>
        <div>${sp.mau.map((m, i) => `<label title="${an(m.ten)}"><input type="radio" name="mau" value="${i}"${i === tt.mau ? ' checked' : ''}><span class="an">${an(m.ten)}</span>${mauVai(m.vai, 44)}</label>`).join('')}</div></fieldset>

      <fieldset class="chon chon-size" id="chon-size"><legend>Size <span data-ten-size></span></legend>
        <div>${SIZE.map(z => `<label><input type="radio" name="size" value="${z.s}"><span>${z.s}</span></label>`).join('')}</div>
        <p class="loi" data-loi-size hidden>Bạn chưa chọn size.</p>
        <button class="nut-chu" type="button" data-mo-do aria-expanded="false" aria-controls="do-gon">Chưa biết size? Đo nhanh</button>
        <div class="do-gon" id="do-gon" hidden>
          <label for="gon-cao">Cao (cm)<input id="gon-cao" type="number" inputmode="numeric" min="130" max="195" placeholder="158"></label>
          <label for="gon-nang">Nặng (kg)<input id="gon-nang" type="number" inputmode="numeric" min="30" max="120" placeholder="49"></label>
          <p role="status" aria-live="polite">Nhập chiều cao và cân nặng, tiệm chọn size giùm.</p>
        </div></fieldset>

      ${tt.cuc ? '<div id="bang-cuc"></div><label class="sp-vi-tri" for="vi-tri">Khâu ở chiếc<select id="vi-tri"></select></label>' : ''}

      <div class="sp-chot">${oSoLuong(1, 'Số lượng')}<button class="nut" type="submit"><span>Bỏ vào giỏ, <span data-tong>${tien(sp.gia)}</span></span></button></div>
      <a class="nut nut-vien sp-uom" data-uom>Ướm thử lên người</a>
      <p class="sp-hen">Giao trong 2 đến 4 ngày, đơn từ ${tien(TIEM.mienPhiGiaoTu)} thì miễn phí. Mở ra xem rồi mới trả tiền.</p>
    </form>`;

  const f = $('.sp-mua', cho), san = $('.sp-san', cho), hinh = $('.sp-hinh', cho);

  /* ---------- hình ----------
     Các khung để xem: hình treo móc (null) và các ảnh chụp. Món đã cắt nền thì hình treo đứng đầu, món vẽ có kèm ảnh thì ảnh đứng đầu. */
  const khung = () => { const m = sp.mau[tt.mau], anh = m.anh || [], treo = coDang(sp, tt.mau) ? [null] : []; return m.dang ? [...treo, ...anh] : [...anh, ...treo]; };
  const hop = () => D().hop || [0, 0, 400, D().cao + 14];
  function veHinh(lac) {
    const m = sp.mau[tt.mau], ds = khung(), anh = ds[tt.xem], h = hop();
    san.style.setProperty('--nen', m.nen);
    san.style.setProperty('--cao', (h[3] * 400 / h[2]).toFixed(1));
    san.classList.toggle('xem-anh', !!anh && !sp.tuTreo);
    hinh.innerHTML = !anh
      ? `<div class="sp-treo">${bong(dangCua(sp, tt.mau), mauBong(m.nen))}${hinhMon(sp, tt.mau, { cuc: tt.cuc, viTri: tt.viTri, chamDuoc: true, ve: true })}</div>`
      : `${sp.tuTreo ? '<div class="sp-ghim">' : ''}<img src="${an(anh)}" alt="${an(`${sp.ten}, màu ${m.ten}, ảnh ${tt.xem + 1}`)}">${sp.tuTreo ? '</div>' : ''}`;
    $('.sp-nhac', san).textContent = anh || !tt.cuc ? '' : D().cuc.length > 1 ? 'Chạm vào chiếc cúc nào, chiếc đi lạc dời tới chỗ đó.' : 'Chiếc cúc khâu thêm bằng tay. Bạn chọn loại nào, tiệm khâu loại đó.';
    const nho = $('.sp-anh-nho', san);
    nho.hidden = ds.length < 2;
    if (ds.length > 1) nho.innerHTML = ds.map((a, i) => `<button type="button" data-xem="${i}" aria-pressed="${i === tt.xem}" aria-label="${a ? `Ảnh ${i + 1}` : m.dang ? 'Hình treo trên móc' : 'Thử cúc trên hình vẽ'}">${a ? `<img src="${an(a)}" alt="">` : hinhMon(sp, tt.mau, { cuc: tt.cuc, viTri: tt.viTri, nhan: false, ve: true })}</button>`).join('');
    const uom = $('[data-uom]', cho);
    uom.hidden = !coDang(sp, tt.mau); uom.href = `uom-thu.html?mac=${encodeURIComponent(sp.ma)}.${tt.mau}`;
    if (lac && !itDong.matches) $(lac === 'khau' ? '[data-lac]' : '.sp-treo', hinh)?.classList.add(lac === 'khau' ? 'dang-khau' : 'dua');
    if (lac === 'khau' && !itDong.matches) $(`[data-vi-tri="${tt.viTri}"]`, hinh)?.classList.add('vua-khau');
  }
  const veThuCuc = () => { const i = khung().indexOf(null); if (i >= 0) tt.xem = i; veHinh('khau'); }; // đang xem ảnh chụp thì chuyển sang hình treo để thấy cúc
  hinh.addEventListener('click', e => {
    const svg = e.target.closest('.sp-treo .mon');
    if (!svg || !tt.cuc) return;
    // tính ra toạ độ trên hình rồi lấy chiếc cúc gần ngón tay nhất, chạm lệch một chút vẫn trúng
    const r = svg.getBoundingClientRect(), h = hop(), t = h[2] / r.width, x = h[0] + (e.clientX - r.left) * t, y = h[1] + (e.clientY - r.top) * t;
    const gan = D().cuc.map(([a, b], i) => [Math.hypot(a - x, b - y), i]).sort((a, b) => a[0] - b[0])[0];
    if (gan && gan[0] < 46) datViTri(gan[1]);
  });
  $('.sp-anh-nho', san).addEventListener('click', e => { const b = e.target.closest('[data-xem]'); if (b) { tt.xem = +b.dataset.xem; veHinh(); $(`[data-xem="${tt.xem}"]`, san).focus(); } });
  function datViTri(i) { tt.viTri = i; $('#vi-tri').value = i; veThuCuc(); }
  function veViTri() { // danh sách chỗ khâu. Cúc thẳng một hàng dọc thì gọi "từ trên xuống"
    const c = D().cuc, o = $('#vi-tri');
    if (!o) return;
    const motHang = new Set(c.map(p => p[0])).size === 1;
    if (!c[tt.viTri]) tt.viTri = D().lac;
    o.innerHTML = c.map((_, i) => `<option value="${i}"${i === tt.viTri ? ' selected' : ''}>${motHang ? `Thứ ${i + 1} từ trên xuống` : `Số ${i + 1}`}</option>`).join('');
    o.closest('label').hidden = c.length < 2;
  }
  $('#vi-tri')?.addEventListener('change', e => datViTri(+e.target.value));

  /* ---------- cúc ---------- */
  if (tt.cuc) {
    const bang = bangCuc($('#bang-cuc'), { ten: 'cuc', tieuDe: 'Chiếc cúc đi lạc', chon: tt.cuc, khiDoi(k) { tt.cuc = k; chonCuc(k); veThuCuc(); } });
    document.addEventListener('tiem:cuc', e => { if (e.detail !== tt.cuc) { tt.cuc = e.detail; bang.dat(e.detail); veHinh(); } });
  }

  /* ---------- màu, size, số lượng ---------- */
  function veSize() {
    const het = hetSize(sp, tt.mau);
    if (het.includes(tt.size)) tt.size = null;
    $$('input[name="size"]', f).forEach(o => { o.disabled = het.includes(o.value); o.checked = o.value === tt.size; });
    $('[data-ten-mau]', f).textContent = sp.mau[tt.mau].ten;
    $('[data-ten-size]', f).textContent = tt.size ? tt.size + (tt.size === quen ? ', size bạn đo lần trước' : '') : het.length ? `Màu này đang hết ${het.join(', ')}` : '';
    $$('[data-hang-size]').forEach(h => h.classList.toggle('dung', h.dataset.hangSize === tt.size));
    if (tt.size) baoSize(false);
  }
  const baoSize = c => { $('[data-loi-size]', f).hidden = !c; $('.chon-size', f).classList.toggle('sai', c); };
  f.addEventListener('change', e => {
    if (e.target.name === 'mau') {
      tt.mau = +e.target.value; tt.xem = 0; if (sp.tuTreo) tt.viTri = D().lac; veSize(); veViTri(); veHinh('dua');
      try { history.replaceState(null, '', linkSp(sp.ma, tt.mau)); } catch { /* mở từ file trên máy thì thôi */ }
    }
    if (e.target.name === 'size') { tt.size = e.target.value; veSize(); }
  });
  f.addEventListener('click', e => {
    const b = e.target.closest('[data-sl]');
    if (!b) return;
    tt.sl = Math.max(1, Math.min(20, tt.sl + +b.dataset.sl));
    $('.sl output', f).textContent = tt.sl;
    $('[data-sl="-1"]', f).disabled = tt.sl <= 1; $('[data-sl="1"]', f).disabled = tt.sl >= 20;
    $('[data-tong]', f).textContent = tien(sp.gia * tt.sl);
  });

  /* ---------- đo nhanh ---------- */
  const moDo = $('[data-mo-do]', f), gon = $('#do-gon');
  moDo.addEventListener('click', () => { gon.hidden = !gon.hidden; moDo.setAttribute('aria-expanded', !gon.hidden); if (!gon.hidden) $('#gon-cao').focus(); });
  gon.addEventListener('input', () => {
    const cao = +$('#gon-cao').value, nang = +$('#gon-nang').value, loi = $('p', gon);
    if (!(cao >= 130 && cao <= 195 && nang >= 30 && nang <= 120)) { loi.textContent = 'Nhập chiều cao và cân nặng, tiệm chọn size giùm.'; return; }
    const g = goiYSize({ cao, nang });
    if (!g.size) { loi.textContent = 'Size lớn nhất có thể hơi chật. Nhắn số đo ba vòng, tiệm may riêng cùng giá.'; return; }
    nhoSize(g.size);
    const het = hetSize(sp, tt.mau).includes(g.size);
    loi.textContent = het ? `Size ${g.size} hợp với bạn, nhưng màu này đang hết. Thử màu khác nhé.` : `Size ${g.size} hợp với bạn. Tiệm chọn sẵn rồi.`;
    if (!het) { tt.size = g.size; veSize(); }
  });
  gon.addEventListener('keydown', e => { if (e.key === 'Enter') e.preventDefault(); });

  f.addEventListener('submit', e => {
    e.preventDefault();
    if (!tt.size) { baoSize(true); $('.chon-size', f).scrollIntoView({ block: 'center', behavior: itDong.matches ? 'auto' : 'smooth' }); $('input[name="size"]:not(:disabled)', f).focus({ preventScroll: true }); return; }
    themVaoGio({ ma: sp.ma, mau: tt.mau, size: tt.size, cuc: tt.cuc, viTri: tt.viTri, sl: tt.sl });
  });

  /* ---------- nhãn trong áo và bảng số đo ---------- */
  const g = khongDau(sp.giat), kh = [];
  const chau = 'M3 12L7 34H37L41 12M3 12C8 8 10 16 15 12S24 8 29 12S38 16 41 12';
  if (g.includes('giat may')) kh.push(`<path d="${chau}"/>${/che do nhe|tui giat/.test(g) ? '<path d="M8 40H36"/>' : ''}`);
  if (g.includes('giat tay')) kh.push(`<path d="${chau}"/><path d="M12 27L20 19C22 17 24 19 23 21L21 24H31C33 24 33 27 31 27H29"/>`);
  if (g.includes('giat kho')) kh.push('<circle cx="22" cy="22" r="17"/><path d="M18 31V14H23C29 14 29 23 23 23H18"/>');
  if (/la mat trai|la khi/.test(g)) kh.push('<path d="M4 34H40L36 18C35 14 33 13 29 13H15M4 34C5 25 11 21 20 21H36"/>');
  if (g.includes('phoi nam')) kh.push('<path d="M5 5H39V39H5ZM13 22H31"/>');
  if (g.includes('bong ram')) kh.push('<path d="M5 5H39V39H5ZM5 17L17 5M5 26L26 5"/>');
  if (g.includes('khong say')) kh.push('<path d="M5 5H39V39H5Z"/><circle cx="22" cy="22" r="12"/><path d="M3 3L41 41M41 3L3 41"/>');
  const tenDai = { ao: 'Dài áo', dam: 'Dài đầm', vay: 'Dài váy', quan: 'Dài quần', khoac: 'Dài áo', ngu: 'Dài áo' }[sp.loai];
  const VONG = [['nguc', 'Ngực'], ['eo', 'Eo'], ['mong', 'Mông']].slice(sp.loai === 'quan' || sp.loai === 'vay' ? 1 : 0);
  const nhan = [
    ['Vải', an(sp.vai)],
    ['Giặt', sp.giat && an(sp.giat) + (kh.length ? `<span class="ky-hieu" aria-hidden="true">${kh.map(k => `<svg viewBox="0 0 44 44" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${k}</svg>`).join('')}</span>` : '')],
    ['Có gì hay', sp.chiTiet.length && `<ul>${sp.chiTiet.map(c => `<li>${an(c)}</li>`).join('')}</ul>`]
  ].filter(x => x[1]), coDai = Object.keys(sp.dai).length > 0;
  $('#sp-ky').innerHTML = `<div class="khung sp-ky-luoi${nhan.length ? '' : ' mot'}">
      ${nhan.length ? `<div class="nhan-ao">
        <h2 id="tieu-de-ky">Nhãn khâu trong ${sp.loai === 'vay' || sp.loai === 'quan' ? 'cạp' : sp.dang === 'yem' ? 'yếm' : 'cổ'}</h2>
        <dl>${nhan.map(([t, d]) => `<dt>${t}</dt><dd>${d}</dd>`).join('')}</dl>
      </div>` : ''}
      <div class="so-do"><h2${nhan.length ? '' : ' id="tieu-de-ky"'}>Số đo từng size</h2>
        <table><thead><tr><th scope="col">Size</th>${VONG.map(v => `<th scope="col">${v[1]}</th>`).join('')}${coDai ? `<th scope="col">${tenDai}</th>` : ''}</tr></thead>
        <tbody>${SIZE.map(z => `<tr data-hang-size="${z.s}"><th scope="row">${z.s}</th>${VONG.map(v => `<td>${z[v[0]].join(' - ')}</td>`).join('')}${coDai ? `<td>${sp.dai[z.s] || ''}</td>` : ''}</tr>`).join('')}</tbody></table>
        <p>Đơn vị cm. ${VONG.map(v => v[1]).join(', ').replace(/, ([^,]+)$/, ' và $1').toLowerCase().replace(/^./, c => c.toUpperCase())} là số đo trên người bạn. ${coDai ? `${tenDai} đo trên món đồ, lệch 1 cm là bình thường. ` : ''}<a href="chon-size.html">Cách đo</a></p></div>
    </div>`;

  /* ---------- mặc cùng ---------- */
  // món nào mặc được với loại nào, xếp theo mức hợp. Đầm yếm cần áo bên trong, các loại đầm khác thì không.
  const HOP = { ao: ['vay', 'quan', 'khoac'], khoac: ['ao', 'vay', 'quan'], vay: ['ao', 'khoac'], quan: ['ao', 'khoac'], dam: sp.dang === 'yem' ? ['ao', 'khoac'] : [], ngu: [] }[sp.loai];
  const diem = x => (HOP.includes(x.loai) ? 10 - HOP.indexOf(x.loai) : 0) + x.dip.filter(d => sp.dip.includes(d)).length * 2;
  const ung = HANG.filter(x => x !== sp).sort((a, b) => diem(b) - diem(a)), chon4 = [];
  // không lấy quá hai món cùng loại để bốn ô không giống nhau
  for (const x of ung) if (chon4.length < 4 && chon4.filter(y => y.loai === x.loai).length < 2) chon4.push(x);
  const phoiDuoc = ['ao', 'khoac', 'vay', 'quan'].includes(sp.loai);
  $('#sp-cung').innerHTML = `<div class="khung luoi-dau"><h2 id="tieu-de-cung">${HOP.length ? 'Mặc cùng món này' : 'Còn gì trên dây nữa?'}</h2>${phoiDuoc ? `<a class="lien" href="phoi-do.html?mon=${sp.ma}">Tự phối bộ của mình</a>` : '<a class="lien" href="cua-hang.html">Xem cả tiệm</a>'}</div><div class="luoi"></div>`;
  doO($('#sp-cung .luoi'), chon4, { anNhan: true });

  veViTri(); veHinh(); veSize();
});
