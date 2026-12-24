/* nguoi.js: ma-nơ-canh của tiệm. Mình vải thô, tay chân gỗ có khớp, đầu là chiếc cúc khách đang chọn.
   Mặc được cả đồ vẽ lẫn đồ chụp: đồ có vai đặt thẳng theo khung 400 chung, quần váy dời xuống ngang eo.
   Tay tự giơ theo hướng tay áo, chân tự dạng theo ống quần. */
(function () {
  'use strict';
  const { noiDung, DANG, cuc, vienDang, datAnh } = window.VE;
  const EO = 168; // quần váy trên móc treo ở y = 78, trên người thì cạp ở 246
  const KHUNG = '-62 -50 524 764', VAI = { t: [139, 122], p: [261, 122] }, BAP = 104, CANG = 96;
  const GO = '#E4B67C', GO_TOI = '#C98B4B', GO_VIEN = '#9A6A35', VAI_THO = '#FBEBC8', VIEN = '#B08B52';
  const oEo = loai => loai === 'vay' || loai === 'quan';
  const LOP = { quan: 1, vay: 1, ao: 2, dam: 3, ngu: 3, khoac: 4 };

  /* ---------- nhìn dáng món đồ để biết tay áo, ống quần chỉa hướng nào ----------
     Tô bóng món đồ lên một tấm nhỏ rồi dò từng hàng điểm ảnh. */
  const nho = new WeakMap(), T = .5, W = 262, H = 380; // tấm nhỏ bằng nửa cỡ thật, gốc ở x = -62
  let tam = null, dem = 0;
  function boDo(dang) {
    if (nho.has(DANG[dang])) return nho.get(DANG[dang]); // nhớ theo dáng, dời ảnh sang chỗ khác là dáng mới
    if (!tam) { const c = document.createElement('canvas'); c.width = W; c.height = H; tam = c.getContext('2d', { willReadFrequently: true }); }
    const D = DANG[dang], a = D.anh;
    tam.setTransform(1, 0, 0, 1, 0, 0); tam.clearRect(0, 0, W, H); tam.setTransform(T, 0, 0, T, 62 * T, 0); tam.fillStyle = '#000';
    if (a) { tam.translate(a.x, a.y); tam.scale(a.s, a.s); if (a.r) { tam.translate(a.w / 2, a.h / 2); tam.rotate(a.r * Math.PI / 180); tam.translate(-a.w / 2, -a.h / 2); } }
    tam.fill(new Path2D(a ? a.d : vienDang(D)), a ? 'evenodd' : 'nonzero');
    const d = tam.getImageData(0, 0, W, H).data, hang = [];
    for (let y = 0; y < H; y++) { const r = []; let b = -1; for (let x = 0; x <= W; x++) { const v = x < W && d[(y * W + x) * 4 + 3] > 127; if (v && b < 0) b = x; if (!v && b >= 0) { if (x - b > 1) r.push([b / T - 62, x / T - 62]); b = -1; } } hang.push(r); }
    let day = H - 1; while (day > 0 && !hang[day].length) day--;
    const kq = { day: day / T, t: timTay(hang, day, 0), p: timTay(hang, day, 1), ong: timOng(hang, day) };
    nho.set(D, kq); return kq;
  }
  /* Đầu tay áo: trả về [khoảng cách từ vai, góc xoè tính từ phương thẳng đứng, x, y], hoặc null nếu không có tay */
  function timTay(hang, day, phai) {
    const lat = x => phai ? 400 - x : x, ngoai = y => { const r = hang[y]; return !r || !r.length ? 200 : phai ? lat(r[r.length - 1][1]) : r[0][0]; };
    const S = VAI.t, B = 20; let e = -1, nhay = 22;
    for (let y = 62; y <= day; y++) { // chỗ mép ngoài thụt hẳn vào thân là hết tay áo
      const n = ngoai(Math.min(y + B, day + 1)) - ngoai(y); if (n <= nhay) continue;
      const r = hang[y], ho = r.length > 1 && (phai ? r[r.length - 1][0] > 206 : r[0][1] < 194); // có khe giữa tay và thân
      if (y / T < 235 || ho) { e = y; nhay = n; }
    }
    if (e < 0) return null;
    const than = ngoai(Math.min(e + B, day + 1)), diem = [];
    for (let y = 48; y <= Math.min(e + B, day); y++) for (const [a, b] of hang[y]) for (let x = Math.ceil(a); x < b; x += 2) { const X = lat(x); if (X < Math.min(than, 150) - 3) diem.push([X, y / T, Math.hypot(X - S[0], y / T - S[1])]); }
    if (!diem.length) return null;
    const xa = diem.reduce((m, p) => Math.max(m, p[2]), 0), dau = diem.filter(p => p[2] > xa - 13), x = dau.reduce((s, p) => s + p[0], 0) / dau.length, y = dau.reduce((s, p) => s + p[1], 0) / dau.length;
    const dai = Math.hypot(x - S[0], y - S[1]);
    return dai < 34 ? null : [dai, Math.atan2(S[0] - x, y - S[1]) * 180 / Math.PI, x, y];
  }
  function timOng(hang, day) { // tâm hai ống quần ở gấu
    const r = hang[Math.max(0, day - 7)] || []; if (r.length < 2) return null;
    const t = r[0], p = r[r.length - 1]; return t[1] < 210 && p[0] > 190 ? [(t[0] + t[1]) / 2, (p[0] + p[1]) / 2, day / T] : null;
  }

  /* ---------- tay chân ---------- */
  const DOC = Math.PI / 180;
  function gocTay(t) { // t từ timTay: trả về góc bắp tay, góc cẳng tay (tính từ phương thẳng đứng) và độ dài hai khúc
    if (!t) return { a: 15, b: 6, u: BAP, f: CANG };
    const [d, g] = t;
    if (d < 146) return { a: g, b: g > 34 ? Math.min(30, g * .42) : g * .5, u: Math.max(BAP, d + 7), f: CANG }; // tay ngắn, tay lỡ: khuỷu nằm ngay ngoài miệng tay áo
    const k = Math.min(1.45, (d - 4) / (BAP + CANG)); // tay dài: duỗi thẳng cho bàn tay ló ra khỏi cổ tay áo
    return { a: g, b: g, u: BAP * k, f: CANG * k };
  }
  const khuc = (dai, r1, r2) => `<path d="M${-r1} 0C${-r1} ${dai * .3} ${-r2} ${dai * .6} ${-r2} ${dai}A${r2} ${r2} 0 0 0 ${r2} ${dai}C${r2} ${dai * .6} ${r1} ${dai * .3} ${r1} 0A${r1} ${r1} 0 0 0 ${-r1} 0z" fill="${GO}" stroke="${GO_VIEN}" stroke-width="2"/><path d="M${r1 * .35} ${dai * .1}C${r1 * .4} ${dai * .4} ${r2 * .35} ${dai * .6} ${r2 * .3} ${dai * .92}" fill="none" stroke="${GO_TOI}" stroke-width="${r1 * .55}" stroke-linecap="round" stroke-opacity=".5"/>`;
  const khop = r => `<circle r="${r}" fill="${GO_TOI}" stroke="${GO_VIEN}" stroke-width="2"/>`;
  const quay = (x, y, g) => `style="transform:translate(${x}px,${y}px) rotate(${g.toFixed(1)}deg)"`;
  const BAN_TAY = `<path d="M-7 0C-10 8-10 20-7 28C-5 34 3 35 6 29C9 21 9 8 7 0z" fill="${GO}" stroke="${GO_VIEN}" stroke-width="2"/><path d="M7 5C13 8 15 14 13 20C11 22 8 20 7 17" fill="${GO}" stroke="${GO_VIEN}" stroke-width="2" stroke-linejoin="round"/>`;
  function tay(ben, t) {
    const { a, b, u, f } = gocTay(t), d = ben === 't' ? 1 : -1;
    return `<g class="ng-tay" data-tay="${ben}" ${quay(VAI[ben][0], VAI[ben][1], a * d)}>${khuc(u, 10.5, 8.5)}<g class="ng-tay" ${quay(0, u, (b - a) * d)}>${khop(9.5)}${khuc(f, 8.5, 6.5)}<g transform="translate(0 ${f})${d < 0 ? ' scale(-1 1)' : ''}">${khop(6.5)}${BAN_TAY}</g></g></g>`;
  }
  const GIAY = `<path d="M-11 -4H11V34H-11z" fill="#fff" stroke="#B9A3AC" stroke-width="2"/><path d="M-6 2V26M0 2V26M6 2V26" stroke="#E3D6DB" stroke-width="2"/><path d="M-13 30C-16 38-24 42-27 50C-28 56-24 58-18 58H12C15 58 16 55 15 50L13 30C6 38-6 38-13 30z" fill="#E5412D" stroke="#8E1F12" stroke-width="2" stroke-linejoin="round"/><path d="M-13 38C-6 33 6 33 13.6 37" fill="none" stroke="#8E1F12" stroke-width="5"/><path d="M-13 38C-6 33 6 33 13.6 37" fill="none" stroke="#E5412D" stroke-width="2.4"/><circle cx="8" cy="36" r="3" fill="#FFD53D" stroke="#8E1F12" stroke-width="1.4"/>`;
  function chan(ben, ong) {
    const d = ben === 't' ? 1 : -1, x = 200 - 24 * d; let g = 0;
    if (ong) { const o = ben === 't' ? ong[0] : ong[1], y = ong[2] + EO; const xa = Math.max(80, y - 372); g = Math.max(-4, Math.min(11, Math.atan2((x - o) * d, xa) / DOC * Math.min(1, (xa / 280) ** 1.4))); } // quần ngắn thì chỉ dạng chân nhẹ
    return `<g class="ng-chan" ${quay(x, 368, g * d)}>${khuc(136, 21, 14)}<g transform="translate(0 136)">${khop(13)}${khuc(128, 13.5, 8.5)}<g transform="translate(0 124)${d < 0 ? ' scale(-1 1)' : ''}">${GIAY}</g></g></g>`;
  }
  /* Thân: vải thô nhồi bông, đường may giữa, cổ gỗ */
  const THAN = `<path d="M181 88C168 96 146 101 133 108C124 113 123 124 125 138C129 166 139 196 141 224C142 240 143 250 143 258C139 292 132 322 134 352C135 374 150 388 172 390C186 391 195 388 200 384C205 388 214 391 228 390C250 388 265 374 266 352C268 322 261 292 257 258C257 250 258 240 259 224C261 196 271 166 275 138C277 124 276 113 267 108C254 101 232 96 219 88z" fill="${VAI_THO}" stroke="${VIEN}" stroke-width="2"/>
    <path d="M250 112C258 130 250 190 246 226C244 258 256 300 254 348C253 366 244 380 232 388C252 386 265 374 266 352C268 322 261 292 257 258C257 250 258 240 259 224C261 196 271 166 275 138C277 124 276 113 267 108z" fill="${VIEN}" fill-opacity=".2"/>
    <path d="M200 92V382M143 254C170 262 230 262 257 254" fill="none" stroke="${VIEN}" stroke-width="1.6" stroke-dasharray="5 4"/>
    <path d="M158 112C150 150 158 200 160 252M242 112C250 150 242 200 240 252" fill="none" stroke="${VIEN}" stroke-width="1.6" stroke-opacity=".6"/>`;
  const CO = `<path d="M183 46H217V86C217 92 183 92 183 86z" fill="${GO}" stroke="${GO_VIEN}" stroke-width="2"/><path d="M207 48V88C212 88 217 88 217 84V48z" fill="${GO_TOI}" fill-opacity=".5"/>`;
  const dau = k => `<ellipse cx="205" cy="16" rx="45" ry="45" fill="#3D0F24" fill-opacity=".16"/>${cuc(k, 200, 8, 45, { khau: 1 })}`;

  /* ---------- mặc đồ ----------
     bo: { mon: [{ sp, mau, cuc, viTri, dx, dy, k }], dau: loại cúc làm đầu, soVin: áo cho vào quần } */
  const dangMon = m => window.CHUNG.dangCua(m.sp, m.mau);
  const thuTu = (bo, m) => bo.soVin && m.sp.loai === 'ao' ? .5 : LOP[m.sp.loai];
  /* Chỗ đặt của một món, tính cả phần khách tự kéo và chỉnh to nhỏ.
     goc: hàm trả về phép dời gốc cho nửa trên hoặc nửa dưới, dùng khi mặc lên ảnh của khách thay vì lên ma-nơ-canh. */
  function maoMon(m, goc) {
    const eo = oEo(m.sp.loai), k = m.k || 1, tamY = eo ? 78 : 96;
    return `translate(${(m.dx || 0).toFixed(1)} ${(m.dy || 0).toFixed(1)}) ${goc ? goc(eo) : `translate(0 ${eo ? EO : 0})`}${k !== 1 ? ` translate(200 ${tamY}) scale(${k}) translate(-200 ${-tamY})` : ''}`;
  }
  function lopDo(bo) {
    const mon = bo.mon.filter(m => dangMon(m) !== 'trong').sort((a, b) => thuTu(bo, a) - thuTu(bo, b));
    const n = mon.map(m => ({ m, n: noiDung(dangMon(m), m.sp.mau[m.mau].vai, { moc: false, tach: true, cuc: m.cuc === undefined ? window.CHUNG.cucCua(m.sp) : m.cuc, viTri: m.viTri }) }));
    // áo khoác tay dài phủ ngoài thì phần tay áo bên trong thò ra hai bên được giấu đi
    const khoac = mon.find(m => m.sp.loai === 'khoac'), k = khoac && boDo(dangMon(khoac)), giau = k && [k.t, k.p].every(t => t && t[0] > 150) ? 'giau' + (++dem) : null;
    const A = giau && DANG[dangMon(khoac)], che = giau ? `<clipPath id="${giau}"><path${bo.goc ? ` transform="${bo.goc(false)}"` : ''} d="M136 40H264V330H480V760H-80V330H136z"/><path transform="${maoMon(khoac, bo.goc)}${A.anh ? ' ' + datAnh(A.anh) : ''}" d="${A.anh ? A.anh.d : vienDang(A)}"/></clipPath>` : '';
    const boc = (x, t) => t && `<g data-mon="${x.m.sp.ma}"${giau && x.m !== khoac && !oEo(x.m.sp.loai) ? ` clip-path="url(#${giau})"` : ''}><g transform="${maoMon(x.m, bo.goc)}">${t}</g></g>`;
    // tay theo món phủ ngoài cùng có tay áo, chân theo quần
    const vai = mon.filter(m => !oEo(m.sp.loai)).reverse(), doc = b => { for (const m of vai) { const t = boDo(dangMon(m))[b]; if (t) return t; } return null; };
    const quan = mon.find(m => m.sp.loai === 'quan');
    return { defs: che + n.map(x => x.n.defs).join(''), sau: n.map(x => boc(x, x.n.sau)).join(''), truoc: n.map(x => boc(x, x.n.than)).join(''), t: doc('t'), p: doc('p'), ong: quan ? boDo(dangMon(quan)).ong : null };
  }
  const ruot = (bo, L) => ({
    defs: L.defs, sau: L.sau, than: chan('t', L.ong) + chan('p', L.ong) + CO + THAN + tay('t', L.t) + tay('p', L.p), truoc: L.truoc, dau: dau(bo.dau || window.CHUNG.cucCuaBan() || 'ca-chua')
  });
  /* Cả hình, trả về chuỗi <svg> */
  function ve(bo, o = {}) {
    const r = ruot(bo, lopDo(bo));
    return `<svg viewBox="${o.khung || KHUNG}" class="nguoi" ${o.nhan ? `role="img" aria-label="${o.nhan}"` : 'aria-hidden="true"'} focusable="false"><defs>${r.defs}</defs>${o.dat === false ? '' : '<ellipse cx="204" cy="693" rx="96" ry="9" fill="#3D0F24" fill-opacity=".14"/>'}<g data-lop="sau">${r.sau}</g><g data-lop="than">${r.than}</g><g data-lop="truoc">${r.truoc}</g><g data-lop="dau">${r.dau}</g></svg>`;
  }
  /* Đổi đồ trên hình đang có: tay chân xoay tới thế mới chứ không nhảy */
  function doi(svg, bo) {
    const r = ruot(bo, lopDo(bo)), $ = s => svg.querySelector(s);
    $('defs').innerHTML = r.defs; $('[data-lop="sau"]').innerHTML = r.sau; $('[data-lop="truoc"]').innerHTML = r.truoc; $('[data-lop="dau"]').innerHTML = r.dau;
    const t = document.createElementNS('http://www.w3.org/2000/svg', 'g'); t.innerHTML = r.than;
    const moi = t.querySelectorAll('.ng-tay, .ng-chan'), cu = $('[data-lop="than"]').querySelectorAll('.ng-tay, .ng-chan');
    cu.forEach((c, i) => { const m = moi[i]; c.style.transform = m.style.transform; [...c.children].forEach((x, j) => { const y = m.children[j]; if (x.tagName === 'path' && y) x.setAttribute('d', y.getAttribute('d')); else if (x.tagName === 'g' && !x.classList.length && y) x.setAttribute('transform', y.getAttribute('transform')); }); });
  }

  window.NGUOI = { ve, doi, lopDo, maoMon, boDo, oEo, EO, KHUNG, LOP };
})();
