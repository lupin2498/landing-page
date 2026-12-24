/* trang-chu.js: dây phơi đung đưa, lưới hàng mới, hình mổ xẻ, ô đo size nhanh. */
window.KHO.san(function () {
  'use strict';
  const { $, $$, an, tim, doO, themNhan, linkSp, hinhMon, itDong, goiYSize, dangCua, coDang } = window.CHUNG;
  const { bong, cuc, cucSvg } = window.VE;
  const HANG = window.HANG;

  $$('[data-canh]').forEach(x => { const c = window.CANH[x.dataset.canh]; x.outerHTML = typeof c === 'function' ? c('#F3CB63') : c; });
  $$('[data-cuc-cua-ban]').forEach(x => { if (!x.innerHTML) x.innerHTML = cucSvg(window.CHUNG.cucCuaBan() || 'ca-chua'); });

  /* ---------- dây phơi ---------- */
  const day = $('#day-phoi'), vua = matchMedia('(max-width: 900px)');
  const PHOI = [['so-mi-rong-chu-nhat', 0], ['dam-babydoll-da-ngoai', 0], ['dam-yem-ca-rot', 0], ['cardigan-khoai-mon', 1], ['pyjama-trung-op-la', 0], ['so-mi-la-sen-mo', 0]];
  { // đồ tự treo lên dây trước, mỗi món một chỗ; còn trống thì lần lượt các màu khác rồi tới hàng vẽ
    const moi = HANG.filter(h => h.tuTreo), mau = i => moi.filter(h => h.mau[i] && coDang(h, i)).map(h => [h.ma, i]);
    PHOI.unshift(...mau(0), ...mau(1), ...mau(2));
    const con = PHOI.filter(([ma]) => tim(ma)).slice(0, 6);
    PHOI.length = 0; PHOI.push(...con);
  }
  let treo = [];
  function veDay() {
    const loat = f => PHOI.map(([ma, m], i) => f(tim(ma), m, i)).join('');
    day.innerHTML = `<svg class="day-bong" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0Q50 200 100 0" fill="none" stroke="#F3CB63" stroke-width="4" vector-effect="non-scaling-stroke"/></svg>
      <div class="day-lop day-lop-bong" aria-hidden="true">${loat((sp, m, i) => `<span class="treo">${bong(dangCua(sp, m), '#F3CB63')}</span>`)}</div>
      <svg class="day-chi" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0Q50 200 100 0" fill="none" stroke="#E5412D" stroke-width="3.5" vector-effect="non-scaling-stroke"/></svg>
      <div class="day-lop">${loat((sp, m, i) => `<a class="treo" href="${linkSp(sp.ma, m)}" aria-label="${an(sp.ten)}">${hinhMon(sp, m, { nhan: false, ve: true })}</a>`)}</div>`;
    const b = $$('.day-lop-bong .treo', day), a = $$('a.treo', day);
    treo = a.map((el, i) => ({ el, bong: b[i], g: 0, v: 0, pha: i * 1.7 }));
    xepDay();
  }
  function xepDay() {
    if (!treo.length) return;
    // món đầu đứng ngay sau khối chữ, các món sau nối tiếp cho tới mép phải. Tiệm mới có vài món thì chia đều cho khỏi trống một bên.
    const W = tuong.clientWidth, w = treo[0].el.offsetWidth, trai = vua.matches ? 0 : $('.tuong-chu').getBoundingClientRect().right;
    const dau = trai + w * (vua.matches ? .41 : .37), buoc = w * .765, it = dau + buoc * (treo.length - 1) + w * .42 < W, o = (W - trai) / treo.length;
    treo.forEach((m, i) => {
      const x = it ? trai + o * (i + .5) : dau + buoc * i, hien = x - w * .42 < W;
      [m.el, m.bong].forEach(n => { n.hidden = !hien; n.style.setProperty('--x', (x / W).toFixed(4)); });
    });
  }
  const tuong = $('.tuong');
  veDay();
  const doTuong = new ResizeObserver(xepDay);
  doTuong.observe(tuong);
  document.addEventListener('tiem:cuc', veDay);

  /* Mỗi món là một con lắc: gió nhẹ đẩy liên tục, tay rê qua thì đẩy mạnh hơn */
  let khung = 0, thay = true, truoc = 0;
  function gio(t) {
    const dt = Math.min(32, t - truoc || 16) / 16; truoc = t;
    for (const m of treo) {
      const thoi = Math.sin(t / 1500 + m.pha) * .010 + Math.sin(t / 640 + m.pha * 2.3) * .004;
      m.v += (-m.g * .0065 + thoi) * dt; m.v *= .984 ** dt; m.g += m.v * dt;
      const g = Math.max(-26, Math.min(26, m.g)).toFixed(2) + 'deg';
      m.el.style.setProperty('--g', g); m.bong.style.setProperty('--g', g);
    }
    khung = thay && !document.hidden ? requestAnimationFrame(gio) : 0;
  }
  const chay = () => { if (!khung && !itDong.matches) khung = requestAnimationFrame(gio); };
  let px = null;
  tuong.addEventListener('pointermove', e => {
    if (px == null) { px = e.clientX; return; }
    const dx = e.clientX - px; px = e.clientX;
    for (const m of treo) { const r = m.el.getBoundingClientRect(); if (e.clientX > r.left + r.width * .12 && e.clientX < r.right - r.width * .12 && e.clientY > r.top && e.clientY < r.bottom) m.v -= Math.max(-1.1, Math.min(1.1, dx * .032)); }
  });
  tuong.addEventListener('pointerleave', () => { px = null; });
  const nhin = new IntersectionObserver(d => { thay = d[0].isIntersecting; if (thay) chay(); });
  nhin.observe(tuong);
  document.addEventListener('visibilitychange', chay);
  if (!itDong.matches) treo.forEach((m, i) => { m.v = -.9 + i * .14; }); // cơn gió lúc mở trang
  chay();

  /* ---------- hàng mới ---------- */
  const DAU = ['pyjama-trung-op-la', 'so-mi-la-sen-mo', 'chan-vay-xep-ly-quat-giay', 'dam-babydoll-da-ngoai', 'dam-yem-ca-rot', 'ao-khoac-nhung-tam-se-lanh', 'dam-so-mi-thu-hai', 'gile-len-bap', 'ao-henley-keo-keo'];
  // đồ tự treo đứng đầu. Số ô chọn sao cho hàng cuối không bị hụt: một ô to và tám ô nhỏ, hoặc bốn ô nhỏ
  const moiVe = [...HANG.filter(h => h.tuTreo), ...DAU.map(tim).filter(Boolean)], soO = moiVe.length >= 9 ? 9 : moiVe.length >= 5 ? 5 : moiVe.length;
  doO($('#luoi-moi'), moiVe.slice(0, soO), (sp, i) => ({ to: soO >= 5 && i === 0 }));
  if (soO) themNhan($('#luoi-moi')); else $('#luoi-moi').closest('section').hidden = true;

  /* ---------- mổ xẻ một chiếc đầm ---------- */
  const DIEM = [
    { x: 164, y: 124, c: 'troi-xanh', ben: 't', t: 'Quai chỉnh ba nấc', p: 'Người lưng dài hay lưng ngắn mặc đều vừa.' },
    { x: 146, y: 248, c: 'banh-quy', ben: 't', t: 'Cúc dự phòng khâu sẵn', p: 'Nằm ở đường may sườn trong, rơi là có thay ngay.' },
    { x: 112, y: 372, c: 'dau-sua', ben: 't', t: 'Đường may cuốn mép', p: 'Lộn trái ra không thấy sợi chỉ thừa nào.' },
    { x: 222, y: 206, c: 'chanh-vang', ben: 'p', t: 'Vải trước hai lớp', p: 'Màu sáng mấy cũng không lộ áo trong.' },
    { x: 266, y: 314, c: 'ca-chua', ben: 'p', t: 'Túi sâu 22 cm', p: 'Đút lọt điện thoại, cả loại to.' },
    { x: 280, y: 432, c: 'bac-ha', ben: 'p', t: 'Gấu chừa 3 cm', p: 'Cần dài thêm thì tháo chỉ, xả ra là được.' }
  ];
  $('.mo-xe').hidden = window.KHO.anMau(); // cất món vẽ mẫu đi thì khối nói về chiếc đầm vẽ này cũng nghỉ
  const mx = $('#mo-xe'), yem = window.HANG_MAU.find(h => h.ma === 'dam-yem-ca-rot');
  const nhom = b => `<ul class="mo-cot ${b === 't' ? 'trai' : 'phai'}">${DIEM.filter(d => d.ben === b).map(d => `<li data-c="${d.c}">${cucSvg(d.c)}<p><b>${d.t}</b>${d.p}</p></li>`).join('')}</ul>`;
  mx.innerHTML = nhom('t') + `<div class="mo-hinh">${window.VE.mon(yem.dang, yem.mau[0].vai, { cuc: null, khung: '62 4 276 462', nhan: 'Hình vẽ đầm yếm Cà Rốt với sáu chi tiết may' }).replace('</svg>', DIEM.map(d => `<g data-diem="${d.c}"><circle cx="${d.x}" cy="${d.y}" r="15" fill="#fff"/>${cuc(d.c, d.x, d.y, 11.5)}</g>`).join('') + '</svg>')}</div>` + nhom('p') + '<svg class="mo-chi" aria-hidden="true" focusable="false"></svg>';
  function noi() {
    const s = $('.mo-chi', mx), k = mx.getBoundingClientRect();
    s.innerHTML = vua.matches ? '' : DIEM.map(d => {
      const a = $(`[data-c="${d.c}"] .cuc`, mx).getBoundingClientRect(), b = $(`[data-diem="${d.c}"]`, mx).getBoundingClientRect(), trai = d.ben === 't';
      const x1 = (trai ? a.right + 6 : a.left - 6) - k.left, y1 = a.top + a.height / 2 - k.top, x2 = (trai ? b.left : b.right) - k.left, y2 = b.top + b.height / 2 - k.top, dx = (x2 - x1) * .5;
      return `<path d="M${x1} ${y1}C${x1 + dx} ${y1 + 26} ${x2 - dx} ${y2 - 18} ${x2} ${y2}" fill="none" stroke="#E5412D" stroke-width="2.5" stroke-linecap="round"/>`;
    }).join('');
  }
  noi();
  document.fonts?.ready.then(noi);
  const doCo = new ResizeObserver(noi);
  doCo.observe(mx);

  /* ---------- đo size nhanh ---------- */
  const f = $('#do-nhanh'), kq = $('#nhanh-kq');
  function tinh() {
    const cao = +f.cao.value, nang = +f.nang.value;
    if (!(cao >= 130 && cao <= 195 && nang >= 30 && nang <= 120)) { kq.innerHTML = 'Nhập chiều cao từ 130 đến 195 cm và cân nặng từ 30 đến 120 kg nhé.'; return; }
    const g = goiYSize({ cao, nang });
    kq.innerHTML = g.size ? `<b>${g.size}</b><span>là size hợp với bạn. Thích mặc rộng thì lấy lên một size.</span>` : '<span>Size lớn nhất của tiệm có thể hơi chật với bạn. Nhắn số đo ba vòng, tiệm may riêng cùng giá.</span>';
  }
  f.addEventListener('input', tinh);
  f.addEventListener('submit', e => { e.preventDefault(); tinh(); });
  tinh();
});
