/* chon-size.js: năm chiếc thước dây kéo được, ra size áo, size quần váy và size đầm.
   Bảng size nằm ở hang.js, cách tính nằm ở goiYSize trong chung.js. */
(function () {
  'use strict';
  const { $, $$, kho, goiYSize, nhoSize, itDong } = window.CHUNG;
  const S = window.SIZE, f = $('#co');

  // tu, den: hai đầu thước. nho, lon: số còn tin được khi khách tự gõ.
  const DO = {
    cao: { ten: 'Chiều cao', dv: 'cm', tu: 140, den: 180, nho: 130, lon: 195, bd: 158 },
    nang: { ten: 'Cân nặng', dv: 'kg', tu: 35, den: 80, nho: 28, lon: 130, bd: 49 },
    nguc: { ten: 'Vòng ngực', dv: 'cm', tu: 72, den: 112, nho: 60, lon: 150, chi: 'Quấn ngang chỗ đầy nhất, dây nằm ngang lưng, thở ra bình thường.' },
    eo: { ten: 'Vòng eo', dv: 'cm', tu: 56, den: 96, nho: 45, lon: 140, chi: 'Chỗ nhỏ nhất, thường cao hơn rốn hai ngón tay. Đừng hóp bụng, váy biết đấy.' },
    mong: { ten: 'Vòng mông', dv: 'cm', tu: 78, den: 118, nho: 60, lon: 160, chi: 'Chụm hai chân, quấn ngang chỗ nở nhất.' }
  };
  const VONG = ['nguc', 'eo', 'mong'];
  const hopSo = (k, v) => typeof v === 'number' && v >= DO[k].nho && v <= DO[k].lon;
  const cu = kho.lay('do', {}) || {}, so = {};
  Object.keys(DO).forEach(k => { so[k] = hopSo(k, cu[k]) ? cu[k] : DO[k].bd ?? null; });

  /* ---------- thước dây ---------- */
  function thuoc(k) {
    const d = DO[k], n = d.den - d.tu;
    let v = '';
    for (let i = 0; i <= n; i++) v += `M${i} 0V${(d.tu + i) % 10 === 0 ? 24 : (d.tu + i) % 5 === 0 ? 17 : 10}`;
    const chu = Array.from({ length: n + 1 }, (_, i) => i).filter(i => (d.tu + i) % 10 === 0).map(i => `<b style="left:${i / n * 100}%">${d.tu + i}</b>`).join('');
    return `<div class="thuoc" data-k="${k}">
      <label for="co-${k}">${d.ten}</label>
      <span class="thuoc-so">${d.chi ? `<button class="nut-chu" type="button" data-bo hidden>Bỏ số này</button>` : ''}<input id="co-${k}" type="text" inputmode="decimal" autocomplete="off" maxlength="8" placeholder="chưa đo" aria-describedby="chi-${k}">${d.dv}</span>
      <div class="thuoc-day"><i class="thuoc-vach" aria-hidden="true"><svg viewBox="0 0 ${n} 58" preserveAspectRatio="none"><path d="${v}" fill="none" stroke="#3D0F24" stroke-width="1.6" vector-effect="non-scaling-stroke"/></svg>${chu}</i>
        <input type="range" min="${d.tu}" max="${d.den}" step="${d.dv === 'kg' ? .5 : 1}" aria-label="Kéo để chọn ${d.ten.toLowerCase()}"></div>
      <p class="thuoc-chi" id="chi-${k}">${d.chi || ''}</p></div>`;
  }
  $('.co-chinh').insertAdjacentHTML('beforeend', thuoc('cao') + thuoc('nang'));
  $('.co-them').insertAdjacentHTML('beforeend', VONG.map(thuoc).join(''));
  const o = Object.fromEntries($$('.thuoc', f).map(t => [t.dataset.k, { t, chu: $('input[type="text"]', t), keo: $('input[type="range"]', t), chi: $('.thuoc-chi', t), bo: $('[data-bo]', t) }]));

  /* Khách hay gõ 1m58, 1,58 hay 158 cm, kiểu nào cũng hiểu */
  function docSo(chu, k) {
    const v = chu.trim().toLowerCase().replace(',', '.');
    let m = k === 'cao' && v.match(/^1\s*(?:m|\.)\s*(\d{1,2})$/);
    if (m) return 100 + +m[1].padEnd(2, '0');
    m = v.match(/^(\d{2,3}(?:\.\d+)?)\s*(?:cm|kg|ký|kí)?$/);
    return m ? +m[1] : NaN;
  }
  const inSo = v => String(v).replace('.', ',');

  /* ---------- ma-nơ-canh và thẻ size ---------- */
  $('#co-hinh').innerHTML = window.CANH.maNoCanh.replace('viewBox="0 0 420 560"', 'viewBox="-96 0 516 560"').replace('</svg>',
    `<g class="the-size"><path d="M190 74C120 78 60 96 6 128" fill="none" stroke="#E5412D" stroke-width="3" stroke-linecap="round"/>
      <g class="the-dua"><path d="M-14 112H26L58 146V296H-46V146Z" fill="#FFE38F" stroke="#3D0F24" stroke-width="2.6" stroke-linejoin="round"/><path d="M-9 122H21L49 151V287H-37V151Z" fill="none" stroke="#3D0F24" stroke-opacity=".45" stroke-width="1.6" stroke-dasharray="5 4"/>
      <circle cx="6" cy="130" r="7" fill="#BFDFF7" stroke="#3D0F24" stroke-width="2.4"/><g id="the-chu" text-anchor="middle" fill="#3D0F24"></g></g></g></svg>`);
  const theChu = $('#the-chu'), theDua = $('.the-dua');
  const nhanVong = Object.fromEntries($$('.ma-no-canh text').filter(t => /Ngực|Eo|Mông/.test(t.textContent)).map(t => [{ 'Ngực': 'nguc', Eo: 'eo', 'Mông': 'mong' }[t.textContent], t]));
  const TEN_VONG = { nguc: 'Ngực', eo: 'Eo', mong: 'Mông' };

  const dong = (nhan, s, y, to) => `<text x="6" y="${y}" font-family="Livvic, sans-serif" font-weight="700" font-size="15">${nhan}</text><text x="6" y="${y + to * .86 + 4}" font-family="Calistoga, serif" font-size="${to}">${s}</text>`;
  const veThe = (a, b) => a === b ? dong('Size', a, 182, a.length > 2 ? 46 : 72) : dong('Áo', a, 166, a.length > 2 ? 34 : 42) + dong('Quần, váy', b, 232, b.length > 2 ? 34 : 42);

  $('#bang-size').innerHTML = `<thead><tr><th scope="col">Size</th><th scope="col">Cao</th><th scope="col">Nặng</th><th scope="col">Ngực</th><th scope="col">Eo</th><th scope="col">Mông</th></tr></thead><tbody>${S.map(z =>
    `<tr data-s="${z.s}"><th scope="row">${z.s}</th>${['cao', 'nang', 'nguc', 'eo', 'mong'].map(k => `<td>${z[k].join('-')}</td>`).join('')}</tr>`).join('')}</tbody>`;

  /* ---------- tính size ---------- */
  let kq = null, theCu = '';
  const noi = ds => ds.length < 2 ? ds.join('') : ds.slice(0, -1).join(', ') + ' và ' + ds.at(-1);
  function tinh() {
    const { cao, nang, nguc, eo, mong } = so;
    const tren = goiYSize({ cao, nang, nguc }), duoi = goiYSize({ cao, nang, eo, mong }), lien = tren.i >= duoi.i ? tren : duoi;
    kq = { tren, duoi, lien };
    const a = tren.size, b = duoi.size, may = 'tiệm may riêng theo số đo, giá không đổi';
    let c;
    if (tren.i === duoi.i) c = a ? `Áo, quần, váy, đầm đều lấy <b>${a}</b>.` : `Bạn lớn hơn ${S.at(-1).s} một chút. Nhắn số đo, ${may}.`;
    else if (tren.i > duoi.i) c = a ? `Áo và đầm lấy <b>${a}</b>, quần và váy lấy <b>${b}</b>.` : `Quần và váy lấy <b>${b}</b>. Áo và đầm thì ${may}.`;
    else c = b ? `Áo lấy <b>${a}</b>, còn quần, váy và đầm lấy <b>${b}</b>.` : `Áo lấy <b>${a}</b>. Quần, váy và đầm thì ${may}.`;
    const nho = S[0], hoiRong = !lien.i && (VONG.some(k => so[k] && so[k] < nho[k][0] - 3) || (!VONG.some(k => so[k]) && nang < nho.nang[0] - 2));
    const co = VONG.filter(k => so[k]).map(k => DO[k].ten.toLowerCase()), thieu = !so.nguc || (!so.eo && !so.mong);
    const vi = hoiRong ? `Bạn nhỏ hơn bảng một chút nên ${nho.s} mặc sẽ hơi rộng.` : co.length ? `Tính theo ${noi(co)}${thieu ? ', phần còn lại theo chiều cao và cân nặng' : ''}.` : 'Mới tính theo chiều cao và cân nặng. Thích mặc rộng thì lấy lên một size.';
    $('#co-loi').innerHTML = `<span>${c}</span> ${vi}`;
    $('#co-gon').textContent = tren.i === duoi.i ? (a ? 'Size ' + a : 'May riêng') : `Áo ${a || 'may riêng'}, quần váy ${b || 'may riêng'}`;
    $('#co-nho').textContent = lien.vuotCo && !a && !b ? 'Nhắn số đo cho tiệm' : 'Nhớ size, đi xem đồ';

    const the = veThe(a || 'Riêng', b || 'Riêng');
    if (the !== theCu) {
      theChu.innerHTML = the;
      if (theCu && !itDong.matches && theDua.animate) theDua.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(9deg)' }, { transform: 'rotate(-6deg)' }, { transform: 'rotate(3deg)' }, { transform: 'rotate(0)' }], { duration: 900, easing: 'ease-out' });
      theCu = the;
    }
    $$('#bang-size tbody tr').forEach(r => r.classList.toggle('dung', [a, b].includes(r.dataset.s)));
    VONG.forEach(k => { nhanVong[k].textContent = TEN_VONG[k] + (so[k] ? ' ' + inSo(so[k]) : ''); $(`.do[data-do="${k}"]`).classList.toggle('co-so', !!so[k]); });
  }

  /* ---------- ghép thước với ô số ---------- */
  function ve(k, giuChu) {
    const { t, chu, keo, bo } = o[k], d = DO[k], v = so[k];
    const doan = () => { const i = Math.min(goiYSize({ cao: so.cao, nang: so.nang }).i, S.length - 1); return (S[i][k][0] + S[i][k][1]) / 2; }; // chưa đo thì cúc nằm chờ ở số hay gặp
    keo.value = v ?? doan();
    keo.setAttribute('aria-valuetext', v == null ? 'chưa đo' : `${inSo(v)} ${d.dv}`);
    t.classList.toggle('trong', v == null);
    t.style.setProperty('--p', v == null ? 0 : (Math.min(d.den, Math.max(d.tu, v)) - d.tu) / (d.den - d.tu));
    if (!giuChu) chu.value = v == null ? '' : inSo(v);
    if (bo) bo.hidden = v == null;
  }
  function baoSai(k, sai) {
    const { chu, chi } = o[k], d = DO[k];
    chi.textContent = sai ? `Số này lạ quá, thường nằm trong khoảng ${d.nho} đến ${d.lon} ${d.dv}.` : d.chi || '';
    chi.classList.toggle('loi', sai);
    if (sai) chu.setAttribute('aria-invalid', 'true'); else chu.removeAttribute('aria-invalid');
  }
  function dat(k, v, giuChu) {
    so[k] = v; baoSai(k, false); ve(k, giuChu);
    if (k === 'cao' || k === 'nang') VONG.forEach(x => { if (so[x] == null) ve(x, true); });
    kho.ghi('do', so); tinh();
  }
  Object.keys(DO).forEach(k => {
    const { t, chu, keo, bo } = o[k];
    keo.addEventListener('input', () => dat(k, +keo.value));
    keo.addEventListener('pointerup', () => { if (so[k] == null) dat(k, +keo.value); }); // chạm đúng chỗ cúc nằm chờ cũng tính là đã đo
    chu.addEventListener('input', () => {
      if (!chu.value.trim()) { if (DO[k].chi) dat(k, null, true); return; }
      const v = docSo(chu.value, k);
      if (hopSo(k, v)) dat(k, v, true);
    });
    chu.addEventListener('blur', () => {
      const rong = !chu.value.trim(), v = docSo(chu.value, k);
      if (rong || hopSo(k, v)) { baoSai(k, false); ve(k); } else baoSai(k, true);
    });
    chu.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); chu.blur(); } }); // Enter trong ô số chỉ là chốt số, không phải đi tiếp
    bo?.addEventListener('click', () => { dat(k, null); chu.focus(); });
    if (VONG.includes(k)) {
      const g = $(`.do[data-do="${k}"]`);
      t.addEventListener('focusin', () => g.classList.add('sang')); t.addEventListener('focusout', () => g.classList.remove('sang'));
      t.addEventListener('pointerenter', () => g.classList.add('sang')); t.addEventListener('pointerleave', () => { if (!t.contains(document.activeElement)) g.classList.remove('sang'); });
    }
    ve(k);
  });
  tinh();

  f.addEventListener('submit', e => {
    e.preventDefault();
    const sai = $('[aria-invalid]', f);
    if (sai) { sai.focus(); return; }
    if (!kq.tren.size && !kq.duoi.size) { location.href = 'ho-tro.html#lien-he'; return; }
    nhoSize({ tren: kq.tren.size, duoi: kq.duoi.size, lien: kq.lien.size });
    location.href = 'cua-hang.html';
  });
})();
