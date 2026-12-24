/* kho-chu.js: phần ghi của kho hàng, chỉ trang Treo đồ nạp.
   Món nào cũng được cất vào trình duyệt trước, rồi tới tay khách theo một trong ba đường:
     1. bản xem thử trên claude.ai: tự cất vào kho chung của bản đó
     2. trang nằm trong một kho GitHub: ghi thẳng vào kho bằng khoá của chủ tiệm
     3. chỗ khác: tải gói .zip về rồi giải nén đè lên thư mục trang web */
(function () {
  'use strict';
  const { KHO, TIEM } = window, { kho, sach, doc, ghi, hoi, URL_MAY } = KHO;
  const TEP = 'du-lieu/hang-moi.js';
  const maNgau = n => [...crypto.getRandomValues(new Uint8Array(n))].map(v => 'abcdefghijklmnopqrstuvwxyz0123456789'[v % 36]).join('');
  const loi = (chu, them) => Object.assign(new Error(chu), them);
  const moiAnh = r => r.xoa ? [] : r.mau.flatMap(m => [m.cat && m.cat.a, ...m.anh]).filter(Boolean); // mọi ảnh một món đang dùng
  const thayAnh = (r, f) => ({ ...r, mau: r.mau.map(m => ({ ...m, cat: m.cat && { ...m.cat, a: f(m.cat.a) }, anh: m.anh.map(f) })) });

  /* ---------- cất trong trình duyệt ---------- */
  async function ghiMay(cho, viec) {
    const t = (await KHO.moDb()).transaction(cho, 'readwrite');
    const xong = new Promise((ok, hong) => { t.oncomplete = ok; t.onabort = t.onerror = () => hong(t.error && t.error.name === 'QuotaExceededError' ? loi('Trình duyệt hết chỗ chứa ảnh. Đưa bớt món đang nháp lên cho khách, hoặc xoá vài món cũ.') : loi('Trình duyệt không cho cất ảnh. Mở trang ở cửa sổ thường, không phải cửa sổ ẩn danh, rồi thử lại.')); });
    viec(...cho.map(c => t.objectStore(c)));
    return xong;
  }
  const nhoSoNhap = () => ghi('nhap', kho.may.length || null);
  const lucMoi = ma => Math.max(Date.now(), ...[...kho.chung, ...kho.may].filter(r => r.ma === ma).map(r => r.luc + 1)); // giờ máy chạy chậm thì bản sửa sau vẫn phải mới hơn

  /* r là món theo dạng thô ghi trong kho.js, anh là Map mã ảnh -> Blob cho những ảnh mới */
  async function luu(r, anh) {
    r = sach({ ...r, luc: lucMoi(r.ma) });
    const byte = await Promise.all([...anh].map(async ([id, b]) => [id, { t: b.type, b: await b.arrayBuffer() }]));
    const cu = kho.may.find(x => x.ma === r.ma), con = moiAnh(r), bo = cu ? moiAnh(cu).filter(a => a[0] === '#' && !con.includes(a)) : [];
    await ghiMay(['mon', 'anh'], (m, a) => { byte.forEach(([id, v]) => a.put(v, id)); bo.forEach(x => a.delete(x.slice(1))); m.put(r); });
    for (const [id, b] of anh) if (!URL_MAY.has(id)) URL_MAY.set(id, URL.createObjectURL(b));
    kho.may = [...kho.may.filter(x => x.ma !== r.ma), r];
    nhoSoNhap(); ghi('chu', 1); KHO.ghep();
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); // xin trình duyệt đừng tự dọn
    return r;
  }
  /* Bỏ bản nháp của một món cùng ảnh của nó */
  async function boNhap(ma) {
    const r = kho.may.find(x => x.ma === ma); if (!r) return;
    await ghiMay(['mon', 'anh'], (m, a) => { m.delete(ma); moiAnh(r).forEach(x => { if (x[0] === '#') a.delete(x.slice(1)); }); });
    kho.may = kho.may.filter(x => x.ma !== ma); nhoSoNhap();
  }
  async function xoa(ma) {
    await boNhap(ma);
    if (kho.chung.some(r => r.ma === ma)) { // khách đang thấy món này: ghi lại là đã xoá, chờ đưa lên
      const r = { ma, luc: lucMoi(ma), xoa: true };
      await ghiMay(['mon'], m => { m.put(r); });
      kho.may.push(r); nhoSoNhap();
    }
    KHO.ghep();
  }
  function catMau(an) { kho.anMay = an === kho.anChung ? null : { an }; ghi('an', kho.anMay); ghi('chu', 1); KHO.ghep(); }
  /* Món nào khách đã thấy bản mới nhất rồi thì bản nháp hết việc */
  async function don() {
    for (const r of kho.may.slice()) { const c = kho.chung.find(x => x.ma === r.ma); if (c ? c.luc >= r.luc : r.xoa) await boNhap(r.ma).catch(() => {}); }
    if (kho.anMay && kho.anMay.an === kho.anChung) { kho.anMay = null; ghi('an', null); }
  }
  const conCho = () => kho.may.length + (kho.anMay ? 1 : 0); // số thứ khách chưa thấy

  /* Phiếu đang điền dở: giữ lại để lỡ trang tải lại thì không mất */
  const phieu = {
    luu: p => ghiMay(['phieu'], s => { s.put(p); }),
    xoa: id => ghiMay(['phieu'], s => { s.delete(id); }),
    doc: async () => hoi((await KHO.moDb()).transaction('phieu').objectStore('phieu').getAll())
  };

  /* Lấy ruột một ảnh, dù đang nằm ở đâu */
  async function layAnh(a) {
    if (a[0] === '#') { const v = await hoi((await KHO.moDb()).transaction('anh').objectStore('anh').get(a.slice(1))); if (!v) throw loi('Một tấm ảnh trong trình duyệt đã bị dọn mất. Mở món đó ra chọn lại ảnh.'); return new Blob([v.b], { type: v.t }); }
    const r = await fetch(KHO.url(a)); if (!r.ok) throw loi('Không tải được ảnh của một món.'); return r.blob();
  }

  /* ---------- đường 1: kho chung của bản xem thử ---------- */
  let dangDongBo = null, conNua = false;
  function dongBo() { // gọi dồn dập thì gộp lại, không ghi hai lượt chồng nhau
    if (dangDongBo) { conNua = true; return dangDongBo; }
    return dangDongBo = (async () => { do { conNua = false; await motLuot(); } while (conNua); })().finally(() => { dangDongBo = null; });
  }
  async function motLuot() {
    const [c, khoAnh] = await Promise.all([window.claude.use('db'), window.claude.use('assets')]);
    if (!c || !khoAnh) throw loi('Chỉ chủ của bản xem thử này mới cất được đồ vào kho chung. Món của bạn vẫn nằm trong trình duyệt này.', { ma: 'khong-quyen' });
    const nho = () => ghi('chung', { an: kho.anChung, mon: kho.chung });
    for (const dau of kho.may.slice()) {
      let r = dau; const o = c.doc('hang/' + r.ma), cu = kho.chung.find(x => x.ma === r.ma);
      if (r.xoa) { await o.delete(); kho.chung = kho.chung.filter(x => x.ma !== r.ma); }
      else {
        for (const a of moiAnh(r).filter(x => x[0] === '#')) { // gửi xong ảnh nào thì ghi lại ngay, lỡ đứt mạng khỏi gửi lại từ đầu
          const kq = await khoAnh.upload(await layAnh(a)), moi = '@' + kq.id;
          r = thayAnh(r, x => x === a ? moi : x); const giu = r;
          await ghiMay(['mon', 'anh'], (m, s) => { m.put(giu); s.delete(a.slice(1)); });
          kho.may = kho.may.map(x => x.ma === giu.ma && x.luc === giu.luc ? giu : x);
        }
        await o.set(r);
        kho.chung = [...kho.chung.filter(x => x.ma !== r.ma), r];
      }
      nho();
      const con = new Set(kho.chung.flatMap(moiAnh));
      for (const a of cu ? moiAnh(cu) : []) if (a[0] === '@' && !con.has(a)) await khoAnh.delete(a.slice(1)).catch(() => {});
      const nay = kho.may.find(x => x.ma === r.ma); if (nay && nay.luc === r.luc) await boNhap(r.ma);
    }
    if (kho.anMay) { const an = kho.anMay.an; await c.doc('tiem/cai').set({ an }); kho.anChung = an; if (kho.anMay && kho.anMay.an === an) { kho.anMay = null; ghi('an', null); } nho(); }
    KHO.ghep();
  }

  /* ---------- gói hàng: tệp hang-moi.js mới và các ảnh đi kèm ---------- */
  const DAU = '/* hang-moi.js: đồ treo thêm bằng ảnh chụp. Trang Treo đồ (treo-do.html) ghi tệp này, không cần sửa tay. */\n';
  const vietTep = g => `${DAU}window.HANG_MOI = {"an":${!!g.an},"mon":[${g.mon.length ? '\n' + g.mon.map(m => JSON.stringify(m)).join(',\n') + '\n' : ''}]};\n`;
  const docTep = t => { const a = t.indexOf('{'), b = t.lastIndexOf('}'); return a < 0 ? { an: false, mon: [] } : JSON.parse(t.slice(a, b + 1)); };
  const DUOI = { 'image/webp': 'webp', 'image/jpeg': 'jpg', 'image/png': 'png' };
  /* Trộn hàng đang có (g) với bản nháp, món nào mới hơn thì thắng. Trả về hàng sau khi trộn và những ảnh cần chép thêm. */
  async function tron(g) {
    const m = new Map(g.mon.map(sach).filter(r => r && !r.xoa).map(r => [r.ma, r])), anh = new Map();
    for (const r of kho.may) { const c = m.get(r.ma); if (c && c.luc >= r.luc) continue; if (r.xoa) m.delete(r.ma); else m.set(r.ma, r); }
    for (const [ma, r] of m) {
      const ten = new Map();
      for (const a of moiAnh(r)) if (/^[#@]/.test(a)) { const b = await layAnh(a), t = `anh/hang/${ma}-${a.slice(1)}.${DUOI[b.type] || 'jpg'}`; ten.set(a, t); anh.set(t, b); }
      if (ten.size) m.set(ma, thayAnh(r, a => ten.get(a) || a));
    }
    return { hang: { an: kho.anMay ? kho.anMay.an : !!g.an, mon: [...m.values()].sort((a, b) => b.tao - a.tao) }, anh };
  }

  /* ---------- đường 2: ghi vào kho GitHub, tất cả trong một lần ghi ---------- */
  const GIT = 'https://api.github.com';
  function khoGit() { // [tài khoản, tên kho]
    const h = location.hostname, g = /^(.+)\.github\.io$/.exec(h), t = /^([\w.-]+)\/([\w.-]+)$/.exec(TIEM.khoGitHub || '');
    if (g) { const p = location.pathname.split('/')[1]; return [g[1], p && !/\.html$/.test(p) ? p : h]; }
    return t ? [t[1], t[2]] : null;
  }
  const linkKhoa = ([chu]) => 'https://github.com/settings/personal-access-tokens/new?' + new URLSearchParams({ name: 'Treo do len tiem', description: 'Cho trang Treo do ghi anh va hang moi vao kho', target_name: chu, expires_in: '90', contents: 'write' });
  const b64 = b => new Promise((ok, hong) => { const f = new FileReader(); f.onload = () => ok(f.result.split(',')[1]); f.onerror = () => hong(f.error); f.readAsDataURL(b); });
  async function duaLen({ khoa, bao = () => {} }) {
    const [chu, ten] = khoGit(), goc = `/repos/${chu}/${ten}`;
    const goi = async (duong, than, cach) => {
      let r;
      try { r = await fetch(GIT + goc + duong, { method: cach || (than ? 'POST' : 'GET'), cache: 'no-store', headers: { Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', Authorization: 'Bearer ' + khoa }, body: than && JSON.stringify(than) }); }
      catch { throw loi('Chưa nối được tới GitHub. Kiểm tra mạng rồi thử lại.'); }
      if (r.ok) return r.json();
      if (r.status === 401) throw loi('Khoá này sai hoặc đã hết hạn. Tạo khoá mới rồi dán lại.', { ma: 401 });
      if (r.headers.get('x-ratelimit-remaining') === '0' || r.status === 429) throw loi('GitHub đang chặn bớt vì gọi quá nhiều. Đợi khoảng một tiếng rồi thử lại.', { ma: 429 });
      if (r.status === 403) throw loi(`Khoá này chưa được phép ghi vào kho ${chu}/${ten}. Lúc tạo khoá, mục Contents phải chọn Read and write.`, { ma: 403 });
      if (r.status === 404) throw loi(`Không thấy kho ${chu}/${ten}. Lúc tạo khoá, nhớ chọn đúng kho này trong Only select repositories.`, { ma: 404 });
      throw loi(`GitHub trả lời lỗi ${r.status}. Đợi một lát rồi thử lại.`, { ma: r.status });
    };
    bao('Đang mở kho');
    const nhanh = TIEM.nhanhGitHub || (await goi('')).default_branch, daGui = new Map(); // ảnh đã gửi thì nhớ mã, làm lại khỏi gửi lần nữa
    for (let lan = 1; ; lan++) {
      const dau = (await goi('/git/ref/heads/' + encodeURIComponent(nhanh))).object.sha, cay = (await goi('/git/commits/' + dau)).tree.sha, tep = (await goi(`/git/trees/${cay}?recursive=1`)).tree;
      const cu = tep.find(t => t.path === TEP); if (!cu) throw loi(`Nhánh ${nhanh} của kho ${chu}/${ten} chưa có trang web này, nên chưa có chỗ để ghi đồ mới vào.`, { ma: 'chua-co-trang' });
      const chuoi = atob((await goi('/git/blobs/' + cu.sha)).content.replace(/\s/g, '')), dangCo = docTep(new TextDecoder().decode(Uint8Array.from(chuoi, c => c.charCodeAt(0))));
      const { hang, anh } = await tron(dangCo), coSan = new Set(tep.map(t => t.path)), dung = new Set(hang.mon.flatMap(moiAnh)), them = []; let n = 0;
      for (const [t, b] of anh) {
        bao(`Đang gửi ảnh ${++n}/${anh.size}`);
        if (coSan.has(t)) continue;
        if (!daGui.has(t)) daGui.set(t, (await goi('/git/blobs', { content: await b64(b), encoding: 'base64' })).sha);
        them.push({ path: t, mode: '100644', type: 'blob', sha: daGui.get(t) });
      }
      const thua = new Set(dangCo.mon.map(sach).filter(Boolean).flatMap(moiAnh)); // ảnh cũ không món nào dùng nữa thì gỡ khỏi kho
      for (const t of thua) if (!dung.has(t) && coSan.has(t)) them.push({ path: t, mode: '100644', type: 'blob', sha: null });
      them.push({ path: TEP, mode: '100644', type: 'blob', content: vietTep(hang) });
      bao('Đang ghi vào kho');
      const caySau = (await goi('/git/trees', { base_tree: cay, tree: them })).sha, viec = kho.may.length;
      const c = await goi('/git/commits', { message: viec ? `Treo đồ: cập nhật ${viec} món` : 'Treo đồ: đổi cách bày hàng mẫu', tree: caySau, parents: [dau] });
      try { await goi('/git/refs/heads/' + encodeURIComponent(nhanh), { sha: c.sha, force: false }, 'PATCH'); }
      catch (e) { if ((e.ma === 422 || e.ma === 409) && lan < 4) continue; throw e; } // có người vừa ghi trước một bước: đọc lại rồi trộn lại
      ghi('dadua', { luc: Date.now(), mon: Object.fromEntries(kho.may.map(r => [r.ma, r.luc])) }); ghi('chu', 1);
      return { link: `https://github.com/${chu}/${ten}/commit/${c.sha}` };
    }
  }
  /* Món đã ghi vào kho nhưng trang chưa kịp dựng lại */
  const dangCho = r => { const d = doc('dadua', null); return !!(d && d.mon && d.mon[r.ma] === r.luc); };
  /* Hỏi xem bản khách thấy đã có đồ mới chưa */
  async function hoiLai() {
    const r = await fetch(`${TEP}?x=${Date.now()}`, { cache: 'no-store' }); if (!r.ok) return false;
    KHO.nhanChung(docTep(await r.text())); await don(); KHO.ghep();
    return !conCho();
  }

  /* ---------- đường 3: gói .zip, chỉ xếp vào chứ không nén vì ảnh đã nén sẵn ---------- */
  const CRC = new Uint32Array(256).map((_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ n >>> 1 : n >>> 1; return n; });
  function zip(tep) {
    const ra = [], muc = []; let o = 0; const d = new Date(), gio = d.getHours() << 11 | d.getMinutes() << 5 | d.getSeconds() >> 1, ngay = d.getFullYear() - 1980 << 9 | d.getMonth() + 1 << 5 | d.getDate();
    const so = (...v) => { const b = new Uint8Array(v.reduce((s, x) => s + x[1], 0)), w = new DataView(b.buffer); let p = 0; for (const [x, k] of v) { k === 2 ? w.setUint16(p, x, true) : w.setUint32(p, x, true); p += k; } return b; };
    for (const [ten, b] of tep) {
      const t = new TextEncoder().encode(ten); let c = ~0; for (const x of b) c = CRC[(c ^ x) & 255] ^ c >>> 8; c = ~c >>> 0;
      const chung = [[20, 2], [2048, 2], [0, 2], [gio, 2], [ngay, 2], [c, 4], [b.length, 4], [b.length, 4], [t.length, 2], [0, 2]];
      ra.push(so([0x04034b50, 4], ...chung), t, b); muc.push(so([0x02014b50, 4], [20, 2], ...chung, [0, 2], [0, 2], [0, 2], [0, 4], [o, 4]), t); o += 30 + t.length + b.length;
    }
    const dai = muc.reduce((s, x) => s + x.length, 0);
    return new Blob([...ra, ...muc, so([0x06054b50, 4], [0, 2], [0, 2], [tep.length, 2], [tep.length, 2], [dai, 4], [o, 4], [0, 2])], { type: 'application/zip' });
  }
  async function goiZip() {
    const { hang, anh } = await tron({ an: kho.anChung, mon: kho.chung }), byte = async b => new Uint8Array(await b.arrayBuffer());
    return zip([[TEP, new TextEncoder().encode(vietTep(hang))], ...await Promise.all([...anh].map(async ([t, b]) => [t, await byte(b)]))]);
  }
  async function taiVe(ten, blob) {
    if (KHO.XEM_THU) { const d = await window.claude.use('downloads'); if (!d) throw loi('Bản xem thử không cho tải tệp về ở đây.'); await d.save({ filename: ten, data: blob }); return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = ten; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  }

  window.KHO_CHU = { maNgau, luu, xoa, catMau, don, conCho, phieu, layAnh, dongBo, khoGit, linkKhoa, duaLen, dangCho, hoiLai, goiZip, taiVe, zip, docTep, vietTep, moiAnh };
})();
