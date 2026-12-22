# Tiệm Cúc

Trang web bán quần áo nữ. Món nào cũng có một chiếc cúc khác những chiếc còn lại, khách tự chọn chiếc đó trong hộp bánh quy, và chiếc cúc theo khách qua mọi trang.

Trang tĩnh, không cần cài gì. Mở `index.html` là xem được.

## Trước khi bán thật

Tên tiệm, sản phẩm, giá, câu chuyện và liên hệ đang là **ví dụ**. Cần làm theo thứ tự:

1. **Thông tin tiệm**: sửa `js/tiem.js` (tên, điện thoại, địa chỉ, Zalo, phí giao).
2. **Hàng và giá**: sửa `js/hang.js`.
3. **Nơi nhận đơn**: làm mục [Nhận đơn](#nhận-đơn). Chưa làm thì khách đặt được nhưng đơn không tới tay ai.
4. **Chính sách và câu chuyện**: đọc lại `ho-tro.html`, `chuyen-cuc.html` và khối "Mua ở tiệm thì yên tâm" trong `index.html`. Chỉ giữ những gì tiệm làm được.
5. **Tắt dòng "bản mẫu" ở chân trang**: đổi `banMau: true` thành `false` trong `js/tiem.js`.
6. **Hình khi chia sẻ link**: trong `index.html`, đổi `content="anh/chia-se.png"` thành địa chỉ đầy đủ, ví dụ `https://tenmien.vn/anh/chia-se.png`. Facebook và Zalo chỉ nhận địa chỉ đầy đủ.

Đổi tên tiệm thì sửa `ten` trong `js/tiem.js`, rồi tìm và thay chữ "Tiệm Cúc" trong các tệp `.html` (tên trên thẻ trình duyệt và phần mô tả). Hình `anh/chia-se.png` cũng có tên tiệm, cần làm hình khác.

## Thêm, sửa sản phẩm

Mỗi món là một khối `{ ... }` trong `js/hang.js`. Đầu tệp có giải thích từng dòng. Thêm món mới thì chép nguyên một khối, đổi `ma` cho khác, rồi sửa phần còn lại.

**Thay hình vẽ bằng ảnh chụp:** bỏ ảnh vào thư mục `anh`, rồi thêm `anh: [...]` vào màu tương ứng. Ảnh đứng, tỉ lệ 3:4, rộng khoảng 1200 px là vừa. Tấm đầu dùng làm ảnh bìa.

```js
{ ten: 'Trắng sữa', nen: NEN.troi, anh: ['anh/mo-trang-1.jpg', 'anh/mo-trang-2.jpg'], vai: { ... } }
```

**Báo hết size:** thêm vào `het`, ví dụ `het: { 'Caro đỏ': ['XL'] }`.

## Nhận đơn

Chọn một trong hai cách.

**Cách nhanh, qua Zalo hoặc Messenger.** Điền `zalo` hoặc `messenger` trong `js/tiem.js`. Khách điền xong thì bấm chép đơn, rồi dán vào khung chat với tiệm.

**Cách tự động, vào Google Sheet.** Đơn tự ghi vào bảng và có thư báo.

Tên nút trong ngoặc là bản tiếng Anh, bản tiếng Việt của Google có thể ghi hơi khác.

1. Tạo một Google Sheet mới, vào **Tiện ích mở rộng > Apps Script** (Extensions > Apps Script).
2. Xoá hết chữ có sẵn, dán toàn bộ tệp `google-sheet/nhan-don.gs` vào, bấm lưu.
3. Bấm **Triển khai > Tuỳ chọn triển khai mới** (Deploy > New deployment), chọn loại **Ứng dụng web** (Web app). Mục *Thực thi với tư cách* (Execute as) chọn **Tôi** (Me), mục *Người có quyền truy cập* (Who has access) chọn **Bất kỳ ai** (Anyone).
4. Google hỏi quyền ghi vào Sheet và gửi thư: chọn tài khoản của bạn. Nếu hiện cảnh báo "ứng dụng chưa được xác minh" thì bấm **Nâng cao** (Advanced) rồi đi tiếp. Cảnh báo này hiện vì đoạn mã nằm trong tài khoản của riêng bạn, Google chưa duyệt.
5. Chép địa chỉ kết thúc bằng `/exec`, dán vào `noiNhanDon` trong `js/tiem.js`.
6. Tự đặt một đơn thử và xem đơn có hiện trong Sheet không.

Đổi giá trong `js/hang.js` thì đổi cả bảng `GIA` trong Apps Script, rồi vào **Triển khai > Quản lý các tuỳ chọn triển khai** (Manage deployments), bấm sửa và chọn phiên bản mới. Cột "Dò tiền" trong Sheet cho biết đơn nào có số tiền không khớp.

> Đoạn mã này đã thử bằng Google Sheet giả lập trên máy, chưa thử trên tài khoản Google thật. Đừng bỏ qua bước 6.

Trang không thu tiền trực tuyến. Khách trả khi nhận hàng, hoặc chuyển khoản sau khi tiệm gọi xác nhận.

## Đưa lên mạng bằng GitHub Pages

Vào **Settings > Pages** của kho này, mục *Source* chọn **Deploy from a branch**, chọn nhánh và thư mục `/ (root)`, bấm **Save**. Vài phút sau có địa chỉ.

Chỗ khác như Netlify, Cloudflare Pages hay hosting thường: tải nguyên cả thư mục lên là chạy.

## Các tệp

| Tệp | Để làm gì |
| --- | --- |
| `index.html` | Trang chủ |
| `cua-hang.html` | Cả tiệm, có tìm và lọc |
| `san-pham.html` | Một món, chọn màu, size, cúc và chỗ khâu cúc |
| `phoi-do.html` | Vuốt áo và quần váy để phối bộ |
| `chon-size.html` | Kéo thước dây ra size |
| `chuyen-cuc.html` | Câu chuyện, mười hai loại cúc, cách tự khâu |
| `ho-tro.html` | Giao hàng, đổi trả, liên hệ |
| `gio-hang.html`, `thanh-toan.html` | Giỏ và đặt hàng |
| `404.html` | Khi đường dẫn sai |
| `js/tiem.js`, `js/hang.js` | Hai tệp tiệm hay sửa nhất |
| `js/ve.js`, `js/canh.js` | Vẽ quần áo, cúc và hình trang trí |
| `js/chung.js` | Đầu trang, chân trang, giỏ hàng, ô sản phẩm |
| `css/tiem.css`, `css/trang.css` | Màu, chữ và cách xếp. Bảng màu nằm ở đầu `tiem.css` |
| `anh/` | Hình khi chia sẻ link và biểu tượng khi lưu trang ra màn hình điện thoại. Ảnh chụp sản phẩm cũng bỏ vào đây |
| `google-sheet/nhan-don.gs` | Đoạn mã nhận đơn, dán vào Google Apps Script |

Chữ dùng Calistoga và Livvic, giấy phép mở SIL OFL 1.1, đã kèm trong thư mục `fonts`.
