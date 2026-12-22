/* hang.js: toàn bộ hàng trong tiệm.
   Thêm một món: chép nguyên một khối { ... } rồi sửa chữ và số bên trong.

   ma      tên không dấu dùng trong đường link, không được trùng nhau
   dang    dáng để vẽ hình: la-sen, so-mi, gile, cardigan, henley, babydoll, dam-so-mi,
           yem, vay-a, xep-ly, quan-rong, quan-short, ao-khoac, pyjama
   loai    ao | dam | vay | quan | khoac | ngu
   dip     mặc đi đâu: di-hoc | di-lam | di-choi | o-nha
   gia     giá bán, tính bằng đồng
   cuc     chiếc cúc đi lạc mặc định, khi khách chưa tự chọn
   mau     mỗi màu gồm tên, màu nền phía sau và loại vải để vẽ. Có ảnh chụp thật thì thêm
           anh: ['anh/mo-trang-1.jpg', 'anh/mo-trang-2.jpg'] vào màu đó, hình vẽ sẽ nhường chỗ cho ảnh
   dai     chiều dài món đồ theo size, tính bằng cm
   het     size đã hết của từng màu */
(function () {
  const TRANG = '#FFFDF8', SUA = '#FFF9EE';
  const NEN = { bo: '#FFE38F', troi: '#BFDFF7', hong: '#FFD0C9', kem: '#FFF3CC', tim: '#E4DAF5', giay: '#FFFFFF' };

  window.HANG = [
    {
      ma: 'so-mi-la-sen-mo', ten: 'Sơ mi lá sen Mơ', dang: 'la-sen', loai: 'ao', dip: ['di-hoc', 'di-lam'], gia: 345000, moi: true, cuc: 'ca-chua',
      moTa: 'Cổ lá sen to hơn cỡ thường một chút, tay bồng vừa đủ để không quệt vào ly trà sữa.',
      vai: 'Cotton poplin 100%, dày vừa, không lộ áo trong', giat: 'Giặt máy chế độ nhẹ, là mặt trái',
      chiTiet: ['Thân trước may hai lớp', 'Cổ có dựng mềm, không cần hồ', 'Tay bồng bo chun bên trong'],
      dai: { S: 55, M: 56, L: 58, XL: 60, '2XL': 62 },
      mau: [
        { ten: 'Trắng sữa', nen: NEN.troi, vai: { nen: TRANG, phu: TRANG, nut: SUA } },
        { ten: 'Caro đỏ', nen: NEN.bo, vai: { nen: '#FFFFFF', hoa: 'caro', mau2: '#E5412D', ti: .7, phu: TRANG, nut: SUA } },
        { ten: 'Xanh trời', nen: NEN.kem, vai: { nen: '#A9D3F5', phu: TRANG, nut: SUA } }
      ], het: { 'Caro đỏ': ['XL'] }
    },
    {
      ma: 'dam-babydoll-da-ngoai', ten: 'Đầm babydoll Dã Ngoại', dang: 'babydoll', loai: 'dam', dip: ['di-choi'], gia: 495000, moi: true, cuc: 'long-dao',
      moTa: 'Vải caro trải ra cỏ cũng hợp, mặc lên người thì hợp hơn. Có hai túi giấu trong đường may sườn.',
      vai: 'Cotton pha lanh, thoáng, có lớp lót đến gối', giat: 'Giặt máy chế độ nhẹ, phơi trong bóng râm',
      chiTiet: ['Hai túi sườn sâu 22 cm', 'Cổ vuông may viền, không sợ xô', 'Chân váy xoè, đạp xe được'],
      dai: { S: 84, M: 86, L: 88, XL: 90, '2XL': 92 },
      mau: [
        { ten: 'Caro đỏ', nen: NEN.troi, vai: { nen: '#FFFFFF', hoa: 'caro', mau2: '#E5412D', phu: TRANG, nut: SUA } },
        { ten: 'Caro xanh', nen: NEN.bo, vai: { nen: '#FFFFFF', hoa: 'caro', mau2: '#3F78CC', phu: TRANG, nut: SUA } },
        { ten: 'Hoa mi vàng', nen: NEN.hong, vai: { nen: '#FFD55E', hoa: 'hoa', mau2: '#FFFFFF', mau3: '#E98A1D', mau4: '#8FAE4B', phu: TRANG, nut: SUA } }
      ]
    },
    {
      ma: 'cardigan-khoai-mon', ten: 'Cardigan Khoai Môn', dang: 'cardigan', loai: 'khoac', dip: ['di-hoc', 'di-lam', 'di-choi'], gia: 520000, cuc: 'chanh-vang',
      moTa: 'Dày vừa tầm, sinh ra để ngồi văn phòng hai mươi ba độ mà không phải xin tăng điều hoà.',
      vai: 'Len cotton, không ngứa cổ', giat: 'Giặt tay hoặc bỏ túi giặt, phơi nằm',
      chiTiet: ['Năm cúc to dễ cài', 'Hai túi trước', 'Bo tay dày, xắn lên không tuột'],
      dai: { S: 53, M: 54, L: 56, XL: 58, '2XL': 60 },
      mau: [
        { ten: 'Tím khoai môn', nen: NEN.bo, vai: { nen: '#BFA6DE', hoa: 'len', mau2: '#AB8FCF', nut: SUA } },
        { ten: 'Hồng đào', nen: NEN.kem, vai: { nen: '#F7A9B6', hoa: 'len', mau2: '#EC8FA0', nut: SUA } },
        { ten: 'Kem bơ', nen: NEN.troi, vai: { nen: '#FFF3D6', hoa: 'len', mau2: '#EFDDB4', nut: '#C98B4B' } }
      ]
    },
    {
      ma: 'dam-yem-ca-rot', ten: 'Đầm yếm Cà Rốt', dang: 'yem', loai: 'dam', dip: ['di-hoc', 'di-choi'], gia: 485000, moi: true, cuc: 'boc-vai',
      moTa: 'Túi trước ngực đựng vừa một cây bút, một thỏi son và một củ cà rốt nhỏ. Quai chỉnh được ba nấc.',
      vai: 'Denim cotton mềm, đã giặt trước nên không co', giat: 'Lộn trái khi giặt máy',
      chiTiet: ['Năm cái túi, đếm đi đếm lại vẫn năm', 'Quai chỉnh ba nấc', 'Mở cúc hai bên hông'],
      dai: { S: 92, M: 94, L: 96, XL: 98, '2XL': 100 },
      mau: [
        { ten: 'Denim nhạt', nen: NEN.hong, vai: { nen: '#8DAFDA', nut: '#C98B4B' } },
        { ten: 'Cam cà rốt', nen: NEN.troi, vai: { nen: '#F08A3C', nut: SUA } },
        { ten: 'Nâu bánh mì', nen: NEN.bo, vai: { nen: '#B77743', nut: SUA } }
      ], het: { 'Cam cà rốt': ['S', 'M'] }
    },
    {
      ma: 'so-mi-rong-chu-nhat', ten: 'Sơ mi rộng Chủ Nhật', dang: 'so-mi', loai: 'ao', dip: ['di-lam', 'di-choi', 'o-nha'], gia: 385000, cuc: 'hoa-mi',
      moTa: 'Rộng như áo mượn của ai đó, nhưng vai và gấu tay đã được sửa lại cho vừa bạn.',
      vai: 'Cotton giặt mềm, càng giặt càng êm', giat: 'Giặt máy bình thường, không cần là',
      chiTiet: ['Vai rơi, tay xắn được', 'Vạt sau dài che mông', 'Túi ngực thật, không phải túi giả'],
      dai: { S: 70, M: 71, L: 73, XL: 75, '2XL': 77 },
      mau: [
        { ten: 'Sọc xanh', nen: NEN.kem, vai: { nen: '#FFFFFF', hoa: 'soc', mau2: '#7FB2E8', nut: '#FFFFFF' } },
        { ten: 'Sọc hồng', nen: NEN.troi, vai: { nen: '#FFFFFF', hoa: 'soc', mau2: '#F5A0AE', nut: '#FFFFFF' } },
        { ten: 'Trắng trơn', nen: NEN.hong, vai: { nen: TRANG, nut: '#E9D7B4' } }
      ]
    },
    {
      ma: 'chan-vay-xep-ly-quat-giay', ten: 'Chân váy xếp ly Quạt Giấy', dang: 'xep-ly', loai: 'vay', dip: ['di-hoc', 'di-lam', 'di-choi'], gia: 395000, cuc: 'dau-sua',
      moTa: 'Mười hai nếp ly ép nhiệt, ngồi cả buổi đứng lên vẫn còn đủ mười hai.',
      vai: 'Vải tuyết mưa mỏng, có quần lót trong', giat: 'Giặt máy trong túi giặt, treo cho ly tự rơi',
      chiTiet: ['Có quần trong may liền', 'Một túi khoá kéo bên hông', 'Cạp sau có chun ẩn'],
      dai: { S: 72, M: 73, L: 75, XL: 76, '2XL': 77 },
      mau: [
        { ten: 'Xanh đọt chuối', nen: NEN.hong, vai: { nen: '#BFDD9C', nut: SUA } },
        { ten: 'Kem sữa', nen: NEN.troi, vai: { nen: '#FBEFD3', nut: '#C98B4B' } },
        { ten: 'Xanh thiếc', nen: NEN.bo, vai: { nen: '#3B5FBE', nut: '#FFF6DC' } }
      ]
    },
    {
      ma: 'pyjama-trung-op-la', ten: 'Pyjama Trứng Ốp La', dang: 'pyjama', loai: 'ngu', dip: ['o-nha'], gia: 445000, moi: true, cuc: 'long-dao',
      moTa: 'Bộ đồ ngủ mặc ra đầu ngõ mua bánh mì vẫn được. In trứng ốp la lòng đào, không có quả nào bị vỡ.',
      vai: 'Cotton lụa mát, in hoa bằng mực gốc nước', giat: 'Giặt máy, không sấy nóng',
      chiTiet: ['Bán cả bộ áo và quần', 'Quần có hai túi', 'Lưng chun bọc vải, không hằn'],
      dai: { S: 62, M: 64, L: 66, XL: 68, '2XL': 70 },
      mau: [
        { ten: 'Xanh chảo', nen: NEN.bo, vai: { nen: '#A9D3F5', hoa: 'trung', phu: { nen: TRANG }, nut: SUA } },
        { ten: 'Hồng ngủ nướng', nen: NEN.kem, vai: { nen: '#FBB9BF', hoa: 'trung', phu: { nen: TRANG }, nut: SUA } },
        { ten: 'Đỏ tương ớt', nen: NEN.troi, vai: { nen: '#E5412D', hoa: 'trung', phu: { nen: TRANG }, nut: SUA } }
      ]
    },
    {
      ma: 'chan-vay-hat-de', ten: 'Chân váy cài cúc Hạt Dẻ', dang: 'vay-a', loai: 'vay', dip: ['di-hoc', 'di-choi'], gia: 355000, cuc: 'meo-mun',
      moTa: 'Nhung tăm dày dặn, cài cúc từ trên xuống. Cài hết hay chừa một chiếc cuối là việc của bạn.',
      vai: 'Nhung tăm cotton, có lót lụa', giat: 'Lộn trái, giặt với màu tối',
      chiTiet: ['Hai túi đắp đút vừa bàn tay', 'Lót trong chống dính quần tất', 'Cạp cao ngang rốn'],
      dai: { S: 42, M: 43, L: 44, XL: 46, '2XL': 47 },
      mau: [
        { ten: 'Nâu hạt dẻ', nen: NEN.troi, vai: { nen: '#96592F', hoa: 'tam', mau2: '#7F4825', nut: '#EBD3A6' } },
        { ten: 'Đỏ gạch', nen: NEN.kem, vai: { nen: '#C9472F', hoa: 'tam', mau2: '#B23A24', nut: '#FFF6DC' } },
        { ten: 'Xanh rêu', nen: NEN.hong, vai: { nen: '#7C8B47', hoa: 'tam', mau2: '#6B7A39', nut: '#EBD3A6' } }
      ]
    },
    {
      ma: 'dam-so-mi-thu-hai', ten: 'Đầm sơ mi Thứ Hai', dang: 'dam-so-mi', loai: 'dam', dip: ['di-lam'], gia: 565000, cuc: 'banh-quy',
      moTa: 'Mặc một chiếc là xong bộ đồ đi làm. Còn dư năm phút để ăn sáng.',
      vai: 'Cotton rayon rủ nhẹ, ít nhăn', giat: 'Giặt máy, treo lên là phẳng',
      chiTiet: ['Đai rời, bỏ ra mặc suông', 'Hai túi sườn', 'Cúc bấm ẩn ngay ngực, không hở'],
      dai: { S: 108, M: 110, L: 112, XL: 114, '2XL': 116 },
      mau: [
        { ten: 'Xanh chấm bi', nen: NEN.bo, vai: { nen: '#2F55B8', hoa: 'bi', mau2: '#FFF6DC', ti: .6, phu: '#2F55B8', nut: '#FFF6DC' } },
        { ten: 'Sọc đỏ mảnh', nen: NEN.troi, vai: { nen: '#FFFDF8', hoa: 'socmanh', mau2: '#E5412D', phu: '#E5412D', nut: SUA } },
        { ten: 'Be cà phê sữa', nen: NEN.hong, vai: { nen: '#E3C79B', phu: '#C99B62', nut: '#7B4A2B' } }
      ]
    },
    {
      ma: 'ao-henley-keo-keo', ten: 'Áo thun Kẹo Kéo', dang: 'henley', loai: 'ao', dip: ['di-hoc', 'di-choi', 'o-nha'], gia: 245000, cuc: 'troi-xanh',
      moTa: 'Áo thun sọc ngang ba cúc cổ. Co giãn tốt, kéo kiểu gì cũng về dáng cũ.',
      vai: 'Cotton pha spandex 5%, dày 220 g', giat: 'Giặt máy, không ngâm lâu',
      chiTiet: ['Bo cổ dày, không giãn', 'Dáng ngắn vừa chạm cạp quần', 'Đường may vai có dây chống xệ'],
      dai: { S: 50, M: 51, L: 53, XL: 55, '2XL': 57 },
      mau: [
        { ten: 'Sọc đỏ', nen: NEN.tim, vai: { nen: TRANG, hoa: 'ngang', mau2: '#E5412D', phu: '#E5412D', nut: SUA } },
        { ten: 'Sọc xanh', nen: NEN.bo, vai: { nen: TRANG, hoa: 'ngang', mau2: '#4C86D3', phu: '#4C86D3', nut: SUA } },
        { ten: 'Vàng bơ', nen: NEN.troi, vai: { nen: '#FFE9A6', phu: '#F2B632', nut: SUA } }
      ]
    },
    {
      ma: 'quan-ong-rong-thuy-thu', ten: 'Quần ống rộng Thuỷ Thủ', dang: 'quan-rong', loai: 'quan', dip: ['di-lam', 'di-choi'], gia: 425000, cuc: 'chanh-vang',
      moTa: 'Sáu chiếc cúc phía trước, năm chiếc xếp hàng nghiêm chỉnh, chiếc còn lại thì không.',
      vai: 'Kaki cotton rủ, đứng dáng', giat: 'Giặt máy bình thường',
      chiTiet: ['Gấu chừa 4 cm để nới', 'Hai túi chéo sâu 25 cm', 'Cạp cao, sau lưng có chun'],
      dai: { S: 100, M: 101, L: 103, XL: 104, '2XL': 105 },
      mau: [
        { ten: 'Kem yến mạch', nen: NEN.hong, vai: { nen: '#F6E8CB', nut: '#7B4A2B' } },
        { ten: 'Xanh thiếc', nen: NEN.kem, vai: { nen: '#35519F', nut: '#FFF6DC' } },
        { ten: 'Nâu ca cao', nen: NEN.troi, vai: { nen: '#7A5038', nut: '#EBD3A6' } }
      ], het: { 'Kem yến mạch': ['S'] }
    },
    {
      ma: 'gile-len-bap', ten: 'Gile len Bắp', dang: 'gile', loai: 'khoac', dip: ['di-hoc', 'di-lam'], gia: 365000, cuc: 'hoa-mi',
      moTa: 'Khoác ngoài sơ mi là xong một bộ. Màu vàng bắp luộc, không phải bắp rang.',
      vai: 'Len cotton đan vặn thừng nhỏ', giat: 'Giặt tay nước mát, phơi nằm',
      chiTiet: ['Bốn cúc trước', 'Nách khoét vừa, không lộ', 'Bo gấu ôm nhẹ'],
      dai: { S: 50, M: 51, L: 53, XL: 55, '2XL': 57 },
      mau: [
        { ten: 'Vàng bắp', nen: NEN.troi, vai: { nen: '#F6BE3F', hoa: 'len', mau2: '#E2A524', nut: '#7B4A2B' } },
        { ten: 'Xanh rêu', nen: NEN.bo, vai: { nen: '#8A9A55', hoa: 'len', mau2: '#788845', nut: '#EBD3A6' } },
        { ten: 'Đỏ mận', nen: NEN.hong, vai: { nen: '#8C2B45', hoa: 'len', mau2: '#7A2039', nut: '#FFE38F' } }
      ]
    },
    {
      ma: 'quan-short-chay-cho', ten: 'Quần short Chạy Chợ', dang: 'quan-short', loai: 'quan', dip: ['di-choi', 'o-nha'], gia: 295000, cuc: 'dau-sua',
      moTa: 'Đủ đứng đắn để đi chợ, đủ thoải mái để ngồi xổm chọn rau.',
      vai: 'Lanh cotton, mát, có nhăn nhẹ tự nhiên', giat: 'Giặt máy, là khi còn ẩm',
      chiTiet: ['Túi đựng vừa điện thoại và tiền lẻ', 'Gấu lật may chắc', 'Cạp cao cài bốn cúc'],
      dai: { S: 36, M: 37, L: 38, XL: 39, '2XL': 40 },
      mau: [
        { ten: 'Đỏ cà chua', nen: NEN.bo, vai: { nen: '#E5412D', nut: '#FFF6DC' } },
        { ten: 'Kem yến mạch', nen: NEN.troi, vai: { nen: '#F6E8CB', nut: '#7B4A2B' } },
        { ten: 'Caro xanh', nen: NEN.hong, vai: { nen: '#FFFFFF', hoa: 'caro', mau2: '#3F78CC', ti: .8, nut: SUA } }
      ]
    },
    {
      ma: 'ao-khoac-nhung-tam-se-lanh', ten: 'Áo khoác nhung tăm Se Lạnh', dang: 'ao-khoac', loai: 'khoac', dip: ['di-hoc', 'di-choi'], gia: 690000, cuc: 'ca-chua',
      moTa: 'Cho những hôm trời lạnh vừa đủ để có cớ mặc áo khoác. Cổ lót lông cừu nhân tạo, dựng lên che gió.',
      vai: 'Nhung tăm cotton dày, lót chần bông mỏng', giat: 'Giặt khô hoặc giặt tay, không vắt xoắn',
      chiTiet: ['Ba túi ngoài, hai túi trong', 'Cổ tháo rời được', 'Cúc to cài được cả khi đeo găng'],
      dai: { S: 58, M: 60, L: 62, XL: 64, '2XL': 66 },
      mau: [
        { ten: 'Nâu hạt dẻ', nen: NEN.troi, vai: { nen: '#A9633A', hoa: 'tam', mau2: '#945230', phu: '#FFF1CF', nut: '#5A3119' } },
        { ten: 'Xanh thiếc', nen: NEN.bo, vai: { nen: '#3B5FBE', hoa: 'tam', mau2: '#3254AB', phu: '#FFF1CF', nut: '#FFE38F' } },
        { ten: 'Hồng đất', nen: NEN.kem, vai: { nen: '#E2938A', hoa: 'tam', mau2: '#D3817A', phu: '#FFF1CF', nut: '#7B4A2B' } }
      ]
    }
  ];

  window.NEN = NEN;
  window.LOAI = { ao: 'Áo', dam: 'Đầm', vay: 'Chân váy', quan: 'Quần', khoac: 'Khoác ngoài', ngu: 'Đồ ngủ' };
  window.DIP = { 'di-hoc': 'Đi học', 'di-lam': 'Đi làm', 'di-choi': 'Đi chơi', 'o-nha': 'Ở nhà' };

  /* Số đo cơ thể theo size, đơn vị cm và kg */
  window.SIZE = [
    { s: 'S', cao: [150, 157], nang: [41, 46], nguc: [79, 83], eo: [61, 65], mong: [85, 89] },
    { s: 'M', cao: [154, 161], nang: [46, 51], nguc: [83, 87], eo: [65, 69], mong: [89, 93] },
    { s: 'L', cao: [157, 165], nang: [51, 57], nguc: [87, 92], eo: [69, 74], mong: [93, 98] },
    { s: 'XL', cao: [158, 168], nang: [57, 64], nguc: [92, 98], eo: [74, 81], mong: [98, 104] },
    { s: '2XL', cao: [158, 170], nang: [64, 72], nguc: [98, 105], eo: [81, 89], mong: [104, 111] }
  ];
})();
