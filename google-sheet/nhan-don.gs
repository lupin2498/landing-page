/* Nhận đơn từ trang web vào Google Sheet và báo qua thư.
   Cách gắn: xem README.md, mục "Nhận đơn". */

// Phải giống giá trong js/hang.js và phí giao trong js/tiem.js. Dùng để dò lại tiền,
// vì số tiền gửi lên là do trình duyệt của khách tính.
var GIA = {
  'so-mi-la-sen-mo': 345000,
  'dam-babydoll-da-ngoai': 495000,
  'cardigan-khoai-mon': 520000,
  'dam-yem-ca-rot': 485000,
  'so-mi-rong-chu-nhat': 385000,
  'chan-vay-xep-ly-quat-giay': 395000,
  'pyjama-trung-op-la': 445000,
  'chan-vay-hat-de': 355000,
  'dam-so-mi-thu-hai': 565000,
  'ao-henley-keo-keo': 245000,
  'quan-ong-rong-thuy-thu': 425000,
  'gile-len-bap': 365000,
  'quan-short-chay-cho': 295000,
  'ao-khoac-nhung-tam-se-lanh': 690000
};
var PHI = { thuong: 25000, nhanh: 45000, mienTu: 500000 };
var BAO_QUA_THU = true; // có đơn mới thì gửi thư cho chủ Sheet

var COT = ['Mã đơn', 'Lúc', 'Tên', 'Điện thoại', 'Địa chỉ', 'Món', 'Tổng', 'Dò tiền', 'Giao', 'Trả tiền', 'Khách nhắn'];

function doPost(e) {
  var khoa = LockService.getScriptLock();
  try {
    khoa.waitLock(20000); // hai khách gửi cùng lúc thì xếp hàng
    var d = JSON.parse(e.postData.contents);
    if (!/^TC\d{4}-[A-Z0-9]{4}$/.test(d.ma) || !d.mon || !d.mon.length || d.mon.length > 50) throw new Error('đơn không đúng mẫu');

    var tep = SpreadsheetApp.getActiveSpreadsheet();
    var to = tep.getSheetByName('Đơn') || tep.insertSheet('Đơn');
    if (to.getLastRow() === 0) to.appendRow(COT);

    // khách bấm gửi lại vì mạng chập chờn thì mã đơn vẫn như cũ, không ghi hai lần
    var dong = to.getLastRow();
    if (dong > 1 && to.getRange(2, 1, dong - 1, 1).createTextFinder(d.ma).matchEntireCell(true).findNext()) return tra({ ok: true });

    var hang = 0, la = false;
    d.mon.forEach(function (m) {
      var sl = Math.floor(Number(m.sl));
      if (!GIA[m.ma] || !(sl > 0)) la = true; else hang += GIA[m.ma] * sl;
    });
    var phi = d.giao === 'Giao nhanh' ? PHI.nhanh : hang >= PHI.mienTu ? 0 : PHI.thuong;
    var doTien = la ? 'có món lạ, xem lại' : hang + phi === Number(d.tong) ? 'đúng' : 'lệch, đúng ra là ' + (hang + phi);

    to.appendRow([chu(d.ma), new Date(), chu(d.ten), chu(d.dienThoai), chu(d.diaChi),
      chu(d.mon.map(function (m) { return m.sl + ' x ' + m.ten + ', ' + m.tenMau + ', size ' + m.size + ', ' + m.tenCuc + ' ở chiếc thứ ' + m.chiecThu; }).join('\n')),
      Number(d.tong) || 0, doTien, chu(d.giao), chu(d.tra), chu(d.ghiChu)]);

    // đơn đã ghi rồi, thư gửi không được thì cũng không báo lỗi cho khách
    if (BAO_QUA_THU) try { MailApp.sendEmail(Session.getEffectiveUser().getEmail(), 'Đơn mới ' + d.ma, String(d.noiDung).slice(0, 5000) + '\n\nDò tiền: ' + doTien); } catch (loi) { console.warn(loi); }
    return tra({ ok: true });
  } catch (loi) {
    console.error(loi);
    return tra({ ok: false, loi: String(loi) });
  } finally {
    khoa.releaseLock();
  }
}

// Dấu nháy đứng đầu để Sheet coi là chữ: giữ được số 0 đầu số điện thoại, và không chạy thứ khách gõ như một công thức
function chu(v) { return "'" + String(v == null ? '' : v).slice(0, 2000); }
function tra(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
