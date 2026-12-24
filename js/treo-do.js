/* treo-do.js: trang của chủ tiệm. Chọn ảnh, máy cắt nền, điền giá rồi treo lên.
   Phiếu đang điền dùng chung bộ vẽ với trang bán, nên sửa tới đâu thấy đúng như khách thấy tới đó.
   Ảnh được cắt và cất ngay trong trình duyệt. Chỉ khi bấm đưa lên thì ảnh mới rời khỏi máy. */
window.KHO.san(function () {
  'use strict';
  const { $, $$, an, tien, itDong, hinhMon, mauBong, dangCua, coDang, cucCua, bangCuc, doO, hienBao, linkSp } = window.CHUNG;
  const { VE, HANG, KHO, KHO_CHU, CATNEN, CAT, NGUOI, LOAI, DIP, SIZE, NEN } = window;
  const TEN = { ao: 'Áo', dam: 'Đầm', vay: 'Chân váy', quan: 'Quần', khoac: 'Áo khoác', ngu: 'Đồ ngủ' };
  const TUONG = { troi: 'Xanh trời', bo: 'Vàng bơ', hong: 'Hồng', kem: 'Kem', tim: 'Tím nhạt' };
  const kep = (v, a, b) => Math.min(b, Math.max(a, v)), cho = $('#phieu'), kho = $('#kho');

  /* P là các phiếu đang mở, ht là phiếu đang xem. Mỗi phiếu là một món, mỗi món có một hay nhiều màu (mau). */
  let P = [], ht = null, che = '', tay = null; // che: '' xem, 'chinh' dời chỗ treo, 'tay' tẩy nền
  const mauHt = () => ht && ht.mau[ht.xem];

  /* ---------- ảnh ---------- */
  const ANH = new Map(); // ảnh mới, chưa cất vào kho: mã -> Blob
  const nhanAnh = b => { const id = KHO_CHU.maNgau(10); ANH.set(id, b); KHO.URL_MAY.set(id, URL.createObjectURL(b)); return '#' + id; };
  const tam = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: true })]; };
  const thanhBlob = (c, kieu, q) => new Promise(ok => c.toBlob(ok, kieu, q));
  async function dongAnh(c, q) { const b = await thanhBlob(c, 'image/webp', q); return b && b.type === 'image/webp' ? b : thanhBlob(c, 'image/jpeg', q); } // Safari chưa ghi được WebP
  function thuNho(c, to) { const t = to / Math.max(c.width, c.height); if (t >= 1) return c; const [d, g] = tam(Math.round(c.width * t), Math.round(c.height * t)); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, d.width, d.height); return d; }
  // độ đục từng điểm phần lớn là 0 hoặc 255 kéo dài, nên cất dạng "giá trị, số lần lặp" cho nhẹ
  const goiAl = a => { const r = []; for (let i = 0; i < a.length;) { let n = 1; while (n < 65535 && a[i + n] === a[i]) n++; r.push(a[i], n); i += n; } return Uint16Array.from(r); };
  const moAl = (r, n) => { const a = new Uint8Array(n); let o = 0; for (let i = 0; i < r.length; i += 2) { a.fill(r[i], o, o + r[i + 1]); o += r[i + 1]; } return a; };
  const alCua = (px, n) => { const a = new Uint8Array(n); for (let i = 0; i < n; i++) a[i] = px[i * 4 + 3]; return a; };

  /* ---------- phiếu và màu ---------- */
  const mauMoi = () => ({ id: KHO_CHU.maNgau(6), tt: 'cho', loi: '', nhac: '', ten: 'Như ảnh', tuTen: true, nhieu: false, sac: '#CCCCCC', nen: NEN.troi, het: [], kieu: 'cat', cat: null, anh: [], vung: null, goc: [0, 0], s0: 0 });
  function phieuMoi() {
    const nho = KHO.doc('macdinh', {});
    return { id: KHO_CHU.maNgau(8), ma: '', tao: Date.now(), sua: false, xem: 0, mau: [mauMoi()], tuTen: true, tuLoai: true, tuCuc: true,
      r: { ten: '', loai: 'ao', gia: 0, dip: [], cuc: nho.cuc === false ? '' : 'ca-chua', moi: true, moTa: '', vai: '', giat: '', chiTiet: [], dai: {} } };
  }
  const tenGoi = p => { const m = p.mau[0]; return `${TEN[p.r.loai]}${m.ten === 'Như ảnh' ? ' mới' : ' ' + m.ten.toLowerCase() + (m.nhieu ? ' hoạ tiết' : '')}`; };
  /* Dạng thô như kho.js cất. Màu nào còn đang cắt thì chưa tính. */
  const xongRoi = p => p.mau.filter(m => m.tt === 'xong');
  const banGhi = p => ({ ...p.r, ma: p.ma || 'phieu-' + p.id, luc: 1, tao: p.tao, ten: p.r.ten.trim() || tenGoi(p), mau: xongRoi(p).map(m => ({ ten: m.ten, nen: m.nen, sac: m.sac, het: m.het, cat: m.kieu === 'cat' ? m.cat : null, anh: m.anh })) });
  /* Món bán dựng tạm từ phiếu, đặt vào HANG để các khung của tiệm vẽ được */
  function monTam(p) {
    const r = KHO.sach(banGhi(p)), sp = r && KHO.thanhMon(r); if (!sp) return null;
    const i = HANG.findIndex(h => h.ma === sp.ma); if (i < 0) HANG.unshift(sp); else HANG[i] = sp;
    return sp;
  }
  const rgb = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), cach = (a, b) => rgb(a).reduce((t, v, k) => t + Math.abs(v - rgb(b)[k]), 0);
  function chonNen(sac, n) { const ds = Object.keys(TUONG).map(k => NEN[k]), noi = ds.filter(c => cach(c, sac) > 150); return noi.length ? noi[n % noi.length] : ds.sort((a, b) => cach(b, sac) - cach(a, sac))[0]; }
  function chonCuc(sac, n) { const ds = Object.keys(VE.CUC).filter(k => cach(VE.CUC[k].mau, sac) > 210); return ds.length ? ds[n * 5 % ds.length] : 'ca-chua'; }
  /* Miếng vải mẫu: tìm một ô vuông nằm trọn trên vải, gần giữa thân */
  function choVai(al, w, h) {
    for (const k of [.13, .1, .07, .045]) for (const y of [.45, .55, .35, .65, .28, .75]) for (const x of [.5, .42, .58, .34, .66]) {
      const c = Math.max(6, w * k), X = w * x, Y = h * y; let duoc = true;
      for (let a = -1; a <= 1 && duoc; a += .5) for (let b = -1; b <= 1; b += .5) if (!(al[Math.round(Y + b * c) * w + Math.round(X + a * c)] > 250)) { duoc = false; break; }
      if (duoc) return [Math.round(X), Math.round(Y), Math.round(c)];
    }
    return [w >> 1, Math.round(h * .45), Math.round(w * .06)];
  }

  /* Đưa kết quả cắt vào màu m. g là kết quả của CAT.gonLai. giuCho: vừa tẩy xong, giữ nguyên chỗ treo cũ. */
  async function datCat(p, m, g, giuCho) {
    const al = alCua(g.px, g.w * g.h), [c, x] = tam(g.w, g.h);
    x.putImageData(new ImageData(new Uint8ClampedArray(g.px), g.w, g.h), 0, 0);
    let b = await thanhBlob(c, 'image/webp', .88), clip = false;
    if (!b || b.type !== 'image/webp') { // không ghi được ảnh trong suốt thì lưu ảnh đặc, lúc vẽ cắt theo đường viền
      const d = new Uint8ClampedArray(g.px); for (let i = 3; i < d.length; i += 4) d[i] = 255;
      x.putImageData(new ImageData(d, g.w, g.h), 0, 0); b = await thanhBlob(c, 'image/jpeg', .9); clip = true;
    }
    const cu = m.cat; let q;
    if (giuCho && cu) { // tẩy xong khung ảnh có thể hẹp lại: tính lại góc sao cho phần còn lại đứng yên
      const R = cu.r * Math.PI / 180, dx = g.goc[0] + g.w / 2 - m.goc[0] - cu.w / 2, dy = g.goc[1] + g.h / 2 - m.goc[1] - cu.h / 2;
      q = { x: cu.x + cu.s * (cu.w / 2 - g.w / 2 + dx * Math.cos(R) - dy * Math.sin(R)), y: cu.y + cu.s * (cu.h / 2 - g.h / 2 + dx * Math.sin(R) + dy * Math.cos(R)), s: cu.s, r: cu.r, kep: cu.kep, cuc: cu.cuc };
    } else { const t = CAT.canh(al, g.w, g.h, p.r.loai); m.s0 = t.s; q = { ...t, r: 0, cuc: [t.cuc] }; }
    m.cat = { a: nhanAnh(b), w: g.w, h: g.h, d: g.d, clip, m: choVai(al, g.w, g.h), lac: 0, ...q };
    m.goc = g.goc;
  }
  /* Cả quãng đường của một tấm ảnh: đọc, giữ ảnh gốc, cắt nền, đoán loại và màu, tìm chỗ treo */
  async function catAnh(p, m, tep, coSan) { // coSan: ảnh đã nằm trong món từ trước, chỉ đem ra cắt
    const con = () => P.includes(p) && p.mau.includes(m);
    try {
      const c = await CATNEN.doc(tep, 2400);
      if (!coSan) m.anh = [nhanAnh(await dongAnh(thuNho(c, 1500), .84)), ...m.anh];
      m.tt = 'dang'; if (!con()) return;
      veDay(); if (p === ht) veSan();
      let k = null, hong = false; try { k = await CATNEN.cat(c); } catch { hong = true; }
      if (!con()) return;
      const g = k && CAT.gonLai(k.px, k.w, k.h, k.al);
      if (g) {
        if (p.mau[0] === m && p.tuLoai) p.r.loai = g.loai;
        if (m.tuTen) { m.ten = g.mau.ten; m.nhieu = g.mau.nhieu; }
        const thu = KHO.tho().length + P.indexOf(p) + p.mau.indexOf(m); // mỗi món một tường, một cúc cho đỡ lặp
        m.sac = g.mau.ma; if (!coSan) m.nen = chonNen(m.sac, thu); if (p.mau[0] === m && p.tuCuc && p.r.cuc) p.r.cuc = chonCuc(m.sac, thu);
        await datCat(p, m, g);
        const [d, x] = tam(k.w, k.h); x.putImageData(new ImageData(k.px, k.w, k.h), 0, 0);
        m.vung = { b: await dongAnh(d, .9), w: k.w, h: k.h, al: goiAl(k.al) };
        if (g.cat) m.nhac = 'Món đồ chạm mép ảnh nên có thể bị cụt. Chụp lùi ra một chút rồi đổi ảnh thì đẹp hơn.';
      } else { m.kieu = 'nguyen'; m.chiu = true; m.nhac = hong ? 'Trình duyệt này không chạy được phần cắt nền, nên tiệm để nguyên ảnh.' : 'Không tìm ra món đồ trong ảnh, nên tiệm để nguyên ảnh. Muốn treo lên móc thì chụp lại trên nền trơn.'; }
      m.tt = 'xong'; if (!con()) return;
      if (p.tuTen) p.r.ten = tenGoi(p);
      nhoPhieu(p, true);
    } catch (e) { m.tt = 'loi'; if (coSan) { m.tt = 'xong'; m.kieu = 'nguyen'; m.nhac = 'Chưa mở lại được tấm ảnh cũ để cắt. Bấm “Đổi ảnh” rồi chọn lại tấm đó nhé.'; } else m.loi = /\.hei[cf]$/i.test(tep.name || '') ? 'Trình duyệt này không mở được ảnh HEIC của iPhone. Gửi ảnh qua Zalo rồi lưu về, hoặc chụp màn hình tấm ảnh, rồi chọn lại.' : 'Không đọc được ảnh này. Thử một ảnh JPG hoặc PNG.'; }
    veDay(); if (p === ht) { vePhieu(); $('.sp-treo', cho)?.classList.add('dua'); }
  }
  function nhanTep(ds) {
    const anh = [...ds].filter(t => /^image\//.test(t.type) || /\.(jpe?g|png|webp|hei[cf])$/i.test(t.name || ''));
    if (!anh.length) { if (ds.length) hienBao('<span class="bao-chu"><b>Đây không phải ảnh</b>Tiệm nhận ảnh JPG, PNG và WebP.</span>'); return; }
    const moi = anh.slice(0, 40).map(t => { const p = phieuMoi(); P.push(p); catAnh(p, p.mau[0], t); return p; });
    if (!ht) xem(moi[0]); else veDay();
    if (anh.length > 40) hienBao('<span class="bao-chu"><b>Nhiều quá</b>Mỗi lần tiệm nhận bốn mươi ảnh. Treo xong đợt này rồi chọn tiếp nhé.</span>');
  }

  /* Phiếu đang điền dở được nhớ lại, trang có tải lại cũng không mất. Ảnh nặng nên chỉ ghi lại khi ảnh đổi. */
  const hen = new Map();
  function nhoPhieu(p, caAnh) {
    if (caAnh) p.ghiAnh = true;
    clearTimeout(hen.get(p.id));
    hen.set(p.id, setTimeout(async () => {
      if (!P.includes(p) || !xongRoi(p).length) return;
      const mau = xongRoi(p).map(({ vung, ...m }) => m), { ghiAnh, ...q } = p; p.ghiAnh = false;
      try {
        if (ghiAnh) await KHO_CHU.phieu.luu({ id: p.id + ':anh', anh: await Promise.all(KHO_CHU.moiAnh({ mau }).filter(a => ANH.has(a.slice(1))).map(async a => { const b = ANH.get(a.slice(1)); return [a.slice(1), b.type, await b.arrayBuffer()]; })), vung: await Promise.all(xongRoi(p).filter(m => m.vung).map(async m => [m.id, { ...m.vung, t: m.vung.b.type, b: await m.vung.b.arrayBuffer() }])) });
        await KHO_CHU.phieu.luu({ id: p.id, luc: Date.now(), p: { ...q, mau } });
      } catch { /* trình duyệt không cho cất thì thôi, phiếu vẫn còn trên trang */ }
    }, 400));
  }
  const quenPhieu = p => { clearTimeout(hen.get(p.id)); return Promise.all([KHO_CHU.phieu.xoa(p.id), KHO_CHU.phieu.xoa(p.id + ':anh')]).catch(() => {}); };
  async function moLaiPhieu() {
    const ds = await KHO_CHU.phieu.doc().catch(() => []), anh = new Map(ds.filter(d => d.anh).map(d => [d.id, d]));
    for (const { id, p } of ds.filter(d => d.p).sort((a, b) => a.p.tao - b.p.tao)) {
      const a = anh.get(id + ':anh'); if (!a || !p.mau.length) { quenPhieu({ id }); continue; }
      for (const [k, t, b] of a.anh) { const bl = new Blob([b], { type: t }); ANH.set(k, bl); KHO.URL_MAY.set(k, URL.createObjectURL(bl)); }
      const v = new Map(a.vung.map(([k, x]) => [k, { ...x, b: new Blob([x.b], { type: x.t }) }]));
      P.push({ ...p, xem: 0, mau: p.mau.map(m => ({ ...m, vung: v.get(m.id) || null })) });
    }
    if (P.length && !ht) { xem(P[0], true); hienBao(`<span class="bao-chu"><b>Còn ${P.length} món điền dở</b>Tiệm giữ lại từ lần trước, bạn làm tiếp được ngay.</span>`); }
  }

  /* ---------- dây phơi trên cùng ---------- */
  const SOI = '<svg class="td-soi" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M0 2Q50 44 100 2" fill="none" stroke="#E5412D" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>';
  const KEO = `<svg class="td-keo" viewBox="0 0 100 125" preserveAspectRatio="none" aria-hidden="true" focusable="false"><rect x="5" y="4" width="90" height="117" rx="3" fill="none" stroke="#fff" stroke-width="7" vector-effect="non-scaling-stroke"/><rect class="td-net" x="5" y="4" width="90" height="117" rx="3" fill="none" stroke="#E5412D" stroke-width="3" stroke-dasharray="9 7" vector-effect="non-scaling-stroke"/></svg>
    <svg class="td-luoi-keo" viewBox="-30 -24 60 48" aria-hidden="true" focusable="false"><g fill="none" stroke="#3D0F24" stroke-width="5"><circle cx="-18" cy="-11" r="7.500"/><circle cx="-18" cy="11" r="7.500"/></g><g><path d="M-12-7L26 7L24 10L-14-2Z" fill="#8C8490"/><path d="M-12 7L26-7L24-10L-14 2Z" fill="#C9CBD6"/></g><circle r="2.600" fill="#3D0F24"/></svg>`;
  /* Lúc chưa có ảnh: một tấm ảnh chụp trên sàn gỗ, bên cạnh là chính món đó sau khi cắt nền */
  function minhHoa() {
    const vai = { nen: '#FFD55E', hoa: 'hoa', mau2: '#FFFFFF', mau3: '#E98A1D', mau4: '#8FAE4B', phu: '#FFFDF8', nut: '#FFF9EE' }, a = VE.noiDung('babydoll', vai, { moc: false, cuc: null }), b = VE.noiDung('babydoll', vai, { cuc: 'ca-chua' }), van = Array.from({ length: 6 }, (_, i) => `<path d="M0 ${i * 92}H400M${(i * 137) % 330 + 40} ${i * 92}V${i * 92 + 92}" stroke="#A8703C" stroke-width="3" fill="none"/>`).join('');
    return `${SOI}<div class="td-vd"><div class="td-tam"><svg viewBox="0 0 400 500"><defs>${a.defs}</defs><rect width="400" height="500" fill="#D9A066"/>${van}<path d="M60 0H190L70 500H0V180Z" fill="#fff" fill-opacity=".16"/><g transform="translate(26 26) rotate(-7 200 230) scale(.92)"><g transform="translate(9 11)" fill="#3D0F24" fill-opacity=".25"><path d="${VE.vienDang(VE.DANG.babydoll)}"/></g>${a.than}</g></svg></div>
      <div class="td-treo"><svg viewBox="0 0 400 ${b.cao + 14}"><defs>${b.defs}</defs><path d="${VE.vienDang(VE.DANG.babydoll)}" fill="#fff" stroke="#fff" stroke-width="15" stroke-linejoin="round"/>${b.than}</svg></div></div>`;
  }
  const trangThai = p => { const m = p.mau.find(x => x.tt !== 'xong'); return m ? { cho: 'Chờ tới lượt', dang: 'Đang cắt nền', loi: 'Ảnh hỏng' }[m.tt] : p.r.gia ? tien(p.r.gia) : 'Chưa có giá'; };
  function veDay() {
    const d = $('#day'), lam = P.length > 0; $('#tuong').classList.toggle('lam', lam); $('label[for="chon-anh"]').textContent = lam ? 'Chọn thêm ảnh' : 'Chọn ảnh';
    if (!P.length) { d.innerHTML = minhHoa(); return; }
    d.innerHTML = `${SOI}<ul>${P.map((p, i) => {
      const m = p.mau[0], sp = m.tt === 'xong' && monTam(p), goc = m.anh[0] && KHO.url(m.anh[0]);
      return `<li style="--g:${[-2.5, 1.6, -1.2, 2.4, .6][i % 5]}deg"><button type="button" data-xem-phieu="${p.id}" aria-pressed="${p === ht}"><span class="td-tam" style="--nen:${m.nen}">${sp && coDang(sp, 0) ? hinhMon(sp, 0, { nhan: false, moc: false }) : goc ? `<img src="${an(goc)}" alt="">` : ''}</span><b>${an(trangThai(p))}</b><span class="an">${an(p.r.ten || 'Món mới')}</span></button></li>`;
    }).join('')}</ul>`;
    const dang = $('[aria-pressed="true"]', d); if (dang) { const u = $('ul', d); u.scrollLeft = dang.parentNode.offsetLeft - u.clientWidth / 2 + dang.offsetWidth / 2; }
  }

  /* ---------- phiếu ---------- */
  const lua = (ten, ds, chon, kieu = 'radio') => ds.map(([k, t]) => `<label><input type="${kieu}" name="${ten}" value="${k}"${[].concat(chon).includes(k) ? ' checked' : ''}><span>${t}</span></label>`).join('');
  const dien = (ten, nhan, v, them = '') => `<label class="td-dien td-dien-${ten}" for="td-${ten}">${nhan}<input id="td-${ten}" name="${ten}" value="${an(v)}" autocomplete="off" ${them}></label>`;
  const viet = (ten, nhan, v, goiY, dong = 2) => `<label class="o-dien" for="td-${ten}">${nhan}<textarea id="td-${ten}" name="${ten}" rows="${dong}" placeholder="${goiY}">${an(v)}</textarea></label>`;
  const soChu = n => n ? tien(n).slice(0, -1) : '';
  function vePhieu() {
    const p = ht; $('#meo').hidden = !!P.length; tay = null; che = '';
    if (!p) { cho.innerHTML = ''; return; }
    const m = mauHt(), r = p.r, so = P.indexOf(p) + 1, co = r.moTa || r.vai || r.giat || r.chiTiet.length || r.dip.length;
    cho.innerHTML = `<div class="sp td-sp">
      <section class="sp-san td-san" aria-label="Món đang treo"><div class="sp-dinh">
        <svg class="sp-day" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M0 0Q50 60 100 0" fill="none" stroke="#E5412D" stroke-width="3.5" vector-effect="non-scaling-stroke"/></svg>
        <div class="sp-hinh"></div><div class="td-cc"></div></div></section>
      <form class="sp-mua td-form" novalidate>
        <p class="duong">${p.sua ? 'Sửa món đã treo' : P.length > 1 ? `Món ${so} trong ${P.length} món đang chờ` : 'Món mới'}</p>
        <fieldset class="chon chon-size td-loai"><legend>Món này là</legend><div>${lua('loai', Object.entries(TEN), r.loai)}</div></fieldset>
        ${dien('ten', 'Tên món', r.ten, `maxlength="80" placeholder="${an(tenGoi(p))}"`)}
        ${dien('gia', 'Giá bán', soChu(r.gia), 'inputmode="numeric" maxlength="13" placeholder="345.000" aria-describedby="loi-gia"')}
        <p class="loi" id="loi-gia" role="alert"></p>
        <fieldset class="chon chon-mau"><legend>Màu</legend><div>${p.mau.map((x, i) => `<label title="${an(x.ten)}"><input type="radio" name="mau" value="${i}"${i === p.xem ? ' checked' : ''}><span class="an">${an(x.ten)}</span><span data-vai="${i}"></span></label>`).join('')}<label class="td-cong"><input type="file" data-chon="mau" accept="image/jpeg,image/png,image/webp"><span>Thêm màu khác</span></label></div>
          <div class="td-mau">${dien('tenMau', 'Tên màu này', m.ten, 'maxlength="40"')}${p.mau.length > 1 ? '<button class="nut-chu" type="button" data-bo-mau>Bỏ màu này</button>' : ''}</div></fieldset>
        <fieldset class="chon chon-size td-size"><legend>Size đang có <span data-het></span></legend><div>${lua('size', SIZE.map(z => [z.s, z.s]), SIZE.map(z => z.s).filter(s => !m.het.includes(s)), 'checkbox')}</div></fieldset>
        <fieldset class="chon td-nen"><legend>Màu tường phía sau</legend><div>${Object.entries(TUONG).map(([k, t]) => `<label title="${t}"><input type="radio" name="nen" value="${NEN[k]}"${NEN[k] === m.nen ? ' checked' : ''}><span class="an">${t}</span><i style="background:${NEN[k]}"></i></label>`).join('')}</div><p class="td-nhac">Ở cửa hàng, hai ô cạnh nhau trùng màu thì tiệm tự đổi một ô.</p></fieldset>
        <div class="td-cuc"><label class="gat"><input type="checkbox" name="coCuc"${r.cuc ? ' checked' : ''}><span>Khâu thêm chiếc cúc đi lạc</span></label><div id="bang-cuc"${r.cuc ? '' : ' hidden'}></div></div>
        <fieldset class="chon td-anh"><legend>Ảnh xem thêm ở trang bán</legend><div data-anh-kem></div></fieldset>
        <details class="td-them"${co ? ' open' : ''}><summary>Viết thêm về món này (không bắt buộc)</summary>
          <fieldset class="chon chon-size"><legend>Mặc đi đâu</legend><div>${lua('dip', Object.entries(DIP), r.dip, 'checkbox')}</div></fieldset>
          ${viet('moTa', 'Vài lời giới thiệu', r.moTa, 'Ví dụ: váy nhẹ, xoay một vòng là bay')}
          ${viet('vai', 'Chất vải', r.vai, 'Ví dụ: cotton 100%, dày vừa', 1)}
          ${viet('giat', 'Cách giặt', r.giat, 'Ví dụ: giặt máy chế độ nhẹ, là mặt trái', 1)}
          ${viet('chiTiet', 'Có gì hay, mỗi dòng một ý', r.chiTiet.join('\n'), 'Có hai túi sườn', 3)}
        </details>
        <div class="sp-chot"><button class="nut" type="submit">${p.sua ? 'Lưu chỗ vừa sửa' : 'Treo lên tiệm'}</button><button class="nut-chu" type="button" data-bo>${p.sua ? 'Thôi, giữ như cũ' : 'Bỏ món này'}</button></div>
        <p class="loi" data-loi-luu role="alert"></p>
      </form></div>
      <section class="td-cho" aria-labelledby="td-cho-ten"><div class="khung"><h2 id="td-cho-ten">Khách sẽ thấy món này ở đây</h2><div class="td-cho-luoi" inert></div></div></section>`;
    bangCuc($('#bang-cuc', cho), { ten: 'cuc', tieuDe: 'Khâu chiếc nào?', chon: r.cuc || 'ca-chua', khiDoi(k) { r.cuc = k; p.tuCuc = false; doi(); } });
    veSan(); veNho(); veCho();
  }
  /* Những mẩu nhỏ trong phiếu phụ thuộc vào ảnh: miếng vải mẫu, ảnh kèm, dòng nhắc size */
  function veNho() {
    const p = ht, m = mauHt(), sp = monTam(p), xong = xongRoi(p);
    $$('[data-vai]', cho).forEach((o, i) => { const j = xong.indexOf(p.mau[i]); o.innerHTML = VE.mauVai(sp && j >= 0 ? sp.mau[j].vai : { nen: '#fff' }, 44); });
    $('[data-het]', cho).textContent = m.het.length === SIZE.length ? 'Hết sạch size, khách xem được nhưng chưa mua được' : m.het.length ? `Hết ${m.het.join(', ')}` : '';
    $('[data-anh-kem]', cho).innerHTML = m.anh.map((a, i) => `<span class="td-kem"><img src="${an(KHO.url(a))}" alt="Ảnh ${i + 1}">${m.kieu === 'nguyen' && m.anh.length < 2 ? '' : `<button type="button" data-bo-anh="${i}" aria-label="Bỏ ảnh ${i + 1}">${NHAN}</button>`}</span>`).join('') + (m.anh.length < 8 && m.tt === 'xong' ? '<label class="td-cong"><input type="file" data-chon="anh" accept="image/jpeg,image/png,image/webp" multiple><span>Thêm ảnh</span></label>' : '');
  }
  const NHAN = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5L15 15M15 5L5 15" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>';

  /* ---------- bức tường bên trái ---------- */
  function veSan() {
    const p = ht, m = mauHt(), san = $('.td-san', cho), hinh = $('.sp-hinh', san), cc = $('.td-cc', san);
    san.style.setProperty('--nen', m.nen); san.className = 'sp-san td-san ' + (che ? 'td-' + che : '');
    if (m.tt !== 'xong') {
      hinh.innerHTML = m.tt === 'loi' ? '' : `<div class="sp-ghim td-dang">${m.anh[0] ? `<img src="${an(KHO.url(m.anh[0]))}" alt="Ảnh vừa chọn">` : '<i></i>'}${KEO}</div>`;
      cc.innerHTML = m.tt === 'loi' ? `<p class="td-bao" role="alert">${an(m.loi)}</p><div class="td-hang">${nutAnh('doi', 'Chọn ảnh khác')}</div>` : `<p class="td-bao" role="status">${m.tt === 'dang' ? 'Đang cắt nền, chừng vài giây. Bạn điền giá trước cũng được.' : 'Đang mở ảnh.'}</p>`;
      return;
    }
    if (che === 'tay') { veTay(); return; }
    const sp = monTam(p), i = xongRoi(p).indexOf(m), treo = coDang(sp, i);
    if (treo) {
      const D = VE.DANG[dangCua(sp, i)], h = D.hop; san.style.setProperty('--cao', (h[3] * 400 / h[2]).toFixed(1));
      hinh.innerHTML = `<div class="sp-treo">${VE.bong(dangCua(sp, i), mauBong(m.nen))}${hinhMon(sp, i, { cuc: p.r.cuc || null, chamDuoc: true, ve: true })}</div>`;
    } else hinh.innerHTML = `<div class="sp-ghim"><img src="${an(KHO.url(m.anh[0]))}" alt="${an(p.r.ten)}"></div>`;
    if (che === 'chinh') {
      cc.innerHTML = `<p class="td-bao">Kéo món đồ tới chỗ vừa ý. Trên bàn phím thì dùng phím mũi tên.</p>
        <div class="td-hang"><span class="td-keo-thanh"><label for="td-to">To nhỏ</label><input id="td-to" type="range" min="60" max="160" step="1" value="${Math.round(m.cat.s / (m.s0 || m.cat.s) * 100)}"></span><span class="td-keo-thanh"><label for="td-xoay">Xoay</label><input id="td-xoay" type="range" min="-30" max="30" step=".5" value="${m.cat.r}"></span></div>
        <div class="td-hang"><button class="nut nut-nho" type="button" data-che="">Xong</button><button class="nut-chu" type="button" data-ve-cu>Để tiệm tự canh</button></div>`;
      const s = $('.sp-treo .mon', hinh); s.setAttribute('tabindex', '0'); s.setAttribute('aria-label', 'Món đồ, dùng phím mũi tên để dời'); s.focus({ preventScroll: true });
      return;
    }
    cc.innerHTML = `${m.nhac ? `<p class="td-bao">${an(m.nhac)}</p>` : treo && p.r.cuc ? '<p class="td-bao">Chạm vào đâu trên món đồ, chiếc cúc dời tới đó.</p>' : ''}
      <div class="td-hang">${treo ? '<button class="nut nut-nho" type="button" data-che="chinh">Chỉnh chỗ treo</button><button class="nut nut-nho" type="button" data-che="tay">Tẩy chỗ thừa</button>' : ''}${nutAnh('doi', 'Đổi ảnh')}</div>
      <fieldset class="td-kieu"><legend class="an">Cách bày</legend><label><input type="radio" name="kieu" value="cat"${m.kieu === 'cat' ? ' checked' : ''}${m.chiu ? ' disabled' : ''}><span>Cắt nền, treo móc</span></label><label><input type="radio" name="kieu" value="nguyen"${m.kieu === 'nguyen' ? ' checked' : ''}><span>Để nguyên ảnh</span></label></fieldset>
      <p class="td-bao">${treo ? 'Ảnh có người mặc thì để nguyên sẽ đẹp hơn.' : 'Để nguyên ảnh thì món này không vào chỗ ướm thử được.'}</p>`;
  }
  const nutAnh = (viec, chu) => `<label class="nut nut-nho td-chon"><input type="file" data-chon="${viec}" accept="image/jpeg,image/png,image/webp"><span>${chu}</span></label>`;

  /* ---------- các khung khách sẽ thấy ---------- */
  let henCho;
  const veCho = () => { clearTimeout(henCho); henCho = setTimeout(() => {
    const l = $('.td-cho-luoi', cho), p = ht; if (!l || !p) return;
    const sp = monTam(p), m = mauHt(), i = Math.max(0, xongRoi(p).indexOf(m)); $('.td-cho', cho).hidden = !sp; if (!sp) return;
    l.innerHTML = `<figure class="td-khung"><figcaption>Cửa hàng</figcaption><div class="td-o"></div></figure>
      <figure class="td-khung"><figcaption>Giỏ hàng</figcaption><div class="td-gio"><ul class="hoa-don-ds"><li><span class="hoa-don-hinh" style="--nen:${m.nen}">${hinhMon(sp, i, { cuc: p.r.cuc || null, nhan: false, moc: false })}</span><span><b>${an(sp.ten)}</b>${an(sp.mau[i].ten)}, size M</span><span>${tien(sp.gia)}</span></li></ul><p>Tổng <b>${tien(sp.gia)}</b></p></div></figure>
      <figure class="td-khung"><figcaption>Ướm thử</figcaption><div class="td-nguoi">${coDang(sp, i) ? NGUOI.ve({ mon: [{ sp, mau: i, cuc: p.r.cuc || null }], dau: p.r.cuc || 'ca-chua' }) : '<p>Ảnh để nguyên thì chưa ướm lên người được. Chọn “Cắt nền, treo móc” để có mặt ở đây.</p>'}</div></figure>`;
    doO($('.td-o', l), [sp], { mau: i });
    if (!sp.gia) $$('*', l).forEach(e => { if (!e.children.length && e.textContent === '0đ') e.textContent = 'Chưa có giá'; });
  }, 60); };
  /* Có gì đó đổi: vẽ lại hình, các khung, rồi nhớ phiếu */
  function doi(caAnh) { veSan(); veNho(); veCho(); veDay(); nhoPhieu(ht, caAnh); }
  function xem(p, giu) { ht = p; vePhieu(); veDay(); if (p && !giu) $('#tuong').scrollIntoView({ behavior: itDong.matches ? 'auto' : 'smooth', block: 'start' }); }

  /* ---------- điền phiếu ---------- */
  const docGia = s => { const n = +String(s).replace(/\D/g, ''); return n > 0 && n < 1000 ? n * 1000 : n; }; // gõ 345 là 345.000đ
  cho.addEventListener('input', e => {
    const t = e.target, p = ht, m = mauHt(); if (!p) return;
    if (t.name === 'ten') { p.r.ten = t.value; p.tuTen = false; veCho(); nhoPhieu(p); }
    if (t.name === 'gia') { p.r.gia = docGia(t.value); if (p.r.gia) $('#loi-gia').textContent = ''; veCho(); veDay(); nhoPhieu(p); }
    if (t.name === 'tenMau') { m.ten = t.value.trim() || 'Như ảnh'; m.tuTen = false; if (p.tuTen && p.xem === 0) { p.r.ten = tenGoi(p); $('#td-ten').value = p.r.ten; } veCho(); nhoPhieu(p); }
    if (['moTa', 'vai', 'giat'].includes(t.name)) { p.r[t.name] = t.value; nhoPhieu(p); }
    if (t.name === 'chiTiet') { p.r.chiTiet = t.value.split('\n').map(s => s.trim()).filter(Boolean); nhoPhieu(p); }
    if (t.id === 'td-to') chinhTo(+t.value / 100);
    if (t.id === 'td-xoay') chinhXoay(+t.value);
  });
  cho.addEventListener('focusout', e => { if (e.target.name === 'gia') e.target.value = soChu(docGia(e.target.value)); });
  cho.addEventListener('change', async e => {
    const t = e.target, p = ht, m = mauHt(); if (!p) return;
    if (t.dataset.chon) { const ds = [...t.files]; t.value = ''; if (ds.length) nhanThem(t.dataset.chon, ds); return; }
    if (t.name === 'loai') {
      p.r.loai = t.value; p.tuLoai = false; if (p.tuTen) { p.r.ten = tenGoi(p); $('#td-ten').value = p.r.ten; }
      for (const x of p.mau) if (x.cat) { const v = await ruot(x), g = CAT.canh(v.al, x.cat.w, x.cat.h, p.r.loai); Object.assign(x.cat, g, { r: 0, cuc: [g.cuc] }); x.s0 = g.s; }
      doi();
    }
    if (t.name === 'mau') { p.xem = +t.value; vePhieu(); $(`input[name="mau"][value="${p.xem}"]`, cho).focus(); }
    if (t.name === 'size') { m.het = SIZE.map(z => z.s).filter(s => !$(`input[name="size"][value="${s}"]`, cho).checked); doi(); }
    if (t.name === 'nen') { m.nen = t.value; doi(); }
    if (t.name === 'kieu' && t.value === 'cat' && !m.cat) { // món treo nguyên ảnh từ trước, giờ mới đem cắt
      const a = m.anh[0]; m.kieu = 'cat'; m.nhac = ''; m.tt = 'dang'; veDay(); vePhieu();
      catAnh(p, m, ANH.get(a.slice(1)) || await KHO_CHU.layAnh(a).catch(() => null), true); return;
    }
    if (t.name === 'kieu') { m.kieu = t.value; m.nhac = ''; doi(); $(`input[name="kieu"][value="${m.kieu}"]`, cho).focus(); }
    if (t.name === 'dip') { p.r.dip = $$('input[name="dip"]:checked', cho).map(o => o.value); nhoPhieu(p); }
    if (t.name === 'coCuc') { p.r.cuc = t.checked ? $('input[name="cuc"]:checked', cho).value : ''; p.tuCuc = false; $('#bang-cuc', cho).hidden = !t.checked; KHO.ghi('macdinh', { cuc: t.checked }); doi(); }
    if (t.id === 'td-to' || t.id === 'td-xoay') doiCho();
  });
  async function nhanThem(viec, ds) {
    const p = ht, m = mauHt();
    if (viec === 'mau') { if (p.mau.length >= 8) return; const x = { ...mauMoi(), het: m.het.slice() }; p.mau.push(x); p.xem = p.mau.length - 1; catAnh(p, x, ds[0]); vePhieu(); return; }
    if (viec === 'doi') { const x = { ...mauMoi(), id: m.id, het: m.het, ...(m.tuTen ? {} : { ten: m.ten, tuTen: false }) }; p.mau[p.xem] = x; catAnh(p, x, ds[0]); vePhieu(); return; }
    for (const t of ds.slice(0, 8 - m.anh.length)) { try { m.anh.push(nhanAnh(await dongAnh(await CATNEN.doc(t, 1500), .84))); } catch { hienBao('<span class="bao-chu"><b>Có ảnh không đọc được</b>Thử một ảnh JPG hoặc PNG.</span>'); } }
    if (p === ht) veNho(); nhoPhieu(p, true);
  }
  cho.addEventListener('click', e => {
    const p = ht, m = mauHt(), b = e.target.closest('button'); if (!p) return;
    if (!b) {
      const svg = e.target.closest('.td-san .sp-treo .mon'); if (!svg || che || !p.r.cuc || m.kieu !== 'cat' || vuaKeo) return;
      const q = diem(svg, e); m.cat.cuc = [[kep(q[0], 0, 400), kep(q[1], 20, 700)]]; doi(); if (!itDong.matches) $('.sp-treo .lo-cuc', cho)?.classList.add('vua-khau'); return;
    }
    if ('che' in b.dataset) { if (b.dataset.che === 'tay') moTay(); else { che = b.dataset.che; veSan(); if (!che) $('[data-che="chinh"]', cho)?.focus(); } }
    if ('veCu' in b.dataset) ruot(m).then(v => { const g = CAT.canh(v.al, m.cat.w, m.cat.h, p.r.loai); Object.assign(m.cat, g, { r: 0, cuc: [g.cuc] }); m.s0 = g.s; doi(); });
    if ('boMau' in b.dataset) { p.mau.splice(p.xem, 1); p.xem = 0; if (p.tuTen) p.r.ten = tenGoi(p); vePhieu(); veDay(); nhoPhieu(p, true); }
    if ('boAnh' in b.dataset) { m.anh.splice(+b.dataset.boAnh, 1); doi(true); }
    if ('bo' in b.dataset) boPhieu(p);
    if (b.dataset.tay) nutTay(b.dataset.tay);
  });
  function boPhieu(p) {
    const i = P.indexOf(p); P.splice(i, 1); quenPhieu(p); KHO.ghep();
    xem(P[i] || P[i - 1] || null, true); veKho(); if (!ht) $('#chon-anh').focus({ preventScroll: true });
  }

  /* ---------- dời chỗ treo ---------- */
  const diem = (svg, e) => { const r = svg.getBoundingClientRect(), v = svg.viewBox.baseVal, t = v.width / r.width; return [v.x + (e.clientX - r.left) * t, v.y + (e.clientY - r.top) * t, t]; };
  /* Chỉ đổi thuộc tính của nhóm đang có chứ không vẽ lại, nên kéo không bị nháy */
  function nhich(m) { const t = VE.datAnh(m.cat); $$('.td-san [data-anh]', cho).forEach(g => g.setAttribute('transform', t)); const c = $('.td-san .lo-cuc', cho), g = m.cuc0; if (c && g) c.style.transform = `translate(${m.cat.cuc[0][0] - g[0]}px, ${m.cat.cuc[0][1] - g[1]}px)`; }
  function chinhTo(k) { const m = mauHt(), c = m.cat, moi = (m.s0 || (m.s0 = c.s)) * k, t = moi / c.s, Y = c.kep ? 78 : 96; m.cuc0 = m.cuc0 || c.cuc[0]; Object.assign(c, { x: 200 + (c.x - 200) * t, y: Y + (c.y - Y) * t, s: moi, cuc: c.cuc.map(([x, y]) => [200 + (x - 200) * t, Y + (y - Y) * t]) }); nhich(m); }
  function chinhXoay(r) { const m = mauHt(), c = m.cat, d = (r - c.r) * Math.PI / 180, X = c.x + c.w * c.s / 2, Y = c.y + c.h * c.s / 2; m.cuc0 = m.cuc0 || c.cuc[0]; c.r = r; c.cuc = c.cuc.map(([x, y]) => [X + (x - X) * Math.cos(d) - (y - Y) * Math.sin(d), Y + (x - X) * Math.sin(d) + (y - Y) * Math.cos(d)]); nhich(m); }
  function doi2(dx, dy) { const m = mauHt(), c = m.cat; m.cuc0 = m.cuc0 || c.cuc[0]; c.x += dx; c.y += dy; c.cuc = c.cuc.map(([x, y]) => [x + dx, y + dy]); nhich(m); }
  function doiCho() { const m = mauHt(), f = document.activeElement && document.activeElement.id; delete m.cuc0; for (const k of ['x', 'y', 's']) m.cat[k] = +m.cat[k].toFixed(k === 's' ? 4 : 1); m.cat.cuc = m.cat.cuc.map(q => q.map(v => +v.toFixed(1))); doi(); if (f) document.getElementById(f)?.focus({ preventScroll: true }); }
  let keo = null, vuaKeo = false;
  cho.addEventListener('pointerdown', e => {
    vuaKeo = false; const svg = e.target.closest('.td-san .sp-treo .mon'); if (!svg || e.button) return;
    const cuc = !che && e.target.closest('.lo-cuc'); if (che !== 'chinh' && !cuc) return;
    e.preventDefault(); svg.focus({ preventScroll: true }); svg.setPointerCapture(e.pointerId); keo = { q: diem(svg, e), svg, cuc, di: 0 };
  });
  cho.addEventListener('pointermove', e => {
    if (tay && tay.ve) { veNetTay(e); return; } if (tay) diChuyenCo(e);
    if (!keo) return; const q = diem(keo.svg, e), dx = q[0] - keo.q[0], dy = q[1] - keo.q[1], m = mauHt(); keo.q = q; keo.di += Math.abs(dx) + Math.abs(dy);
    if (keo.cuc) { m.cuc0 = m.cuc0 || m.cat.cuc[0]; m.cat.cuc = m.cat.cuc.map(([x, y]) => [kep(x + dx, 0, 400), kep(y + dy, 20, 700)]); nhich(m); } else doi2(dx, dy);
  });
  const nha = () => { if (tay && tay.ve) { tay.ve = null; return; } if (!keo) return; vuaKeo = keo.di > 2; keo = null; if (vuaKeo) { doiCho(); setTimeout(() => { vuaKeo = false; }, 50); } };
  cho.addEventListener('pointerup', nha); cho.addEventListener('pointercancel', nha);
  cho.addEventListener('keydown', e => {
    if (e.target.name && e.key === 'Enter' && e.target.tagName === 'INPUT' && e.target.type !== 'submit') { if (e.target.name !== 'gia') e.preventDefault(); }
    if (che !== 'chinh' || !e.target.closest('.sp-treo')) return;
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!d) return;
    e.preventDefault(); const b = e.shiftKey ? 10 : 2; doi2(d[0] * b, d[1] * b); clearTimeout(henCho); henCho = setTimeout(() => { doiCho(); $('.sp-treo .mon', cho)?.focus({ preventScroll: true }); }, 500);
  });

  /* ---------- tẩy chỗ thừa, vẽ lại chỗ thiếu ---------- */
  /* Điểm ảnh của một màu đã cắt. Còn giữ vùng ảnh gốc thì vẽ lại được chỗ thiếu, món mở ra sửa sau này thì chỉ tẩy thêm được. */
  async function ruot(m, caVung) {
    const doc = async (b, w, h) => { const a = new Image(), u = URL.createObjectURL(b); a.src = u; await a.decode(); const [, g] = tam(w, h); g.drawImage(a, 0, 0, w, h); URL.revokeObjectURL(u); return [g.getImageData(0, 0, w, h).data, g]; };
    if (caVung && m.vung) { const { b, w, h, al } = m.vung; return { px: (await doc(b, w, h))[0], al: moAl(al, w * h), w, h, daGoc: true }; }
    const { a, w, h, d, clip } = m.cat, [px] = await doc(ANH.get(a.slice(1)) || await KHO_CHU.layAnh(a), w, h); let al;
    if (clip) { const [, g] = tam(w, h); g.fill(new Path2D(d), 'evenodd'); al = alCua(g.getImageData(0, 0, w, h).data, w * h); } else al = alCua(px, w * h);
    return { px, al, w, h, daGoc: false };
  }
  async function moTay() {
    const m = mauHt(), v = await ruot(m, true).catch(() => null); if (!v) { hienBao('<span class="bao-chu"><b>Không mở được ảnh này</b>Chọn “Đổi ảnh” rồi thử lại.</span>'); return; }
    tay = { ...v, m, co: 34, viec: 'tay', lich: [], ve: null }; che = 'tay'; veSan();
  }
  function toMau(x0, y0, x1, y1) { // chỗ đã bỏ thì hiện mờ như giấy can
    const { px, al, w, ra } = tay;
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const i = y * w + x, k = i * 4, a = al[i] / 255, o = tay.daGoc ? .22 : 0; for (let c = 0; c < 3; c++) ra.data[k + c] = px[k + c] * a + (px[k + c] * o + [246, 240, 252][c] * (1 - o)) * (1 - a); ra.data[k + 3] = 255; }
    tay.g.putImageData(ra, 0, 0, x0, y0, x1 - x0, y1 - y0);
  }
  function veTay() {
    const hinh = $('.sp-hinh', cho), cc = $('.td-cc', cho);
    hinh.innerHTML = `<div class="td-ban"><canvas width="${tay.w}" height="${tay.h}" aria-label="Ảnh để tẩy, dùng chuột hoặc ngón tay"></canvas><i class="td-co" hidden></i></div>`;
    tay.cv = $('canvas', hinh); tay.g = tay.cv.getContext('2d'); tay.ra = tay.g.createImageData(tay.w, tay.h); toMau(0, 0, tay.w, tay.h);
    cc.innerHTML = `<p class="td-bao">${tay.daGoc ? 'Tô lên chỗ thừa để tẩy. Lỡ tay hoặc máy cắt thiếu thì chọn “Vẽ lại”.' : 'Tô lên chỗ thừa để tẩy.'}</p>
      <div class="td-hang">${tay.daGoc ? `<fieldset class="td-kieu"><legend class="an">Dụng cụ</legend><label><input type="radio" name="dungCu" value="tay" checked><span>Tẩy</span></label><label><input type="radio" name="dungCu" value="ve"><span>Vẽ lại</span></label></fieldset>` : ''}<span class="td-keo-thanh"><label for="td-co">Cỡ cọ</label><input id="td-co" type="range" min="8" max="90" value="${tay.co}"></span></div>
      <div class="td-hang"><button class="nut nut-nho" type="button" data-tay="xong">Xong</button><button class="nut-chu" type="button" data-tay="lui" disabled>Hoàn tác</button><button class="nut-chu" type="button" data-tay="thoi">Thôi</button></div>`;
    $('#td-co').addEventListener('input', e => { tay.co = +e.target.value; });
    $$('input[name="dungCu"]', cc).forEach(o => o.addEventListener('change', () => { tay.viec = o.value; }));
    tay.cv.addEventListener('pointerdown', e => { if (e.button) return; e.preventDefault(); tay.cv.setPointerCapture(e.pointerId); tay.lich.push(goiAl(tay.al)); if (tay.lich.length > 12) tay.lich.shift(); $('[data-tay="lui"]', cho).disabled = false; tay.ve = choCo(e); veNetTay(e); });
    tay.cv.addEventListener('pointerleave', () => { $('.td-co', cho).hidden = true; });
  }
  const choCo = e => { const r = tay.cv.getBoundingClientRect(), t = tay.w / r.width; return [(e.clientX - r.left) * t, (e.clientY - r.top) * t, t]; };
  function diChuyenCo(e) { const c = $('.td-co', cho); if (!c) return; if (e.target !== tay.cv) { c.hidden = true; return; } const r = tay.cv.getBoundingClientRect(); c.hidden = false; c.style.cssText = `width:${tay.co}px;height:${tay.co}px;left:${e.clientX - r.left + tay.cv.offsetLeft}px;top:${e.clientY - r.top + tay.cv.offsetTop}px`; }
  function veNetTay(e) {
    const { al, w, h, viec } = tay, [x1, y1, t] = choCo(e), [x0, y0] = tay.ve, R = tay.co * t / 2, dai = Math.hypot(x1 - x0, y1 - y0) || 1; diChuyenCo(e);
    const a = Math.max(0, Math.floor(Math.min(x0, x1) - R - 2)), b = Math.max(0, Math.floor(Math.min(y0, y1) - R - 2)), c = Math.min(w, Math.ceil(Math.max(x0, x1) + R + 2)), d = Math.min(h, Math.ceil(Math.max(y0, y1) + R + 2));
    for (let y = b; y < d; y++) for (let x = a; x < c; x++) { // khoảng cách tới đoạn vừa đi, mép cọ hơi mềm
      const k = kep(((x - x0) * (x1 - x0) + (y - y0) * (y1 - y0)) / dai / dai, 0, 1), q = Math.hypot(x - x0 - k * (x1 - x0), y - y0 - k * (y1 - y0)), v = kep(R - q + 1, 0, 1) * 255, i = y * w + x;
      if (v) al[i] = viec === 'tay' ? Math.min(al[i], 255 - v) : Math.max(al[i], v);
    }
    if (c > a && d > b) toMau(a, b, c, d); tay.ve = [x1, y1];
  }
  async function nutTay(n) {
    const t = tay;
    if (n === 'lui') { const l = t.lich.pop(); if (l) { t.al = moAl(l, t.w * t.h); toMau(0, 0, t.w, t.h); } $('[data-tay="lui"]', cho).disabled = !t.lich.length; return; }
    if (n === 'xong' && t.lich.length) {
      const g = CAT.gonLai(t.px, t.w, t.h, t.al); if (!g) { hienBao('<span class="bao-chu"><b>Tẩy gần hết món đồ rồi</b>Bấm Hoàn tác để lấy lại.</span>'); return; }
      if (!t.daGoc) t.m.goc = [0, 0];
      await datCat(ht, t.m, g, true); if (t.daGoc) t.m.vung.al = goiAl(t.al); t.m.nhac = '';
    }
    const doiAnh = n === 'xong' && t.lich.length > 0; tay = null; che = ''; doi(doiAnh); $('[data-che="tay"]', cho)?.focus();
  }

  /* ---------- treo lên ---------- */
  cho.addEventListener('submit', async e => {
    e.preventDefault(); const p = ht, loi = $('[data-loi-luu]', cho), nut = $('button[type="submit"]', cho); loi.textContent = '';
    if (tay) await nutTay('xong');
    if (p.mau.some(m => m.tt === 'cho' || m.tt === 'dang')) { loi.textContent = 'Đợi máy cắt nền xong một chút nhé.'; return; }
    if (!xongRoi(p).length) { loi.textContent = 'Món này chưa có ảnh nào dùng được. Chọn ảnh khác ở khung bên trái.'; return; }
    if (!p.r.gia) { $('#loi-gia').textContent = 'Điền giá bán để khách bỏ được vào giỏ.'; $('#td-gia').focus(); return; }
    nut.disabled = true; nut.textContent = 'Đang treo';
    const r = banGhi(p); r.ma = p.ma || `${window.CHUNG.khongDau(r.ten).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'mon'}-${KHO_CHU.maNgau(4)}`;
    const anh = new Map(KHO_CHU.moiAnh(r).filter(a => a[0] === '#' && ANH.has(a.slice(1))).map(a => [a.slice(1), ANH.get(a.slice(1))]));
    try { await KHO_CHU.luu(r, anh); }
    catch (x) { nut.disabled = false; nut.textContent = 'Thử lại'; loi.textContent = x.message; return; }
    anh.forEach((_, k) => ANH.delete(k)); const i = P.indexOf(p); P.splice(i, 1); await quenPhieu(p);
    const sp = HANG.find(h => h.ma === r.ma), con = P[i] || P[0] || null;
    xem(con); veKho(); if (!con) kho.scrollIntoView({ behavior: itDong.matches ? 'auto' : 'smooth' });
    hienBao(`<span class="bao-hinh" style="background:${sp.mau[0].nen}">${hinhMon(sp, 0, { moc: false, nhan: false })}</span><span class="bao-chu"><b>${p.sua ? 'Đã lưu' : 'Đã treo lên tiệm'}</b>${an(sp.ten)}</span><a class="nut nut-nho" href="${coDang(sp, 0) ? `uom-thu.html?mac=${sp.ma}.0` : linkSp(sp.ma, 0)}">${coDang(sp, 0) ? 'Ướm thử' : 'Xem trang bán'}</a>`, 7000);
    if (KHO.XEM_THU) catChung();
  });

  /* ---------- đồ đã treo ---------- */
  const tinhTrang = r => !r.nhap ? ['Khách đã thấy', 'ro'] : KHO.XEM_THU ? ['Đang ở máy này', ''] : KHO_CHU.dangCho(r) ? ['Đang chờ trang dựng lại', ''] : ['Khách chưa thấy', ''];
  function veKho() {
    const ds = KHO.tho(), mo = P.map(p => p.ma);
    kho.innerHTML = `<div class="khung luoi-dau"><h2 id="tieu-de-kho">Đồ đã treo</h2><label class="gat"><input type="checkbox" id="bay-mau"${KHO.anMau() ? '' : ' checked'}><span>Bày kèm ${window.HANG_MAU.length} món vẽ mẫu</span></label></div>
      ${ds.length ? `<ul class="td-ds">${ds.map(r => { const sp = KHO.thanhMon(r), [t, k] = tinhTrang(r); return `<li style="--nen:${r.mau[0].nen}" data-ma="${r.ma}">${window.CHUNG.DAY}<a class="td-ds-hinh" href="${linkSp(r.ma, 0)}" tabindex="-1" aria-hidden="true">${sp ? hinhMon(sp, 0, { nhan: false }) : ''}</a><div><h3><a href="${linkSp(r.ma, 0)}">${an(r.ten)}</a></h3><p>${tien(r.gia)}</p><p class="td-tt ${k}">${t}</p><p class="td-lam">${mo.includes(r.ma) ? 'Đang sửa ở trên' : '<button class="nut-chu" type="button" data-sua>Sửa</button><button class="nut-chu" type="button" data-xoa>Xoá</button>'}</p></div></li>`; }).join('')}</ul>`
        : '<div class="khung td-chua"><p>Chưa có món nào của bạn ở đây. Chọn vài tấm ảnh ở trên là có.</p></div>'}
      <div class="khung" id="dua"></div>`;
    veDua();
  }
  kho.addEventListener('change', e => { if (e.target.id !== 'bay-mau') return; KHO_CHU.catMau(!e.target.checked); veKho(); $('#bay-mau').focus(); if (KHO.XEM_THU) catChung(); });
  kho.addEventListener('click', async e => {
    const b = e.target.closest('button'), li = e.target.closest('[data-ma]'); if (!b || !li) return; const ma = li.dataset.ma;
    if ('sua' in b.dataset) moSua(ma);
    if ('xoa' in b.dataset) { b.parentNode.innerHTML = '<button class="nut-chu td-chac" type="button" data-xoa-that>Xoá hẳn</button><button class="nut-chu" type="button" data-thoi>Giữ lại</button>'; $('[data-thoi]', li).focus(); }
    if ('thoi' in b.dataset) { veKho(); $(`[data-ma="${ma}"] [data-xoa]`, kho)?.focus(); }
    if ('xoaThat' in b.dataset) { try { await KHO_CHU.xoa(ma); } catch (x) { hienBao(`<span class="bao-chu"><b>Chưa xoá được</b>${an(x.message)}</span>`); } veKho(); $('#bay-mau').focus({ preventScroll: true }); if (KHO.XEM_THU) catChung(); }
  });
  function moSua(ma) {
    const { nhap, xoa, luc, mau, ma: _, tao, ...r } = KHO.tho().find(x => x.ma === ma);
    const p = { id: KHO_CHU.maNgau(8), ma, tao, sua: true, xem: 0, tuTen: false, tuLoai: false, tuCuc: false, r, mau: mau.map(m => ({ ...mauMoi(), ...m, cat: m.cat && { ...m.cat }, anh: m.anh.slice(), tt: 'xong', tuTen: false, kieu: m.cat ? 'cat' : 'nguyen', s0: m.cat ? m.cat.s : 0 })) };
    P.unshift(p); xem(p); veKho();
  }

  /* ---------- đưa cho khách xem ---------- */
  let dangLam = '', loiDua = '', xongDua = '';
  async function catChung() { // bản xem thử: tự cất, không phải bấm gì
    dangLam = 'Đang cất vào kho chung'; loiDua = ''; veDua();
    try { await KHO_CHU.dongBo(); } catch (x) { loiDua = x.ma === 'khong-quyen' ? x.message : `Chưa cất được vào kho chung, món vẫn còn trong trình duyệt này. ${x.message || ''}`; }
    dangLam = ''; veKho();
  }
  const khoaCu = () => { try { return sessionStorage.getItem('tc_khoa') || localStorage.getItem('tc_khoa') || ''; } catch { return ''; } };
  function giuKhoa(k, lau) { try { sessionStorage.setItem('tc_khoa', k); if (lau) localStorage.setItem('tc_khoa', k); else localStorage.removeItem('tc_khoa'); } catch { /* không nhớ được thì lần sau dán lại */ } }
  function veDua() {
    const d = $('#dua'), n = KHO_CHU.conCho(); if (!d) return;
    const bao = loiDua ? `<p class="loi" role="alert">${an(loiDua)}</p>` : '';
    if (KHO.XEM_THU) {
      d.className = 'khung td-dua';
      d.innerHTML = `<div><h2>${dangLam || (n ? 'Còn món chưa vào kho chung' : 'Bản xem thử tự cất đồ')}</h2><p>${n ? '' : 'Ai mở được bản xem thử này đều thấy những món bạn treo. '}Khi trang chạy ở địa chỉ riêng, tải gói hàng này về rồi giải nén đè lên thư mục trang web là đồ theo sang.</p>${bao}</div>
        <div class="hang-nut">${loiDua ? '<button class="nut" type="button" data-cat-lai>Thử cất lại</button>' : ''}${KHO.tho().length ? '<button class="nut nut-vien" type="button" data-zip>Tải gói hàng</button>' : ''}</div>`;
      return;
    }
    const git = KHO_CHU.khoGit(), cho2 = n && KHO.kho.may.length && KHO.kho.may.every(KHO_CHU.dangCho); d.className = 'khung td-dua' + (n ? ' can' : '');
    if (!n) { d.innerHTML = `<div><h2>${xongDua ? 'Khách thấy đồ mới rồi' : 'Khách đang thấy đủ đồ'}</h2><p>Treo thêm hay sửa món nào, chỗ này sẽ hiện nút đưa lên.</p></div>`; return; }
    d.innerHTML = cho2 ? `<div role="status"><h2>Đã ghi vào kho, chờ trang dựng lại</h2><p>Thường mất từ một đến mười phút. Cứ để trang này mở, xong tiệm báo. ${xongDua ? `<a href="${an(xongDua)}" target="_blank" rel="noopener">Xem lần ghi trên GitHub</a>` : ''}</p></div>`
      : `<div><h2>Đưa lên cho khách xem</h2><p>${KHO.kho.may.length ? `${KHO.kho.may.length} món đang nằm trong trình duyệt này, khách chưa thấy.` : 'Bạn vừa đổi cách bày món mẫu, khách chưa thấy.'}</p></div>
      ${git ? `<form class="td-git" id="git"><label class="o-dien" for="td-khoa">Khoá GitHub của kho ${an(git.join('/'))}<input id="td-khoa" name="khoa" type="password" autocomplete="off" spellcheck="false" value="${an(khoaCu())}" placeholder="github_pat_..."></label>
        <label class="gat"><input type="checkbox" name="lau"${(() => { try { return localStorage.getItem('tc_khoa') ? ' checked' : ''; } catch { return ''; } })()}><span>Nhớ khoá trên máy này</span></label>
        <button class="nut" type="submit"${dangLam ? ' disabled' : ''}>${dangLam || 'Đưa lên'}</button>${bao}
        <details><summary>Lấy khoá ở đâu?</summary><ol><li><a href="${an(KHO_CHU.linkKhoa(git))}" target="_blank" rel="noopener">Mở trang tạo khoá của GitHub</a>, phần lớn đã điền sẵn.</li><li>Ở Repository access, chọn Only select repositories rồi chọn ${an(git[1])}.</li><li>Kéo xuống bấm Generate token, chép khoá rồi dán vào ô bên trên.</li></ol><p>Khoá chỉ dùng để ghi vào đúng kho này và chỉ gửi tới GitHub. Đừng nhớ khoá trên máy dùng chung.</p></details></form>` : ''}
      <div class="td-zip"><p>${git ? 'Không dùng GitHub? ' : ''}Tải gói đồ mới về, giải nén đè lên thư mục trang web, rồi tải thư mục lên chỗ đặt trang như lần đầu.</p><button class="nut nut-vien nut-nho" type="button" data-zip>Tải gói đồ mới</button>${git ? '' : bao}</div>`;
  }
  kho.addEventListener('submit', async e => {
    if (e.target.id !== 'git') return; e.preventDefault(); if (dangLam) return;
    const k = e.target.khoa.value.trim(); if (!k) { loiDua = 'Dán khoá GitHub vào ô này trước.'; veDua(); $('#td-khoa').focus(); return; }
    giuKhoa(k, e.target.lau.checked); loiDua = ''; dangLam = 'Đang mở kho'; veDua();
    try { const kq = await KHO_CHU.duaLen({ khoa: k, bao: t => { dangLam = t; const b = $('#git button[type="submit"]'); if (b) b.textContent = t; } }); xongDua = kq.link; dangLam = ''; veKho(); ngongTin(); }
    catch (x) { dangLam = ''; loiDua = x.message; veDua(); }
  });
  let lanHoi = 0;
  function ngongTin() { // hỏi lại bản khách đang thấy cho tới khi có đồ mới, tối đa chừng mười lăm phút
    lanHoi = 0; const hoi = async () => { let co = false; try { co = await KHO_CHU.hoiLai(); } catch { /* mạng chập chờn thì hỏi lại sau */ } if (co) { veKho(); hienBao('<span class="bao-chu"><b>Khách thấy đồ mới rồi</b>Mở cửa hàng ở máy khác là có.</span>', 8000); } else if (++lanHoi < 45) setTimeout(hoi, 20000); }; setTimeout(hoi, 15000);
  }
  kho.addEventListener('click', async e => {
    const b = e.target.closest('[data-zip], [data-cat-lai]'); if (!b) return;
    if ('catLai' in b.dataset) { catChung(); return; }
    b.disabled = true; loiDua = '';
    try { await KHO_CHU.taiVe('do-moi.zip', await KHO_CHU.goiZip()); } catch (x) { if (x.code !== 'declined') { loiDua = x.code === 'host_unavailable' ? 'Ứng dụng này không lưu tệp được. Mở bản xem thử bằng trình duyệt rồi tải lại.' : 'Chưa tải được gói hàng. ' + (x.message || ''); } }
    veDua(); $('[data-zip]', kho)?.focus({ preventScroll: true });
  });

  /* ---------- nhận ảnh: chọn, kéo thả, dán ---------- */
  $('#chon-anh').addEventListener('change', e => { const ds = [...e.target.files]; e.target.value = ''; nhanTep(ds); });
  $('#day').addEventListener('click', e => { const b = e.target.closest('[data-xem-phieu]'); if (!b) return; const p = P.find(x => x.id === b.dataset.xemPhieu); xem(p, true); $(`[data-xem-phieu="${p.id}"]`).focus({ preventScroll: true }); });
  const coTep = e => e.dataTransfer && [...e.dataTransfer.types].includes('Files'); let sau = 0;
  addEventListener('dragenter', e => { if (coTep(e)) { sau++; document.body.classList.add('td-tha'); } });
  addEventListener('dragleave', e => { if (coTep(e) && --sau <= 0) { sau = 0; document.body.classList.remove('td-tha'); } });
  addEventListener('dragover', e => { if (coTep(e)) e.preventDefault(); });
  addEventListener('drop', e => { if (!coTep(e)) return; e.preventDefault(); sau = 0; document.body.classList.remove('td-tha'); nhanTep(e.dataTransfer.files); });
  addEventListener('paste', e => { const ds = [...(e.clipboardData && e.clipboardData.files || [])]; if (ds.length) { e.preventDefault(); nhanTep(ds); } });

  /* ---------- mở trang ---------- */
  KHO.ghi('chu', 1); veDay(); veKho();
  KHO_CHU.don().then(veKho).then(moLaiPhieu).then(() => {
    if (KHO.XEM_THU && KHO_CHU.conCho()) catChung(); else if (KHO.kho.may.length && KHO.kho.may.every(KHO_CHU.dangCho)) ngongTin();
    const sua = window.CHUNG.thamSo('sua'); if (sua && KHO.tho().some(r => r.ma === sua)) moSua(sua);
  }).catch(() => {});
  setTimeout(() => { CATNEN.san().catch(() => {}); }, 1200); // dọn sẵn máy cắt để ảnh đầu tiên đỡ phải chờ
});
