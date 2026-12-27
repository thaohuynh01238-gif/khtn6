/* Đồng bộ: tải toàn bộ dữ liệu lớp học về máy giáo viên (IndexedDB), xem lại được khi mất mạng, lưu ra tệp .zip */
(function (W) {
'use strict';
var TEN = 'khtn6-lop-hoc' + (W.LH && LH.cheDo === 'thu' ? '-thu' : ''), BANG = ['TaiKhoan', 'BaiHoc', 'CauHoi', 'BaiLam', 'ChuanBi'], db = null, G = null;
function mo() { return db || (db = new Promise(function (ok, no) { var r = indexedDB.open(TEN, 1); r.onupgradeneeded = function () { r.result.createObjectStore('bang'); r.result.createObjectStore('tep'); }; r.onsuccess = function () { ok(r.result); }; r.onerror = function () { db = null; no(new Error('Trình duyệt không cho lưu dữ liệu trên máy này.')); }; })); }
async function viec(kho, che, f) { var d = await mo(); return new Promise(function (ok, no) { var t = d.transaction(kho, che), r = f(t.objectStore(kho)); t.oncomplete = function () { ok(r && r.result); }; t.onerror = t.onabort = function () { no(new Error(t.error && t.error.name === 'QuotaExceededError' ? 'Ổ đĩa của trình duyệt đã đầy. Lưu ra tệp rồi xoá bớt.' : 'Không ghi được dữ liệu vào máy.')); }; }); }
var lay = function (k, i) { return viec(k, 'readonly', function (s) { return s.get(i); }); };
/* đọc mọi bảng từ máy chủ */
async function taiBang(bao) { var T = {}; for (var i = 0; i < BANG.length; i++) { var t = BANG[i], h = [], tong = 1; if (bao) bao('Đang tải bảng ' + (i + 1) + '/' + BANG.length); while (h.length < tong) { var r = await LH.goi('dongBo', { bang: t, tu: h.length }, { lan: 3 }); tong = r.tong; if (!r.hang.length) break; h = h.concat(r.hang); } T[t] = h; } T.luc = Date.now(); return T; }
var coTep = function (x) { return (x.loai === 'anh' || x.loai === 'phieu') && x.tep; };
function nhiPhan(b64) { var s = atob(b64), u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; }
W.DONG_BO = {
  /* thông tin bản đang có trên máy */
  tin: async function () { var T = await lay('bang', 'nay').catch(function () { return null; }); if (!T) return null; var k = await viec('tep', 'readonly', function (s) { return s.getAllKeys(); }), C = {}; k.forEach(function (x) { C[x] = 1; }); var can = T.ChuanBi.filter(coTep); return { luc: T.luc, hs: T.TaiKhoan.filter(function (u) { return u.vai === 'HS'; }).length, lam: T.BaiLam.length, cau: T.CauHoi.length, anh: can.filter(function (x) { return x.loai === 'anh'; }).length, phieu: can.filter(function (x) { return x.loai === 'phieu'; }).length, thieu: can.filter(function (x) { return !C[x.tep]; }).length }; },
  /* hoi(cũ, mới): hỏi lại khi máy chủ có ít bài làm hơn bản trên máy */
  chay: async function (bao, hoi) {
    var T = await taiBang(bao), cu = await lay('bang', 'nay'); if (cu && T.BaiLam.length < cu.BaiLam.length && !(await hoi(cu.BaiLam.length, T.BaiLam.length))) return false;
    await viec('bang', 'readwrite', function (s) { if (cu) s.put(cu, 'truoc'); return s.put(T, 'nay'); }); G = null;
    var co = {}; (await viec('tep', 'readonly', function (s) { return s.getAllKeys(); })).forEach(function (k) { co[k] = 1; });
    var can = T.ChuanBi.filter(function (x) { return coTep(x) && !co[x.tep]; }), i = 0, xong = 0, hong = 0, mat = null;
    async function tho() { while (i < can.length && !mat) { var x = can[i++]; try { var r = await LH.goi('xemAnh', { id: x.tep }, { lan: 3 }), u = nhiPhan(r.anh); await viec('tep', 'readwrite', function (s) { return s.put({ b: new Blob([u], { type: x.loai === 'anh' ? 'image/jpeg' : 'application/pdf' }), crc: ZIP.crc(u) }, x.tep); }); } catch (e) { if (e.ma === 'mang' || e.ma === 'phien' || /Ổ đĩa/.test(e.message)) mat = e; else hong++; } xong++; if (bao) bao('Đang tải ảnh và phiếu ' + xong + '/' + can.length, xong / can.length); } }
    if (can.length) await Promise.all([tho(), tho(), tho()]); if (mat) throw Object.assign(new Error('Điểm và danh sách đã tải xong, nhưng ảnh, phiếu mới được một phần: ' + mat.message + ' Bấm đồng bộ lần nữa để tải tiếp.'), { ma: mat.ma }); return { hong: hong };
  },
  /* bảng mới nhất; mất mạng thì lấy bản trên máy */
  bang: async function () { try { return await taiBang(); } catch (e) { if (e.ma !== 'mang' && e.ma !== 'chua-noi') throw e; var T = await lay('bang', 'nay').catch(function () {}); if (!T) throw e; T.cu = true; return T; } },
  tep: async function (id) { var r = await lay('tep', id).catch(function () { return null; }); return r && r.b; },
  /* chạy các việc chỉ xem của giáo viên ngay trên bản đã tải */
  goi: async function (v, d) {
    if (!G) { var T = await lay('bang', 'nay'); if (!T) return null; G = { luc: T.luc, L: LoiLopHoc({ noiBo: { ma: 'gv', vai: 'GV', ten: '', lop: '' }, doc: function (t) { return JSON.parse(JSON.stringify(T[t])); }, lay: function () { return null; }, nho: function () {}, quen: function () {}, gio: Date.now, bi: function () { return ''; }, khoa: function () { throw new Error(); } }) }; }
    var r = G.L.goi(Object.assign({ viec: v }, d)); if (r.ok) r.tuMay = G.luc; return r; },
  xoa: async function () { G = null; await viec('bang', 'readwrite', function (s) { return s.clear(); }); await viec('tep', 'readwrite', function (s) { return s.clear(); }); },
  /* gói .zip: bảng Excel, ảnh, phiếu, bản sao lưu. bai = '' là tất cả */
  zip: async function (bai, bao) {
    var T = await lay('bang', 'nay'); if (!T) throw new Error('Chưa đồng bộ lần nào.'); var F = [['Du lieu lop hoc.xlsx', await XLSX_TAO(bangExcel(T)).arrayBuffer().then(function (b) { return new Uint8Array(b); })], ['sao-luu.json', JSON.stringify(T)]], dem = {}, co = 0, thieu = 0, sach = function (s) { return String(s).replace(/[\\\/:*?"<>|\x00-\x1f]+/g, '-').trim(); }, D = T.ChuanBi.filter(function (x) { return coTep(x) && (!bai || x.bai === bai); });
    for (var i = 0; i < D.length; i++) { var x = D[i], r = await lay('tep', x.tep); if (!r) { thieu++; continue; } var k = (x.loai === 'anh' ? 'Anh chuan bi/' : 'Phieu hoc tap/') + sach(x.bai) + '/Lop ' + sach(x.lop) + '/' + sach(x.ten) + '_' + sach(x.ma); dem[k] = (dem[k] || 0) + 1; F.push([k + '_' + dem[k] + (x.loai === 'anh' ? '.jpg' : '.pdf'), r.b, r.crc]); co += r.b.size; if (bao && i % 20 === 0) bao('Đang gói ' + i + '/' + D.length); }
    if (co > 3.5e9) throw new Error('Dữ liệu quá lớn cho một tệp. Chọn từng bài để lưu.'); var n = new Date(); ZIP.luu(ZIP.tao(F), 'KHTN6 ' + (bai ? bai + ' ' : '') + n.getFullYear() + '-' + ('0' + (n.getMonth() + 1)).slice(-2) + '-' + ('0' + n.getDate()).slice(-2) + '.zip'); return { tep: F.length - 2, thieu: thieu }; }
};
var gio = function (s) { var t = Date.parse(s); return isNaN(t) ? '' : new Date(t + 7 * 36e5).toISOString().slice(0, 16).replace('T', ' '); }, bat = function (x) { return x === true || /^có$/i.test(x) ? 'Có' : ''; };
function bangExcel(T) {
  var HS = T.TaiKhoan.filter(function (u) { return u.vai === 'HS'; }), B = {}, lop = HS.map(function (h) { return h.lop; }).filter(function (x, i, a) { return a.indexOf(x) === i; }).sort(); T.BaiHoc.forEach(function (b) { B[b.bai] = b.ten; }); var cao = {}; T.BaiLam.forEach(function (x) { var k = x.ma + '|' + x.bai; cao[k] = Math.max(cao[k] === undefined ? 0 : cao[k], +x.diem || 0); });
  var so = function (b) { return 'Bài ' + (/\d+/.exec(b.bai) || [b.bai])[0]; };
  return lop.map(function (l) { return { ten: 'Điểm ' + l.replace('/', '.'), rong: [6, 14, 30].concat(T.BaiHoc.map(function () { return 10; })), hang: [['STT', 'Mã số', 'Họ và tên'].concat(T.BaiHoc.map(so))].concat(HS.filter(function (h) { return h.lop === l; }).sort(function (a, b) { return a.stt - b.stt; }).map(function (h) { return [+h.stt || '', String(h.ma), h.ten].concat(T.BaiHoc.map(function (b) { var v = cao[h.ma + '|' + b.bai]; return v === undefined ? '' : v; })); })) }; }).concat([
    { ten: 'Bài làm', rong: [18, 14, 28, 8, 44, 7, 8, 10, 8, 10, 8], hang: [['Nộp lúc', 'Mã số', 'Họ và tên', 'Lớp', 'Bài', 'Lần', 'Điểm', 'Câu đúng', 'Số câu', 'Số giây', 'Trễ']].concat(T.BaiLam.map(function (x) { return [gio(x.luc), String(x.ma), x.ten, x.lop, B[x.bai] || x.bai, +x.lan, +x.diem, +x.dung, +x.tong, +x.giay, bat(x.tre)]; })) },
    { ten: 'Chuẩn bị bài', rong: [18, 14, 28, 8, 44, 16], hang: [['Lúc', 'Mã số', 'Họ và tên', 'Lớp', 'Bài', 'Việc']].concat(T.ChuanBi.map(function (x) { return [gio(x.luc), String(x.ma), x.ten, x.lop, B[x.bai] || x.bai, { xem: 'Xem bài', phieu: 'Nộp phiếu', anh: 'Gửi ảnh' }[x.loai] || x.loai]; })) },
    { ten: 'Câu hỏi', rong: [40, 9, 60, 24, 24, 24, 24, 16, 50], hang: [['Bài', 'Dạng', 'Câu hỏi', 'A', 'B', 'C', 'D', 'Đáp án', 'Giải thích']].concat(T.CauHoi.map(function (c) { return [B[c.bai] || c.bai, c.dang, c.hoi, c.a, c.b, c.c, c.d, String(c.dap), c.giai].map(function (v) { return v == null ? '' : String(v); }); })) },
    { ten: 'Tài khoản', rong: [6, 14, 30, 14, 8, 14], hang: [['STT', 'Mã số', 'Họ và tên', 'Ngày sinh', 'Lớp', 'Đã đổi MK']].concat(HS.map(function (h) { return [+h.stt || '', String(h.ma), h.ten, h.ns, h.lop, h.bam ? 'Có' : '']; })) }]);
}
})(window);
