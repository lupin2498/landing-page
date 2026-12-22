/* hop.js: hộp bánh quy đựng cúc.
   Các chiếc cúc là những hình tròn va vào nhau trong một hình tròn lớn. Rê tay thì chúng dạt ra,
   chạm vào chiếc nào thì chiếc đó bay sang áo và được khâu lại. */
(function () {
  'use strict';
  const { $, an, itDong, chonCuc, cucCuaBan, goiCuc } = window.CHUNG;
  const { cuc, cucSvg, CUC, DANG } = window.VE;
  const { napHop, longHop, cuonChi, kim } = window.CANH;
  const hop = $('#hop');
  if (!hop) return;

  const R = 200;               // bán kính lòng hộp
  const LOAI = Object.keys(CUC);
  let dangChon = cucCuaBan() || 'long-dao';

  /* ---------- xếp cúc vào hộp ---------- */
  let hat = 7;
  const nn = () => (hat = (hat * 16807) % 2147483647) / 2147483647; // ngẫu nhiên có hạt giống, lần nào mở cũng như nhau
  const vien = [];
  LOAI.forEach((k, i) => vien.push({ k, r: 37 + nn() * 7, dau: true, i }));
  LOAI.forEach(k => vien.push({ k, r: 27 + nn() * 8 }));
  ['ca-chua', 'troi-xanh', 'hoa-mi', 'dau-sua', 'bac-ha'].forEach(k => vien.push({ k, r: 22 + nn() * 5 }));
  vien.push({ k: null, r: 46, nang: 3 }); // cuộn chỉ
  vien.forEach(v => { const g = nn() * 6.28, d = Math.sqrt(nn()) * (R - v.r); Object.assign(v, { x: Math.cos(g) * d, y: Math.sin(g) * d, vx: 0, vy: 0, g: nn() * 360, vg: 0, nang: v.nang || (v.r / 32) ** 2 }); });
  const CHI = vien[vien.length - 1];

  function dayNhau(lan) {
    for (let n = 0; n < lan; n++) {
      for (let i = 0; i < vien.length; i++) {
        const a = vien[i];
        for (let j = i + 1; j < vien.length; j++) {
          const b = vien[j], dx = b.x - a.x, dy = b.y - a.y, can = (a.r + b.r) * .8, d2 = dx * dx + dy * dy; // cho chồng lên nhau một chút
          if (d2 >= can * can || d2 === 0) continue;
          const d = Math.sqrt(d2), du = (can - d) * .5, tong = a.nang + b.nang, ux = dx / d, uy = dy / d;
          a.x -= ux * du * b.nang / tong * 1.6; a.y -= uy * du * b.nang / tong * 1.6;
          b.x += ux * du * a.nang / tong * 1.6; b.y += uy * du * a.nang / tong * 1.6;
        }
        const d = Math.hypot(a.x, a.y), xa = R - a.r * .86;
        if (d > xa) { const h = xa / d; a.x *= h; a.y *= h; a.vx *= -.3; a.vy *= -.3; }
      }
    }
  }
  dayNhau(260);

  hop.innerHTML = `<svg class="hop-long" viewBox="-262 -262 524 524" role="group" aria-label="Mười hai loại cúc trong hộp">
      <circle cx="10" cy="16" r="256" fill="#3D0F24" fill-opacity=".2"/>${longHop}
      <g class="cac-vien">${vien.map((v, i) => v.k
        ? `<g data-i="${i}" data-cuc="${v.k}"${v.dau ? ` role="button" tabindex="0" aria-label="${an(goiCuc(v.k).replace('c', 'C'))}, ${an(CUC[v.k].chat)}"` : ' aria-hidden="true"'}><ellipse cx="3" cy="5.5" rx="${v.r}" ry="${v.r}" fill="#3D0F24" fill-opacity=".24"/><g class="xoay">${cuc(v.k, 0, 0, v.r)}</g></g>`
        : `<g data-i="${i}"><ellipse cx="4" cy="8" rx="50" ry="50" fill="#3D0F24" fill-opacity=".28"/><g class="xoay">${cuonChi}</g></g>`).join('')}</g><g class="noi" aria-hidden="true" pointer-events="none"></g></svg>
    <button class="hop-nap" type="button" aria-label="Mở nắp hộp bánh quy">${napHop}</button>`;
  const svg = $('.hop-long', hop), nut = vien.map((_, i) => $(`[data-i="${i}"]`, hop)), xoay = nut.map(n => $('.xoay', n));
  const noi = $('.noi', svg); // bàn phím đi tới chiếc nào thì vẽ chiếc đó nổi lên trên đống cúc, kèm một vòng chỉ
  let dangNham = -1;
  const datNoi = () => { if (dangNham >= 0) noi.setAttribute('transform', `translate(${vien[dangNham].x.toFixed(1)} ${vien[dangNham].y.toFixed(1)})`); };
  const datCho = () => { datNoi(); vien.forEach((v, i) => { nut[i].setAttribute('transform', `translate(${v.x.toFixed(1)} ${v.y.toFixed(1)})`); xoay[i].setAttribute('transform', `rotate(${v.g.toFixed(1)})`); }); };
  datCho();
  $('.cac-vien', svg).addEventListener('focusin', e => {
    if (!e.target.matches('[data-cuc]:focus-visible')) return;
    dangNham = +e.target.dataset.i;
    const v = vien[dangNham];
    noi.innerHTML = `${cuc(v.k, 0, 0, v.r)}<circle r="${v.r + 7}" fill="none" stroke="#fff" stroke-width="8"/><circle r="${v.r + 7}" fill="none" stroke="#C22C1A" stroke-width="5" stroke-dasharray="9 6"/>`;
    datNoi();
  });
  $('.cac-vien', svg).addEventListener('focusout', () => { dangNham = -1; noi.innerHTML = ''; });

  /* ---------- áo mẫu bên cạnh và sợi chỉ nối sang ---------- */
  const ao = $('#hop-ao'), khu = $('.hop-khu');
  const D = DANG['la-sen'];
  const veAo = () => { ao.innerHTML = window.VE.mon('la-sen', { nen: '#FFFDF8', phu: '#FFFDF8', nut: '#FFF1D6' }, { cuc: dangChon, khung: '46 12 308 386' }); };
  khu.insertAdjacentHTML('beforeend', `<svg class="hop-chi" aria-hidden="true" focusable="false"><path fill="none" stroke="#E5412D" stroke-width="3" stroke-linecap="round"/><g>${kim}</g></svg>`);
  const chi = $('.hop-chi', khu), duong = $('path', chi), cayKim = $('g', chi);
  function keoChi() {
    const k = khu.getBoundingClientRect(), h = svg.getBoundingClientRect(), a = $('[data-lac]', ao)?.getBoundingClientRect();
    if (!a || !k.width) return;
    const t = h.width / 524, x1 = h.left - k.left + (CHI.x + 262) * t, y1 = h.top - k.top + (CHI.y + 262) * t;
    const x2 = a.left - k.left + a.width / 2, y2 = a.top - k.top + a.height / 2, doc = innerWidth <= 640;
    const kx = x2 + (doc ? 74 : 96), ky = y2 + (doc ? 96 : 132);
    duong.setAttribute('d', doc
      ? `M${x1} ${y1}C${x1 + 60} ${y1 + 170} ${x2 - 190} ${y2 - 20} ${x2} ${y2}S${kx + 46} ${y2 + 24} ${kx} ${ky}`
      : `M${x1} ${y1}C${x1 + 130} ${y1 - 250} ${x2 - 230} ${y2 + 150} ${x2} ${y2}S${kx + 60} ${y2 + 30} ${kx} ${ky}`);
    cayKim.setAttribute('transform', `translate(${kx} ${ky}) rotate(18) scale(${doc ? .8 : 1})`);
  }

  const the = $('.hop-the');
  function veThe() { the.innerHTML = `${cucSvg(dangChon)}<p><b>${an(CUC[dangChon].ten)}</b><span>${an(CUC[dangChon].chat)}</span></p>`; }

  /* ---------- chuyển động ---------- */
  let chay = 0, trongTam = true;
  function buoc() {
    let nhanh = 0;
    for (const v of vien) {
      v.x += v.vx; v.y += v.vy; v.g += v.vg;
      v.vx *= .9; v.vy *= .9; v.vg *= .92;
      nhanh = Math.max(nhanh, Math.abs(v.vx) + Math.abs(v.vy));
    }
    dayNhau(3); datCho(); keoChi();
    chay = nhanh > .06 && trongTam ? requestAnimationFrame(buoc) : 0;
  }
  const danh = () => { if (!chay) chay = requestAnimationFrame(buoc); };
  const toaDo = e => { const h = svg.getBoundingClientRect(), t = 524 / h.width; return [(e.clientX - h.left) * t - 262, (e.clientY - h.top) * t - 262]; };
  let cu = null;
  hop.addEventListener('pointermove', e => {
    if (!hop.classList.contains('mo') || itDong.matches) return;
    const p = toaDo(e), [x, y] = p, mx = cu ? x - cu[0] : 0, my = cu ? y - cu[1] : 0;
    cu = p;
    if (Math.abs(mx) + Math.abs(my) < 1.5) return;
    let co = false;
    for (const v of vien) {
      const dx = v.x - x, dy = v.y - y, d = Math.hypot(dx, dy) || 1, tam = v.r + 16;
      if (d < tam) { const f = (1 - d / tam) * 2.6 / v.nang ** .4; v.vx += dx / d * f + mx * .07; v.vy += dy / d * f + my * .07; v.vg += (mx - my) * .08; co = true; }
    }
    if (co) danh();
  });
  hop.addEventListener('pointerleave', () => { cu = null; });

  function lac() {
    moNap();
    if (itDong.matches) { vien.forEach(v => { const g = Math.random() * 6.28, d = Math.sqrt(Math.random()) * (R - v.r); v.x = Math.cos(g) * d; v.y = Math.sin(g) * d; }); dayNhau(200); datCho(); keoChi(); return; }
    vien.forEach(v => { const g = Math.random() * 6.28, f = 16 + Math.random() * 20; v.vx += Math.cos(g) * f; v.vy += Math.sin(g) * f; v.vg += (Math.random() - .5) * 40; });
    danh();
  }
  $('#lac-hop').addEventListener('click', lac);

  /* ---------- mở nắp ---------- */
  function moNap() {
    if (hop.classList.contains('mo')) return;
    hop.classList.add('mo');
    const n = $('.hop-nap', hop); n.setAttribute('aria-label', 'Nắp hộp'); n.tabIndex = -1;
    if (!itDong.matches) setTimeout(() => { vien.forEach(v => { v.vx += (Math.random() - .5) * 7; v.vy += (Math.random() - .5) * 7; v.vg += (Math.random() - .5) * 12; }); danh(); }, 420);
  }
  $('.hop-nap', hop).addEventListener('click', moNap);
  const nhin = new IntersectionObserver(ds => ds.forEach(d => { trongTam = d.isIntersecting; if (d.intersectionRatio > .55) moNap(); }), { threshold: [0, .56] });
  nhin.observe(hop);

  /* ---------- nhặt một chiếc ---------- */
  function nhat(i) {
    const v = vien[i];
    if (!v || !v.k) return;
    moNap();
    const k = v.k, tu = nut[i].getBoundingClientRect(), xong = () => {
      dangChon = k; chonCuc(k); veAo(); veThe(); keoChi();
      if (!itDong.matches) $('[data-lac]', ao)?.classList.add('dang-khau');
    };
    if (itDong.matches || !Element.prototype.animate) return xong();
    const den = $('[data-lac]', ao).getBoundingClientRect(), kh = khu.getBoundingClientRect();
    const b = document.createElement('div');
    b.className = 'cuc-bay'; b.style.width = '80px'; b.innerHTML = cucSvg(k, { khau: false });
    khu.append(b);
    const vt = (r, s) => `translate(${r.left - kh.left + r.width / 2 - 40}px, ${r.top - kh.top + r.height / 2 - 44}px) scale(${s})`;
    const giua = { left: (tu.left + den.left) / 2, top: Math.min(tu.top, den.top) - 60, width: (tu.width + den.width) / 2, height: 0 };
    b.animate([{ transform: vt(tu, tu.width / 80) }, { transform: vt(giua, 1.15) + ' rotate(200deg)', offset: .5 }, { transform: vt(den, den.width / 80) + ' rotate(360deg)' }], { duration: 760, easing: 'cubic-bezier(.45, 0, .3, 1)' })
      .finished.then(() => { b.remove(); xong(); }, () => { b.remove(); xong(); });
    v.vx += (Math.random() - .5) * 14; v.vy += (Math.random() - .5) * 14; danh();
  }
  $('.cac-vien', hop).addEventListener('click', e => { const g = e.target.closest('[data-cuc]'); if (g) nhat(+g.dataset.i); });
  $('.cac-vien', hop).addEventListener('keydown', e => { const g = e.target.closest('[data-cuc]'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); nhat(+g.dataset.i); } });

  veAo(); veThe(); keoChi();
  document.fonts?.ready.then(keoChi);
  const doCo = new ResizeObserver(keoChi);
  doCo.observe(khu);
})();
