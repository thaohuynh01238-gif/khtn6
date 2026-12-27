/* Phiên đăng nhập và gọi máy chủ lớp học. Ba trường hợp: đã nối Google (DIA_CHI_NOP), dùng thử trên máy (thư mục RIENG-TU), chưa có gì. */
(function (W) {
'use strict';
var K = 'khtn6.phien', DC = W.DIA_CHI_NOP || '', mang = /^https:\/\//.test(DC) || /^http:\/\/127\.0\.0\.1/.test(DC);
function doc(k) { try { return JSON.parse(localStorage.getItem(k) || sessionStorage.getItem(k) || 'null'); } catch (e) { return null; } }
function luu(k, v, tam) { try { localStorage.removeItem(k); sessionStorage.removeItem(k); if (v != null) (tam ? sessionStorage : localStorage).setItem(k, JSON.stringify(v)); } catch (e) {} }
var ngu = function (t) { return new Promise(function (r) { setTimeout(r, t); }); };
var LAP = { ping: 1, dangNhap: 1, trangChu: 1, batDau: 1, kiem: 1, nop: 1, dsAnh: 1, xemAnh: 1, chuanBi: 1, qlLop: 1, qlBai: 1, cauHoi: 1, qlChuanBi: 1, dsLop: 1, luuBai: 1, dongBo: 1 };   // gọi lại không gây trùng
var LH = {
  cheDo: mang ? 'google' : W.RIENG_TU && W.MAY_THU ? 'thu' : '',
  get phien() { return doc(K); },
  datPhien: function (p, nho) { luu(K, p, p && !nho && p.vai === 'HS'); },
  thoat: function () { luu(K, null); },
  goi: async function (viec, d, tuy) {
    d = Object.assign({ viec: viec }, d || {}); var p = doc(K); if (p && !d.phien) d.phien = p.phien;
    if (LH.cheDo === 'thu') { await ngu(viec === 'kiem' ? 160 : 260); return xu(W.MAY_THU.goi(JSON.parse(JSON.stringify(d)))); }
    if (!LH.cheDo) throw Object.assign(new Error('Website chưa nối với Google Sheets của giáo viên.'), { ma: 'chua-noi' });
    var lan = LAP[viec] ? (tuy && tuy.lan || 4) : 1, loi;
    for (var i = 0; i < lan; i++) {
      if (i) await ngu(500 * Math.pow(2, i) + Math.random() * 900);
      var ac = new AbortController(), h = setTimeout(function () { ac.abort(); }, tuy && tuy.cho || 45000), r = null;
      try { r = await (await fetch(DC, { method: 'POST', body: JSON.stringify(d), signal: ac.signal })).json(); } catch (e) { loi = Object.assign(new Error('Chưa kết nối được. Kiểm tra mạng rồi thử lại.'), { ma: 'mang' }); }
      clearTimeout(h); if (r) { if (r.ok || r.ma !== 'ban') return xu(r); loi = Object.assign(new Error(r.loi), { ma: 'ban' }); }
    }
    throw loi;
  },
  esc: function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); },
  /* chữ câu hỏi: _{2} chỉ số dưới, ^{2} chỉ số trên, **đậm** */
  chu: function (s) { return LH.esc(s).replace(/_\{([^}]{1,12})\}/g, '<sub>$1</sub>').replace(/\^\{([^}]{1,12})\}/g, '<sup>$1</sup>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>'); },
  so: function (x) { return String(Math.round(x * 100) / 100).replace('.', ','); },
  thuNho: function (tep, canh, q) { return new Promise(function (ok, no) { var u = URL.createObjectURL(tep), i = new Image(); i.onload = function () { var k = Math.min(1, canh / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(i.naturalWidth * k); c.height = Math.round(i.naturalHeight * k); var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', q || .8).split(',')[1]); }; i.onerror = function () { URL.revokeObjectURL(u); no(new Error('Máy không mở được ảnh này. Em chụp lại hoặc chọn ảnh JPG.')); }; i.src = u; }); }
};
function xu(r) { if (r && r.ok) return r; var e = new Error(r && r.loi || 'Có lỗi, thử lại sau.'); e.ma = r && r.ma || ''; throw e; }
W.LH = LH;
})(window);
