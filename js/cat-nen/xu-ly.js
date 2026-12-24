/* xu-ly.js: từ một tấm ảnh chụp ra một món đồ đã cắt nền, có viền, có chỗ treo và chỗ ướm.
   Chạy trong trình duyệt của chủ tiệm, ảnh không gửi đi đâu.
   Phần nặng (catNen) chạy trong tho.js, phần nhẹ (gonLai, canh) chạy ngay trên trang Treo đồ. */
(function (G) {
  'use strict';
  const kep = (v, a, b) => v < a ? a : v > b ? b : v;
  const muot = (a, b, x) => { const t = kep((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

  /* ---------- mô hình U²-Net-P chạy bằng TensorFlow.js ---------- */
  const giaiMa = s => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; };
  function so16(u8) { // số thực 16 bit sang 32 bit
    const u = new Uint16Array(u8.buffer), f = new Float32Array(u.length);
    for (let i = 0; i < u.length; i++) { const h = u[i], d = h & 0x8000 ? -1 : 1, e = h >> 10 & 31, m = h & 1023; f[i] = d * (e ? 2 ** (e - 15) * (1 + m / 1024) : m * 2 ** -24); }
    return f;
  }
  let trong = null;
  async function moMay() {
    const { tf, TF_WASM, MO_HINH } = G;
    const u = URL.createObjectURL(new Blob([giaiMa(TF_WASM)], { type: 'application/wasm' }));
    tf.wasm.setWasmPaths({ 'tfjs-backend-wasm.wasm': u, 'tfjs-backend-wasm-simd.wasm': u, 'tfjs-backend-wasm-threaded-simd.wasm': u });
    if (!await tf.setBackend('wasm')) throw new Error('Trình duyệt không mở được máy cắt nền');
    await tf.ready(); URL.revokeObjectURL(u);
    const v = so16(giaiMa(MO_HINH.so)); let o = 0;
    trong = MO_HINH.lenh.map(l => {
      if (l[0] !== 'c') return null;
      const [, , k, a, b] = l, n = k * k * a * b, w = tf.tensor4d(v.subarray(o, o + n), [k, k, a, b]); o += n;
      const c = tf.tensor1d(v.subarray(o, o + b)); o += b;
      return [w, c];
    });
    G.TF_WASM = null; MO_HINH.so = '';
  }
  /* Bảng lệnh: c tích chập, r relu, m gộp 2x2, z đổi cỡ, g ghép kênh, a cộng, s sigmoid. Số đi sau là thứ tự kết quả cần dùng. */
  function chay(x) {
    const { tf } = G, L = G.MO_HINH.lenh, con = new Array(L.length + 1).fill(0), t = [x];
    const vao = l => l[0] === 'g' || l[0] === 'a' ? l.slice(1) : [l[1]];
    L.forEach(l => vao(l).forEach(i => { con[i]++; }));
    for (let i = 0; i < L.length; i++) {
      const l = L[i], a = t[l[1]]; let r, gop = false;
      if (l[0] === 'c') {
        const s = L[i + 1]; gop = s && s[0] === 'r' && s[1] === i + 1 && con[i + 1] === 1;
        r = tf.fused.conv2d({ x: a, filter: trong[i][0], bias: trong[i][1], strides: 1, pad: 'same', dilations: l[5], activation: gop ? 'relu' : 'linear' });
      } else if (l[0] === 'r') r = tf.relu(a);
      else if (l[0] === 'm') r = tf.maxPool(a, 2, 2, 'same');
      else if (l[0] === 'z') r = tf.image.resizeBilinear(a, [l[2], l[3]], false, true);
      else if (l[0] === 'g') r = tf.concat(vao(l).map(j => t[j]), 3);
      else if (l[0] === 'a') r = tf.add(a, t[l[2]]);
      else r = tf.sigmoid(a);
      vao(l).forEach(j => { if (!--con[j]) { t[j].dispose(); t[j] = null; } });
      if (gop) { t.push(null); i++; }
      t.push(r);
    }
    return t[L.length];
  }
  /* rgba 320x320 vào, mặt nạ mềm 0..1 ra */
  async function matNa(rgba) {
    if (!trong) await moMay();
    const { tf } = G, N = 320 * 320, f = new Float32Array(N * 3);
    let lon = 1;
    for (let i = 0; i < N * 4; i++) if (i % 4 < 3 && rgba[i] > lon) lon = rgba[i];
    for (let i = 0; i < N; i++) { f[i * 3] = (rgba[i * 4] / lon - .485) / .229; f[i * 3 + 1] = (rgba[i * 4 + 1] / lon - .456) / .224; f[i * 3 + 2] = (rgba[i * 4 + 2] / lon - .406) / .225; }
    const y = chay(tf.tensor4d(f, [1, 320, 320, 3])), v = Float32Array.from(await y.data()); y.dispose();
    let a = 1, b = 0;
    for (const q of v) { if (q < a) a = q; if (q > b) b = q; }
    for (let i = 0; i < N; i++) v[i] = (v[i] - a) / (b - a + 1e-6);
    return v;
  }

  /* ---------- đồ nghề xử lý ảnh ---------- */
  /* Trung bình trong ô vuông bán kính r, tính bằng cách trượt nên to nhỏ gì cũng nhanh như nhau */
  function loc(src, w, h, r) {
    const t = new Float32Array(w * h), o = new Float32Array(w * h);
    for (let y = 0; y < h; y++) {
      const g = y * w; let s = 0, n = 0;
      for (let x = 0; x < Math.min(r, w); x++) { s += src[g + x]; n++; }
      for (let x = 0; x < w; x++) { if (x + r < w) { s += src[g + x + r]; n++; } if (x - r - 1 >= 0) { s -= src[g + x - r - 1]; n--; } t[g + x] = s / n; }
    }
    const cot = new Float32Array(w); let n = 0;
    for (let y = 0; y < Math.min(r, h); y++) { n++; for (let x = 0; x < w; x++) cot[x] += t[y * w + x]; }
    for (let y = 0; y < h; y++) {
      if (y + r < h) { n++; for (let x = 0, g = (y + r) * w; x < w; x++) cot[x] += t[g + x]; }
      if (y - r - 1 >= 0) { n--; for (let x = 0, g = (y - r - 1) * w; x < w; x++) cot[x] -= t[g + x]; }
      for (let x = 0, g = y * w; x < w; x++) o[g + x] = cot[x] / n;
    }
    return o;
  }
  function phongTo(m, a, b, w, h) { // kéo mặt nạ a x b lên w x h
    const o = new Float32Array(w * h);
    for (let y = 0; y < h; y++) {
      const v = kep((y + .5) * b / h - .5, 0, b - 1), y0 = v | 0, y1 = Math.min(b - 1, y0 + 1), fy = v - y0;
      for (let x = 0; x < w; x++) {
        const u = kep((x + .5) * a / w - .5, 0, a - 1), x0 = u | 0, x1 = Math.min(a - 1, x0 + 1), fx = u - x0;
        o[y * w + x] = (m[y0 * a + x0] * (1 - fx) + m[y0 * a + x1] * fx) * (1 - fy) + (m[y1 * a + x0] * (1 - fx) + m[y1 * a + x1] * fx) * fy;
      }
    }
    return o;
  }
  /* Tách các mảng dính liền: trả về nhãn từng điểm và diện tích từng mảng */
  function tachMang(dung, w, h) {
    const n = new Int32Array(w * h), dt = [0], ngan = new Int32Array(w * h), bien = [0];
    for (let i = 0; i < w * h; i++) {
      if (!dung(i) || n[i]) continue;
      const k = dt.length; let d = 0, c = 0, b = 0; ngan[c++] = i; n[i] = k;
      while (c) {
        const j = ngan[--c], x = j % w; d++;
        if (x === 0 || x === w - 1 || j < w || j >= w * (h - 1)) b = 1;
        if (x > 0 && !n[j - 1] && dung(j - 1)) { n[j - 1] = k; ngan[c++] = j - 1; }
        if (x < w - 1 && !n[j + 1] && dung(j + 1)) { n[j + 1] = k; ngan[c++] = j + 1; }
        if (j >= w && !n[j - w] && dung(j - w)) { n[j - w] = k; ngan[c++] = j - w; }
        if (j < w * (h - 1) && !n[j + w] && dung(j + w)) { n[j + w] = k; ngan[c++] = j + w; }
      }
      dt.push(d); bien.push(b);
    }
    return { n, dt, bien };
  }

  /* Nền trơn (tường trắng, tấm vải một màu): loang màu nền từ mép ảnh vào.
     Trả về mặt nạ nền, hoặc null nếu nền không đủ trơn. */
  function nenTron(R, Gr, B, m, w, h) {
    const vien = Math.max(2, Math.round(Math.min(w, h) * .025)), ds = [[], [], []];
    let nen = 0, tong = 0;
    for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) {
      if (x >= vien && x < w - vien && y >= vien && y < h - vien) { x = Math.max(x, w - vien - 2); continue; }
      const i = y * w + x; tong++;
      if (m[i] < .15) { nen++; ds[0].push(R[i]); ds[1].push(Gr[i]); ds[2].push(B[i]); }
    }
    if (nen < tong * .45) return null;
    const giua = a => a.sort((p, q) => p - q)[a.length >> 1];
    const c = ds.map(a => giua(a.slice())), lech = giua(ds[0].map((v, i) => Math.max(Math.abs(v - c[0]), Math.abs(ds[1][i] - c[1]), Math.abs(ds[2][i] - c[2]))));
    const gan = ds[0].filter((v, i) => Math.max(Math.abs(v - c[0]), Math.abs(ds[1][i] - c[1]), Math.abs(ds[2][i] - c[2])) < .1).length / ds[0].length;
    if (gan < .86 || lech > .045) return null;
    const T = kep(lech * 3 + .022, .03, .075), khac = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) khac[i] = Math.max(Math.abs(R[i] - c[0]), Math.abs(Gr[i] - c[1]), Math.abs(B[i] - c[2]));
    const nhe = loc(khac, w, h, 1), { n, dt, bien } = tachMang(i => nhe[i] < T, w, h), nenO = new Uint8Array(w * h);
    let lan = 0, chac = 0;
    for (let i = 0; i < w * h; i++) {
      const k = n[i]; if (k && (bien[k] || dt[k] > w * h * .004)) nenO[i] = 1;
      if (m[i] > .92) { chac++; if (nenO[i]) lan++; }
    }
    return { nenO, khac, T, lan: lan / Math.max(1, chac) };
  }

  /* Mặt nạ 320 thô thành đường cắt sắc ở cỡ ảnh thật. Trả về độ đục 0..255 từng điểm. */
  function tinhChinh(px, w, h, m320) {
    const N = w * h, R = new Float32Array(N), Gr = new Float32Array(N), B = new Float32Array(N), X = new Float32Array(N);
    for (let i = 0; i < N; i++) { R[i] = px[i * 4] / 255; Gr[i] = px[i * 4 + 1] / 255; B[i] = px[i * 4 + 2] / 255; X[i] = R[i] * .3 + Gr[i] * .59 + B[i] * .11; }
    const m = phongTo(m320, 320, 320, w, h), co = Math.max(w, h);

    // lọc có dẫn: ép đường viền của mặt nạ chạy theo mép vải trong ảnh
    const r = Math.max(3, Math.round(co * .012)), eps = 6e-4;
    const mI = loc(X, w, h, r), mP = loc(m, w, h, r), t1 = new Float32Array(N), t2 = new Float32Array(N);
    for (let i = 0; i < N; i++) { t1[i] = X[i] * X[i]; t2[i] = X[i] * m[i]; }
    const cII = loc(t1, w, h, r), cIP = loc(t2, w, h, r), a = new Float32Array(N), b = new Float32Array(N);
    for (let i = 0; i < N; i++) { a[i] = (cIP[i] - mI[i] * mP[i]) / (cII[i] - mI[i] * mI[i] + eps); b[i] = mP[i] - a[i] * mI[i]; }
    const mA = loc(a, w, h, r), mB = loc(b, w, h, r), q = new Float32Array(N);
    for (let i = 0; i < N; i++) q[i] = kep(mA[i] * X[i] + mB[i], 0, 1);

    // so màu với vải ở gần và với nền ở gần: điểm nào giống bên nào thì về bên đó
    const rr = Math.max(6, Math.round(co * .026)), wf = new Float32Array(N), wb = new Float32Array(N);
    for (let i = 0; i < N; i++) { wf[i] = q[i] > .93 ? 1 : 0; wb[i] = q[i] < .07 ? 1 : 0; }
    const tb = (c, k) => { const t = new Float32Array(N); for (let i = 0; i < N; i++) t[i] = c[i] * k[i]; return loc(t, w, h, rr); };
    const nF = loc(wf, w, h, rr), nB = loc(wb, w, h, rr), F = [R, Gr, B].map(c => tb(c, wf)), K = [R, Gr, B].map(c => tb(c, wb)), al = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      if (wf[i]) { al[i] = 1; continue; }
      if (wb[i]) { al[i] = 0; continue; }
      let v = q[i];
      if (nF[i] > .004 && nB[i] > .004) {
        let tu = 0, mau = 0;
        for (let k = 0; k < 3; k++) { const c = [R, Gr, B][k][i], f = F[k][i] / nF[i], g = K[k][i] / nB[i]; tu += (c - g) * (f - g); mau += (f - g) ** 2; }
        const tin = muot(.006, .06, mau) * .8; // hai màu càng khác nhau thì càng tin phép so này
        v = v * (1 - tin) + kep(tu / (mau + 1e-5), 0, 1) * tin;
      }
      al[i] = muot(.22, .78, v);
    }

    // nền trơn thì sửa lại theo màu nền: rõ mép hơn, bỏ được khoảng trống giữa hai ống quần
    const nt = nenTron(R, Gr, B, m, w, h);
    if (nt && nt.lan < .3) for (let i = 0; i < N; i++) {
      if (nt.nenO[i]) al[i] = Math.min(al[i], muot(nt.T * .55, nt.T, nt.khac[i]) * (m[i] > .3 ? 1 : 0));
      else if (m[i] > .35) al[i] = Math.max(al[i], muot(nt.T, nt.T * 2.2, nt.khac[i]) * muot(.35, .7, m[i]));
    }

    // bỏ vụn, giữ mảng lớn nhất và các mảng đủ to; lấp các lỗ thủng nhỏ
    const { n, dt } = tachMang(i => al[i] > .5, w, h), to = Math.max(...dt);
    for (let i = 0; i < N; i++) { const k = n[i]; if (k ? dt[k] < to * .06 : al[i] > 0 && !ganMang(n, i, w, h, dt, to)) al[i] = 0; }
    const lo = tachMang(i => al[i] <= .5, w, h);
    for (let i = 0; i < N; i++) { const k = lo.n[i]; if (k && !lo.bien[k] && lo.dt[k] < to * .004) al[i] = 1; }
    // cắt bỏ tua, gai ở mép: chỗ nào nhô ra quá mảnh thì bỏ
    const ra = new Uint8Array(N), rg = Math.max(2, Math.round(co * .005)), tron = loc(loc(al, w, h, rg), w, h, rg), mem = loc(al, w, h, 1);
    for (let i = 0; i < N; i++) ra[i] = Math.round(255 * Math.min(muot(.38, .92, mem[i]), muot(.3, .48, tron[i]))); // co vào nửa điểm ảnh cho khỏi dính viền nền
    return ra;
  }
  function ganMang(n, i, w, h, dt, to) { // điểm mờ sát mép một mảng được giữ
    const x = i % w, y = (i / w) | 0;
    for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) { const X = x + a, Y = y + b; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const k = n[Y * w + X]; if (k && dt[k] >= to * .06) return true; }
    return false;
  }
  /* Điểm nửa trong nửa ngoài còn dính màu nền: thay bằng màu vải ở sát bên */
  function tayVien(px, al, w, h) {
    const N = w * h, k = new Float32Array(N); for (let i = 0; i < N; i++) k[i] = al[i] > 250 ? 1 : 0;
    const n = loc(k, w, h, 3), F = [0, 1, 2].map(c => { const t = new Float32Array(N); for (let i = 0; i < N; i++) t[i] = px[i * 4 + c] * k[i]; return loc(t, w, h, 3); });
    for (let i = 0; i < N; i++) {
      if (al[i] && al[i] < 250 && n[i] > .02) { const a = al[i] / 255; for (let c = 0; c < 3; c++) px[i * 4 + c] = px[i * 4 + c] * a + F[c][i] / n[i] * (1 - a); }
      px[i * 4 + 3] = al[i];
    }
  }

  /* ---------- đường viền: để dán viền trắng và đổ bóng ----------
     Đi vòng quanh mép mặt nạ rồi bỏ bớt điểm thừa, ra một chuỗi path ngắn. */
  function duongVien(al, w, h) {
    const b = Math.max(1, Math.round(Math.max(w, h) / 420)), a = Math.ceil(w / b) + 2, c = Math.ceil(h / b) + 2, m = new Float32Array(a * c);
    for (let y = 0; y < c - 2; y++) for (let x = 0; x < a - 2; x++) {
      let s = 0, n = 0;
      for (let j = y * b; j < Math.min(h, y * b + b); j++) for (let i = x * b; i < Math.min(w, x * b + b); i++) { s += al[j * w + i]; n++; }
      m[(y + 1) * a + x + 1] = s / n / 255;
    }
    const k = loc(m, a, c, 1); // là phẳng mép
    // đi theo cạnh ô, bên trong nằm về một phía
    const o = (x, y) => x >= 0 && y >= 0 && x < a && y < c && k[y * a + x] > .5, nut = new Map();
    const ghi = (x1, y1, x2, y2) => { const kh = y1 * (a + 1) + x1; if (!nut.has(kh)) nut.set(kh, []); nut.get(kh).push([x2, y2]); };
    for (let y = 0; y <= c; y++) for (let x = 0; x <= a; x++) {
      if (o(x, y) !== o(x, y - 1)) o(x, y) ? ghi(x, y, x + 1, y) : ghi(x + 1, y, x, y);
      if (o(x, y) !== o(x - 1, y)) o(x, y) ? ghi(x, y + 1, x, y) : ghi(x, y, x, y + 1);
    }
    const vong = [];
    for (const [kh, ds] of nut) while (ds.length) {
      const dau = [kh % (a + 1), Math.floor(kh / (a + 1))], v = [dau]; let q = ds.pop();
      while (q[0] !== dau[0] || q[1] !== dau[1]) { v.push(q); const n = nut.get(q[1] * (a + 1) + q[0]); q = n.pop(); }
      vong.push(v);
    }
    const dt = v => { let s = 0; for (let i = 0; i < v.length; i++) { const p = v[i], q = v[(i + 1) % v.length]; s += p[0] * q[1] - q[0] * p[1]; } return s / 2; };
    const to = Math.max(...vong.map(v => Math.abs(dt(v))), 1);
    const giu = vong.filter(v => dt(v) > 0 ? dt(v) > to * .02 : -dt(v) > to * .012); // bỏ đốm vụn và lỗ nhỏ
    return giu.map(v => {
      // trung bình ba điểm liền nhau cho hết răng cưa, rồi bỏ điểm thừa
      const n = v.length, t = v.map((p, i) => { const q = v[(i + n - 1) % n], r = v[(i + 1) % n], u = v[(i + n - 2) % n], z = v[(i + 2) % n]; return [(u[0] + q[0] + p[0] + r[0] + z[0]) / 5, (u[1] + q[1] + p[1] + r[1] + z[1]) / 5]; });
      const nua = n >> 1, g = [...botDiem(t.slice(0, nua + 1), .55).slice(0, -1), ...botDiem([...t.slice(nua), t[0]], .55).slice(0, -1)].map(p => [Math.round((p[0] - 1) * b), Math.round((p[1] - 1) * b)]);
      let d = `M${g[0][0]} ${g[0][1]}l`, [x, y] = g[0];
      const ds = []; for (const p of g.slice(1)) { if (p[0] === x && p[1] === y) continue; ds.push(`${p[0] - x} ${p[1] - y}`); [x, y] = p; }
      return d + ds.join(' ') + 'z';
    }).join('');
  }
  function botDiem(p, e) { // Douglas-Peucker
    if (p.length < 3) return p;
    const [x1, y1] = p[0], [x2, y2] = p.at(-1), dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1; let xa = 0, k = 0;
    for (let i = 1; i < p.length - 1; i++) { const d = L > 1e-6 ? Math.abs(dy * (p[i][0] - x1) - dx * (p[i][1] - y1)) / L : Math.hypot(p[i][0] - x1, p[i][1] - y1); if (d > xa) { xa = d; k = i; } }
    return xa <= e ? [p[0], p.at(-1)] : [...botDiem(p.slice(0, k + 1), e).slice(0, -1), ...botDiem(p.slice(k), e)];
  }

  /* ---------- đo hình dáng: loại đồ, vai, cạp ----------
     Mọi món đều quy về một khung rộng 400 như các hình vẽ: đồ có vai thì cổ ở (200, 90), quần váy thì cạp ở y = 78.
     Nhờ vậy treo lên móc hay mặc lên ma-nơ-canh chỉ cần một bộ số {x, y, s}. */
  const vaiTai = d => 90 + (d - 36) * .5; // đường vai: cách trục giữa d thì cao chừng này
  function doDang(al, w, h) {
    const t = Math.max(1, Math.max(w, h) / 320), a = Math.round(w / t), c = Math.round(h / t), co = new Uint8Array(a * c);
    for (let y = 0; y < c; y++) for (let x = 0; x < a; x++) co[y * a + x] = al[Math.min(h - 1, Math.round((y + .5) * t)) * w + Math.min(w - 1, Math.round((x + .5) * t))] > 127 ? 1 : 0;
    const hang = []; let y0 = -1, y1 = 0;
    for (let y = 0; y < c; y++) {
      const r = []; let d = -1;
      for (let x = 0; x <= a; x++) { const v = x < a && co[y * a + x]; if (v && d < 0) d = x; if (!v && d >= 0) { if (x - d > 1) r.push([d, x - 1]); d = -1; } }
      hang.push(r); if (r.length) { if (y0 < 0) y0 = y; y1 = y; }
    }
    const H = y1 - y0 + 1, tai = f => hang[kep(Math.round(y0 + f * H), y0, y1)], giua = v => v.sort((p, q) => p - q)[v.length >> 1];
    const mep = r => [r[0][0], r.at(-1)[1]], dsMid = [];
    for (let f = .3; f < .97; f += .02) { const r = tai(f); if (r.length) { const [p, q] = mep(r); dsMid.push((p + q) / 2); } }
    const x0 = giua(dsMid);
    // phần thân ở một độ cao: đoạn vải chứa trục giữa
    const than = f => { const r = tai(f); return r.find(q => q[0] <= x0 && q[1] >= x0) || r.reduce((g, q) => !g || Math.abs((q[0] + q[1]) / 2 - x0) < Math.abs((g[0] + g[1]) / 2 - x0) ? q : g, null); };
    const rong = f => { const r = than(f); return r ? r[1] - r[0] + 1 : 0; }, rongHet = f => { const r = tai(f); return r.length ? r.at(-1)[1] - r[0][0] + 1 : 0; };
    // mép trên của món đồ theo từng cột
    const dinh = new Float32Array(a).fill(1e6); for (let y = c - 1; y >= 0; y--) for (const [p, q] of hang[y]) for (let x = p; x <= q; x++) dinh[x] = y;
    // hai ống quần: phía dưới có khe hở nằm ngay giữa
    let dung = 0; for (let f = .97; f > .3; f -= .01) { const r = tai(f); if (r.length >= 2 && r.some((q, i) => i && r[i - 1][1] < x0 + a * .06 && q[0] > x0 - a * .06 && q[0] - r[i - 1][1] > 1 && Math.min(q[1] - q[0], r[i - 1][1] - r[i - 1][0]) > H * .06)) dung++; }
    return { a, c, t, H, y0, y1, x0, tai, than, rong, rongHet, dinh, ong: dung / 67, giua };
  }
  /* Đoán loại đồ theo dáng: hai ống là quần; cạp phẳng và loe dần là váy; dài hoặc xoè là đầm; còn lại là áo */
  function doanLoai(D) {
    const { H, ong, rongHet, than, dinh, x0 } = D, muc = [.1, .2, .3, .4, .5, .6, .7, .8, .9], lon = D.lon = Math.max(...muc.map(rongHet));
    if (ong > .25 && rongHet(.12) > lon * .55) return ong > .42 && H / lon > 1.25 ? 'quan-dai' : 'quan-ngan';
    const w4 = rongHet(.04), nua = w4 * .36, ds = []; for (let x = Math.round(x0 - nua); x <= x0 + nua; x++) if (dinh[x] < 1e5) ds.push(dinh[x]);
    const phang = ds.length ? (Math.max(...ds) - Math.min(...ds)) / H : 1, duoi = rongHet(.85);
    if (phang < .07 && w4 > lon * .45 && D.giua(ds) - D.y0 < H * .06 && Math.max(w4, ...muc.slice(0, 6).map(rongHet)) < duoi * 1.06) return 'vay';
    const eo = Math.min(...[.4, .46, .52, .58].map(f => { const r = than(f); return r ? r[1] - r[0] : 1e6; })), xoe = D.rong(.85) / Math.max(1, eo);
    return H / lon > 1.66 || (xoe > 1.36 && eo > lon * .15) ? 'dam' : 'ao';
  }
  /* Nửa bề ngang ngực, tính bằng điểm ảnh của bản thu nhỏ */
  function nuaNguc(D, loai) {
    const { H, tai, than, rong, x0, dinh, a, giua } = D, lon = D.lon || (D.lon = Math.max(...[.1, .2, .3, .4, .5, .6, .7, .8, .9].map(D.rongHet)));
    // vai: từ cổ đi ra ngoài tới chỗ mép trên đổ dốc quá 45 độ
    const dinhVai = dau => {
      let n = 0, tot = 1e6; for (let d = Math.round(H * .04); d < a / 2 && d < H * .35; d++) { const y = dinh[Math.round(x0 + dau * d)]; if (y < tot - H * .006) { tot = y; n = d; } }
      const k = Math.max(3, Math.round(H * .03));
      for (let d = n + 2; d < a; d++) { const y = dinh[Math.round(x0 + dau * d)], z = dinh[Math.round(x0 + dau * (d + k))]; if (y === undefined || z === undefined || z > 1e5) return d; if ((z - y) / k > 1) return d + k * .3; }
      return n;
    };
    const vai = (dinhVai(-1) + dinhVai(1)) / 2;
    const ngang = f => { const q = than(f); return q && q[0] <= x0 && q[1] >= x0 ? q[1] - q[0] + 1 : D.rongHet(f); }; // hàng nào bị cổ chữ V xẻ đôi thì đo từ mép này sang mép kia
    if (loai === 'dam' || loai === 'ngu') { const t = Math.min(...[.2, .25, .3, .35, .4, .45, .5].map(ngang).filter(v => v > lon * .15)) / 2; return Math.max(4, Math.min(vai * .92, t), t * .72); }
    for (let f = .12; f < .75; f += .01) { // tay áo tách khỏi thân: đo ngay dưới nách
      const r = tai(f), q = than(f); if (r.length >= 3 && q && r[0][1] < q[0] && r.at(-1)[0] > q[1]) return Math.max(4, giua([0, .02, .04, .06, .08].map(g => rong(f + g))) / 2);
    }
    const t = giua([.45, .53, .61, .69, .77, .85].map(rong));
    if (t < lon * .84) return t / 2; // tay ngắn: phần dưới tay chính là thân
    return vai > lon * .26 && vai < lon * .38 ? vai * .95 : lon * .33; // tay buông sát thân
  }
  /* Đặt vào khung chuẩn: s là số đơn vị khung cho một điểm ảnh, (x, y) là góc trên trái của ảnh */
  const CAO = { ao: [215, 335], khoac: [240, 420], dam: [345, 560], ngu: [300, 480], vay: [165, 450], 'quan-dai': [330, 440], 'quan-ngan': [140, 290] };
  function datCho(D, loai) {
    const { H, x0, dinh, t, y0 } = D, kieu = loai === 'quan' ? (H / Math.max(D.rongHet(.5), 1) > 1.25 ? 'quan-dai' : 'quan-ngan') : loai, [thap, cao] = CAO[kieu] || CAO.ao;
    let s, y;
    D.lon = Math.max(...[.1, .2, .3, .4, .5, .6, .7, .8, .9].map(D.rongHet));
    if (kieu === 'vay' || kieu.startsWith('quan')) {
      const cap = D.giua([.02, .035, .05, .065].map(D.rongHet)) / 2;
      s = Math.min(kep(63 / Math.max(cap, 3), thap / H, cao / H), 330 / D.lon);
      const v = []; for (let d = -cap * .6; d <= cap * .6; d++) { const q = dinh[Math.round(x0 + d)]; if (q < 1e5) v.push(q); }
      y = 78 - (v.length ? D.giua(v) : y0) * s;
    } else {
      s = Math.min(kep(66 / nuaNguc(D, loai), thap / H, cao / H), 430 / D.lon);
      const r = D.tai(.025); if (r.length >= 2 && r.every(q => q[1] - q[0] < H * .08)) { const day = (r.at(-1)[0] + r.at(-1)[1] - r[0][0] - r[0][1]) / 4; s = Math.max(s * .87, Math.min(s, 66 / day)); } // hai dây: dây nằm trên vai chứ không trượt ra ngoài
      let roi = 1e6; // thả xuống tới khi chạm vai
      for (const dau of [-1, 1]) { let gan = 1e6; for (let d = 30; d <= 82; d++) { const q = dinh[Math.round(x0 + dau * d / s)]; if (q < 1e5) gan = Math.min(gan, q * s - vaiTai(d)); } if (gan < 1e5) roi = roi === 1e6 ? gan : (roi + gan) / 2; }
      y = roi < 1e5 ? -roi : 90 - y0 * s;
    }
    return { x: +(200 - x0 * s).toFixed(1), y: +y.toFixed(1), s: +(s / t).toFixed(4) };
  }

  /* ---------- màu ---------- */
  const lab = (r, g, b) => { const f = v => (v /= 255) > .04045 ? ((v + .055) / 1.055) ** 2.4 : v / 12.92, q = v => v > .008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116; r = f(r); g = f(g); b = f(b); const x = q((r * .4124 + g * .3576 + b * .1805) / .95047), y = q(r * .2126 + g * .7152 + b * .0722), z = q((r * .0193 + g * .1192 + b * .9505) / 1.08883); return [116 * y - 16, 500 * (x - y), 200 * (y - z)]; };
  function tenMau(r, g, b) {
    const [L, A, B] = lab(r, g, b), C = Math.hypot(A, B), H = (Math.atan2(B, A) * 180 / Math.PI + 360) % 360;
    if (L < 16 || (L < 24 && C < 9)) return 'Đen';
    if (C < 7) return L > 90 ? 'Trắng' : L > 70 ? 'Xám nhạt' : L > 38 ? 'Xám' : 'Xám đậm';
    if (L > 86 && C < 20 && H > 50 && H < 115) return 'Kem';
    if (H > 40 && H < 108 && C < 34 && L > 62) return 'Be';
    if (H < 22 || H >= 345) return L > 68 ? 'Hồng' : C > 42 && L > 50 ? 'Hồng đậm' : C > 48 && L > 34 ? (H < 8 || H > 345 ? 'Hồng đậm' : 'Đỏ') : 'Đỏ đô';
    if (H < 48) return L > 72 ? 'Hồng đào' : C > 52 ? 'Đỏ' : L < 48 ? 'Nâu' : 'Cam đất';
    if (H < 72) return L < 52 || C < 38 ? 'Nâu' : 'Cam';
    if (H < 104) return L < 48 ? 'Nâu rêu' : 'Vàng';
    if (H < 128) return L < 55 ? 'Xanh rêu' : 'Xanh cốm';
    if (H < 180) return L < 32 ? 'Xanh rêu' : L > 76 ? 'Xanh bạc hà' : 'Xanh lá';
    if (H < 235) return L > 74 ? 'Xanh ngọc nhạt' : 'Xanh ngọc';
    if (H < 295) return L > 68 ? 'Xanh trời' : L < 30 ? 'Xanh than' : 'Xanh dương';
    if (H < 322) return L < 26 ? 'Xanh than' : L > 70 ? 'Tím nhạt' : C > 40 && L < 50 && H < 306 ? 'Xanh dương' : 'Tím';
    return L > 72 ? 'Hồng tím' : L > 36 ? 'Tím hồng' : 'Tím mận';
  }
  function mauChinh(px, al, w, h) {
    const dem = new Map(), b = Math.max(1, Math.floor(Math.sqrt(w * h / 26000))); let tong = 0;
    for (let y = 0; y < h; y += b) for (let x = 0; x < w; x += b) {
      const i = y * w + x; if (al[i] < 250) continue;
      const r = px[i * 4], g = px[i * 4 + 1], u = px[i * 4 + 2], k = (r >> 4) << 8 | (g >> 4) << 4 | u >> 4, o = dem.get(k) || [0, 0, 0, 0]; o[0]++; o[1] += r; o[2] += g; o[3] += u; dem.set(k, o); tong++;
    }
    if (!tong) return { ma: '#CCCCCC', ten: 'Xám', nhieu: false };
    const o = [...dem.values()].map(v => ({ n: v[0], c: [v[1] / v[0], v[2] / v[0], v[3] / v[0]] })).sort((p, q) => q.n - p.n); o.forEach(v => { v.l = lab(...v.c); });
    const cum = []; // gom các ô màu gần nhau
    for (const v of o) { const g = cum.find(c => Math.hypot(c.l[0] - v.l[0], c.l[1] - v.l[1], c.l[2] - v.l[2]) < 17); if (g) { for (let k = 0; k < 3; k++) { g.c[k] = (g.c[k] * g.n + v.c[k] * v.n) / (g.n + v.n); g.l[k] = (g.l[k] * g.n + v.l[k] * v.n) / (g.n + v.n); } g.n += v.n; } else cum.push(v); }
    cum.sort((p, q) => q.n - p.n);
    const t = cum[0], ma = '#' + t.c.map(v => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase();
    const nhieu = t.n / tong < .5 && cum.filter(c => c.n / tong > .1).length > 1;
    return { ma, ten: tenMau(...t.c), nhieu };
  }

  /* ---------- cắt nền trọn một ảnh ----------
     px: điểm ảnh rgba cỡ w x h. Trả về vùng có món đồ, cạnh dài tối đa CO điểm, kèm độ đục từng điểm.
     Món đồ nhỏ xíu giữa ảnh thì phóng riêng vùng đó ra rồi nhìn lại lần nữa cho rõ mép. */
  const CO = 1100;
  function thuNho(px, w, [x0, y0, x1, y1], W, H) { // lấy vùng (x0,y0)-(x1,y1) về cỡ W x H, mỗi điểm là trung bình các điểm nó phủ lên
    const o = new Uint8ClampedArray(W * H * 4), kx = (x1 - x0) / W, ky = (y1 - y0) / H;
    for (let y = 0; y < H; y++) {
      const a = y0 + Math.floor(y * ky), b = Math.max(a + 1, Math.min(y1, y0 + Math.ceil((y + 1) * ky)));
      for (let x = 0; x < W; x++) {
        const c = x0 + Math.floor(x * kx), d = Math.max(c + 1, Math.min(x1, x0 + Math.ceil((x + 1) * kx)));
        let r = 0, g = 0, u = 0, n = 0;
        for (let j = a; j < b; j++) for (let i = c, k = (j * w + c) * 4; i < d; i++, k += 4) { r += px[k]; g += px[k + 1]; u += px[k + 2]; n++; }
        const k = (y * W + x) * 4; o[k] = r / n; o[k + 1] = g / n; o[k + 2] = u / n; o[k + 3] = 255;
      }
    }
    return o;
  }
  const dienTich = m => { let n = 0; for (const v of m) if (v > .5) n++; return n / m.length; };
  async function catNen(px, w, h) {
    const het = [0, 0, w, h]; let vung = het, m = await matNa(thuNho(px, w, het, 320, 320));
    const { n, dt } = tachMang(i => m[i] > .5, 320, 320), to = Math.max(...dt);
    if (to < 320 * 320 * .004) return null; // không thấy món đồ nào
    let a = 320, b = 320, c = 0, d = 0;
    for (let i = 0; i < 320 * 320; i++) if (n[i] && dt[n[i]] > to * .06) { const x = i % 320, y = (i / 320) | 0; if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y; }
    const le = Math.max(c - a, d - b) * .12 + 6, q = [Math.max(0, a - le) / 320, Math.max(0, b - le) / 320, Math.min(320, c + le) / 320, Math.min(320, d + le) / 320], phan = (q[2] - q[0]) * (q[3] - q[1]);
    if (phan < .72) {
      const v = [Math.floor(q[0] * w), Math.floor(q[1] * h), Math.ceil(q[2] * w), Math.ceil(q[3] * h)], m2 = await matNa(thuNho(px, w, v, 320, 320)), cu = dienTich(m) / phan, moi = dienTich(m2);
      if (moi > cu * .7 && moi < cu * 1.6) m = m2; // lần nhìn lại lệch quá thì tin lần đầu
      else { const k = new Float32Array(320 * 320); for (let y = 0; y < 320; y++) for (let x = 0; x < 320; x++) k[y * 320 + x] = m[Math.min(319, ((q[1] + (q[3] - q[1]) * (y + .5) / 320) * 320) | 0) * 320 + Math.min(319, ((q[0] + (q[2] - q[0]) * (x + .5) / 320) * 320) | 0)]; m = k; }
      vung = v;
    }
    const t = Math.min(1, CO / Math.max(vung[2] - vung[0], vung[3] - vung[1])), W = Math.round((vung[2] - vung[0]) * t), H = Math.round((vung[3] - vung[1]) * t), p = thuNho(px, w, vung, W, H);
    return { px: p, w: W, h: H, al: tinhChinh(p, W, H, m), vung }; // vung: chỗ vừa cắt nằm ở đâu trong ảnh đưa vào
  }
  /* Bỏ phần nền thừa quanh món đồ, tìm đường viền, đoán loại và màu */
  function gonLai(px, w, h, al) {
    let x0 = w, x1 = -1, y0 = h, y1 = -1, n = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (al[y * w + x] > 40) { n++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (n < w * h * .012) return null; // không thấy món đồ nào
    x0 = Math.max(0, x0 - 2); y0 = Math.max(0, y0 - 2); x1 = Math.min(w - 1, x1 + 2); y1 = Math.min(h - 1, y1 + 2);
    const a = x1 - x0 + 1, c = y1 - y0 + 1, p = new Uint8ClampedArray(a * c * 4), q = new Uint8Array(a * c);
    for (let y = 0; y < c; y++) for (let x = 0; x < a; x++) { const i = (y + y0) * w + x + x0, j = y * a + x; q[j] = al[i]; for (let k = 0; k < 3; k++) p[j * 4 + k] = px[i * 4 + k]; }
    tayVien(p, q, a, c);
    const D = doDang(q, a, c), kieu = doanLoai(D);
    return { px: p, w: a, h: c, goc: [x0, y0], d: duongVien(q, a, c), kieu, loai: kieu.startsWith('quan') ? 'quan' : kieu, mau: mauChinh(p, q, a, c), cat: x0 < 3 || y0 < 3 || x1 > w - 4 || y1 > h - 4 };
  }
  /* Chỗ khâu chiếc cúc: ngay dưới cổ áo hoặc giữa cạp, tính theo khung chuẩn. Áo mở tà thì nhích sang bên cho nằm trọn trên vải. */
  function choCuc(al, w, h, q, eo) {
    const co = (X, Y) => { const x = Math.round((X - q.x) / q.s), y = Math.round((Y - q.y) / q.s); return x >= 0 && y >= 0 && x < w && y < h && al[y * w + x] > 200; };
    const nam = (X, Y) => { for (let g = 0; g < 8; g++) if (!co(X + 15 * Math.cos(g * Math.PI / 4), Y + 15 * Math.sin(g * Math.PI / 4))) return false; return co(X, Y); };
    for (const d of [0, 8, -8, 16, -16, 26, -26, 38, -38, 52, -52]) for (let Y = eo ? 78 : 106; Y < (eo ? 130 : 240); Y += 3) if (nam(200 + d, Y)) return [200 + d, Y + (eo ? 0 : 9)];
    return [200, eo ? 96 : 150];
  }
  /* Tìm chỗ treo và chỗ khâu cúc cho một loại đồ. Chủ tiệm đổi loại thì gọi lại. */
  function canh(al, w, h, loai) {
    const eo = loai === 'vay' || loai === 'quan', q = datCho(doDang(al, w, h), loai);
    return { ...q, kep: eo, cuc: choCuc(al, w, h, q, eo) };
  }

  G.CAT = { catNen, gonLai, canh, tenMau, matNa, tinhChinh, doDang, nuaNguc };
})(typeof self !== 'undefined' ? self : globalThis);
