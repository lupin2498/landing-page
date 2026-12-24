/* uom-thu.js: buồng ướm thử. Bấm món nào thì ma-nơ-canh mặc món đó, đồ vẽ hay đồ chụp đều được.
   Khách cũng ướm được lên ảnh của mình: ảnh chỉ nằm trong trang đang mở, không gửi đi đâu, đóng trang là hết.
   Mở sẵn một bộ bằng link: uom-thu.html?mac=ma-mon.0,ma-mon-khac.1 (số sau dấu chấm là màu thứ mấy, tính từ 0) */
window.KHO.san(function () {
  'use strict';
  const { $, $$, an, tien, tim, kho, itDong, hinhMon, dangCua, coDang, cucCua, gio, hienBao, linkSp, hetSize, sizeCuaBan, thamSo } = window.CHUNG;
  const { VE, NGUOI, CATNEN, LOAI, SIZE } = window;
  const buong = $('#buong'), tu = $('#tu'), kep = (v, a, b) => Math.min(b, Math.max(a, v));
  const DO = window.HANG.filter(h => h.mau.some((_, i) => coDang(h, i))); // món nào có hình cắt rời thì mới mặc lên người được
  if (!DO.length) { $('#uom').innerHTML = '<div class="khung ut-trong"><h1>Buồng thử đang trống</h1><p>Tiệm chưa treo món nào có thể ướm lên người.</p><a class="nut" href="cua-hang.html">Ra cửa hàng</a></div>'; return; }
  const mauDau = sp => sp.mau.findIndex((_, i) => coDang(sp, i));

  /* ---------- đang mặc gì ----------
     mac: { sp, mau, size, n: chỗ đặt trên ma-nơ-canh, a: chỗ đặt trên ảnh của khách } */
  const NHUONG = { ao: ['dam', 'ngu'], vay: ['dam', 'ngu', 'quan'], quan: ['dam', 'ngu', 'vay'], dam: ['ao', 'vay', 'quan', 'ngu'], ngu: ['ao', 'vay', 'quan', 'dam'], khoac: [] };
  let mac = [], soVin = false, kieu = 'nguoi', chon = null, loc = '', hienHet = false;
  const co = (...l) => mac.some(m => l.includes(m.sp.loai)), dangMac = ma => mac.find(m => m.sp.ma === ma);
  function sizeNao(sp, mau, giu) { const het = hetSize(sp, mau), con = SIZE.map(z => z.s).filter(s => !het.includes(s)); return [giu, sizeCuaBan(sp.loai), 'M', ...con].find(s => con.includes(s)) || ''; }
  const cho0 = () => ({ dx: 0, dy: 0, k: 1 });
  function macVao(sp, mau) { mac = mac.filter(m => m.sp.loai !== sp.loai && !NHUONG[sp.loai].includes(m.sp.loai)); mac.push({ sp, mau, size: sizeNao(sp, mau), n: cho0(), a: cho0() }); }
  /* Cho đủ bộ: có đầm thì thôi, không thì phải có áo và một món cho nửa dưới */
  function choDu(lay) {
    if (co('dam', 'ngu')) return;
    for (const l of [['ao'], ['vay', 'quan']]) if (!co(...l)) { const ds = DO.filter(h => l.includes(h.loai)); if (ds.length) { const sp = lay(ds); macVao(sp, mauDau(sp)); } }
  }
  function docBo(s) { for (const x of String(s || '').split(',').slice(0, 4)) { const [ma, i] = x.split('.'), sp = tim(ma); if (sp && DO.includes(sp)) macVao(sp, coDang(sp, +i) ? +i : mauDau(sp)); } return mac.length > 0; }
  const vietBo = () => mac.map(m => `${m.sp.ma}.${m.mau}`).join(',');
  if (!docBo(thamSo('mac')) && !docBo(kho.lay('uom', ''))) { macVao(DO[0], mauDau(DO[0])); choDu(ds => ds[0]); }

  /* ---------- buồng thử ---------- */
  const REM = b => `<svg class="ut-rem ${b}" viewBox="0 0 360 400" preserveAspectRatio="none" aria-hidden="true" focusable="false">${Array.from({ length: 12 }, (_, i) => { const x = i * 30, d = `M${x} 0H${x + 30.4}V391Q${x + 15} 405 ${x} 391z`; return `<path d="${d}" fill="${i % 2 ? '#FFF9EE' : '#F4796B'}"/><path d="M${x + 21} 0H${x + 30}V391Q${x + 26} 397 ${x + 21} 398z" fill="#3D0F24" fill-opacity=".09"/>`; }).join('')}</svg>`;
  /* Bục đứng là một chiếc cúc to, vẽ chung khung với ma-nơ-canh để chân luôn đặt đúng chỗ */
  const BUC = '<g class="ut-buc"><path d="M26 700V716C26 740 104 756 200 756S374 740 374 716V700z" fill="#E3B341"/><ellipse cx="200" cy="700" rx="174" ry="37" fill="#FFE38F"/><ellipse cx="200" cy="700" rx="138" ry="27" fill="none" stroke="#E3B341" stroke-width="3"/><g fill="#3D0F24" fill-opacity=".72"><ellipse cx="180" cy="717" rx="7" ry="2.800"/><ellipse cx="220" cy="717" rx="7" ry="2.800"/></g><path d="M51 688C72 674 112 667 156 665" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/></g>';
  buong.innerHTML = `<div class="ut-san" id="san"></div>${REM('trai')}${REM('phai')}<i class="ut-thanh" aria-hidden="true"></i><div class="ut-cc" id="cc"></div><p class="an" role="status" id="noi"></p>`;
  const san = $('#san'), cc = $('#cc'), noi = t => { $('#noi').textContent = t; };
  const ve2 = () => ({ mon: mac.map(m => ({ sp: m.sp, mau: m.mau, ...(kieu === 'anh' ? m.a : m.n) })), soVin: soVin && co('ao'), goc: kieu === 'anh' ? gocAnh : null });
  const hinh = () => $('svg.nguoi, svg.ut-khach', san), taNguoi = () => mac.length ? 'Đang mặc ' + mac.map(m => `${m.sp.ten}, ${m.sp.mau[m.mau].ten}`).join('; ') : 'Chưa mặc gì';

  function veNguoi(moi) { // moi: mã món vừa mặc, cho nó rơi xuống người
    if (kieu === 'anh') veAnh();
    else {
      const s = $('svg.nguoi', san);
      if (s) { NGUOI.doi(s, ve2()); s.setAttribute('aria-label', taNguoi()); }
      else { san.innerHTML = NGUOI.ve(ve2(), { khung: '-62 -50 524 812', dat: false, nhan: an(taNguoi()) }); $('defs', san).insertAdjacentHTML('afterend', BUC); $('svg', san).setAttribute('tabindex', '-1'); }
    }
    if (moi && !itDong.matches) $$(`[data-mon="${moi}"]`, san).forEach(g => g.classList.add('roi'));
    veVien();
  }
  /* Khung đứt quanh món đang chỉnh */
  function veVien() {
    const s = hinh(); if (!s) return; $('.ut-vien', s)?.remove(); const g = chon && $$(`[data-mon="${chon}"]`, s); if (!g || !g.length) return;
    const o = g.map(x => x.getBoundingClientRect()), a = goc(s, Math.min(...o.map(r => r.left)), Math.min(...o.map(r => r.top))), b = goc(s, Math.max(...o.map(r => r.right)), Math.max(...o.map(r => r.bottom)));
    s.insertAdjacentHTML('beforeend', `<rect class="ut-vien" x="${a[0]}" y="${a[1]}" width="${b[0] - a[0]}" height="${b[1] - a[1]}"/>`);
  }
  const goc = (s, X, Y) => { const p = new DOMPoint(X, Y).matrixTransform(s.getScreenCTM().inverse()); return [p.x, p.y]; };

  function veCc() {
    const m = chon && dangMac(chon), v = m && (kieu === 'anh' ? m.a : m.n);
    cc.innerHTML = m ? `<div class="td-hang ut-chinh"><b>${an(m.sp.ten)}</b><label for="ut-to">To nhỏ</label><input id="ut-to" type="range" min="60" max="150" value="${Math.round(v.k * 100)}"><button class="nut-chu" type="button" data-dat-lai>Đặt lại</button><button class="nut nut-nho" type="button" data-xong>Xong</button></div>`
      : `${kieu === 'anh' && khach ? `<p class="td-bao">${an(khach.noi)}</p><div class="td-hang"><button class="nut nut-nho" type="button" data-cham>${khach.cham ? 'Cất các chấm' : 'Chỉnh vai và eo'}</button><label class="nut nut-nho nut-vien td-chon"><input type="file" data-chon accept="image/*"><span>Đổi ảnh</span></label></div>` : ''}
      <div class="td-hang"><fieldset class="td-kieu"><legend class="an">Ướm lên</legend><label><input type="radio" name="kieu" value="nguoi"${kieu === 'nguoi' ? ' checked' : ''}><span>Ma-nơ-canh</span></label><label><input type="radio" name="kieu" value="anh"${kieu === 'anh' ? ' checked' : ''}><span>Ảnh của bạn</span></label></fieldset>
        ${co('ao') && co('vay', 'quan') ? `<label class="gat"><input type="checkbox" id="so-vin"${soVin ? ' checked' : ''}><span>Sơ vin</span></label>` : ''}
        ${kieu === 'anh' ? '' : '<button class="nut nut-nho" type="button" data-doi-bo>Đổi bộ</button>'}</div>`;
  }

  /* ---------- tủ đồ ---------- */
  const DAU = 24, loai = Object.keys(LOAI).filter(l => DO.some(h => h.loai === l));
  function veTu() {
    const ds = DO.filter(h => !loc || h.loai === loc), hien = hienHet ? ds : ds.slice(0, DAU);
    tu.innerHTML = `<div class="ut-loai" role="group" aria-label="Loại đồ">${[['', 'Cả tủ'], ...loai.map(l => [l, LOAI[l]])].map(([l, t]) => `<button type="button" data-loai="${l}" aria-pressed="${l === loc}">${t}</button>`).join('')}</div>
      <ul class="ut-ds">${hien.map(sp => { const m = dangMac(sp.ma), i = m ? m.mau : mauDau(sp); return `<li><button type="button" data-mac="${sp.ma}" aria-pressed="${!!m}" style="--nen:${sp.mau[i].nen}"><span class="ut-hinh">${hinhMon(sp, i, { nhan: false, moc: false })}</span><span>${an(sp.ten)}</span></button></li>`; }).join('')}</ul>
      ${ds.length > hien.length ? `<button class="nut nut-vien nut-nho ut-them" type="button" data-hien-het>Xem thêm ${ds.length - hien.length} món</button>` : ''}
      <section class="ut-mac" aria-labelledby="ten-mac"></section><div class="ut-chot"></div>`;
    veMac();
  }
  function veMac() {
    const o = $('.ut-mac', tu), mua = mac.filter(m => m.size), tong = mua.reduce((t, m) => t + m.sp.gia, 0);
    o.innerHTML = `<h2 id="ten-mac">${mac.length ? 'Đang mặc' : 'Chưa mặc gì'}</h2>${mac.length ? `<ul>${mac.map(m => {
      const het = hetSize(m.sp, m.mau), nhieu = m.sp.mau.filter((_, i) => coDang(m.sp, i)).length > 1;
      return `<li data-ma="${m.sp.ma}"><p><a href="${linkSp(m.sp.ma, m.mau)}">${an(m.sp.ten)}</a><span>${an(m.sp.mau[m.mau].ten)}, ${tien(m.sp.gia)}</span></p>
        ${nhieu ? `<div class="ut-mau" role="group" aria-label="Màu của ${an(m.sp.ten)}">${m.sp.mau.map((x, i) => coDang(m.sp, i) ? `<button type="button" data-mau="${i}" aria-pressed="${i === m.mau}" aria-label="${an(x.ten)}" title="${an(x.ten)}">${VE.mauVai(x.vai, 32)}</button>` : '').join('')}</div>` : ''}
        <div class="ut-lam">${m.size ? `<label for="sz-${m.sp.ma}">Size<select id="sz-${m.sp.ma}">${SIZE.map(z => `<option${z.s === m.size ? ' selected' : ''}${het.includes(z.s) ? ' disabled' : ''}>${z.s}</option>`).join('')}</select></label>` : '<span>Hết size</span>'}<button class="nut-chu" type="button" data-chinh>Chỉnh</button><button class="nut-chu" type="button" data-coi>Cởi ra</button></div></li>`;
    }).join('')}</ul>` : '<p>Chọn một món trong tủ ở trên nhé.</p>'}`;
    $('.ut-chot', tu).innerHTML = mua.length ? `<button class="nut" type="button" data-lay>${mua.length > 1 ? 'Bỏ cả bộ vào giỏ' : 'Bỏ vào giỏ'}, ${tien(tong)}</button><a class="lien" href="chon-size.html">Chưa rõ size? Đo ở đây</a>` : '';
  }

  /* Có gì đổi thì vẽ lại hết, nhớ bộ đang mặc và cập nhật link để khách gửi cho bạn bè */
  function doi(moi, giuTieuDiem) {
    if (chon && !dangMac(chon)) chon = null;
    const f = giuTieuDiem && document.activeElement, dau = f && ['data-mac', 'data-mau', 'data-loai'].find(k => f.hasAttribute(k)), v = dau && f.getAttribute(dau), trong = f && f.closest('[data-ma]')?.dataset.ma, cuon = $('.ut-ds', tu)?.scrollLeft;
    veNguoi(moi); veCc(); veTu(); if (cuon) $('.ut-ds', tu).scrollLeft = cuon;
    if (dau) $(`${trong ? `[data-ma="${trong}"] ` : ''}[${dau}="${v}"]`, tu)?.focus({ preventScroll: true });
    kho.ghi('uom', vietBo());
    try { const u = new URL(location.href); if (mac.length) u.search = '?mac=' + vietBo(); else u.search = ''; history.replaceState(null, '', u); } catch { /* khung xem thử không cho đổi địa chỉ */ }
  }

  /* Kéo rèm lại, thay đồ, mở rèm ra */
  let dangKeo = false;
  async function sauRem(viec) {
    if (dangKeo) return; if (itDong.matches) { viec(); return; }
    dangKeo = true; const nghi = ms => new Promise(r => setTimeout(r, ms));
    buong.classList.add('dong'); await nghi(480); viec(); await nghi(180); buong.classList.remove('dong'); await nghi(300); dangKeo = false;
  }
  const boc = ds => ds[Math.floor(Math.random() * ds.length)];
  function boKhac() {
    const cu = vietBo(); for (let lan = 0; lan < 12; lan++) {
      mac = []; const dam = DO.filter(h => ['dam', 'ngu'].includes(h.loai)), khoac = DO.filter(h => h.loai === 'khoac');
      if (dam.length && Math.random() < .35) macVao(boc(dam), 0); choDu(boc); if (khoac.length && Math.random() < .3 && !co('ngu')) macVao(boc(khoac), 0);
      mac.forEach(m => { const ds = m.sp.mau.map((_, i) => i).filter(i => coDang(m.sp, i)); m.mau = boc(ds); m.size = sizeNao(m.sp, m.mau); });
      if (vietBo() !== cu) break;
    }
    soVin = co('ao') && co('vay', 'quan') && Math.random() < .5; chon = null; doi(); noi(taNguoi());
  }

  tu.addEventListener('click', e => {
    const b = e.target.closest('button'), li = e.target.closest('[data-ma]'), m = li && dangMac(li.dataset.ma); if (!b) return;
    if (b.dataset.mac) { const sp = tim(b.dataset.mac), roi = dangMac(sp.ma); if (roi) mac = mac.filter(x => x !== roi); else macVao(sp, mauDau(sp)); doi(roi ? null : sp.ma, true); noi(roi ? `Đã cởi ${sp.ten}` : `Đã mặc ${sp.ten}`); }
    if ('loai' in b.dataset) { loc = b.dataset.loai; hienHet = false; veTu(); $(`[data-loai="${loc}"]`, tu).focus({ preventScroll: true }); }
    if ('hienHet' in b.dataset) { const n = DAU; hienHet = true; veTu(); $$('[data-mac]', tu)[n]?.focus({ preventScroll: true }); }
    if ('mau' in b.dataset) { m.mau = +b.dataset.mau; m.size = sizeNao(m.sp, m.mau, m.size); doi(null, true); }
    if ('coi' in b.dataset) { mac = mac.filter(x => x !== m); doi(); $('#ten-mac').setAttribute('tabindex', '-1'); $('#ten-mac').focus({ preventScroll: true }); noi(`Đã cởi ${m.sp.ten}`); }
    if ('chinh' in b.dataset) { chonMon(m.sp.ma); buong.scrollIntoView({ behavior: itDong.matches ? 'auto' : 'smooth', block: 'nearest' }); hinh()?.focus({ preventScroll: true }); }
    if ('lay' in b.dataset) {
      const mua = mac.filter(x => x.size); mua.forEach(x => gio.them({ ma: x.sp.ma, mau: x.mau, size: x.size, cuc: cucCua(x.sp), viTri: VE.DANG[dangCua(x.sp, x.mau)].lac }));
      hienBao(`<span class="bao-chu"><b>${mua.length > 1 ? 'Đã bỏ cả bộ vào giỏ' : 'Đã bỏ vào giỏ'}</b>${mua.map(x => `${an(x.sp.ten)} size ${x.size}`).join(', ')}</span><a class="nut nut-nho" href="gio-hang.html">Xem giỏ</a>`);
    }
  });
  tu.addEventListener('change', e => { const li = e.target.closest('[data-ma]'); if (li && e.target.tagName === 'SELECT') dangMac(li.dataset.ma).size = e.target.value; });

  /* ---------- chạm, kéo món đồ trên người ---------- */
  function chonMon(ma) { chon = ma; $$('[data-mon]', san).forEach(g => g.classList.toggle('chon', g.dataset.mon === ma)); veCc(); veVien(); }
  const datMon = m => { const v = { ...m, ...(kieu === 'anh' ? m.a : m.n) }, t = NGUOI.maoMon(v, kieu === 'anh' ? gocAnh : null); $$(`[data-mon="${m.sp.ma}"] > g`, san).forEach(g => g.setAttribute('transform', t)); };
  let keo = null;
  san.addEventListener('pointerdown', e => {
    const s = hinh(); if (!s || e.button) return; const c = e.target.closest('[data-cham]'), g = e.target.closest('[data-mon]');
    if (c) { e.preventDefault(); c.focus({ preventScroll: true }); s.setPointerCapture(e.pointerId); keo = { cham: +c.dataset.cham, q: goc(s, e.clientX, e.clientY) }; return; }
    if (!g) return; const m = dangMac(g.dataset.mon); // chuột kéo được ngay, ngón tay thì phải chạm chọn trước để còn cuộn trang
    keo = { m, q: goc(s, e.clientX, e.clientY), di: 0, duoc: e.pointerType === 'mouse' || chon === m.sp.ma };
    if (keo.duoc) { s.setPointerCapture(e.pointerId); if (e.pointerType === 'mouse') e.preventDefault(); }
  });
  san.addEventListener('pointermove', e => {
    if (!keo) return; const s = hinh(), q = goc(s, e.clientX, e.clientY), dx = q[0] - keo.q[0], dy = q[1] - keo.q[1];
    if ('cham' in keo) { keo.q = q; doiCham(keo.cham, dx, dy); return; }
    if (!keo.duoc) return; keo.di += Math.hypot(dx, dy); if (keo.di < 5) return; keo.q = q; const v = kieu === 'anh' ? keo.m.a : keo.m.n; v.dx += dx; v.dy += dy; $('.ut-vien', s)?.remove(); datMon(keo.m);
  });
  const nha = e => { if (!keo) return; const k = keo; keo = null; if ('cham' in k || e.type === 'pointercancel') return; if (k.di >= 5) chonMon(k.m.sp.ma); else chonMon(chon === k.m.sp.ma ? null : k.m.sp.ma); };
  san.addEventListener('pointerup', nha); san.addEventListener('pointercancel', nha);
  san.addEventListener('keydown', e => {
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key], c = e.target.closest('[data-cham]'); if (e.key === 'Escape' && chon) { chonMon(null); return; } if (!d) return;
    const b = (e.shiftKey ? 12 : 3) * (kieu === 'anh' && khach ? khach.xem[1] / 500 : 1);
    if (c) { e.preventDefault(); doiCham(+c.dataset.cham, d[0] * b, d[1] * b); return; }
    const m = chon && dangMac(chon); if (!m) return; e.preventDefault(); const v = kieu === 'anh' ? m.a : m.n; v.dx += d[0] * b; v.dy += d[1] * b; datMon(m); veVien();
  });
  cc.addEventListener('input', e => { if (e.target.id !== 'ut-to') return; const m = dangMac(chon); (kieu === 'anh' ? m.a : m.n).k = +e.target.value / 100; datMon(m); veVien(); });
  cc.addEventListener('change', e => {
    if (e.target.name === 'kieu') { kieu = e.target.value; chon = null; san.innerHTML = ''; veNguoi(); veCc(); $(`input[value="${kieu}"]`, cc).focus({ preventScroll: true }); }
    if (e.target.id === 'so-vin') { soVin = e.target.checked; veNguoi(); }
    if ('chon' in e.target.dataset) { const t = e.target.files[0]; e.target.value = ''; if (t) nhanAnh(t); }
  });
  san.addEventListener('change', e => { if ('chon' in e.target.dataset) { const t = e.target.files[0]; e.target.value = ''; if (t) nhanAnh(t); } });
  cc.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if ('doiBo' in b.dataset) sauRem(boKhac).then(() => $('[data-doi-bo]', cc)?.focus({ preventScroll: true }));
    if ('xong' in b.dataset) { const ma = chon; chonMon(null); $(`[data-ma="${ma}"] [data-chinh]`, tu)?.focus({ preventScroll: true }); }
    if ('datLai' in b.dataset) { const m = dangMac(chon); Object.assign(kieu === 'anh' ? m.a : m.n, cho0()); datMon(m); veCc(); veVien(); $('[data-dat-lai]', cc).focus({ preventScroll: true }); }
    if ('cham' in b.dataset) { khach.cham = !khach.cham; khach.noi = khach.cham ? KEO : 'Ưng chưa? Chạm vào món nào để dời hoặc chỉnh to nhỏ món đó.'; veNguoi(); veCc(); $('[data-cham]', cc).focus({ preventScroll: true }); }
  });

  /* ---------- ảnh của khách ----------
     Bốn chấm: hai đầu vai, hai bên eo. Áo và đầm bám theo vai, quần và váy bám theo eo. */
  const KEO = 'Kéo hai chấm trên vào hai đầu vai, hai chấm dưới vào hai bên eo.', TEN_CHAM = ['Vai bên trái', 'Vai bên phải', 'Eo bên trái', 'Eo bên phải'];
  let khach = null; // { url, w, h, xem: khoảng ngang được bày ra, p: bốn chấm, cham: đang hiện chấm, noi: lời nhắn }
  const gocAnh = eo => { // phép dời, xoay, phóng đưa hai điểm chuẩn của món đồ vào hai chấm
    const [a, b] = eo ? [[138, 80], [262, 80]] : [[131, 110], [269, 110]], [p, q] = eo ? khach.p.slice(2) : khach.p.slice(0, 2), s = Math.hypot(q[0] - p[0], q[1] - p[1]) / (b[0] - a[0]);
    return `translate(${p[0].toFixed(1)} ${p[1].toFixed(1)}) rotate(${(Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI).toFixed(2)}) scale(${s.toFixed(4)}) translate(${-a[0]} ${-a[1]})`;
  };
  // ảnh to nhỏ cỡ nào thì chấm vẫn vừa đầu ngón tay
  const coCham = () => { const s = $('.ut-khach', san); if (s) { const k = khach.xem[1] / (s.getBoundingClientRect().width || khach.xem[1]); s.querySelectorAll('.ut-co').forEach(g => g.setAttribute('transform', `scale(${k.toFixed(4)})`)); } };
  function veAnh() {
    if (!khach) {
      san.innerHTML = '<div class="ut-guong"><p><b>Đứng thẳng, chụp từ đầu tới gối</b>Mặc đồ ôm thì ướm mới sát. Ảnh nằm yên trên máy bạn, đóng trang là hết.</p><label class="nut td-chon"><input type="file" data-chon accept="image/*"><span>Chọn ảnh của bạn</span></label></div>'; return;
    }
    const { url, w, h, p, cham, xem: [x, rong] } = khach, L = NGUOI.lopDo(ve2()), phong = 1400 / Math.max(rong, h);
    san.innerHTML = `<svg class="ut-khach" width="${rong * phong}" height="${h * phong}" viewBox="${x} 0 ${rong} ${h}" tabindex="-1" role="img" aria-label="Ảnh của bạn. ${an(taNguoi())}"><defs>${L.defs}</defs><image href="${url}" width="${w}" height="${h}"/>${L.truoc}${cham ? `<path class="ut-noi" d="M${p[0]}L${p[1]}M${p[2]}L${p[3]}"/>${p.map((c, i) => `<g data-cham="${i}" transform="translate(${c})" tabindex="0" role="button" aria-label="${TEN_CHAM[i]}, dùng phím mũi tên để dời"><g class="ut-co"><circle r="24" fill="transparent"/>${VE.cuc(i < 2 ? 'ca-chua' : 'chanh-vang', 0, 0, 11, { khau: 1 })}</g></g>`).join('')}` : ''}</svg>`; coCham();
  }
  function doiCham(i, dx, dy) {
    const { p, xem: [x, rong] } = khach; p[i] = [kep(p[i][0] + dx, x, x + rong), kep(p[i][1] + dy, 0, khach.h)];
    const j = i ^ 1, hep = rong * .05; if (i % 2 ? p[i][0] < p[j][0] + hep : p[i][0] > p[j][0] - hep) p[i][0] = p[j][0] + (i % 2 ? hep : -hep); // chấm trái luôn ở bên trái
    $(`[data-cham="${i}"]`, san).setAttribute('transform', `translate(${p[i]})`); $('.ut-noi', san).setAttribute('d', `M${p[0]}L${p[1]}M${p[2]}L${p[3]}`); mac.forEach(datMon);
  }
  async function nhanAnh(tep) {
    let c; try { c = await CATNEN.doc(tep, 1400); } catch { hienBao('<span class="bao-chu"><b>Không đọc được ảnh này</b>Thử một ảnh JPG hoặc PNG.</span>'); return; }
    const w = c.width, h = c.height, b = await new Promise(ok => c.toBlob(ok, 'image/jpeg', .9)); if (khach) URL.revokeObjectURL(khach.url);
    const cua = khach = { url: URL.createObjectURL(b), w, h, xem: [0, w], cham: true, noi: 'Đang tìm vai và eo trong ảnh.', p: [[w * .36, h * .27], [w * .64, h * .27], [w * .39, h * .47], [w * .61, h * .47]] };
    mac.forEach(m => { m.a = cho0(); }); veNguoi(); veCc();
    const k = await CATNEN.cat(c).catch(() => null); if (khach !== cua) return;
    const p = k && timNguoi(k); if (p && !keo) { // thợ chỉ trả về khoảng có người, nên phải tính ngược về tấm ảnh đầy đủ
      const [x0, y0, x1, y1] = k.vung; khach.p = p.map(q => [x0 + q[0] * (x1 - x0) / k.w, y0 + q[1] * (y1 - y0) / k.h]);
      const rong = Math.min(w, Math.max(h * .78, (x1 - x0) * 1.08)); khach.xem = [kep((x0 + x1 - rong) / 2, 0, w - rong), rong]; // ảnh nằm ngang thì chỉ bày khoảng quanh người
    }
    khach.noi = p ? 'Tiệm đoán chỗ vai và eo rồi. Lệch thì kéo các chấm cho khớp.' : KEO; if (kieu === 'anh') { veNguoi(); veCc(); }
  }
  /* Dò vai và eo từ bóng người đã tách khỏi nền. Đầu là chỗ phình đầu tiên từ trên xuống, vai và eo suy ra theo bề ngang đầu
     rồi khớp lại theo mép người ở đúng hàng đó. Không chắc thì trả về null để khách tự kéo. */
  function timNguoi({ al, w, h }) {
    const khuc = y => { const r = []; let b = -1; for (let x = 0; x <= w; x++) { const v = x < w && al[y * w + x] > 127; if (v && b < 0) b = x; if (!v && b >= 0) { if (x - b > w * .012) r.push([b, x]); b = -1; } } return r; };
    const ds = Array.from({ length: h }, (_, y) => khuc(y)); let y0 = 0, y1 = h - 1; while (y0 < h && !ds[y0].length) y0++; while (y1 > y0 && !ds[y1].length) y1--;
    const cao = y1 - y0; if (cao < h * .35) return null;
    let truc = null; const o = y => { const r = ds[y] || []; return r.find(k => k[0] <= truc && k[1] >= truc) || null; };
    const dau0 = ds[y0 + Math.round(cao * .02)] || []; if (!dau0.length) return null; { const k = dau0.reduce((a, b) => b[1] - b[0] > a[1] - a[0] ? b : a); truc = (k[0] + k[1]) / 2; }
    let to = 0, dau = 0; // bề ngang lớn nhất của đầu, tính tới lúc thắt lại ở cổ
    for (let y = y0; y < y0 + cao * .3; y++) { const k = o(y); if (!k) continue; const n = k[1] - k[0]; if (n > to) { to = n; if (y < y0 + cao * .09) truc = truc * .7 + (k[0] + k[1]) * .15; } if (to && n < to * .84 && y - y0 > to * .55) { dau = to; break; } }
    const tron = y1 < h - 3 && cao / Math.max(...ds.map(r => r.length ? r[r.length - 1][1] - r[0][0] : 0)) > 1.9; // thấy trọn người
    if (dau && tron && (dau / cao < .07 || dau / cao > .17)) dau = 0; if (!dau) { if (!tron) return null; dau = cao * .108; } // tóc dài che cổ thì tính theo chiều cao
    const mep = (y, a, b, thay) => { const k = o(Math.round(y)), n = k ? k[1] - k[0] : 0; return n > dau * a && n < dau * b ? [k[0], k[1]] : [truc - thay * dau, truc + thay * dau]; };
    const yV = y0 + dau * 1.72, yE = y0 + dau * 3.6; if (yE > h) return null; const V = mep(yV + dau * .3, 1.7, 3.1, 1.2), E = mep(yE, 1.1, 2.3, .85);
    return [[V[0] + dau * .1, yV], [V[1] - dau * .1, yV], [E[0], yE], [E[1], yE]];
  }

  document.addEventListener('tiem:cuc', () => { veNguoi(); veTu(); });
  let henCo; addEventListener('resize', () => { clearTimeout(henCo); henCo = setTimeout(() => { veVien(); coCham(); }, 120); });

  /* Vào trang: rèm đang khép, mở ra là thấy bộ đồ */
  if (!itDong.matches) { buong.classList.add('dong'); setTimeout(() => buong.classList.remove('dong'), 260); }
  doi();
});
