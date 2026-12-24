# Doleres's shop

Trang web bán quần áo nữ. Món nào cũng có một chiếc cúc khác những chiếc còn lại, khách tự chọn chiếc đó trong hộp bánh quy, và chiếc cúc theo khách qua mọi trang.

Trang tĩnh, không cần cài gì. Mở `index.html` là xem được. Địa chỉ công khai, sau khi bật [GitHub Pages](#đưa-lên-mạng-bằng-github-pages): https://lupin2498.github.io/landing-page/

## Treo đồ mới bằng ảnh chụp

1. Mở trang **Treo đồ** (`treo-do.html`), bấm **Chọn ảnh** hoặc kéo ảnh thả vào. Mỗi ảnh là một món, chọn nhiều ảnh một lúc được.
2. Tiệm tự cắt nền, đoán loại đồ và màu, móc lên dây rồi đính cúc. Bạn điền giá, sửa tên nếu cần, bấm **Treo lên tiệm**.
3. Món đó vào ngay trang chủ, cửa hàng, trang bán, phối đồ, giỏ hàng và buồng ướm thử.

Lúc này món mới chỉ nằm trong trình duyệt của bạn. Muốn khách thấy thì làm tiếp mục [Đưa đồ mới lên cho khách](#đưa-đồ-mới-lên-cho-khách).

**Chụp cho dễ cắt:** trải phẳng hoặc móc lên tường, nền trơn khác màu đồ, chụp thẳng, lấy trọn món. Nhận ảnh JPG, PNG, WebP.

**Cắt chưa đẹp** thì có ba nút ngay dưới ảnh: *Tẩy chỗ thừa* để xoá hoặc vẽ lại viền, *Chỉnh chỗ treo* để dời, phóng, xoay, và *Để nguyên ảnh*. Ảnh có người mặc nên để nguyên. Món để nguyên ảnh vẫn bán bình thường nhưng không ướm thử được.

**Một món nhiều màu:** bấm *Thêm màu khác* rồi chọn ảnh của màu đó. **Sửa, xoá:** xuống mục *Đồ đã treo*. Ở đó cũng có ô *Bày kèm 14 món vẽ mẫu*, bỏ chọn khi đã có đủ hàng thật. Khối "Dễ thương là phần nhìn thấy" ở trang chủ nói về một món vẽ mẫu nên cũng ẩn theo.

Ảnh được cắt ngay trên máy bạn, không gửi cho dịch vụ nào.

## Đưa đồ mới lên cho khách

Mục *Đồ đã treo* của trang Treo đồ hiện nút đưa lên mỗi khi có món khách chưa thấy.

**Trang đặt trên GitHub Pages.** Dán khoá GitHub rồi bấm **Đưa lên**. Ảnh và hàng mới được ghi vào kho trong một lần, từ một đến mười phút sau khách thấy. Cách lấy khoá, làm một lần dùng được 90 ngày:

1. Bấm *Lấy khoá ở đâu?*, mở trang tạo khoá của GitHub. Tên, hạn dùng và quyền ghi đã điền sẵn.
2. Mục *Repository access* chọn **Only select repositories**, chọn đúng kho này.
3. Bấm **Generate token**, chép khoá, dán vào ô.

Khoá chỉ gửi tới GitHub và mất khi đóng trình duyệt, trừ khi bạn chọn *Nhớ khoá trên máy này*. Đừng gửi khoá cho ai, đừng dán nó vào tệp nào trong kho.

**Trang đặt chỗ khác.** Bấm **Tải gói đồ mới**, giải nén đè lên thư mục trang web, rồi tải thư mục lên như lần đầu.

> Nút Đưa lên đã thử bằng GitHub giả lập, chưa thử trên kho thật. Lần đầu nên treo một món rồi mở trang ở máy khác xem có thấy không.

Trang dùng tên miền riêng thì kiểm tra `khoGitHub` trong `js/tiem.js`. Trang dựng từ nhánh khác nhánh chính thì điền thêm `nhanhGitHub`.

## Ướm thử

`uom-thu.html`: khách bấm món nào, ma-nơ-canh mặc món đó. Chọn *Ảnh của bạn* thì ướm lên ảnh của chính khách, tiệm tự tìm vai và eo, sai thì kéo bốn chấm lại. Ảnh khách không rời khỏi máy họ.

Đây là hình dán phẳng để xem màu và kiểu, không cho biết mặc có vừa không. Chọn size vẫn dựa vào `chon-size.html`.

Gửi khách một bộ mặc sẵn: `uom-thu.html?mac=ma-ao.0,ma-vay.1`. Mã món là phần sau `sp=` trong link trang bán, số sau dấu chấm là màu thứ mấy, đếm từ 0.

## Trước khi bán thật

Trừ tên tiệm, mọi thứ đang là **ví dụ**. Cần làm theo thứ tự:

1. **Thông tin tiệm**: sửa `js/tiem.js` (điện thoại, địa chỉ, Zalo, phí giao).
2. **Hàng và giá**: treo ảnh thật như trên. Muốn giữ món vẽ mẫu nào thì sửa trong `js/hang.js`.
3. **Nơi nhận đơn**: làm mục [Nhận đơn](#nhận-đơn). Chưa làm thì khách đặt được nhưng đơn không tới tay ai.
4. **Chính sách và câu chuyện**: đọc lại `ho-tro.html`, `chuyen-cuc.html` rồi lời giới thiệu đầu trang và khối "Mua ở tiệm thì yên tâm" trong `index.html`. Chỉ giữ những gì tiệm làm được.
5. **Tắt chế độ bản mẫu**: đổi `banMau: true` thành `false` trong `js/tiem.js`. Dòng nhắc ở chân trang và nút Treo đồ trên đầu trang sẽ ẩn, trang Treo đồ vẫn vào được từ chân trang.
6. **Nếu dùng tên miền riêng**: đổi địa chỉ ở hai dòng `og:url` và `og:image` trong `index.html`, để Facebook và Zalo hiện đúng hình khi chia sẻ link. Địa chỉ phải viết đầy đủ, có `https://`.

Đổi tên tiệm thì sửa `ten` trong `js/tiem.js`, rồi tìm và thay chữ "Doleres's shop" trong các tệp `.html` (tên trên thẻ trình duyệt và phần mô tả). Hình `anh/chia-se.png` cũng có tên tiệm, cần làm hình khác.

## Sửa món vẽ mẫu

Mỗi món là một khối `{ ... }` trong `js/hang.js`, đầu tệp có giải thích từng dòng. Báo hết size thì thêm vào `het`, ví dụ `het: { 'Caro đỏ': ['XL'] }`. Đồ treo bằng ảnh nằm riêng trong `du-lieu/hang-moi.js`, trang Treo đồ tự ghi, đừng sửa tay.

## Nhận đơn

Chọn một trong hai cách.

**Cách nhanh, qua Zalo hoặc Messenger.** Điền `zalo` hoặc `messenger` trong `js/tiem.js`. Khách điền xong thì bấm chép đơn, rồi dán vào khung chat với tiệm.

**Cách tự động, vào Google Sheet.** Đơn tự ghi vào bảng và có thư báo.

Tên nút trong ngoặc là bản tiếng Anh, bản tiếng Việt của Google có thể ghi hơi khác.

1. Tạo một Google Sheet mới, vào **Tiện ích mở rộng > Apps Script** (Extensions > Apps Script).
2. Xoá hết chữ có sẵn, dán toàn bộ tệp `google-sheet/nhan-don.gs` vào. Kiểm tra `TRANG_WEB` ở đầu tệp đúng địa chỉ trang web, đoạn mã dựa vào đó để dò giá của đồ treo bằng ảnh, rồi bấm lưu.
3. Bấm **Triển khai > Tuỳ chọn triển khai mới** (Deploy > New deployment), chọn loại **Ứng dụng web** (Web app). Mục *Thực thi với tư cách* (Execute as) chọn **Tôi** (Me), mục *Người có quyền truy cập* (Who has access) chọn **Bất kỳ ai** (Anyone).
4. Google hỏi quyền ghi vào Sheet, gửi thư và mở trang web của tiệm: chọn tài khoản của bạn. Nếu hiện cảnh báo "ứng dụng chưa được xác minh" thì bấm **Nâng cao** (Advanced) rồi đi tiếp. Cảnh báo này hiện vì đoạn mã nằm trong tài khoản của riêng bạn, Google chưa duyệt.
5. Chép địa chỉ kết thúc bằng `/exec`, dán vào `noiNhanDon` trong `js/tiem.js`.
6. Tự đặt một đơn thử và xem đơn có hiện trong Sheet không.

Đổi giá trong `js/hang.js` thì đổi cả bảng `GIA` trong Apps Script, rồi vào **Triển khai > Quản lý các tuỳ chọn triển khai** (Manage deployments), bấm sửa và chọn phiên bản mới. Đồ treo bằng ảnh thì không cần. Cột "Dò tiền" trong Sheet cho biết đơn nào có số tiền không khớp.

> Đoạn mã này đã thử bằng Google Sheet giả lập trên máy, chưa thử trên tài khoản Google thật. Đừng bỏ qua bước 6.

Trang không thu tiền trực tuyến. Khách trả khi nhận hàng, hoặc chuyển khoản sau khi tiệm gọi xác nhận.

## Đưa lên mạng bằng GitHub Pages

Vào [Settings > Pages](https://github.com/lupin2498/landing-page/settings/pages) của kho này, mục *Source* chọn **Deploy from a branch**, mục *Branch* chọn `main` và `/ (root)`, bấm **Save**. Vài phút sau trang chạy ở https://lupin2498.github.io/landing-page/. Từ đó, cứ có thay đổi trên nhánh `main` là trang tự dựng lại.

Chỗ khác như Netlify, Cloudflare Pages hay hosting thường: tải nguyên cả thư mục lên là chạy.

## Các tệp

| Tệp | Để làm gì |
| --- | --- |
| `index.html` | Trang chủ |
| `cua-hang.html` | Cả tiệm, có tìm và lọc |
| `san-pham.html` | Một món, chọn màu, size, cúc và chỗ khâu cúc |
| `uom-thu.html` | Ướm đồ lên ma-nơ-canh hoặc ảnh của khách |
| `phoi-do.html` | Vuốt áo và quần váy để phối bộ |
| `chon-size.html` | Kéo thước dây ra size |
| `chuyen-cuc.html` | Câu chuyện, mười hai loại cúc, cách tự khâu |
| `ho-tro.html` | Giao hàng, đổi trả, liên hệ |
| `gio-hang.html`, `thanh-toan.html` | Giỏ và đặt hàng |
| `treo-do.html` | Dành cho chủ tiệm: treo đồ bằng ảnh, sửa, xoá, đưa lên |
| `404.html` | Khi đường dẫn sai |
| `js/tiem.js`, `js/hang.js` | Hai tệp tiệm hay sửa nhất |
| `du-lieu/hang-moi.js`, `anh/hang/` | Đồ treo bằng ảnh và ảnh của chúng, trang Treo đồ tự ghi |
| `js/kho.js`, `js/kho-chu.js` | Gộp hàng vẽ với hàng chụp, cất và đưa hàng lên |
| `js/cat-nen/` | Máy cắt nền chạy trong trình duyệt, nặng khoảng 4 MB, chỉ tải khi cần |
| `js/ve.js`, `js/canh.js`, `js/nguoi.js` | Vẽ quần áo, cúc, hình trang trí và ma-nơ-canh |
| `js/chung.js` | Đầu trang, chân trang, giỏ hàng, ô sản phẩm |
| `css/` | Màu, chữ và cách xếp. Bảng màu nằm ở đầu `tiem.css` |
| `anh/` | Hình khi chia sẻ link và biểu tượng khi lưu trang ra màn hình điện thoại |
| `google-sheet/nhan-don.gs` | Đoạn mã nhận đơn, dán vào Google Apps Script |

Chữ dùng Calistoga và Livvic, giấy phép mở SIL OFL 1.1, đã kèm trong thư mục `fonts`. Máy cắt nền dùng TensorFlow.js và mạng U²-Net-P, giấy phép Apache 2.0, ghi trong `js/cat-nen/GIAY-PHEP.txt`.
