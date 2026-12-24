/* goi.js: đọc ảnh và gọi thợ cắt nền.
   Trang mở qua mạng thì thợ (tho.js) ngồi luồng phụ. Mở thẳng từ tệp trên máy thì trình duyệt cấm luồng phụ, nên làm ngay trên trang.
   Máy cắt nặng khoảng 4 MB, chỉ tải khi cần tới. */
(function () {
  'use strict';
  const GOC = document.currentScript.src.replace(/[^/]*$/, '');
  // máy đời cũ không có SIMD thì dùng bản chạy chậm hơn
  const SIMD = (() => { try { return WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11])); } catch { return false; } })();
  let tho = null, so = 0, hang = Promise.resolve();
  const cho = new Map();
  const nap = t => new Promise((ok, loi) => { const s = document.createElement('script'); s.src = GOC + t; s.onload = ok; s.onerror = () => loi(new Error('Không tải được máy cắt nền')); document.head.append(s); });

  const taiCho = async () => { // làm ngay trên trang
    for (const t of ['tf-core.js', 'tf-wasm.js', SIMD ? 'wasm-simd.js' : 'wasm-thuong.js', 'mo-hinh.js']) await nap(t);
    if (!window.CAT) await nap('xu-ly.js');
    return (px, w, h) => window.CAT.catNen(px, w, h);
  };
  const luongPhu = () => new Promise((ok, loi) => {
    const w = new Worker(GOC + 'tho.js' + (SIMD ? '' : '?may=thuong')); // file:// thì dòng này báo lỗi ngay
    const hong = () => { cho.forEach(c => c[1](new Error('Thợ cắt nền dừng giữa chừng'))); cho.clear(); tho = null; w.terminate(); loi(new Error('Không mở được luồng phụ')); };
    w.onerror = hong;
    w.onmessage = e => {
      if (e.data.san) return ok((px, a, b) => new Promise((x, y) => { const id = ++so; cho.set(id, [x, y]); w.postMessage({ id, px, w: a, h: b }, [px.buffer]); }));
      const c = cho.get(e.data.id); cho.delete(e.data.id);
      if (c) e.data.loi ? c[1](new Error(e.data.loi)) : c[0](e.data.kq);
    };
  });
  /* Dọn sẵn đồ nghề. Gọi trước lúc cần thì ảnh đầu tiên đỡ phải chờ. */
  const san = () => tho || (tho = luongPhu().catch(taiCho).catch(e => { tho = null; throw e; }));

  /* Đọc một tệp ảnh, xoay đúng chiều, thu về cạnh dài tối đa `to` điểm */
  async function doc(tep, to) {
    const u = URL.createObjectURL(tep), a = new Image();
    try { a.src = u; await a.decode(); } catch { URL.revokeObjectURL(u); throw new Error('Không đọc được ảnh này'); }
    const t = Math.min(1, to / Math.max(a.naturalWidth, a.naturalHeight)), c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(a.naturalWidth * t)); c.height = Math.max(1, Math.round(a.naturalHeight * t));
    const g = c.getContext('2d', { willReadFrequently: true });
    g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); // ảnh PNG đã cắt nền sẵn thì lót nền trắng
    g.imageSmoothingQuality = 'high'; g.drawImage(a, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
    return c;
  }
  /* Cắt nền một tấm canvas. Nhiều ảnh thì xếp hàng làm lần lượt. Trả về { px, w, h, al, vung } hoặc null nếu không thấy món đồ nào. */
  function cat(canvas) {
    const viec = async () => { const f = await san(), w = canvas.width, h = canvas.height; return f(canvas.getContext('2d').getImageData(0, 0, w, h).data, w, h); };
    return hang = hang.then(viec, viec);
  }
  window.CATNEN = { san, doc, cat };
})();
