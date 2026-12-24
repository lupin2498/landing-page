/* cua-hang.js: chọn loại, lọc, tìm và xếp hàng. Mọi lựa chọn nằm trên thanh địa chỉ
   nên chép link gửi cho người khác thì họ thấy đúng những gì mình đang thấy. */
window.KHO.san(function () {
  'use strict';
  const { $, $$, khongDau, thamSo, tim, doO, DAY, hinhMon, hetSize, coDang } = window.CHUNG;
  const { cucSvg } = window.VE;
  const { HANG, LOAI, DIP, SIZE } = window;

  const LOI = {
    '': ['Cả tiệm đang treo ở đây', 'Từ áo thun mặc ở nhà đến áo khoác cho ngày lạnh. Món nào cũng được chọn cúc.'],
    ao: ['Áo', 'Cổ to, tay bồng, dáng rộng, và một chiếc áo thun cho ngày lười.'],
    dam: ['Đầm', 'Mặc một chiếc là xong, khỏi nghĩ phối với gì.'],
    vay: ['Chân váy', 'Một chiếc xếp ly, một chiếc cài cúc. Chiếc nào cũng có túi.'],
    quan: ['Quần', 'Cạp cao, túi sâu, ngồi xổm được.'],
    khoac: ['Khoác ngoài', 'Cho văn phòng lạnh, rạp phim lạnh, và những hôm trời lạnh thật.'],
    ngu: ['Đồ ngủ', 'Mặc ra đầu ngõ mua bánh mì vẫn được.']
  };
  const MAU_LOAI = { ao: ['ao-henley-keo-keo', 0], dam: ['dam-yem-ca-rot', 0], vay: ['chan-vay-xep-ly-quat-giay', 0], quan: ['quan-ong-rong-thuy-thu', 1], khoac: ['cardigan-khoai-mon', 0], ngu: ['pyjama-trung-op-la', 1] };
  // hình đại diện của mỗi loại: đồ tự treo thì lấy món mới nhất, không có thì lấy hàng vẽ
  const loaiCo = Object.keys(LOAI).filter(k => HANG.some(h => h.loai === k));
  const hinhLoai = k => {
    const t = HANG.find(h => h.tuTreo && h.loai === k && coDang(h, 0)), v = MAU_LOAI[k];
    const [sp, m] = t ? [t, 0] : tim(v[0]) ? [tim(v[0]), v[1]] : [HANG.find(h => h.loai === k), 0];
    return hinhMon(sp, m, { nhan: false, ve: true });
  };
  const GIA = { '0-350': 'Dưới 350.000đ', '350-450': '350.000đ đến 450.000đ', '450-': 'Trên 450.000đ' };
  const XEP = { '': 'Mới treo lên trước', 'gia-tang': 'Giá thấp trước', 'gia-giam': 'Giá cao trước' };

  const f = $('#loc'), loai = $('#loai'), luoi = $('#luoi-hang'), trong = $('#trong');
  const muc = (dau, o) => `<option value="">${dau}</option>` + Object.entries(o).filter(([k]) => k).map(([k, t]) => `<option value="${k}">${t}</option>`).join('');
  f.dip.innerHTML = muc('Đâu cũng được', DIP);
  f.size.innerHTML = muc('Size nào cũng xem', Object.fromEntries(SIZE.map(z => [z.s, z.s])));
  f.gia.innerHTML = muc('Giá nào cũng xem', GIA);
  f.xep.innerHTML = muc(XEP[''], XEP);

  const loc = { loai: '', dip: '', size: '', gia: '', xep: '', tim: '' };
  const HOP_LE = { loai: LOAI, dip: DIP, size: Object.fromEntries(SIZE.map(z => [z.s, 1])), gia: GIA, xep: XEP };
  Object.keys(loc).forEach(k => { const v = thamSo(k) || ''; loc[k] = k === 'tim' ? v.slice(0, 60) : HOP_LE[k][v] ? v : ''; });
  ['dip', 'size', 'gia', 'xep', 'tim'].forEach(k => { f[k].value = loc[k]; });

  /* ---------- loại quần áo treo trên dây ---------- */
  loai.innerHTML = `<div class="loai-day">${['', ...loaiCo].map(k => `<a href="cua-hang.html${k ? '?loai=' + k : ''}" data-loai="${k}">${DAY}<span class="loai-hinh">${k ? hinhLoai(k) : `<i></i><span data-cuc-cua-ban>${cucSvg(window.CHUNG.cucCuaBan() || 'ca-chua')}</span>`}</span><span class="loai-ten">${k ? LOAI[k] : 'Cả tiệm'}</span></a>`).join('')}</div>`;

  /* ---------- tìm kiếm ----------
     Gõ không dấu cũng ra. Gõ có dấu thì so đúng dấu, để "đỏ" không ra "đồ". */
  const chuan = s => ' ' + String(s).toLowerCase().normalize('NFC').replace(/[^\p{L}\p{N}]+/gu, ' ').trim() + ' ';
  const co = (chu, tu) => (khongDau(tu) === tu ? khongDau(chu) : chu).includes(' ' + tu);
  function xet(sp, tu) {
    if (loc.loai && sp.loai !== loc.loai) return null;
    if (loc.dip && !sp.dip.includes(loc.dip)) return null;
    if (loc.gia) { const [a, b] = loc.gia.split('-').map(x => +x * 1000); if (sp.gia < a || (b && sp.gia > b)) return null; }
    let mau = sp.mau.map((_, i) => i);
    if (loc.size) mau = mau.filter(i => !hetSize(sp, i).includes(loc.size));
    let diem = 0;
    if (tu.length) {
      const ten = chuan(sp.ten + ' ' + LOAI[sp.loai]), phu = chuan([sp.vai, ...sp.chiTiet, ...sp.dip.map(d => DIP[d])].join(' '));
      for (const t of tu) {
        if (co(ten, t)) { diem += 3; continue; }
        const theoMau = mau.filter(i => co(chuan(sp.mau[i].ten), t));
        if (theoMau.length) { mau = theoMau; diem += 2; continue; }
        if (co(phu, t)) { diem += 1; continue; }
        return null;
      }
    }
    return mau.length ? { sp, mau: mau[0], diem } : null;
  }

  /* ---------- vẽ lại ---------- */
  function ve() {
    const tu = chuan(loc.tim).trim().split(' ').filter(Boolean);
    const ds = HANG.map(sp => xet(sp, tu)).filter(Boolean);
    const theo = { 'gia-tang': (a, b) => a.sp.gia - b.sp.gia, 'gia-giam': (a, b) => b.sp.gia - a.sp.gia, '': (a, b) => b.diem - a.diem || !!b.sp.tuTreo - !!a.sp.tuTreo || !!b.sp.moi - !!a.sp.moi };
    ds.sort(theo[loc.xep]);

    const [ten, loi] = LOI[loc.loai];
    $('#tieu-de').textContent = ten; $('#loi-dan').textContent = loi;
    document.title = `${loc.loai ? ten : 'Cửa hàng'} | ${window.TIEM.ten}`;
    $$('a', loai).forEach(a => { if (a.dataset.loai === loc.loai) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });

    doO(luoi, ds.map(d => d.sp), (sp, i) => ({ mau: ds[i].mau }));
    $$('.o', luoi).forEach((o, i) => o.style.setProperty('--i', i));
    luoi.hidden = !ds.length; trong.hidden = !!ds.length;
    if (ds.length) themNhan(ds.length); else veTrong(tu.length);

    const dangLoc = loc.dip || loc.size || loc.gia || loc.tim;
    $('#dem').textContent = `${ds.length} món${loc.size ? `, còn size ${loc.size}` : ''}`;
    $('#bo-loc').hidden = !dangLoc;
    const so = ['dip', 'size', 'gia', 'xep'].filter(k => loc[k]).length;
    $('.loc-mo').textContent = so ? `Lọc (${so})` : 'Lọc';

    const q = new URLSearchParams(Object.entries(loc).filter(([, v]) => v)).toString();
    try { history.replaceState(null, '', q ? '?' + q : location.pathname); } catch { /* mở từ file trên máy thì thôi */ }
  }

  /* Ô lấp chỗ trống cuối lưới: con mèo và lời nhắn */
  function themNhan() {
    luoi.insertAdjacentHTML('beforeend', `<div class="o-meo"><p><b>Chưa thấy món ưng ý?</b>Nhắn kiểu đồ bạn đang tìm, tiệm may được thì may.</p><a class="lien" href="ho-tro.html#lien-he">Nhắn tiệm</a>${window.CANH.phunSon}${window.CANH.meo}</div>`);
    dayLuoi();
  }
  function dayLuoi() {
    const o = $('.o-meo', luoi);
    if (!o) return;
    const cot = getComputedStyle(luoi).gridTemplateColumns.split(' ').length, thua = (cot - $$('.o', luoi).length % cot) % cot;
    o.hidden = !thua; o.style.gridColumn = `span ${thua || 1}`; o.classList.toggle('rong', thua > 1);
  }
  new ResizeObserver(dayLuoi).observe(luoi);

  function veTrong(coTim) {
    trong.innerHTML = window.CHUNG.dayTrong + `
      <h2>Dây phơi trống trơn</h2><p>${coTim ? 'Không có món nào khớp với chữ bạn gõ. Thử gõ ngắn hơn, ví dụ “caro” hay “túi”.' : 'Không có món nào khớp hết các mục đang lọc. Bỏ bớt một mục là có thôi.'}</p><button class="nut" type="button" data-bo>Bỏ hết bộ lọc</button>`;
  }

  /* ---------- khách bấm ---------- */
  loai.addEventListener('click', e => {
    const a = e.target.closest('a');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    e.preventDefault(); loc.loai = a.dataset.loai; ve();
  });
  f.addEventListener('change', e => { if (e.target.name in loc) { loc[e.target.name] = e.target.value; ve(); } });
  let hen;
  f.tim.addEventListener('input', () => { clearTimeout(hen); hen = setTimeout(() => { loc.tim = f.tim.value; ve(); }, 180); });
  f.addEventListener('submit', e => { e.preventDefault(); loc.tim = f.tim.value; ve(); f.tim.blur(); });
  const boHet = () => { ['dip', 'size', 'gia', 'tim'].forEach(k => { loc[k] = ''; f[k].value = ''; }); ve(); $('#dem').scrollIntoView({ block: 'center' }); };
  $('#bo-loc').addEventListener('click', boHet);
  trong.addEventListener('click', e => { if (e.target.closest('[data-bo]')) { loc.loai = ''; boHet(); } });
  const mo = $('.loc-mo');
  mo.addEventListener('click', () => { const m = f.classList.toggle('mo'); mo.setAttribute('aria-expanded', m); });

  ve();
  $('[aria-current]', loai)?.scrollIntoView({ inline: 'center', block: 'nearest' });
});
