/* kho.js: ghép đồ tiệm tự treo bằng ảnh chụp vào hàng mẫu trong hang.js.
   Đồ tự treo đến từ hai lớp, lớp sau đè lên lớp trước nếu mới hơn:
     1. hàng đã đưa lên: tệp du-lieu/hang-moi.js, khách nào mở trang cũng thấy
        (trong bản xem thử trên claude.ai thì là kho chung của bản đó)
     2. bản nháp nằm trong trình duyệt của chủ tiệm, chỉ mình chủ tiệm thấy
   Trang nào đọc HANG thì gói phần chạy vào KHO.san(...) để chờ hàng về đủ.
   Phần ghi thêm, sửa, đưa lên nằm ở kho-chu.js, chỉ trang Treo đồ mới nạp. */
(function () {
  'use strict';
  const { VE, HANG, LOAI, DIP, SIZE, NEN } = window, MAU = HANG.slice();
  window.HANG_MAU = MAU; // hàng mẫu, kể cả khi đã cất khỏi tiệm: vài hình trang trí vẫn dùng
  const XEM_THU = !!(window.claude && window.claude.use);

  /* ---------- kiểm từng món trước khi cho lên tiệm ----------
     Dữ liệu có thể đến từ máy khác nên chỉ nhận đúng kiểu, đúng khoảng; chữ thì lúc in ra trang mới thoát ký tự. */
  const chu = (v, dai) => typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, dai) : '';
  const so = (v, a, b, thay) => typeof v === 'number' && isFinite(v) ? Math.min(b, Math.max(a, v)) : thay;
  const sac = (v, thay) => /^#[0-9a-f]{6}$/i.test(v) ? v : thay;
  const day = (v, n) => Array.isArray(v) ? v.slice(0, n) : [];
  const co = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);
  const MA = /^[a-z0-9-]{1,64}$/, NET = /^M[Mlz0-9 .-]{5,30000}$/;
  // ba kiểu địa chỉ ảnh: tệp trong anh/hang, #mã ảnh trong trình duyệt, @mã ảnh trong kho chung
  const ANH = /^(anh\/hang\/[\w-]+\.(webp|jpg|png)|[#@][\w-]{1,80})$/;

  function sachCat(c) {
    if (!c || !ANH.test(c.a) || !NET.test(c.d) || !(c.w > 8 && c.w < 4000 && c.h > 8 && c.h < 4000)) return null;
    const m = day(c.m, 3);
    return {
      a: c.a, w: Math.round(c.w), h: Math.round(c.h), d: c.d, clip: !!c.clip, kep: !!c.kep,
      x: so(c.x, -3000, 3000, 0), y: so(c.y, -3000, 3000, 78), s: so(c.s, .02, 30, .4), r: so(c.r, -180, 180, 0),
      m: [so(m[0], 0, 4000, c.w / 2), so(m[1], 0, 4000, c.h / 2), so(m[2], 4, 2000, 40)],
      cuc: day(c.cuc, 12).map(p => [so(p && p[0], -200, 600, 200), so(p && p[1], 0, 900, 150)]), lac: so(c.lac, 0, 11, 0)
    };
  }
  function sach(r) {
    if (!r || typeof r !== 'object' || !MA.test(r.ma)) return null;
    const luc = so(r.luc, 0, 9e12, 0);
    if (r.xoa) return { ma: r.ma, luc, xoa: true };
    const mau = day(r.mau, 8).map(m => {
      if (!m || typeof m !== 'object') return null;
      const cat = sachCat(m.cat), anh = day(m.anh, 8).filter(a => ANH.test(a));
      return cat || anh.length ? { ten: chu(m.ten, 40) || 'Như ảnh', nen: Object.values(NEN).includes(m.nen) ? m.nen : NEN.bo, sac: sac(m.sac, '#CCCCCC'), het: SIZE.map(z => z.s).filter(s => day(m.het, 9).includes(s)), cat, anh } : null;
    }).filter(Boolean);
    if (!mau.length || !co(LOAI, r.loai)) return null;
    const dai = {}; for (const z of SIZE) { const v = so(r.dai && r.dai[z.s], 5, 200, 0); if (v) dai[z.s] = v; }
    return {
      ma: r.ma, luc, tao: so(r.tao, 0, 9e12, luc), ten: chu(r.ten, 80) || 'Món chưa đặt tên', loai: r.loai, gia: Math.round(so(r.gia, 0, 1e9, 0)),
      dip: day(r.dip, 4).filter(d => co(DIP, d)), cuc: co(VE.CUC, r.cuc) ? r.cuc : '', moi: r.moi !== false, // nhãn Mới treo tự rơi sau ba mươi ngày
     
      moTa: chu(r.moTa, 400), vai: chu(r.vai, 160), giat: chu(r.giat, 160), chiTiet: day(r.chiTiet, 6).map(c => chu(c, 120)).filter(Boolean), dai, mau
    };
  }

  /* ---------- đổi thành món bán như trong hang.js ---------- */
  const URL_MAY = new Map(); // ảnh nháp: mã ảnh -> địa chỉ blob
  const url = a => a[0] === '#' ? URL_MAY.get(a.slice(1)) : a[0] === '@' ? (XEM_THU ? '/_blob/' + a.slice(1) : null) : a;
  function thanhMon(r) {
    const mau = r.mau.map((m, i) => {
      const src = m.cat && url(m.cat.a), anh = m.anh.map(url).filter(Boolean);
      if (!src && !anh.length) return null;
      const v = { ten: m.ten, nen: m.nen, het: m.het, anh, vai: { nen: m.sac } };
      if (src) { v.dang = VE.themAnh(`anh:${r.ma}:${i}`, { ...m.cat, src }); v.vai.cat = { src, w: m.cat.w, h: m.cat.h, m: m.cat.m }; }
      return v;
    }).filter(Boolean);
    return mau.length ? { ...r, moi: r.moi && Date.now() - r.tao < 30 * 864e5, mau, dang: (mau.find(m => m.dang) || {}).dang || 'trong', tuTreo: true } : null;
  }

  /* ---------- hai lớp hàng ---------- */
  const kho = { chung: [], may: [], anChung: false, anMay: null };
  const doc = (k, thay) => { try { const v = JSON.parse(localStorage.getItem('tc_' + k)); return v ?? thay; } catch { return thay; } };
  const ghi = (k, v) => { try { if (v == null) localStorage.removeItem('tc_' + k); else localStorage.setItem('tc_' + k, JSON.stringify(v)); return true; } catch { return false; } };
  function nhanChung(g) { kho.chung = day(g && g.mon, 2000).map(sach).filter(m => m && !m.xoa); kho.anChung = !!(g && g.an); }
  /* Danh sách thô sau khi ghép, mới treo đứng trước. nhap: true là khách chưa thấy bản này. */
  function tho() {
    const m = new Map(kho.chung.map(r => [r.ma, r]));
    for (const r of kho.may) { const c = m.get(r.ma); if (c && c.luc >= r.luc) continue; if (r.xoa) m.delete(r.ma); else m.set(r.ma, { ...r, nhap: true }); }
    return [...m.values()].sort((a, b) => b.tao - a.tao);
  }
  const anMau = () => kho.anMay ? kho.anMay.an : kho.anChung;
  function ghep() {
    const moi = tho().map(thanhMon).filter(Boolean);
    HANG.length = 0; HANG.push(...moi, ...(anMau() ? [] : MAU));
  }

  /* ---------- bản nháp trong trình duyệt ----------
     Ảnh cất dạng mảng byte chứ không cất Blob, vì vài bản Safari cũ làm rơi Blob. */
  let db = null;
  const moDb = () => db || (db = new Promise((ok, loi) => {
    const r = indexedDB.open('doleres', 1);
    r.onupgradeneeded = () => { const d = r.result; d.createObjectStore('mon', { keyPath: 'ma' }); d.createObjectStore('anh'); d.createObjectStore('phieu', { keyPath: 'id' }); }; // phieu: món đang điền dở ở trang Treo đồ
    r.onsuccess = () => ok(r.result); r.onerror = () => loi(r.error); r.onblocked = () => loi(new Error('Trình duyệt đang bận'));
  }));
  const hoi = r => new Promise((ok, loi) => { r.onsuccess = () => ok(r.result); r.onerror = () => loi(r.error); });
  async function docMay() {
    const t = (await moDb()).transaction(['mon', 'anh']), [mon, khoa, anh] = await Promise.all([hoi(t.objectStore('mon').getAll()), hoi(t.objectStore('anh').getAllKeys()), hoi(t.objectStore('anh').getAll())]);
    khoa.forEach((k, i) => { if (!URL_MAY.has(k)) URL_MAY.set(k, URL.createObjectURL(new Blob([anh[i].b], { type: anh[i].t }))); });
    kho.may = mon.map(sach).filter(Boolean);
  }

  /* ---------- kho chung của bản xem thử ----------
     Mở lần đầu thì chờ một chút cho hàng về, các lần sau vẽ ngay bằng bản đã nhớ rồi hỏi lại phía sau. */
  async function docChung() {
    const c = await window.claude.use('db');
    if (!c) return null;
    const [h, t] = await Promise.all([c.collection('hang').get(), c.doc('tiem/cai').get()]);
    if (h.metadata.fromCache && !h.docs.length) return null;
    return { an: !!(t.exists && t.data().an), mon: h.docs.map(d => d.data()) };
  }

  /* ---------- chờ hàng về rồi mới chạy trang ---------- */
  let xong = false; const cho = [];
  const san = f => { if (xong) f(); else cho.push(f); };
  function chay() { if (xong) return; ghep(); xong = true; cho.splice(0).forEach(f => f()); document.dispatchEvent(new CustomEvent('tiem:hang')); }

  kho.anMay = doc('an', null);
  const viec = [];
  if (doc('nhap', 0)) viec.push(docMay().catch(() => {}));
  if (!XEM_THU) nhanChung(window.HANG_MOI);
  else {
    const nho = doc('chung', null), hoiLai = docChung().then(g => {
      if (!g) return;
      const van = k => JSON.stringify([!!k.an, day(k.mon, 2000).map(sach).filter(Boolean).sort((a, b) => a.ma < b.ma ? -1 : 1)]); // kho trả hàng theo thứ tự khác bản đã nhớ
      ghi('chung', g);
      if (!xong) { nhanChung(g); return; }
      if (!nho || van(g) !== van(nho)) document.dispatchEvent(new CustomEvent('tiem:hang-moi-ve', { detail: g }));
    }).catch(() => {});
    if (nho) nhanChung(nho); else viec.push(Promise.race([hoiLai, new Promise(r => setTimeout(r, 5000))]));
  }
  if (viec.length) Promise.all(viec).then(chay); else chay();

  window.KHO = { san, sach, tho, thanhMon, ghep, nhanChung, url, anMau, kho, moDb, hoi, doc, ghi, URL_MAY, XEM_THU, get xong() { return xong; } };
})();
