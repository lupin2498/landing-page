/* tiem.js: thông tin của tiệm. Sửa ở đây là cả trang đổi theo. */
window.TIEM = {
  ten: 'Tiệm Cúc',

  /* Liên hệ (đang là ví dụ, nhớ thay bằng thông tin thật) */
  dienThoai: '0123 456 789',
  email: 'chao@tiemcuc.example',
  diaChi: 'Số 12, ngõ Cúc Áo, Hà Nội',
  gioMo: '9:00 đến 21:00, cả tuần',

  /* Điền số Zalo (chỉ gồm chữ số) và tên trang Messenger thì nút nhắn tin sẽ tự hiện ra */
  zalo: '',
  messenger: '',

  /* Giao hàng, tính bằng đồng */
  phiGiao: { thuong: 25000, nhanh: 45000 },
  mienPhiGiaoTu: 500000,

  /* Địa chỉ nhận đơn. Để trống thì trang chạy thử: khách đặt được nhưng đơn chưa gửi đi đâu.
     Cách nối với Google Sheet nằm trong README.md, mục "Nhận đơn". */
  noiNhanDon: '',

  /* Đang là bản mẫu: hiện dòng nhắc ở chân trang. Đổi thành false khi mở bán thật. */
  banMau: true
};
