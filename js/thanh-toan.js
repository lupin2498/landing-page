/* thanh-toan.js: điền chỗ nhận hàng, chọn cách giao và cách trả, rồi gửi đơn.
   Đơn đi đâu là do tiem.js quyết định:
   - có noiNhanDon: gửi thẳng tới đó (ví dụ một Google Sheet, xem README)
   - không có, nhưng có zalo hoặc messenger: khách chép đơn rồi dán vào khung chat
   - không có gì: trang chạy thử, nói rõ là đơn chưa gửi đi đâu
   Tên, số điện thoại và địa chỉ chỉ nằm trong thẻ trình duyệt đang mở, đóng thẻ là mất. */
window.KHO.san(function () {
  'use strict';
  const { $, $$, an, tien, tim, gio, hinhMon, phiGiao, hienBao, tenKhau } = window.CHUNG;
  const { TIEM } = window;
  const cho = $('#dat');
  const CO_NOI_NHAN = !!(TIEM.noiNhanDon || TIEM.zalo || TIEM.messenger); // chưa có thì báo khách trước khi họ mất công điền

  // 34 tỉnh, thành phố từ 1/7/2025. Địa chỉ mới chỉ còn hai cấp: tỉnh thành, rồi phường xã.
  const TINH = ['Hà Nội', 'TP. Hồ Chí Minh', 'Hải Phòng', 'Huế', 'Đà Nẵng', 'Cần Thơ', 'An Giang', 'Bắc Ninh', 'Cà Mau', 'Cao Bằng', 'Đắk Lắk', 'Điện Biên', 'Đồng Nai', 'Đồng Tháp', 'Gia Lai', 'Hà Tĩnh', 'Hưng Yên', 'Khánh Hoà', 'Lai Châu', 'Lạng Sơn', 'Lào Cai', 'Lâm Đồng', 'Nghệ An', 'Ninh Bình', 'Phú Thọ', 'Quảng Ngãi', 'Quảng Ninh', 'Quảng Trị', 'Sơn La', 'Tây Ninh', 'Thái Nguyên', 'Thanh Hoá', 'Tuyên Quang', 'Vĩnh Long'];
  const GIAO = { thuong: ['Giao thường', '2 đến 4 ngày'], nhanh: ['Giao nhanh', '1 đến 2 ngày'] };
  const TRA = { cod: ['Trả tiền khi nhận hàng', 'Mở ra xem rồi mới trả'], ck: ['Chuyển khoản', 'Tiệm nhắn số tài khoản lúc gọi xác nhận'] };

  const nhoTam = {
    lay(k) { try { return JSON.parse(sessionStorage.getItem('tc_' + k)); } catch { return null; } },
    ghi(k, v) { try { if (v) sessionStorage.setItem('tc_' + k, JSON.stringify(v)); else sessionStorage.removeItem('tc_' + k); } catch { /* không lưu được thì thôi */ } }
  };

  /* ---------- biểu mẫu ---------- */
  function veForm() {
    const cu = nhoTam.lay('dat') || {}, ds = gio.lay();
    const o = (ten, nhan, them = '', kieu = 'text') => `<label class="o-dien dien-${ten}" for="o-${ten}">${nhan}<input id="o-${ten}" name="${ten}" type="${kieu}" value="${an(cu[ten])}" ${them} aria-describedby="loi-${ten}"><span class="loi" id="loi-${ten}"></span></label>`;
    const nut = (ten, ds2, chon) => Object.entries(ds2).map(([k, [t, p]]) => `<label class="lua"><input type="radio" name="${ten}" value="${k}"${k === chon ? ' checked' : ''}><span><b>${t}</b>${p}${ten === 'giao' ? `<i data-phi="${k}"></i>` : ''}</span></label>`).join('');
    cho.className = 'khung dat-khu';
    cho.innerHTML = `<h1>Gửi cho ai, ở đâu?</h1>${CO_NOI_NHAN ? '' : '<p class="dat-thu">Trang đang chạy thử, đơn gửi từ đây chưa tới tay tiệm.</p>'}
      <form class="dat-luoi" id="don" novalidate>
        <div class="dat-dien">
          <div class="dat-o">
            ${o('ten', 'Tên người nhận', 'autocomplete="name" maxlength="80" required')}
            ${o('dienThoai', 'Số điện thoại', 'autocomplete="tel" inputmode="tel" maxlength="16" required', 'tel')}
            <label class="o-dien" for="o-tinh">Tỉnh, thành phố<select id="o-tinh" name="tinh" autocomplete="address-level1" required aria-describedby="loi-tinh"><option value="">Chọn tỉnh, thành phố</option>${TINH.map(t => `<option${t === cu.tinh ? ' selected' : ''}>${t}</option>`).join('')}</select><span class="loi" id="loi-tinh"></span></label>
            ${o('phuong', 'Phường, xã', 'autocomplete="address-level2" maxlength="80" required')}
            ${o('duong', 'Số nhà, tên đường', 'autocomplete="street-address" maxlength="160" required')}
            <label class="o-dien dien-ghiChu" for="o-ghiChu">Nhắn gì thêm cho tiệm (không bắt buộc)<textarea id="o-ghiChu" name="ghiChu" rows="2" maxlength="400" placeholder="Ví dụ: gói làm quà, gọi trước khi giao">${an(cu.ghiChu)}</textarea></label>
          </div>
          <fieldset class="dat-chon"><legend>Giao kiểu nào?</legend>${nut('giao', GIAO, GIAO[cu.giao] ? cu.giao : 'thuong')}</fieldset>
          <fieldset class="dat-chon"><legend>Trả tiền kiểu nào?</legend>${nut('tra', TRA, TRA[cu.tra] ? cu.tra : 'cod')}</fieldset>
        </div>
        <aside class="hoa-don" aria-label="Đơn hàng">
          <h2>Đơn của bạn</h2>
          <ul class="hoa-don-ds">${ds.map(d => { const sp = tim(d.ma); return `<li><span class="hoa-don-hinh" style="--nen:${sp.mau[d.mau].nen}">${hinhMon(sp, d.mau, { cuc: d.cuc, viTri: d.viTri, nhan: false, moc: false })}</span><span><b>${an(sp.ten)}</b>${an(sp.mau[d.mau].ten)}, size ${d.size}${d.sl > 1 ? `, ${d.sl} chiếc` : ''}</span><span>${tien(sp.gia * d.sl)}</span></li>`; }).join('')}</ul>
          <a class="lien" href="gio-hang.html">Sửa giỏ</a>
          <dl><dt>Tiền hàng</dt><dd data-hang></dd><dt data-ten-giao></dt><dd data-phi-giao></dd><dt class="cong">Tổng</dt><dd class="cong" data-tong aria-live="polite"></dd></dl>
          <button class="nut" type="submit">Gửi đơn</button>
          <p class="loi" data-loi-gui role="alert"></p>
          ${CO_NOI_NHAN ? '<p>Tiệm gọi xác nhận trước khi gửi hàng.</p>' : ''}
        </aside>
      </form>`;
    const f = $('#don');
    tinh(f);
    f.addEventListener('input', e => { ghiTam(f); if (e.target.getAttribute('aria-invalid')) kiem(f, e.target.name); });
    f.addEventListener('change', () => { tinh(f); ghiTam(f); });
    f.addEventListener('focusout', e => { if (LUAT[e.target.name] && e.target.value) kiem(f, e.target.name); });
    f.addEventListener('submit', e => { e.preventDefault(); gui(f); });
  }
  const ghiTam = f => nhoTam.ghi('dat', Object.fromEntries(new FormData(f)));
  function tinh(f) {
    const tong = gio.tong(), kieu = f.giao.value, phi = phiGiao(tong, kieu), chu = n => n ? tien(n) : 'Miễn phí';
    $('[data-hang]', f).textContent = tien(tong);
    $('[data-ten-giao]', f).textContent = GIAO[kieu][0];
    $('[data-phi-giao]', f).textContent = chu(phi);
    $('[data-tong]', f).textContent = tien(tong + phi);
    $$('[data-phi]', f).forEach(i => { i.textContent = chu(phiGiao(tong, i.dataset.phi)); });
    return { tong, phi };
  }

  /* ---------- kiểm tra ---------- */
  const soGon = s => String(s).replace(/[\s.\-()]/g, '').replace(/^(\+?84)(?=\d{9,10}$)/, '0');
  const LUAT = {
    ten: v => v.trim().length >= 2 ? '' : 'Điền tên để shipper biết gọi ai.',
    dienThoai: v => /^0(?:[35789]\d{8}|2\d{9})$/.test(soGon(v)) ? '' : v.trim() ? 'Số này chưa đúng. Số di động có 10 chữ số, bắt đầu bằng 03, 05, 07, 08 hoặc 09.' : 'Điền số điện thoại để tiệm gọi xác nhận.',
    tinh: v => v ? '' : 'Chọn tỉnh hoặc thành phố.',
    phuong: v => v.trim().length >= 2 ? '' : 'Điền phường hoặc xã.',
    duong: v => v.trim().length >= 3 ? '' : 'Điền số nhà và tên đường.'
  };
  function kiem(f, ten) {
    if (!LUAT[ten]) return true;
    const loi = LUAT[ten](f[ten].value);
    $('#loi-' + ten).textContent = loi;
    if (loi) f[ten].setAttribute('aria-invalid', 'true'); else f[ten].removeAttribute('aria-invalid');
    return !loi;
  }

  /* ---------- lên đơn ---------- */
  let maDon = null; // gửi lại vì mạng lỗi thì vẫn giữ mã cũ, để nơi nhận biết là cùng một đơn
  function taoMa() {
    const n = new Date(), chu = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', so = new Uint8Array(4), hai = x => String(x).padStart(2, '0');
    try { crypto.getRandomValues(so); } catch { so.forEach((_, i) => { so[i] = Math.random() * 256; }); }
    return `DS${hai(n.getDate())}${hai(n.getMonth() + 1)}-${[...so].map(x => chu[x % chu.length]).join('')}`;
  }
  function lapDon(f) {
    const { tong, phi } = tinh(f), v = k => f[k].value.trim();
    maDon = maDon || taoMa();
    const don = {
      ma: maDon, luc: new Date().toISOString(), ten: v('ten'), dienThoai: soGon(v('dienThoai')), diaChi: [v('duong'), v('phuong'), v('tinh')].join(', '), ghiChu: v('ghiChu'),
      giao: GIAO[f.giao.value][0], tra: TRA[f.tra.value][0], tienHang: tong, phiGiao: phi, tong: tong + phi,
      mon: gio.lay().map(d => { const sp = tim(d.ma); return { ...d, ten: sp.ten, tenMau: sp.mau[d.mau].ten, tenCuc: tenKhau(d), gia: sp.gia }; })
    };
    don.noiDung = [`Đơn ${don.ma}`, ...don.mon.map(m => `${m.sl} x ${m.ten}, ${m.tenMau}, size ${m.size}${m.tenCuc && ', ' + m.tenCuc}: ${tien(m.gia * m.sl)}`),
      `Tiền hàng: ${tien(don.tienHang)}`, `${don.giao}: ${phi ? tien(phi) : 'miễn phí'}`, `Tổng: ${tien(don.tong)}`, `Trả tiền: ${don.tra}`,
      `Người nhận: ${don.ten}, ${don.dienThoai}`, `Địa chỉ: ${don.diaChi}`, don.ghiChu && `Nhắn thêm: ${don.ghiChu}`].filter(Boolean).join('\n');
    return don;
  }
  async function gui(f) {
    const sai = Object.keys(LUAT).filter(k => !kiem(f, k));
    if (sai.length) { f[sai[0]].focus(); return; }
    const don = lapDon(f), nut = $('button[type="submit"]', f), loi = $('[data-loi-gui]', f);
    loi.textContent = '';
    if (TIEM.noiNhanDon) {
      nut.disabled = true; nut.textContent = 'Đang gửi';
      const cat = new AbortController(), hen = setTimeout(() => cat.abort(), 20000);
      try {
        // gửi dạng chữ thường để trình duyệt không phải hỏi trước, Google Apps Script mới nhận được
        const r = await fetch(TIEM.noiNhanDon, { method: 'POST', body: JSON.stringify(don), signal: cat.signal });
        if (!r.ok) throw new Error(r.status);
        const kq = await r.json().catch(() => ({}));
        if (kq.ok === false) throw new Error(kq.loi);
      } catch {
        nut.disabled = false; nut.textContent = 'Gửi lại';
        loi.textContent = `Đơn chưa gửi được. Bạn kiểm tra mạng rồi bấm gửi lại, hoặc gọi ${TIEM.dienThoai}.`;
        return;
      } finally { clearTimeout(hen); }
    }
    nhoTam.ghi('don', don); nhoTam.ghi('dat', null);
    gio.xoaHet();
    veXong(don);
    scrollTo(0, 0); $('h1', cho).focus();
  }

  /* ---------- gửi xong ---------- */
  function veXong(don) {
    const chat = [TIEM.zalo && [`https://zalo.me/${encodeURIComponent(TIEM.zalo)}`, 'Zalo'], TIEM.messenger && [`https://m.me/${encodeURIComponent(TIEM.messenger)}`, 'Messenger']].filter(Boolean);
    const [ten, loi] = TIEM.noiNhanDon ? ['Tiệm nhận được đơn rồi', `Mã đơn <b>${an(don.ma)}</b>. Tiệm sẽ gọi số ${an(don.dienThoai)} để xác nhận trước khi gửi hàng.`]
      : chat.length ? ['Còn một bước: gửi đơn cho tiệm', `Mã đơn <b>${an(don.ma)}</b>. Chép nội dung đơn bên dưới, mở ${chat.map(c => c[1]).join(' hoặc ')} rồi dán vào khung chat.`]
        : ['Đơn lên xong, nhưng chưa gửi đi đâu', `Mã đơn <b>${an(don.ma)}</b>. Trang này đang chạy thử nên chưa có chỗ nhận đơn. Chủ tiệm mở README.md, mục “Nhận đơn” để nối.`];
    const treo = don.mon.slice(0, 5);
    cho.className = 'xong';
    cho.innerHTML = `<div class="xong-day" aria-hidden="true"><svg viewBox="0 0 100 40" preserveAspectRatio="none"><path d="M0 0Q50 60 100 0" fill="none" stroke="#E5412D" stroke-width="3.5" vector-effect="non-scaling-stroke"/></svg>${treo.map((d, i) => { const x = (i + .5) / treo.length * .8 + .1, sp = tim(d.ma); return sp ? `<span style="--x:${x.toFixed(3)};--n:${treo.length}">${hinhMon(sp, d.mau, { cuc: d.cuc, viTri: d.viTri, nhan: false, ve: true })}</span>` : ''; }).join('')}</div>
      <div class="khung xong-luoi"><div><h1 tabindex="-1">${ten}</h1><p>${loi}</p>
        <div class="hang-nut"><button class="nut" type="button" data-chep>Chép nội dung đơn</button>${chat.map(([h, t]) => `<a class="nut nut-vien" href="${h}" target="_blank" rel="noopener">Mở ${t}</a>`).join('')}<a class="nut nut-vien" href="cua-hang.html">Xem thêm quần áo</a></div></div>
        <div class="hoa-don"><h2>${an(don.ma)}</h2><pre tabindex="0" aria-label="Nội dung đơn">${an(don.noiDung.split('\n').slice(1).join('\n'))}</pre></div></div>`;
    document.title = `${ten} | ${TIEM.ten}`;
    $('[data-chep]').addEventListener('click', async () => {
      let duoc = false;
      try { await navigator.clipboard.writeText(don.noiDung); duoc = true; } catch { // trình duyệt cũ hoặc chặn quyền: bôi đen rồi chép
        const t = document.createElement('textarea'); t.value = don.noiDung; t.className = 'an'; document.body.append(t); t.select();
        try { duoc = document.execCommand('copy'); } catch { /* chịu */ } t.remove();
      }
      hienBao(`<span class="bao-chu"><b>${duoc ? 'Đã chép' : 'Chưa chép được'}</b>${duoc ? 'Dán vào khung chat hoặc ghi chú đều được.' : 'Bạn bôi đen nội dung đơn rồi chép tay giúp tiệm.'}</span>`);
    });
  }

  const xong = nhoTam.lay('don');
  if (gio.dem()) { nhoTam.ghi('don', null); veForm(); }
  else if (xong && xong.ma && Array.isArray(xong.mon)) veXong(xong);
  else {
    cho.className = 'trong-tron';
    cho.innerHTML = `${window.CHUNG.dayTrong}<h1>Chưa có gì để đặt</h1><p>Giỏ đang trống. Chọn một món rồi quay lại đây nhé.</p><a class="nut" href="cua-hang.html">Xem quần áo</a>`;
  }
});
