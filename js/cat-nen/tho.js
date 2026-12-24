/* tho.js: người thợ cắt nền, ngồi ở luồng phụ để trang không bị đứng hình trong lúc cắt.
   Dọn đồ nghề xong thì báo { san: true }. Mỗi lần nhận một ảnh { id, px, w, h }, làm xong trả về { id, kq } hoặc { id, loi }. */
'use strict';
importScripts('tf-core.js', 'tf-wasm.js', new URL(self.location).searchParams.get('may') === 'thuong' ? 'wasm-thuong.js' : 'wasm-simd.js', 'mo-hinh.js', 'xu-ly.js');
self.onmessage = async e => {
  const { id, px, w, h } = e.data;
  try {
    const kq = await self.CAT.catNen(px, w, h);
    self.postMessage({ id, kq }, kq ? [kq.px.buffer, kq.al.buffer] : []);
  } catch (loi) { self.postMessage({ id, loi: String(loi && loi.message || loi) }); }
};
self.postMessage({ san: true });
