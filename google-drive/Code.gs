/**
 * MÁY CHỦ KHTN 6: lớp học (đăng nhập, luyện tập, chuẩn bị bài) và nhận phiếu học tập vào Google Drive
 * Phiếu PDF lưu trong Drive: "Phieu hoc tap KHTN 6" / bài / lớp. Câu trả lời ghi vào Google Sheet cùng thư mục, mỗi bài một trang.
 * Cài đặt: xem HUONG-DAN-GOOGLE-DRIVE.md
 */
var TEN_THU_MUC = 'Phieu hoc tap KHTN 6';

/** Chạy hàm này MỘT lần khi cài đặt: tạo thư mục, bảng tính và xin quyền. */
function caiDat() {
  var k = kho_();
  Logger.log('Thư mục: ' + k.thuMuc.getUrl());
  Logger.log('Danh sách bài nộp: ' + k.bang.getUrl());
}

function kho_() {
  var p = PropertiesService.getScriptProperties(), thuMuc, bang;
  try { thuMuc = DriveApp.getFolderById(p.getProperty('thuMuc')); if (thuMuc.isTrashed()) thuMuc = null; } catch (e) { thuMuc = null; }
  if (!thuMuc) { thuMuc = DriveApp.createFolder(TEN_THU_MUC); p.setProperty('thuMuc', thuMuc.getId()); }
  try { bang = SpreadsheetApp.openById(p.getProperty('bang')); if (DriveApp.getFileById(bang.getId()).isTrashed()) bang = null; } catch (e) { bang = null; }
  if (!bang) {
    bang = SpreadsheetApp.create('Danh sach bai nop KHTN 6');
    bang.setSpreadsheetTimeZone('Asia/Ho_Chi_Minh');
    DriveApp.getFileById(bang.getId()).moveTo(thuMuc);
    p.setProperty('bang', bang.getId());
  }
  return { thuMuc: thuMuc, bang: bang };
}

function doGet() { return tra_({ ok: true, loi: 'Địa chỉ nhận phiếu đang hoạt động' }); }

function doPost(e) {
  var khoa = LockService.getScriptLock();
  try {
    var txt = e && e.postData && e.postData.contents || '';
    if (!txt || txt.length > 12e6) return tra_({ ok: false, loi: 'Phiếu trống hoặc quá lớn' });
    var d = JSON.parse(txt), ma = String(d.phieu || '');
    if (d.viec) return tra_(LoiLopHoc(khoGoogle_()).goi(d));          // việc của lớp học
    var ten = chu_(d.ten, 60), lop = chu_(d.lop, 10), loiLop = null;
    /* đã cài lớp học thì chỉ nhận phiếu của học sinh đang đăng nhập; tên và lớp lấy theo tài khoản */
    if (PropertiesService.getScriptProperties().getProperty('lopHoc')) {
      loiLop = LoiLopHoc(khoGoogle_()); try { var em = loiLop.aiPhieu(d.phien, ma); ten = em.ten; lop = em.lop; } catch (x) { return tra_({ ok: false, loi: x.lh ? x.message : 'Máy chủ bận, thử lại sau', ma: x.ma || '' }); }
    }
    if (!/^bai-\d{1,2}(-p\d)?$/.test(ma) || !ten || !lop) return tra_({ ok: false, loi: 'Thiếu tên hoặc lớp' });
    if (String(d.pdf || '').slice(0, 5) !== 'JVBER') return tra_({ ok: false, loi: 'Tệp phiếu không đúng' });
    khoa.waitLock(50000); var daGhi = false;                       // cả lớp nộp cùng lúc thì lần lượt từng bài
    var k = kho_(), luc = new Date(), gio = Utilities.formatDate(luc, 'Asia/Ho_Chi_Minh', 'yyyyMMdd-HHmmss');
    var noi = con_(con_(k.thuMuc, ma.replace(/-p\d$/, '')), lop.replace(/[\/\\]/g, '-'));
    var tenTep = ma + '_' + lop + '_' + ten + '_' + gio + '.pdf';
    var tep = noi.createFile(Utilities.newBlob(Utilities.base64Decode(d.pdf), 'application/pdf', tenTep));
    var tl = d.traLoi || {}, cot = Object.keys(tl).filter(function (c) { return c !== 'Họ và tên' && c !== 'Lớp'; }).slice(0, 30);
    var tr = k.bang.getSheetByName(ma);
    if (!tr) {
      tr = k.bang.insertSheet(ma);
      tr.appendRow(['Nộp lúc', 'Lớp', 'Họ và tên', 'Lần nộp'].concat(cot.map(function (c) { return o_(c, 60); }), ['Hình vẽ', 'Phiếu PDF', 'Mã máy']));
      tr.setFrozenRows(1); tr.getRange('1:1').setFontWeight('bold');
    }
    var may = chu_(d.may, 40), n = tr.getLastRow(), lan = 1;
    if (n > 1) { var cotMay = tr.getLastColumn(); tr.getRange(2, cotMay, n - 1, 1).getValues().forEach(function (r) { if (r[0] === may) lan++; }); }
    tr.appendRow([luc, o_(lop, 10), o_(ten, 60), lan].concat(cot.map(function (c) { return o_(tl[c], 1000); }), [d.coHinh ? 'Có' : 'Không', tep.getUrl(), may]));
    khoa.releaseLock(); if (loiLop) loiLop.phieu(d.phien, ma, tep.getUrl(), tep.getId()), daGhi = true;
    return tra_({ ok: true, daGhi: daGhi });
  } catch (err) {
    console.error(err);
    return tra_({ ok: false, loi: 'Máy chủ bận, thử lại sau' });
  } finally { try { khoa.releaseLock(); } catch (x) {} }
}

function con_(cha, ten) { var i = cha.getFoldersByName(ten); return i.hasNext() ? i.next() : cha.createFolder(ten); }
function chu_(s, n) { return String(s == null ? '' : s).replace(/[\u0000-\u001f]+/g, ' ').trim().slice(0, n); }
/* Chữ bắt đầu bằng = + - @ dễ bị bảng tính hiểu là công thức, nên thêm dấu nháy đơn */
function o_(s, n) { s = String(s == null ? '' : s).trim().slice(0, n); return /^[=+\-@]/.test(s) ? "'" + s : s; }
function tra_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }


/* ================= KHO GOOGLE: bảng tính + Drive ================= */
function khoGoogle_() {
  var P = PropertiesService.getScriptProperties(), C = CacheService.getScriptCache(), T = {}, mo = null;
  function bangTinh() { if (!mo) mo = SpreadsheetApp.openById(P.getProperty('lopHoc')); return mo; }
  function trang(t) { if (T[t]) return T[t]; var s = bangTinh().getSheetByName(t); if (!s) throw new Error('Thiếu trang ' + t + ', hãy chạy caiDatLopHoc'); return T[t] = s; }
  function cot(t) { return BANG_LH[t].map(function (c) { return c[0]; }); }
  function gt(v) { if (v === undefined || v === null) return ''; if (typeof v === 'number') return v; v = String(v); return /^[=+\-@]/.test(v) && !/^-?\d+([.,]\d+)?$/.test(v) ? "'" + v : v; }
  function ra(v) { return v instanceof Date ? Utilities.formatDate(v, 'Asia/Ho_Chi_Minh', v.getFullYear() < 2025 ? 'dd/MM/yyyy' : "yyyy-MM-dd'T'HH:mm") : v; }
  function doc(t) { var s = trang(t), n = s.getLastRow(), k = cot(t); if (n < 2) return []; return s.getRange(2, 1, n - 1, k.length).getValues().filter(function (r) { return r[0] !== '' || r[1] !== ''; }).map(function (r) { var o = {}; k.forEach(function (c, i) { o[c] = ra(r[i]); }); return o; }); }
  function dongCo(t, c, v) { var s = trang(t), n = s.getLastRow(), i = cot(t).indexOf(c), o = []; if (n < 2) return o; s.getRange(2, i + 1, n - 1, 1).getValues().forEach(function (r, j) { if (String(r[0]) === String(v)) o.push(j + 2); }); return o; }
  /* thư mục con: tạo trong lúc giữ khoá, để nhiều em gửi cùng lúc không sinh ra hai thư mục trùng tên */
  function conK(cha, ten) { var i = cha.getFoldersByName(ten); if (i.hasNext()) return i.next(); var L = LockService.getScriptLock(); L.waitLock(40000); try { return con_(cha, ten); } finally { L.releaseLock(); } }
  return {
    doc: doc,
    loc: function (t, c, v) { var s = trang(t), k = cot(t); return dongCo(t, c, v).map(function (h) { var o = {}, r = s.getRange(h, 1, 1, k.length).getValues()[0]; k.forEach(function (x, i) { o[x] = ra(r[i]); }); return o; }); },
    them: function (t, o) { var k = cot(t), ds = (Array.isArray(o) ? o : [o]).map(function (x) { return k.map(function (c) { return gt(x[c]); }); }), s = trang(t), n = s.getLastRow() + 1; if (n + ds.length > s.getMaxRows()) s.insertRowsAfter(s.getMaxRows(), Math.max(200, ds.length)); s.getRange(n, 1, ds.length, k.length).setValues(ds); SpreadsheetApp.flush(); },
    sua: function (t, c, v, p) { var k = cot(t), s = trang(t); dongCo(t, c, v).forEach(function (h) { var g = s.getRange(h, 1, 1, k.length), r = g.getValues()[0].map(ra); k.forEach(function (x, i) { if (p[x] !== undefined) r[i] = p[x]; }); g.setValues([r.map(gt)]); }); SpreadsheetApp.flush(); },
    xoa: function (t, c, v) { var s = trang(t); dongCo(t, c, v).reverse().forEach(function (h) { s.deleteRow(h); }); SpreadsheetApp.flush(); },
    nho: function (k, v, giay) { try { if (Utilities.newBlob(v).getBytes().length < 95000) C.put(k, v, Math.min(21600, giay || 300)); } catch (e) {} }, lay: function (k) { return C.get(k); }, quen: function (k) { C.remove(k); },
    bi: function () { return P.getProperty('bi'); }, gio: function () { return Date.now(); }, deThe: function () { return typeof DU_LIEU_RIENG === 'undefined' ? [] : DU_LIEU_RIENG.deThe || []; },
    khoa: function (f) { var L = LockService.getScriptLock(); L.waitLock(40000); try { return f(); } finally { L.releaseLock(); } },
    luuAnh: function (bai, lop, ten, b64, congKhai) { var g = conK(conK(kho_().thuMuc, congKhai ? 'anh-cau-hoi' : 'bai-chuan-bi'), bai); if (lop) g = conK(g, String(lop).replace(/[\/\\]/g, '-')); var f = g.createFile(Utilities.newBlob(Utilities.base64Decode(b64), 'image/jpeg', ten)); if (congKhai) { f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); return { id: f.getId(), link: 'https://lh3.googleusercontent.com/d/' + f.getId() }; } return { id: f.getId(), link: f.getUrl() }; },
    docAnh: function (id) { return Utilities.base64Encode(DriveApp.getFileById(id).getBlob().getBytes()); }, boAnh: function (id) { try { DriveApp.getFileById(id).setTrashed(true); } catch (e) {} }
  };
}
/** Chạy MỘT lần khi cài đặt: tạo bảng tính, tài khoản, bài học. Chạy lại không xoá dữ liệu đang có. */
function caiDatLopHoc() {
  var P = PropertiesService.getScriptProperties(), k = kho_(), b = null, D = typeof DU_LIEU_RIENG === 'undefined' ? null : DU_LIEU_RIENG;
  if (!P.getProperty('bi')) P.setProperty('bi', Utilities.getUuid() + Utilities.getUuid());
  try { b = SpreadsheetApp.openById(P.getProperty('lopHoc')); if (DriveApp.getFileById(b.getId()).isTrashed()) b = null; } catch (e) { b = null; }
  if (!b) { b = SpreadsheetApp.create('Lop hoc KHTN 6'); b.setSpreadsheetTimeZone('Asia/Ho_Chi_Minh'); DriveApp.getFileById(b.getId()).moveTo(k.thuMuc); P.setProperty('lopHoc', b.getId()); }
  Object.keys(BANG_LH).forEach(function (t) { var s = b.getSheetByName(t), c = BANG_LH[t]; if (!s) { s = b.insertSheet(t); s.getRange(1, 1, s.getMaxRows(), c.length).setNumberFormat('@'); if (t === 'BaiLam') s.getRange(2, 6, s.getMaxRows() - 1, 5).setNumberFormat('0.##'); s.getRange(1, 1, 1, c.length).setValues([c.map(function (x) { return x[1]; })]).setFontWeight('bold').setBackground('#e8def8'); s.setFrozenRows(1); } });
  var t1 = b.getSheetByName('Trang tính1') || b.getSheetByName('Sheet1'); if (t1 && b.getSheets().length > 1) b.deleteSheet(t1);
  var K = khoGoogle_(); if (D) { var co = {}, ba = {}; K.doc('TaiKhoan').forEach(function (u) { co[u.ma] = 1; }); K.doc('BaiHoc').forEach(function (x) { ba[x.bai] = 1; });
    var m = D.taiKhoan.filter(function (u) { return !co[u.ma]; }), n = D.baiHoc.filter(function (x) { return !ba[x.bai]; }); if (m.length) K.them('TaiKhoan', m); if (n.length) K.them('BaiHoc', n); if (D.cauHoi && +(P.getProperty('verDe') || 0) < D.ver) {   // mỗi bộ đề chỉ nạp một lần, câu giáo viên đã xoá không tự hiện lại
      var cc = {}; K.doc('CauHoi').forEach(function (c) { cc[c.id] = 1; if (/^mau\d+$/.test(c.id)) K.xoa('CauHoi', 'id', c.id); }); var cm = D.cauHoi.filter(function (c) { return !cc[c.id]; }); if (cm.length) K.them('CauHoi', cm); D.cauHoi.forEach(function (c) { if (!c.bat && cc[c.id]) K.sua('CauHoi', 'id', c.id, { bat: '' }); }); P.setProperty('verDe', String(D.ver)); } K.quen('b:TaiKhoan'); K.quen('b:BaiHoc'); K.quen('b:CauHoi'); }
  matKhau4So_(true);
  Logger.log('Xong. Bảng tính: ' + b.getUrl()); Logger.log('Số tài khoản: ' + K.doc('TaiKhoan').length);
}
/** Đặt mật khẩu 4 số MỚI cho TẤT CẢ học sinh (mật khẩu cũ hết hiệu lực). Xem danh sách ở Quản lí lớp học > Tài khoản. */
function doiHetMatKhau4So() { Logger.log('Đã đặt mật khẩu 4 số cho ' + matKhau4So_(false) + ' học sinh.'); }
function matKhau4So_(chiThieu) {
  var K = khoGoogle_(), s = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('lopHoc')).getSheetByName('TaiKhoan'), k = BANG_LH.TaiKhoan.map(function (c) { return c[0]; }), cP = k.indexOf('pin') + 1, dem = 0;
  if (s.getMaxColumns() < cP) s.insertColumnsAfter(s.getMaxColumns(), cP - s.getMaxColumns());
  s.getRange(1, cP, s.getMaxRows(), 1).setNumberFormat('@'); s.getRange(1, cP).setValue('Mật khẩu 4 số').setFontWeight('bold').setBackground('#e8def8');
  K.khoa(function () {
    var n = s.getLastRow() - 1, loi = LoiLopHoc(K), da = {}; if (n < 1) return; var r = s.getRange(2, 1, n, k.length).getValues(), i = function (c) { return k.indexOf(c); };
    if (chiThieu) r.forEach(function (x) { if (x[i('pin')]) da[x[i('pin')]] = 1; });
    r.forEach(function (x) { if (x[i('vai')] !== 'HS' || chiThieu && (x[i('pin')] || x[i('bam')])) return; x[i('pin')] = loi.taoPin(da); x[i('muoi')] = x[i('bam')] = x[i('doi')] = ''; dem++; });
    ['muoi', 'bam', 'doi', 'pin'].forEach(function (c) { s.getRange(2, i(c) + 1, n, 1).setValues(r.map(function (x) { return [x[i(c)]]; })); }); SpreadsheetApp.flush();
  });
  K.quen('b:TaiKhoan'); return dem;
}
/** Quên mật khẩu giáo viên: sửa dòng dưới rồi chạy hàm này. */
function datLaiMatKhauGV() { var moi = 'dien-mat-khau-moi-vao-day'; if (moi === 'dien-mat-khau-moi-vao-day') throw new Error('Sửa mật khẩu mới trong hàm này trước khi chạy'); var K = khoGoogle_(); K.sua('TaiKhoan', 'vai', 'GV', { ns: moi, muoi: '', bam: '', doi: '' }); K.quen('b:TaiKhoan'); }


/* LÕI MÁY CHỦ LỚP HỌC KHTN 6. Dùng chung cho Google Apps Script và bản dùng thử trên máy; không gọi thẳng dịch vụ Google.
   LoiLopHoc(kho): kho = {doc, them, sua, xoa, thay, nho, lay, quen, bi, luuAnh, docAnh, boAnh, khoa, gio} */
var BANG_LH = {
  TaiKhoan: [['ma', 'Mã số'], ['ten', 'Họ và tên'], ['ns', 'Ngày sinh'], ['lop', 'Lớp'], ['stt', 'Số TT'], ['vai', 'Vai'], ['muoi', 'Muối'], ['bam', 'Mật khẩu (đã mã hoá)'], ['doi', 'Đổi mật khẩu lúc'], ['khoa', 'Khoá'], ['cuoi', 'Đăng nhập gần nhất'], ['pin', 'Mật khẩu 4 số']],
  BaiHoc: [['bai', 'Mã bài'], ['ten', 'Tên bài'], ['cb', 'Mở chuẩn bị'], ['cbHan', 'Hạn chuẩn bị'], ['lt', 'Mở luyện tập'], ['ltHan', 'Hạn luyện tập'], ['lan', 'Số lần làm'], ['phut', 'Số phút'], ['soCau', 'Số câu mỗi lần'], ['ngay', 'Báo đúng sai ngay'], ['xem', 'Cho xem đáp án'], ['loi', 'Lời dặn'], ['link', 'Đường dẫn thêm']],
  CauHoi: [['id', 'Mã câu'], ['bai', 'Mã bài'], ['dang', 'Dạng'], ['hoi', 'Câu hỏi'], ['a', 'A'], ['b', 'B'], ['c', 'C'], ['d', 'D'], ['dap', 'Đáp án'], ['giai', 'Giải thích'], ['anh', 'Ảnh'], ['bat', 'Dùng']],
  BaiLam: [['luc', 'Nộp lúc'], ['ma', 'Mã số'], ['ten', 'Họ và tên'], ['lop', 'Lớp'], ['bai', 'Mã bài'], ['lan', 'Lần'], ['diem', 'Điểm'], ['dung', 'Số câu đúng'], ['tong', 'Số câu'], ['giay', 'Số giây'], ['tre', 'Trễ hạn'], ['ct', 'Chi tiết'], ['luot', 'Mã lượt']],
  ChuanBi: [['luc', 'Lúc'], ['ma', 'Mã số'], ['ten', 'Họ và tên'], ['lop', 'Lớp'], ['bai', 'Mã bài'], ['loai', 'Loại'], ['nd', 'Nội dung'], ['tep', 'Mã tệp ảnh'], ['link', 'Liên kết']]
};
/* SHA-256 thuần JS để hai môi trường ra cùng kết quả */
var bam256 = (function () {
  var K = [], H0 = [], n = 2, i;
  function pt(x) { return ((x - Math.floor(x)) * 4294967296) | 0; }
  while (K.length < 64) { for (i = 2; i * i <= n; i++) if (n % i === 0) break; if (i * i > n) { if (H0.length < 8) H0.push(pt(Math.pow(n, 1 / 2))); K.push(pt(Math.pow(n, 1 / 3))); } n++; }
  function u8(s) { if (typeof s !== 'string') return s; s = unescape(encodeURIComponent(s)); var o = []; for (var j = 0; j < s.length; j++) o.push(s.charCodeAt(j)); return o; }
  function h(m) { m = u8(m).slice(); var l = m.length, H = H0.slice(), w = [], j, t; m.push(128); while (m.length % 64 !== 56) m.push(0); for (j = 7; j >= 0; j--) m.push(Math.floor(l * 8 / Math.pow(256, j)) & 255);
    for (var p = 0; p < m.length; p += 64) { for (t = 0; t < 16; t++) w[t] = m[p + t * 4] << 24 | m[p + t * 4 + 1] << 16 | m[p + t * 4 + 2] << 8 | m[p + t * 4 + 3];
      for (t = 16; t < 64; t++) { var x = w[t - 15], y = w[t - 2]; w[t] = (w[t - 16] + ((x >>> 7 | x << 25) ^ (x >>> 18 | x << 14) ^ x >>> 3) + w[t - 7] + ((y >>> 17 | y << 15) ^ (y >>> 19 | y << 13) ^ y >>> 10)) | 0; }
      var a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], q = H[7];
      for (t = 0; t < 64; t++) { var t1 = (q + ((e >>> 6 | e << 26) ^ (e >>> 11 | e << 21) ^ (e >>> 25 | e << 7)) + (e & f ^ ~e & g) + K[t] + w[t]) | 0, t2 = (((a >>> 2 | a << 30) ^ (a >>> 13 | a << 19) ^ (a >>> 22 | a << 10)) + (a & b ^ a & c ^ b & c)) | 0; q = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0; }
      H = [H[0] + a | 0, H[1] + b | 0, H[2] + c | 0, H[3] + d | 0, H[4] + e | 0, H[5] + f | 0, H[6] + g | 0, H[7] + q | 0]; }
    var o = []; H.forEach(function (v) { o.push(v >>> 24 & 255, v >>> 16 & 255, v >>> 8 & 255, v & 255); }); return o; }
  function hex(b) { return b.map(function (v) { return ('0' + v.toString(16)).slice(-2); }).join(''); }
  function hmac(k, m) { k = u8(k); if (k.length > 64) k = h(k); k = k.slice(); while (k.length < 64) k.push(0); return hex(h(k.map(function (v) { return v ^ 92; }).concat(h(k.map(function (v) { return v ^ 54; }).concat(u8(m)))))); }
  return { hex: function (s) { return hex(h(s)); }, hmac: hmac };
})();

function LoiLopHoc(kho) {
  var GIO = 36e5, NGAY = 24 * GIO;
  var Loi = function (m, ma) { var e = new Error(m); e.lh = true; e.ma = ma || ''; return e; };
  var chu = function (s, n) { return String(s == null ? '' : s).replace(/[\u0000-\u0008\u000b-\u001f]+/g, ' ').trim().slice(0, n || 200); };
  var so = function (s) { return String(s == null ? '' : s).replace(/\D/g, ''); };
  var co = function (s) { return s === true || /^(c|có|x|1|true)$/i.test(String(s == null ? '' : s).trim()); };
  var bang = function (a, b) { a = String(a); b = String(b); var k = a.length ^ b.length; for (var i = 0; i < Math.max(a.length, b.length); i++) k |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0); return k === 0; };
  var bamMk = function (mk, muoi) { var x = muoi + '|' + mk; for (var i = 0; i < 400; i++) x = bam256.hex(x + muoi); return x; };
  var ma = function (n) { return bam256.hex(kho.bi() + kho.gio() + Math.random() + (++ma.k)).slice(0, n || 16); }; ma.k = 0;
  var luc = function (t) { return new Date(t + 7 * GIO).toISOString().slice(0, 19) + '+07:00'; };   // ghi giờ Việt Nam cho dễ đọc trong bảng tính
  var ms = function (s) { if (!s) return 0; if (s instanceof Date) return s.getTime(); var t = Date.parse(s); return isNaN(t) ? 0 : t; };
  /* hạn: "2026-12-30T21:00" (giờ Việt Nam) */
  var han = function (s) { if (!s) return 0; if (s instanceof Date) return s.getTime(); s = String(s).trim(); var m = /^(\d{4}-\d\d-\d\d)(?:[T ](\d\d:\d\d))?/.exec(s); if (m) return Date.parse(m[1] + 'T' + (m[2] || '23:59') + ':00+07:00'); m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s+(\d{1,2}):(\d\d))?/.exec(s); return m ? Date.parse(m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2) + 'T' + ('0' + (m[4] || 23)).slice(-2) + ':' + (m[5] || '59') + ':00+07:00') : 0; };
  var ngayVN = function (t) { return Math.floor((t + 7 * GIO) / NGAY); };

  /* ---- đọc có nhớ tạm ---- */
  function nhanh(t, giay) { var k = 'b:' + t, x = kho.lay(k); if (x) return JSON.parse(x); var r = kho.doc(t); kho.nho(k, JSON.stringify(r), giay || 300); return r; }
  var quen = function (t) { kho.quen('b:' + t); };
  /* chỉ lấy các dòng có cột c bằng v: dùng trong lúc giữ khoá để cả lớp nộp cùng lúc không phải chờ lâu */
  var loc = function (t, c, v) { return kho.loc ? kho.loc(t, c, v) : kho.doc(t).filter(function (x) { return String(x[c]) === String(v); }); };
  var tk = function (m) { return nhanh('TaiKhoan').filter(function (x) { return String(x.ma) === String(m); })[0]; };
  var capMk = function (u) { return u.bam ? String(u.muoi).slice(0, 8) : u.pin ? bam256.hmac(kho.bi(), 'pin' + u.ma + u.pin).slice(0, 8) : '0'; };
  /* mật khẩu 4 số ngẫu nhiên, không trùng nhau, bỏ các số quá dễ đoán */
  var DE_DOAN = /^(\d)\1{3}$|^(0123|1234|2345|3456|4567|5678|6789|9876|4321|3210|1212|201\d)$/;
  function taoPin(da) { for (var i = 0; i < 5000; i++) { var p = ('000' + parseInt(ma(8), 16) % 10000).slice(-4); if (!da[p] && !DE_DOAN.test(p)) { da[p] = 1; return p; } } throw Loi('Không tạo được mật khẩu mới.'); }
  function pinMoi() { var da = {}; kho.doc('TaiKhoan').forEach(function (x) { if (x.pin) da[x.pin] = 1; }); return taoPin(da); }

  /* ---- phiên: chữ kí HMAC, không lưu mật khẩu ---- */
  function kiPhien(o) { var p = encodeURIComponent(JSON.stringify(o)); return p + '~' + bam256.hmac(kho.bi(), p); }
  function moKi(s) { var i = String(s || '').lastIndexOf('~'); if (i < 0) return null; var p = s.slice(0, i); if (!bang(bam256.hmac(kho.bi(), p), s.slice(i + 1))) return null; try { return JSON.parse(decodeURIComponent(p)); } catch (e) { return null; } }
  function ai(d, vai) { if (kho.noiBo) return kho.noiBo; var p = moKi(d.phien); if (!p || p.h < kho.gio()) throw Loi('Phiên đăng nhập đã hết. Em đăng nhập lại nhé.', 'phien'); var u = tk(p.m); if (!u || co(u.khoa) || capMk(u) !== p.c) throw Loi('Phiên đăng nhập đã hết. Em đăng nhập lại nhé.', 'phien');
    if (vai && u.vai !== vai) throw Loi('Tài khoản này không có quyền làm việc đó.', 'quyen'); if (u.vai === 'HS' && !u.bam && !u.pin && !thu(u) && !d.choDoi) throw Loi('Em cần đổi mật khẩu trước.', 'doi'); return u; }

  /* tài khoản thử của giáo viên (lớp "Thử"): không bắt đổi mật khẩu, làm bài không giới hạn lần, không tính vào thống kê chung */
  var thu = function (u) { return u.vai === 'HS' && u.lop === 'Thử'; };
  function dungMk(u, mk) { if (u.bam) return bang(bamMk(mk, u.muoi), u.bam); if (u.vai === 'HS' && u.pin) return bang(mk.trim(), String(u.pin)); if (thu(u)) return !!u.ns && bang(mk, String(u.ns)); if (u.vai === 'GV') return bang(mk, String(u.ns)); var n = so(u.ns); return n.length === 8 && bang(so(mk), n) && /^[\d\/\-. ]+$/.test(mk); }

  var V = {};
  V.ping = function () { return { ten: 'Lớp học KHTN 6' }; };
  V.dangNhap = function (d) {
    var m = chu(d.ma, 40), mk = String(d.mk || '').slice(0, 80), kk = 'sai:' + m.toLowerCase(), n = +(kho.lay(kk) || 0);
    if (!m || !mk) throw Loi('Em nhập đủ tài khoản và mật khẩu nhé.');
    if (n >= 8) throw Loi('Sai quá nhiều lần. Đợi 10 phút rồi thử lại, hoặc hỏi giáo viên.');
    var u = tk(m) || nhanh('TaiKhoan').filter(function (x) { return (x.vai === 'GV' || thu(x)) && String(x.ma).toLowerCase() === m.toLowerCase(); })[0];
    if (!u || !dungMk(u, mk)) { kho.nho(kk, String(n + 1), 600); throw Loi('Tài khoản hoặc mật khẩu chưa đúng.'); }
    if (co(u.khoa)) throw Loi('Tài khoản đang bị khoá. Hãy hỏi giáo viên.');
    kho.quen(kk); var t = kho.gio();
    try { kho.sua('TaiKhoan', 'ma', u.ma, { cuoi: luc(t) }); } catch (e) {}
    return { phien: kiPhien({ m: u.ma, c: capMk(u), h: t + (d.nho || u.vai === 'GV' ? 30 * NGAY : 12 * GIO) }), ma: u.ma, ten: u.ten, lop: u.lop, vai: u.vai, phaiDoi: !u.bam && !u.pin && !thu(u) };
  };
  V.doiMk = function (d) {
    d.choDoi = true; var u = ai(d), moi = String(d.moi || '');
    if (!dungMk(u, String(d.cu || ''))) throw Loi('Mật khẩu hiện tại chưa đúng.');
    if (u.vai === 'HS' ? !/^\d{4}$/.test(moi) : moi.length < 6 || moi.length > 60) throw Loi(u.vai === 'HS' ? 'Mật khẩu mới cần đúng 4 chữ số.' : 'Mật khẩu mới cần từ 6 kí tự trở lên.');
    if (u.vai === 'HS' && (DE_DOAN.test(moi) || moi === so(u.ns).slice(0, 4) || moi === so(u.ns).slice(4))) throw Loi('Số này dễ đoán quá. Em chọn 4 số khác, không dùng ngày sinh.');
    var s = so(moi), ns = so(u.ns); if (moi === String(u.ma) || moi === String(d.cu) || u.vai === 'HS' && s === ns && s.length === moi.replace(/[\/\-. ]/g, '').length) throw Loi('Mật khẩu mới không được là ngày sinh, mã số hay mật khẩu cũ.');
    var muoi = ma(16), sua = { muoi: muoi, bam: bamMk(moi, muoi), doi: luc(kho.gio()) }; if (u.vai === 'GV') sua.ns = '';
    kho.khoa(function () { kho.sua('TaiKhoan', 'ma', u.ma, sua); }); quen('TaiKhoan');
    return { phien: kiPhien({ m: u.ma, c: muoi.slice(0, 8), h: kho.gio() + (d.nho || u.vai === 'GV' ? 30 * NGAY : 12 * GIO) }) };
  };

  /* ---- bài học ---- */
  var baiHoc = function (b) { return nhanh('BaiHoc').filter(function (x) { return x.bai === b; })[0]; };
  var cauCua = function (b) { return nhanh('CauHoi').filter(function (x) { return x.bai === b && co(x.bat) && x.hoi; }); };
  var gonBai = function (b) { return { bai: b.bai, ten: b.ten, cb: co(b.cb), cbHan: han(b.cbHan), lt: co(b.lt), ltHan: han(b.ltHan), lan: +b.lan || 0, phut: +b.phut || 0, soCau: +b.soCau || 0, ngay: co(b.ngay), xem: co(b.xem), loi: b.loi || '', link: b.link || '' }; };
  V.trangChu = function (d) {
    var u = ai(d, 'HS'), bl = nhanh('BaiLam', 60), cb = nhanh('ChuanBi', 60), cua = {}, ngay = {}, sao = {};
    bl.forEach(function (x) { if (x.lop !== u.lop) return; var s = sao[x.ma] = sao[x.ma] || { ten: x.ten, b: {} }; s.b[x.bai] = Math.max(s.b[x.bai] || 0, +x.diem || 0); if (String(x.ma) === String(u.ma)) { var c = cua[x.bai] = cua[x.bai] || { lan: 0, cao: 0, ls: [] }; c.lan++; c.cao = Math.max(c.cao, +x.diem || 0); c.ls.push([ms(x.luc), +x.diem || 0]); ngay[ngayVN(ms(x.luc))] = 1; } });
    var chuan = {}; cb.forEach(function (x) { if (String(x.ma) !== String(u.ma)) return; var c = chuan[x.bai] = chuan[x.bai] || {}; demCb(c, x); ngay[ngayVN(ms(x.luc))] = 1; });
    var h = ngayVN(kho.gio()), ch = 0, k = ngay[h] ? h : h - 1; while (ngay[k]) { ch++; k--; }
    var tinh = function (s) { return Object.keys(s.b).reduce(function (t, b) { return t + saoDiem(s.b[b]); }, 0); };
    var hang = Object.keys(sao).map(function (m) { return { t: sao[m].ten, s: tinh(sao[m]), toi: m === String(u.ma) }; }).sort(function (a, b) { return b.s - a.s; });
    return { ten: u.ten, lop: u.lop, chuoi: ch, homNay: !!ngay[h], sao: sao[u.ma] ? tinh(sao[u.ma]) : 0, top: hang.filter(function (x) { return x.s > 0; }).slice(0, 5), gio: kho.gio(),
      bai: nhanh('BaiHoc').map(function (b) { var g = gonBai(b), c = cua[b.bai] || { lan: 0, cao: 0, ls: [] }; if (thu(u)) g.lan = 0; g.cau = g.lt ? cauCua(b.bai).length : 0; g.daLam = c.lan; g.cao = c.cao; g.sao = c.lan ? saoDiem(c.cao) : 0; g.ls = c.ls.slice(-8); g.chuan = chuan[b.bai] || {}; return g; }) };
  };
  function saoDiem(x) { return x >= 9 ? 3 : x >= 7 ? 2 : x >= 5 ? 1 : 0; }

  /* ---- luyện tập: đề xáo theo hạt giống trong mã lượt; đáp án không rời máy chủ trước khi học sinh trả lời ---- */
  function ngau(seed) { var a = parseInt(String(seed).slice(0, 8), 16) | 0; return function () { a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function xao(a, r) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var CHU = ['a', 'b', 'c', 'd'];
  function phuongAn(c, r) { return xao(CHU.filter(function (k) { return String(c[k] == null ? '' : c[k]).trim() !== ''; }), r); }
  function dungDe(L) { var q = {}; cauCua(L.b).forEach(function (c) { q[c.id] = c; }); return L.c.map(function (id, i) { var c = q[id]; if (!c) return null; var r = ngau(bam256.hex(L.s + i)); return { c: c, pa: c.dang === 'ABCD' ? phuongAn(c, r) : null }; }); }
  function deGui(x) { if (!x) return null; var c = x.c, o = { dang: c.dang, hoi: c.hoi, anh: c.anh || '' }; if (c.dang === 'ABCD') o.pa = x.pa.map(function (k) { return String(c[k]); }); else if (c.dang === 'DS') o.y = CHU.filter(function (k) { return c[k]; }).map(function (k) { return String(c[k]); }); return o; }
  V.batDau = function (d) {
    var u = ai(d, 'HS'), b = baiHoc(chu(d.bai, 20)), t = kho.gio(); if (!b || !co(b.lt)) throw Loi('Bài này chưa mở luyện tập.'); b = gonBai(b);
    if (b.ltHan && t > b.ltHan) throw Loi('Đã hết hạn làm bài này.');
    var k = 'dang:' + u.ma + ':' + b.bai, cu = kho.lay(k), L = cu && moKi(cu);
    var n = loc('BaiLam', 'ma', u.ma).filter(function (x) { return x.bai === b.bai; });
    if (L && b.phut && t > L.t + (b.phut * 60 + 30) * 1000 && !n.some(function (x) { return x.luot === L.l; }) && kho.lay('tl:' + L.l)) { ghiBai(L, u, b, {}, L.t + b.phut * 6e4, false); n.push({ luot: L.l }); }
    if (L && (n.some(function (x) { return x.luot === L.l; }) || b.phut && t > L.t + (b.phut * 60 + 30) * 1000)) L = null;
    if (!L) { if (b.lan && !thu(u) && n.length >= b.lan) throw Loi('Em đã làm đủ ' + b.lan + ' lần cho bài này.'); var q = cauCua(b.bai); if (!q.length) throw Loi('Bài này chưa có câu hỏi.');
      var s = ma(16), r = ngau(s), TT = ['ABCD', 'DS', 'TLN'], ch = xao(q, r); if (b.soCau && b.soCau < ch.length) ch = ch.slice(0, b.soCau); ch.sort(function (x, y) { return TT.indexOf(x.dang) - TT.indexOf(y.dang); });
      L = { l: ma(12), m: u.ma, b: b.bai, s: s, t: t, n: n.length + 1, c: ch.map(function (x) { return x.id; }) }; cu = kiPhien(L); kho.nho(k, cu, 21600); }
    var da = JSON.parse(kho.lay('tl:' + L.l) || '{}');
    return { luot: cu, lan: L.n, ngay: b.ngay, phut: b.phut, conGiay: b.phut ? Math.max(0, Math.round((L.t + b.phut * 6e4 - t) / 1000)) : 0, de: dungDe(L).map(deGui), da: b.ngay ? da : {} };
  };
  var gon = function (s) { return String(s == null ? '' : s).normalize('NFC').toLowerCase().replace(/[\u2212\u2013]/g, '-').replace(/(\d)\s+(?=\d{3}(\D|$))/g, '$1').replace(/(\d),(?=\d)/g, '$1.').replace(/\s+/g, ' ').replace(/^[\s.]+|[\s.]+$/g, ''); };
  var boDau = function (s) { return gon(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd'); };
  function cham(x, tl) { /* trả {p: 0..1, dap} */
    var c = x.c; if (c.dang === 'ABCD') { var g = String(c.dap).trim().toLowerCase().charAt(0); return { p: tl != null && tl !== '' && x.pa[+tl] === g ? 1 : 0, dap: x.pa.indexOf(g) }; }
    if (c.dang === 'DS') { var ds = String(c.dap).toUpperCase().replace(/Đ/g, 'D').replace(/[^DS]/g, '').split(''), y = CHU.filter(function (k) { return c[k]; }), n = 0, t = String(tl || ''); y.forEach(function (_, i) { if (t.charAt(i) && t.charAt(i) === ds[i]) n++; }); return { p: y.length ? n / y.length : 0, dap: ds.slice(0, y.length).join(''), n: n }; }
    var v = gon(tl), ok = v !== '' && String(c.dap).split('|').some(function (a) { a = gon(a); return a === v || boDau(a) === boDau(v) || /^-?\d+(\.\d+)?$/.test(a) && /^-?\d+(\.\d+)?$/.test(v) && +a === +v; }); return { p: ok ? 1 : 0, dap: String(c.dap).split('|')[0].trim() }; }
  function moLuot(d, u) { var L = moKi(d.luot); if (!L || String(L.m) !== String(u.ma)) throw Loi('Không mở được bài đang làm. Em vào lại bài nhé.'); return L; }
  var tlGon = function (v) { return v == null ? '' : typeof v === 'number' ? v : chu(v, 120); };
  V.kiem = function (d) { var u = ai(d, 'HS'), L = moLuot(d, u), b = gonBai(baiHoc(L.b)), k = 'tl:' + L.l, da = JSON.parse(kho.lay(k) || '{}'), i = +d.i, x = dungDe(L)[i]; if (!x) throw Loi('Không có câu này.');
    if (da[i] === undefined) { da[i] = tlGon(d.tl); kho.nho(k, JSON.stringify(da), 21600); } if (!b.ngay) return { nhan: true }; var r = cham(x, da[i]); return { p: r.p, dap: r.dap, giai: x.c.giai || '', tl: da[i] }; };
  V.nop = function (d) {
    var u = ai(d, 'HS'), L = moLuot(d, u), b = gonBai(baiHoc(L.b)), t = kho.gio();
    return ghiBai(L, u, b, d.tls || {}, t, b.phut && t > L.t + (b.phut * 60 + 90) * 1000);
  };
  /* nộp trễ (mất mạng rồi gửi lại): vẫn chấm đủ, nhưng ghi Trễ để giáo viên biết */
  function ghiBai(L, u, b, tls, t, tre) {
    var da = JSON.parse(kho.lay('tl:' + L.l) || '{}'), de = dungDe(L), dem = 0, dung = 0, n = 0, ct = [];
    de.forEach(function (x, i) { if (!x) return; n++; var v = da[i] !== undefined ? da[i] : tlGon(tls[i]), r = cham(x, v); dem += r.p; if (r.p === 1) dung++; ct.push({ i: i, id: x.c.id, tl: x.c.dang === 'ABCD' && v !== '' ? x.pa[+v] || '' : v, p: r.p, v: v, dap: r.dap, giai: x.c.giai || '' }); });
    var diem = n ? Math.round(dem / n * 1000) / 100 : 0, giay = Math.max(0, Math.round((t - L.t) / 1000)), cuR = null;
    kho.khoa(function () { cuR = loc('BaiLam', 'luot', L.l)[0]; if (!cuR) kho.them('BaiLam', { luc: luc(t), ma: u.ma, ten: u.ten, lop: u.lop, bai: L.b, lan: L.n, diem: diem, dung: dung, tong: n, giay: giay, tre: tre || b.ltHan && t > b.ltHan ? 'Có' : '', ct: JSON.stringify(ct.map(function (x) { return [x.id, x.tl, Math.round(x.p * 100) / 100]; })), luot: L.l }); });
    quen('BaiLam'); kho.quen('dang:' + u.ma + ':' + L.b); if (cuR) { diem = +cuR.diem; dung = +cuR.dung; }
    return { diem: diem, dung: dung, tong: n, giay: giay, sao: saoDiem(diem), xem: b.xem, ct: b.xem ? ct.map(function (x) { return { i: x.i, p: x.p, tl: x.v, dap: x.dap, giai: x.giai }; }) : ct.map(function (x) { return { i: x.i, p: x.p }; }) };
  }

  /* ---- chuẩn bị bài ---- */
  V.chuanBi = function (d) { var u = ai(d, 'HS'), b = baiHoc(chu(d.bai, 20)), l = chu(d.loai, 10); if (!b || !co(b.cb)) throw Loi('Bài này chưa mở phần chuẩn bị.'); if (['xem', 'hoi'].indexOf(l) < 0) throw Loi('Không nhận được loại này.'); var nd = chu(d.nd, 1000); if (l === 'hoi' && !nd) throw Loi('Em viết câu hỏi trước nhé.');
    kho.khoa(function () { var r = loc('ChuanBi', 'ma', u.ma).filter(function (x) { return x.bai === b.bai && x.loai === l; }); if (l === 'xem' && r.length) return; if (r.length >= 20) throw Loi('Em đã gửi nhiều câu hỏi rồi, đợi giáo viên trả lời nhé.'); kho.them('ChuanBi', { luc: luc(kho.gio()), ma: u.ma, ten: u.ten, lop: u.lop, bai: b.bai, loai: l, nd: nd, tep: '', link: '' }); }); quen('ChuanBi'); return {}; };
  V.guiAnh = function (d) {
    var u = ai(d, 'HS'), b = baiHoc(chu(d.bai, 20)), a = String(d.anh || ''); if (!b || !co(b.cb)) throw Loi('Bài này chưa mở phần chuẩn bị.'); if (a.slice(0, 4) !== '/9j/' || a.length > 3e6) throw Loi('Ảnh không đúng hoặc quá lớn.');
    var cu = loc('ChuanBi', 'ma', u.ma).filter(function (x) { return x.bai === b.bai && x.loai === 'anh'; }); if (cu.length >= 6) throw Loi('Mỗi bài gửi tối đa 6 ảnh. Em xoá bớt ảnh cũ nhé.');
    var t = kho.gio(), f = kho.luuAnh(b.bai, u.lop, u.ten + '_' + u.ma + '_' + new Date(t + 7 * GIO).toISOString().replace(/\D/g, '').slice(0, 14) + '.jpg', a);
    kho.khoa(function () { kho.them('ChuanBi', { luc: luc(t), ma: u.ma, ten: u.ten, lop: u.lop, bai: b.bai, loai: 'anh', nd: '', tep: f.id, link: f.link }); }); quen('ChuanBi'); return { id: f.id }; };
  V.dsAnh = function (d) { var u = ai(d, 'HS'), b = chu(d.bai, 20); return { anh: loc('ChuanBi', 'ma', u.ma).filter(function (x) { return x.bai === b && x.loai === 'anh'; }).map(function (x) { return { id: x.tep, luc: ms(x.luc) }; }) }; };
  function anhCua(d, u) { var x = loc('ChuanBi', 'tep', d.id).filter(function (x) { return (x.loai === 'anh' || u.vai === 'GV' && x.loai === 'phieu') && x.tep !== '' && String(x.tep) === String(d.id); })[0]; if (!x || u.vai === 'HS' && String(x.ma) !== String(u.ma)) throw Loi('Không mở được ảnh này.'); return x; }
  V.xemAnh = function (d) { var u = ai(d); anhCua(d, u); return { anh: kho.docAnh(String(d.id)) }; };
  V.xoaAnh = function (d) { var u = ai(d, 'HS'), x = anhCua(d, u); kho.khoa(function () { kho.xoa('ChuanBi', 'tep', x.tep); }); kho.boAnh(x.tep); quen('ChuanBi'); return {}; };
  /* phiếu điền trên web nộp kèm phiên đăng nhập */
  /* kiểm trước khi nhận tệp phiếu: đúng học sinh, bài đang mở */
  V._aiPhieu = function (phien, bai) { var u = ai({ phien: phien }, 'HS'), b = baiHoc(String(bai).replace(/-p\d$/, '')); if (!b || !co(b.cb)) throw Loi('Bài này chưa mở phần chuẩn bị.'); return u; };
  V._phieu = function (phien, bai, link, tep) { var u = ai({ phien: phien }, 'HS'); kho.khoa(function () { kho.them('ChuanBi', { luc: luc(kho.gio()), ma: u.ma, ten: u.ten, lop: u.lop, bai: String(bai).replace(/-p\d$/, ''), loai: 'phieu', nd: String(bai), tep: tep || '', link: link || '' }); }); quen('ChuanBi'); return u; };

  /* phiếu: đếm số phiếu khác nhau đã nộp (một bài có thể có nhiều phiếu, nộp lại không tính thêm) */
  function demCb(c, x) { if (x.loai !== 'phieu') { c[x.loai] = (c[x.loai] || 0) + 1; return; } var k = String(x.nd || x.bai); c.dsPhieu = c.dsPhieu || []; if (c.dsPhieu.indexOf(k) < 0) c.dsPhieu.push(k); c.phieu = c.dsPhieu.length; }

  /* ---- giáo viên ---- */
  V.qlLop = function (d) { ai(d, 'GV'); var B = {}, C = {}; nhanh('BaiLam', 30).forEach(function (x) { var k = B[x.ma] = B[x.ma] || {}, c = k[x.bai] = k[x.bai] || [0, 0, 0, 0]; if (co(x.tre)) c[3]++; c[0] = Math.max(c[0], +x.diem || 0); c[1]++; c[2] = Math.max(c[2], ms(x.luc)); }); nhanh('ChuanBi', 30).forEach(function (x) { var k = C[x.ma] = C[x.ma] || {}, c = k[x.bai] = k[x.bai] || {}; demCb(c, x); });
    return { bai: nhanh('BaiHoc').map(gonBai), hs: kho.doc('TaiKhoan').filter(function (u) { return u.vai === 'HS'; }).map(function (u) { return { ma: u.ma, ten: u.ten, ns: u.ns, lop: u.lop, stt: +u.stt || 0, doi: !!u.bam, pin: u.bam ? '' : u.pin || '', khoa: co(u.khoa), cuoi: ms(u.cuoi), lam: B[u.ma] || {}, chuan: C[u.ma] || {} }; }) }; };
  V.dsLop = function (d) { ai(d, 'GV'); var o = {}; nhanh('TaiKhoan').forEach(function (u) { if (u.vai === 'HS' && !thu(u)) (o[u.lop] = o[u.lop] || []).push([+u.stt || 0, u.ten]); }); return { lop: Object.keys(o).sort().map(function (k) { return { ten: k, hs: o[k].sort(function (a, b) { return a[0] - b[0]; }) }; }) }; };
  function laHs(m) { var u = kho.doc('TaiKhoan').filter(function (x) { return String(x.ma) === String(m); })[0]; if (!u || u.vai !== 'HS') throw Loi('Không thấy học sinh này.'); return u; }
  V.datLaiMk = function (d) { ai(d, 'GV'); var u = laHs(d.ma), p = ''; kho.khoa(function () { p = pinMoi(); kho.sua('TaiKhoan', 'ma', u.ma, { muoi: '', bam: '', doi: '', pin: p }); }); quen('TaiKhoan'); kho.quen('sai:' + String(u.ma).toLowerCase()); return { pin: p }; };
  V.khoaTk = function (d) { ai(d, 'GV'); var u = laHs(d.ma); kho.khoa(function () { kho.sua('TaiKhoan', 'ma', u.ma, { khoa: d.khoa ? 'Có' : '' }); }); quen('TaiKhoan'); return {}; };
  V.luuHs = function (d) { ai(d, 'GV'); var h = { ma: so(d.ma), ten: chu(d.ten, 60), ns: chu(d.ns, 10), lop: chu(d.lop, 10), stt: +d.stt || 0 }; if (h.ma.length < 6 || !h.ten || !h.lop || !/^\d{2}\/\d{2}\/\d{4}$/.test(h.ns)) throw Loi('Cần đủ mã số, họ tên, lớp và ngày sinh dạng 13/04/2015.');
    kho.khoa(function () { var cu = kho.doc('TaiKhoan').filter(function (x) { return String(x.ma) === h.ma; })[0]; if (cu && cu.vai !== 'HS') throw Loi('Mã số này không dùng được.'); if (cu) kho.sua('TaiKhoan', 'ma', h.ma, h); else { h.vai = 'HS'; h.pin = pinMoi(); kho.them('TaiKhoan', h); } }); quen('TaiKhoan'); return {}; };
  V.qlBai = function (d) { ai(d, 'GV'); var n = {}; nhanh('CauHoi', 30).forEach(function (c) { var k = n[c.bai] = n[c.bai] || { ABCD: 0, DS: 0, TLN: 0 }; if (co(c.bat)) k[c.dang]++; }); return { bai: kho.doc('BaiHoc').map(function (b) { var g = gonBai(b); g.dem = n[b.bai] || { ABCD: 0, DS: 0, TLN: 0 }; return g; }) }; };
  V.luuBai = function (d) { ai(d, 'GV'); var b = d.b || {}, s = {}, h = function (x) { return x ? chu(x, 16) : ''; }; ['cb', 'lt', 'ngay', 'xem'].forEach(function (k) { if (b[k] !== undefined) s[k] = b[k] ? 'Có' : ''; }); ['cbHan', 'ltHan'].forEach(function (k) { if (b[k] !== undefined) s[k] = h(b[k]); }); ['lan', 'phut', 'soCau'].forEach(function (k) { if (b[k] !== undefined) s[k] = Math.max(0, Math.min(200, Math.round(+b[k] || 0))); }); if (b.loi !== undefined) s.loi = chu(b.loi, 500); if (b.link !== undefined) { s.link = chu(b.link, 300); if (s.link && !/^https:\/\//.test(s.link)) throw Loi('Đường dẫn cần bắt đầu bằng https://'); }
    kho.khoa(function () { kho.sua('BaiHoc', 'bai', chu(b.bai, 20), s); }); quen('BaiHoc'); return {}; };
  V.cauHoi = function (d) { ai(d, 'GV'); var S = {}; nhanh('BaiLam', 30).forEach(function (x) { if (x.bai !== d.bai || x.lop === 'Thử') return; try { JSON.parse(x.ct).forEach(function (c) { var s = S[c[0]] = S[c[0]] || { n: 0, p: 0, tl: {} }; s.n++; s.p += c[2]; s.tl[c[1]] = (s.tl[c[1]] || 0) + 1; }); } catch (e) {} });
    return { cau: kho.doc('CauHoi').filter(function (c) { return c.bai === d.bai; }).map(function (c) { c.bat = co(c.bat); c.tk = S[c.id] || null; return c; }) }; };
  function sachCau(c, bai) { var o = { bai: chu(bai, 20), dang: chu(c.dang, 5).toUpperCase(), hoi: chu(c.hoi, 1500), giai: chu(c.giai, 1000), anh: chu(c.anh, 400), bat: c.bat === false ? '' : 'Có' }; CHU.forEach(function (k) { o[k] = chu(c[k], 400); }); if (!baiHoc(o.bai)) throw Loi('Không thấy bài này.'); if (!o.hoi) throw Loi('Câu hỏi đang trống.'); if (o.anh && !/^(https:\/\/[^\s"'<>]+|lop-hoc\/anh-cau\/[\w-]+\.webp)$/.test(o.anh)) throw Loi('Đường dẫn ảnh cần bắt đầu bằng https://');
    var y = CHU.filter(function (k) { return o[k]; }); if (o.dang === 'ABCD') { o.dap = chu(c.dap, 1).toUpperCase(); if (y.length < 2 || !o[o.dap.toLowerCase()]) throw Loi('Câu ABCD cần ít nhất 2 phương án và đáp án đúng: ' + o.hoi.slice(0, 40)); }
    else if (o.dang === 'DS') { o.dap = chu(c.dap, 20).toUpperCase().replace(/Đ/g, 'D').replace(/[^DS]/g, ''); if (!y.length || o.dap.length !== y.length) throw Loi('Câu Đúng/Sai cần đủ đáp án cho từng ý: ' + o.hoi.slice(0, 40)); }
    else if (o.dang === 'TLN') { o.dap = chu(c.dap, 200); if (!o.dap) throw Loi('Câu trả lời ngắn chưa có đáp án: ' + o.hoi.slice(0, 40)); CHU.forEach(function (k) { o[k] = ''; }); } else throw Loi('Dạng câu chưa đúng.'); return o; }
  V.luuCau = function (d) { ai(d, 'GV'); var o = sachCau(d.c || {}, d.bai), id = chu((d.c || {}).id, 20); kho.khoa(function () { if (id) kho.sua('CauHoi', 'id', id, o); else { o.id = 'c' + ma(8); kho.them('CauHoi', o); } }); quen('CauHoi'); return {}; };
  V.xoaCau = function (d) { ai(d, 'GV'); kho.khoa(function () { kho.xoa('CauHoi', 'id', chu(d.id, 20)); }); quen('CauHoi'); return {}; };
  V.nhapCau = function (d) { ai(d, 'GV'); var ds = (d.ds || []).slice(0, 200).map(function (c) { var o = sachCau(c, d.bai); o.id = 'c' + ma(8); return o; }); if (!ds.length) throw Loi('Chưa có câu nào.'); kho.khoa(function () { if (d.thay) kho.xoa('CauHoi', 'bai', chu(d.bai, 20)); kho.them('CauHoi', ds); }); quen('CauHoi'); return { n: ds.length }; };
  V.anhCau = function (d) { ai(d, 'GV'); var a = String(d.anh || ''); if (a.slice(0, 4) !== '/9j/' || a.length > 2e6) throw Loi('Ảnh không đúng hoặc quá lớn.'); return { link: kho.luuAnh('cau-hoi', '', 'cau-' + ma(8) + '.jpg', a, true).link }; };
  V.deThe = function (d) { ai(d, 'GV'); return { de: kho.deThe ? kho.deThe() : [] }; };
  /* đồng bộ về máy giáo viên: từng bảng, từng đợt; không gửi mật khẩu đã mã hoá */
  V.dongBo = function (d) { ai(d, 'GV'); var t = String(d.bang || ''), tu = Math.max(0, +d.tu || 0); if (!Object.prototype.hasOwnProperty.call(BANG_LH, t)) throw Loi('Không có bảng này.'); var r = kho.doc(t), h = r.slice(tu, tu + 3000);
    if (t === 'TaiKhoan') h = h.map(function (u) { u.bam = u.bam ? 'x' : ''; u.muoi = ''; u.pin = ''; if (u.vai === 'GV') u.ns = ''; return u; }); return { hang: h, tong: r.length }; };
  V.qlChuanBi = function (d) { ai(d, 'GV'); return { ds: kho.doc('ChuanBi').filter(function (x) { return x.bai === d.bai && (!d.lop || x.lop === d.lop); }).map(function (x) { return { luc: ms(x.luc), ma: x.ma, ten: x.ten, lop: x.lop, loai: x.loai, nd: x.nd, id: x.tep, link: x.link }; }) }; };

  return { goi: function (d) { try { var f = String(d && d.viec || ''); if (f.charAt(0) === '_' || !Object.prototype.hasOwnProperty.call(V, f)) throw Loi('Không hiểu yêu cầu.'); var r = V[f](d); r.ok = true; return r; } catch (e) { if (!e.lh) { try { console.error(e && e.stack || e); } catch (x) {} } return { ok: false, loi: e.lh ? e.message : 'Máy chủ bận, thử lại sau.', ma: e.ma || (e.lh ? '' : 'ban') }; } }, phieu: V._phieu, aiPhieu: V._aiPhieu, cham: cham, bamMk: bamMk, taoPin: taoPin };
}
