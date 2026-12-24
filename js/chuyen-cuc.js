/* chuyen-cuc.js: hàng cúc phóng to, mười hai bìa cúc kiểu tiệm tạp hoá, hình minh hoạ bốn bước khâu. */
(function () {
  'use strict';
  const { $, $$, an, cucCuaBan, chonCuc, hienBao, itDong, tim, cucCua } = window.CHUNG;
  const { cuc, cucSvg, mon, pha, CUC } = window.VE;
  const MAN = '#3D0F24', CHI = '#E5412D';

  /* ---------- cận cảnh hàng cúc ---------- */
  const ao = window.HANG_MAU.find(h => h.ma === 'so-mi-la-sen-mo');
  const veCan = () => { $('#ke-hinh').innerHTML = mon(ao.dang, ao.mau[2].vai, { cuc: cucCua(ao), khung: '62 116 230 230' }); };

  /* ---------- bìa cúc ---------- */
  // màu dải đầu bìa, màu giấy bìa
  const BIA = {
    'ca-chua': ['#E5412D', '#FFE3DC'], 'long-dao': ['#FFB52E', '#FFF1CF'], 'hoa-mi': ['#7DB88A', '#E8F5E6'], 'bac-ha': ['#57B58C', '#DFF5EA'], 'xa-cu': ['#B79AD3', '#F1EAF9'], 'banh-quy': ['#D9994A', '#FBEBCF'],
    'go-dua': ['#7B4A2B', '#F0DFCF'], 'boc-vai': ['#5B8FD6', '#E1EDFB'], 'meo-mun': ['#2B2130', '#FFE9A8'], 'troi-xanh': ['#6DB4F0', '#E2F2FE'], 'chanh-vang': ['#FFD53D', '#FFF8D2'], 'dau-sua': ['#F78FA7', '#FFE4EA']
  };
  const CHO = [[52, 98], [120, 98], [188, 98], [52, 166], [120, 166], [188, 166]], THIEU = 4;
  function hinhBia(k, thieu) {
    const [dai, giay] = BIA[k], toi = ['ca-chua', 'go-dua', 'meo-mun', 'boc-vai'].includes(k);
    let song = 'M8 8H232V44'; // mép dưới của dải màu lượn vỏ sò
    for (let x = 232; x > 8; x -= 16) song += `a8 8 0 0 1 -16 0`;
    return `<svg viewBox="0 0 240 212" aria-hidden="true" focusable="false"><path d="M8 8H232V204H8Z" fill="${giay}"/><path d="${song}Z" fill="${dai}"/>
      <text x="120" y="34" text-anchor="middle" font-family="Calistoga, serif" font-size="${Math.min(19, 380 / window.TIEM.ten.length).toFixed(1)}" fill="${toi ? '#FFF3CC' : MAN}">${an(window.TIEM.ten)}</text>
      <path d="M8 8H232V204H8Z" fill="none" stroke="${MAN}" stroke-width="2.4"/>${[98, 166].map(y => `<path d="M22 ${y}H218" fill="none" stroke="${CHI}" stroke-width="2.2" stroke-dasharray="7 5"/>`).join('')}
      ${CHO.map(([x, y], i) => i === THIEU && thieu ? `<g><circle cx="${x}" cy="${y}" r="25" fill="${giay}"/><circle cx="${x}" cy="${y}" r="23" fill="none" stroke="${MAN}" stroke-opacity=".4" stroke-width="1.8" stroke-dasharray="4 4"/><path d="M${x - 5} ${y}c-3 -9 -13 -8 -13 -17M${x + 5} ${y}c1 9 12 5 12 15" fill="none" stroke="${CHI}" stroke-width="2.4" stroke-linecap="round"/></g>`
      : `<g data-cho="${i}">${cuc(k, x, y, 26, { khau: true })}</g>`).join('')}</svg>`;
  }
  const bia = $('#bia');
  function veBia(k, chon) {
    const li = $(`[data-k="${k}"]`, bia);
    $('.bia-hinh', li).innerHTML = hinhBia(k, chon);
    li.classList.toggle('dang-chon', chon);
    $('button', li).innerHTML = chon ? 'Đang ở trên áo bạn' : `Lấy chiếc này<span class="an">, ${an(CUC[k].ten)}</span>`;
    $('button', li).setAttribute('aria-pressed', chon);
  }
  const veHet = () => { const c = cucCuaBan(); Object.keys(CUC).forEach(k => veBia(k, k === c)); };
  bia.innerHTML = Object.keys(CUC).map(k => `<li class="bia" data-k="${k}"><div class="bia-hinh"></div><h3>${an(CUC[k].ten)}</h3><p>${an(CUC[k].chat)}</p><button class="nut nut-nho nut-vien" type="button"></button></li>`).join('');

  let bay = false;
  bia.addEventListener('click', e => {
    const n = e.target.closest('button');
    if (!n || bay) return;
    const k = n.closest('.bia').dataset.k;
    if (k === cucCuaBan()) return;
    const xong = () => {
      bay = false; chonCuc(k);
      hienBao(`<span class="bao-hinh-cuc">${cucSvg(k)}</span><span class="bao-chu"><b>${an(CUC[k].ten)} là của bạn</b>Món nào trong tiệm cũng sẽ khâu chiếc này.</span><a class="nut nut-nho" href="cua-hang.html">Xem áo</a>`);
    };
    const tu = $(`[data-cho="${THIEU}"]`, n.closest('.bia')).getBoundingClientRect(), dich = $('.dau [data-cuc-cua-ban]')?.getBoundingClientRect();
    if (itDong.matches || !dich || !document.body.animate) return xong();
    // chiếc thứ năm rời bìa, bay lên chỗ tên tiệm rồi mới tính là đã chọn
    bay = true; veBia(k, true);
    const b = document.createElement('div'), nua = r => [r.left + r.width / 2, r.top + r.height / 2], [x1, y1] = nua(tu), [x2, y2] = nua(dich), dat = (x, y, s, g) => `translate(${x - 30}px, ${y - 32}px) scale(${s}) rotate(${g}deg)`;
    b.className = 'cuc-bay-xa'; b.innerHTML = cucSvg(k); document.body.append(b);
    b.animate([{ transform: dat(x1, y1, tu.width / 60, 0) }, { transform: dat((x1 * 2 + x2) / 3, Math.min(y1, y2) + Math.abs(y1 - y2) * .3, 1.35, 160), offset: .45 }, { transform: dat(x2, y2, dich.width / 60, 360) }], { duration: 720, easing: 'cubic-bezier(.4, 0, .3, 1)' })
      .finished.then(() => { b.remove(); xong(); }, () => { b.remove(); xong(); });
  });

  /* ---------- bốn bước khâu: vải và cúc nhìn chếch từ trên xuống ---------- */
  const net = (d, m, w, them = '') => `<path d="${d}" fill="none" stroke="${m}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${them}/>`;
  const chi = d => net(d, CHI, 3);
  const manhVai = `<path d="M6 138L46 96H194L154 138Z" fill="#8FC1EA"/>${[0, 1, 2, 3, 4].map(i => `<path d="M${22 + i * 28} 138L${62 + i * 28} 96H${71 + i * 28}L${31 + i * 28} 138Z" fill="#fff" fill-opacity=".6"/>`).join('')}${net('M6 138L46 96H194L154 138Z', MAN, 2.2)}`;
  const cucChech = (y, m) => { // mặt cúc là hình bầu dục, thêm phần cạnh dày phía dưới
    const toi = pha(m, '#3D0F24', .3);
    return `<ellipse cx="100" cy="${y + 30}" rx="50" ry="13" fill="${MAN}" fill-opacity=".2"/><path d="M50 ${y}V${y + 8}A50 19 0 0 0 150 ${y + 8}V${y}Z" fill="${toi}" stroke="${MAN}" stroke-width="2.2" stroke-linejoin="round"/><ellipse cx="100" cy="${y}" rx="50" ry="19" fill="${m}" stroke="${MAN}" stroke-width="2.2"/><ellipse cx="100" cy="${y + .5}" rx="35" ry="12" fill="none" stroke="${toi}" stroke-width="2"/>`
      + [[90, -4], [110, -4], [90, 4], [110, 4]].map(([x, d]) => `<ellipse cx="${x}" cy="${y + d}" rx="3.6" ry="2.1" fill="${MAN}"/>`).join('');
  };
  const kim = them => `<g ${them}><path d="M0 62C-4 44 -4.4 16 -3.4 0C-3 -5 3 -5 3.4 0C4.4 16 4 44 0 62Z" fill="#E9EBF2" stroke="${MAN}" stroke-width="1.8" stroke-linejoin="round"/>${net('M0 2V11', MAN, 2.4)}</g>`; // lỗ kim ở trên, mũi kim ở dưới
  const BUOC = {
    xau: () => chi('M150 42C178 30 194 50 180 70C164 92 112 84 92 104C78 118 92 136 110 130M150 42C168 42 180 54 172 67C156 88 104 78 84 100C68 118 88 142 110 130') + `<circle cx="111" cy="130" r="6.5" fill="${CHI}"/>` + kim('transform="translate(154 40) rotate(72) scale(1.5 2.2)"'),
    ke: m => manhVai + net('M20 121L186 108', '#3D0F24', 8.4) + net('M20 121L186 108', '#E3B36B', 5) + cucChech(72, m) + chi('M90 68V8C90 -8 128 -4 140 14C152 34 166 60 160 92') + kim('transform="translate(90 6)"'),
    qua: (m, k) => `<path d="M14 14H186V138H14Z" fill="#8FC1EA"/><path d="M40 14V138M66 14V138M92 14V138M118 14V138M144 14V138M170 14V138" stroke="#fff" stroke-width="9" stroke-opacity=".6"/>${net('M14 14H186V138H14Z', MAN, 2.2)}${cuc(k, 100, 76, 46, { khau: true })}`,
    quan: m => manhVai + `<path d="M90 66H110V112C110 117 90 117 90 112Z" fill="${CHI}" stroke="${MAN}" stroke-width="2"/>` + [82, 90, 98, 106].map(y => net(`M90 ${y}Q100 ${y + 5} 110 ${y}`, '#8E1F12', 1.8)).join('') + cucChech(44, m).replace(/<ellipse[^>]*fill-opacity="\.2"\/>/, '') + net('M91 41L109 47M109 41L91 47', '#FFF6DC', 2.6) + chi('M110 104C138 112 164 104 176 84') + kim('transform="translate(178 78) rotate(-152)"')
  };
  const veBuoc = () => { const k = cucCuaBan() || 'ca-chua', m = CUC[k].mau; $$('[data-buoc]').forEach(x => { x.innerHTML = `<svg viewBox="0 0 200 150" aria-hidden="true" focusable="false">${BUOC[x.dataset.buoc](m, k)}</svg>`; }); };

  const ve = () => { veCan(); veHet(); veBuoc(); };
  document.addEventListener('tiem:cuc', ve);
  ve();
})();
