/* Phiếu điền trực tiếp: hiện trang PDF làm nền, đặt ô điền đè lên. Dùng chung cho mọi bài, cấu hình ở window.PHIEU. */
(function () {
'use strict';
/* học sinh đã đăng nhập: lưu riêng từng em, điền sẵn tên lớp */
var EM = null; try { EM = JSON.parse(localStorage.getItem('khtn6.phien') || sessionStorage.getItem('khtn6.phien') || 'null'); if (EM && EM.vai !== 'HS') EM = null; } catch (e) {}
var P = window.PHIEU, KEY = 'khtn6.phieu.' + (P.luuTam || P.ma) + (EM ? '.' + EM.ma : ''), goc = document.getElementById('phieu');
var F = "'Be Vietnam Pro', system-ui, sans-serif", MUC = '#16407A';
var D = { t: {}, net: [], anh: '', lan: 0, may: '', nop: '' };
try { D = Object.assign(D, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
if (!D.may) D.may = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
function tenEm() { if (EM) P.o.forEach(function (o) { if (!D.t[o.k]) { if (o.ten === 'Họ và tên') D.t[o.k] = EM.ten; if (o.ten === 'Lớp') D.t[o.k] = EM.lop; } }); }
tenEm();
/* ô vẽ có P.veNen = [x, y, rộng, cao]: vẽ thẳng lên hình có sẵn trong phiếu (khung vẽ theo tỉ lệ vùng đó) */
var VN = P.veNen, HW = 1200, HH = VN ? Math.round(1200 * VN[3] / VN[2]) : 800;
/* P.trang = [cao trang 1, cao trang 2...]: phiếu nhiều trang A4 xếp dọc trong một ảnh nền */
var TR = P.trang || [P.cao];
var hetCho = false;
function luu() { try { localStorage.setItem(KEY, JSON.stringify(D)); hetCho = false; } catch (e) { hetCho = true; } }
function el(h) { var t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstChild; }
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
function coNoi(o) { return o.kieu === 've' ? !!(D.net.length || D.anh) : !!(D.t[o.k] || '').trim(); }
function ngay() { var d = new Date(); return ('0' + d.getDate()).slice(-2) + '/' + ('0' + (d.getMonth() + 1)).slice(-2) + '/' + d.getFullYear(); }

/* ---------- co chữ vừa ô (đơn vị: toạ độ trang) ---------- */
var do_ = document.createElement('canvas').getContext('2d'), LE = P.le || 12, DEM = P.dem || 6;
function chiaDong(s, size, w) {
  do_.font = '500 ' + size + 'px ' + F; var out = [];
  s.split('\n').forEach(function (doan) {
    var dong = '';
    doan.split(' ').forEach(function (tu) {
      while (do_.measureText(tu).width > w) { var n = tu.length; while (n > 1 && do_.measureText(tu.slice(0, n)).width > w) n--; if (dong) { out.push(dong); dong = ''; } out.push(tu.slice(0, n)); tu = tu.slice(n); }
      var thu = dong ? dong + ' ' + tu : tu;
      if (do_.measureText(thu).width > w) { out.push(dong); dong = tu; } else dong = thu;
    }); out.push(dong);
  }); return out;
}
function vua(o, s) {
  var w = o.w - 2 * LE, size = 24;
  if (o.kieu === 'dong') { for (; size > 10; size--) { do_.font = '500 ' + size + 'px ' + F; if (do_.measureText(s).width <= w) break; } return { size: size, dong: [s] }; }
  for (; size > 9; size--) { var L = chiaDong(s, size, w - 4); if (L.length * size * 1.35 <= o.h - 2 * DEM) return { size: size, dong: L }; }
  return { size: size, dong: chiaDong(s, size, w - 4) };
}

/* ---------- dựng trang ---------- */
function ic(d) { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>'; }
goc.innerHTML = '<div class="xem"><b class="tep">' + esc(P.tep) + '</b><span class="giua an-nho"><span>' + (TR.length > 1 ? TR.length + ' trang' : '1 / 1') + '</span><button id="bNho" aria-label="Thu nhỏ" title="Thu nhỏ">' + ic('M5 12h14') + '</button><span id="mucTo">100%</span><button id="bTo" aria-label="Phóng to" title="Phóng to">' + ic('M5 12h14M12 5v14') + '</button></span>' +
  '<span class="phai"><span id="tien" role="status"></span><button id="bMoi" class="an-nho" aria-label="Làm phiếu mới" title="Làm phiếu mới">' + ic('M4 4v6h6M20 12a8 8 0 1 1-2.500-5.800L20 9') + '</button><button id="bIn" class="an-nho" aria-label="In phiếu" title="In phiếu">' + ic('M7 9V3h10v6M7 18H4v-8h16v8h-3M7 14h10v7H7z') + '</button><button id="bTai" aria-label="Tải PDF" title="Tải PDF">' + ic('M12 4v11M7 11l5 5 5-5M5 20h14') + '</button><button id="bQR" hidden>Mã QR</button><button id="bNop" class="nop"></button></span></div>' +
  (P.phan ? '<nav class="phan" aria-label="Các phiếu của bài">' + P.phan.map(function (x) { return '<a href="' + x[1] + '"' + (x[2] ? ' aria-current="page"' : '') + '>' + esc(x[0]) + '</a>'; }).join('') + '</nav>' : '') + '<p id="bao" role="status" hidden></p><main><div class="to" id="to"><img alt="' + esc(P.tieuDe + '. ' + P.deBai) + '"></div></main>' +
  '<div class="thanh-o" id="thanhO" hidden><b></b><button class="nut nho" data-d="-1" aria-label="Câu trước">Trước</button><button class="nut nho" data-d="1">Câu tiếp</button><button class="nut nho chinh" data-d="0">Xong</button></div>';
var $ = function (i) { return document.getElementById(i); }, to = $('to');
to.firstChild.src = window.NEN_PHIEU;
var NOP = /^https:\/\//.test(window.DIA_CHI_NOP || '') || /^http:\/\/127/.test(window.DIA_CHI_NOP || '');
var O = P.o.map(function (o, i) {
  var e = el(o.kieu === 've' ? '<button class="o ve"><span></span><canvas></canvas></button>' : '<textarea class="o ' + (o.kieu || '') + '" spellcheck="false" autocomplete="off"></textarea>');
  e.setAttribute('aria-label', o.ten);
  e.style.left = o.x / P.rong * 100 + '%'; e.style.top = o.y / P.cao * 100 + '%'; e.style.width = o.w / P.rong * 100 + '%'; e.style.height = o.h / P.cao * 100 + '%';
  if (o.kieu !== 've') { e.maxLength = o.toiDa || 400;
    e.addEventListener('input', function () { if (o.kieu === 'dong') { var s = e.value.replace(/\n/g, ''); if (s !== e.value) e.value = s; } D.t[o.k] = e.value; doiNoiDung(); ve1(i); });
    e.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' && o.kieu === 'dong') { ev.preventDefault(); if (O[i + 1]) O[i + 1].focus(); } }); }
  if (o.kieu === 've') e.addEventListener('click', function () { moVe(i); }); else { e.addEventListener('focus', function () { phong(i); }); e.addEventListener('blur', function () { thuO(i); setTimeout(function () { if (!document.activeElement || !document.activeElement.classList.contains('o')) thu(); }, 60); }); }
  to.appendChild(e); return e;
});
var ng = el('<div class="ngay"></div>'); ng.style.left = P.ngay.x / P.rong * 100 + '%'; ng.style.top = (P.ngay.y - 12) / P.cao * 100 + '%'; var NC = P.ngay.chu === undefined ? 'Ngày làm phiếu: ' : P.ngay.chu; ng.textContent = NC + ngay(); to.appendChild(ng);
var NH = (P.nhan || []).map(function (n) { var e = el('<b class="nhan"></b>'); e.textContent = n.chu; e.style.left = n.x / P.rong * 100 + '%'; e.style.top = n.y / P.cao * 100 + '%'; to.appendChild(e); return e; });

/* Bấm vào tên câu hỏi ở cột trái cũng mở được ô trả lời của câu đó */
function hangTai(e) { var r = to.getBoundingClientRect(), k = P.rong / r.width, x = (e.clientX - r.left) * k, y = (e.clientY - r.top) * k; return P.o.findIndex(function (o) { var v = o.vung; if (v) return x > v[0] && x < v[0] + v[2] && y > v[1] && y < v[1] + v[3]; return !P.nhan && o.kieu !== 'dong' && x > 94 && x < 831 && y > o.y - 12 && y < o.y + o.h + 12; }); }
var nhanO = false; addEventListener('pointerdown', function (e) { nhanO = !!e.target.closest('.o'); }, true);   // chạm vào ô làm trang phóng to, cú bấm sau đó không được tính sang câu khác
to.addEventListener('click', function (e) { if (nhanO || e.target.closest('.o')) return; var i = hangTai(e); if (i >= 0) mo(i); });
to.addEventListener('mousemove', function (e) { to.style.cursor = !e.target.closest('.o') && hangTai(e) >= 0 ? 'pointer' : ''; });

/* Màn hình hẹp: khi đang trả lời thì phóng to đúng chỗ ô đó trên tờ phiếu để đọc và gõ dễ; xong thì thu về nguyên trang */
var dangO = -1;
function phong(i) {
  var o = P.o[i], hep = innerWidth < 700, t = $('thanhO'); dangO = i; O[i].classList.remove('thieu');
  if (!hep) return noRong(i);
  t.hidden = false; t.firstChild.textContent = o.hoi || o.ten; t.children[1].disabled = !i;
  var rong = Math.max(P.phong || 539, o.w) + 34, k = innerWidth / rong, trai = Math.max(0, Math.min(P.rong - rong, o.x + o.w / 2 - rong / 2));
  to.style.width = P.rong * k + 'px'; to.style.maxWidth = 'none'; to.style.marginLeft = -trai * k + 'px'; veTat();
  function cuon() { if (dangO === i) window.scrollTo(0, to.offsetTop + o.y * k - t.offsetHeight - 20); } cuon(); requestAnimationFrame(cuon); setTimeout(cuon, 320);
}
/* Màn hình rộng: ô nhỏ thì nới ra tại chỗ khi đang gõ, chữ đủ lớn để cả lớp đọc; gõ xong thu về đúng ô trên phiếu */
function noRong(i) {
  var o = P.o[i], e = O[i], k = to.clientWidth / P.rong; if (o.kieu === 'dong' || 24 * k >= 17 && o.w * k > 300) return;
  var w = Math.max(o.w * k, 270), h = Math.max(o.h * k, 96), W = to.clientWidth, H = to.clientHeight;
  e.classList.add('no'); e.style.width = w + 'px'; e.style.height = h + 'px';
  e.style.left = Math.max(4, Math.min(W - w - 4, (o.x + o.w / 2) * k - w / 2)) + 'px'; e.style.top = Math.max(4, Math.min(H - h - 4, o.y * k)) + 'px'; ve1(i);
  setTimeout(function () { if (dangO === i) e.scrollIntoView({ block: 'nearest' }); }, 60);
}
function thuO(i) { var o = P.o[i], e = O[i]; if (!e.classList.contains('no')) return; e.classList.remove('no'); e.style.left = o.x / P.rong * 100 + '%'; e.style.top = o.y / P.cao * 100 + '%'; e.style.width = o.w / P.rong * 100 + '%'; e.style.height = o.h / P.cao * 100 + '%'; ve1(i); }
function thu() {
  if (dangO < 0) return; var o = P.o[dangO]; dangO = -1; $('thanhO').hidden = true;
  if (!to.style.width) return; to.style.width = to.style.maxWidth = to.style.marginLeft = ''; veTat();
  window.scrollTo(0, Math.max(0, o.y * to.clientWidth / P.rong - innerHeight / 3));
}
$('thanhO').addEventListener('pointerdown', function (e) { e.preventDefault(); });   // giữ bàn phím mở khi chuyển câu
$('thanhO').addEventListener('mousedown', function (e) { e.preventDefault(); });
$('thanhO').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b || dangO < 0) return; var d = +b.dataset.d; if (d && P.o[dangO + d]) mo(dangO + d); else O[dangO].blur(); });
function ve1(i) {
  var o = P.o[i], e = O[i], k = to.clientWidth / P.rong, co = coNoi(o);
  e.classList.toggle('co', co); if (co) e.classList.remove('thieu');
  if (o.kieu === 've') { e.style.fontSize = 22 * k + 'px'; e.firstChild.textContent = co ? '' : VN ? 'Bấm để vẽ thêm' : 'Bấm để vẽ hoặc chụp ảnh'; e.classList.toggle('len', !!VN);
    var c = e.lastChild, r = Math.min(2, devicePixelRatio || 1); c.width = e.clientWidth * r; c.height = e.clientHeight * r; if (co) veHinh(function (h) { var x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height); datVua(x, h, 0, 0, c.width, c.height); }); return; }
  var s = D.t[o.k] || ''; if (e.value !== s) e.value = s;

  if (e.classList.contains('no')) { e.style.fontSize = '18px'; e.style.padding = '8px 10px'; return; }
  var f = s ? vua(o, s).size : i === dangO ? 24 : 22; if (i === dangO && to.style.width) f = Math.max(f, 16.2 / k); e.style.fontSize = f * k + 'px';
  e.style.padding = (o.kieu === 'dong' ? (o.h - f * 1.35) / 2 : DEM) * k + 'px ' + LE * k + 'px';
}
function veTat() { O.forEach(function (_, i) { ve1(i); }); NH.forEach(function (n) { n.style.fontSize = 22 * to.clientWidth / P.rong + 'px'; }); ng.style.fontSize = (P.ngay.co || 14.5) * to.clientWidth / P.rong + 'px'; dem(); }
function dem() {
  var n = P.o.filter(coNoi).length; $('tien').textContent = n + '/' + P.o.length;$('tien').setAttribute('aria-label', 'Đã làm ' + n + ' trong ' + P.o.length + ' câu');
  $('bNop').textContent = NOP ? (D.nop ? 'Nộp lại' : 'Nộp phiếu') : 'Nộp phiếu';
}
function doiNoiDung() { luu(); dem(); if (hetCho) bao('Máy hết chỗ lưu tạm. Em đừng tắt trang trước khi nộp.', true); else if ($('bao').classList.contains('loi') && !P.o.some(function (o) { return o.batBuoc && !coNoi(o); })) bao(''); else if (D.nop) bao('Phiếu đã nộp lúc ' + D.nop + '. Có thay đổi thì bấm Nộp lại.'); }
function bao(s, loi) { var b = $('bao'); b.hidden = !s; b.textContent = s || ''; b.classList.toggle('loi', !!loi); }

/* ---------- khung gõ và khung vẽ ---------- */
var tam = null, truoc = null;
function dongTam() { if (tam) { tam.remove(); tam = null; document.body.classList.remove('khoa'); veTat(); if (truoc) truoc.focus({ preventScroll: true }); } }
function khung(i, than) {
  if (tam) tam.remove(); truoc = O[i]; var o = P.o[i];
  tam = el('<div class="tam" role="dialog" aria-modal="true" aria-label="' + esc(o.ten) + '"><header><h2>' + esc(o.ten) + '</h2><span>' + (i + 1) + '/' + P.o.length + '</span><button class="nut nho" data-xong>Đóng</button></header></div>');
  than.forEach(function (x) { tam.appendChild(x); });
  var h = el('<div class="hang"><button class="nut" data-truoc' + (i ? '' : ' disabled') + '>Câu trước</button><button class="nut chinh" data-sau>' + (i < P.o.length - 1 ? 'Câu tiếp' : 'Xong') + '</button></div>');
  tam.appendChild(h); document.body.appendChild(tam); document.body.classList.add('khoa');
  tam.querySelector('[data-xong]').onclick = dongTam;
  h.querySelector('[data-truoc]').onclick = function () { mo(i - 1); };
  h.querySelector('[data-sau]').onclick = function () { if (i < P.o.length - 1) mo(i + 1); else dongTam(); };
}
function mo(i) { if (P.o[i].kieu === 've') return moVe(i); dongTam(); O[i].focus({ preventScroll: innerWidth < 700 }); }

/* ---------- hình vẽ: nền trắng, ảnh chụp, rồi các nét ---------- */
var anhNho = { src: '', im: null };
var nenVe = null;
function layAnh(cb) { if (!D.anh) { if (!VN) return cb(null); if (nenVe) return cb(nenVe); var g = new Image(); g.onload = function () { var k = g.naturalWidth / P.rong, c = document.createElement('canvas'); c.width = HW; c.height = HH; c.getContext('2d').drawImage(g, VN[0] * k, VN[1] * k, VN[2] * k, VN[3] * k, 0, 0, HW, HH); nenVe = c; cb(c); }; g.onerror = function () { cb(null); }; g.src = window.NEN_PHIEU; return; } if (anhNho.src === D.anh) return cb(anhNho.im); var im = new Image(); im.onload = function () { anhNho = { src: D.anh, im: im }; cb(im); }; im.onerror = function () { cb(null); }; im.src = D.anh; }
function datVua(x, h, l, t, w, c) { var s = Math.min(w / h.width, c / h.height); x.drawImage(h, l + (w - h.width * s) / 2, t + (c - h.height * s) / 2, h.width * s, h.height * s); }
function veNet(x, W, H, net) {
  x.clearRect(0, 0, W, H); x.lineCap = x.lineJoin = 'round';
  net.forEach(function (n) {
    var p = n.p; x.globalCompositeOperation = n.c ? 'source-over' : 'destination-out'; x.strokeStyle = x.fillStyle = n.c || '#000'; x.lineWidth = n.w * W;
    x.beginPath(); x.moveTo(p[0] * W, p[1] * H);
    if (p.length === 2) x.lineTo(p[0] * W + .01, p[1] * H);
    for (var i = 2; i < p.length; i += 2) { var a = p[i - 2] * W, b = p[i - 1] * H; x.quadraticCurveTo(a, b, (a + p[i] * W) / 2, (b + p[i + 1] * H) / 2); }
    if (p.length > 2) x.lineTo(p[p.length - 2] * W, p[p.length - 1] * H);
    x.stroke();
  }); x.globalCompositeOperation = 'source-over';
}
function veHinh(cb) { layAnh(function (im) {
  var c = document.createElement('canvas'), l = document.createElement('canvas'); c.width = l.width = HW; c.height = l.height = HH;
  var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, HW, HH); if (im) datVua(x, im, 0, 0, HW, HH);
  veNet(l.getContext('2d'), HW, HH, D.net); x.drawImage(l, 0, 0); cb(c); }); }
var but = { c: '#1D2B2A', w: .006, tay: false };
function moVe(i) {
  if (dangO >= 0) O[dangO].blur();
  var b = el('<div class="bang"><canvas></canvas><canvas aria-label="Vùng vẽ"></canvas></div>'), c0 = b.children[0], c1 = b.children[1]; if (VN) { b.style.aspectRatio = HW + '/' + HH; b.style.setProperty('width', 'min(100%, ' + Math.round(62 * HW / HH) + 'vh)', 'important'); }
  var MAU = [['#1D2B2A', 'Đen'], ['#8E2C7D', 'Tím'], ['#C62F4B', 'Đỏ'], ['#1C7A4D', 'Xanh lục'], ['#1D5FB0', 'Xanh lam']];
  var t = el('<div class="cong">' + MAU.map(function (m) { return '<button class="mau" data-c="' + m[0] + '" aria-label="Màu ' + m[1] + '" style="background:' + m[0] + '"></button>'; }).join('') +
    '<button class="nut nho" data-w=".006">Nét mảnh</button><button class="nut nho" data-w=".016">Nét đậm</button><button class="nut nho" data-tay>Tẩy</button><button class="nut nho" data-lui>Lùi một nét</button><button class="nut nho" data-xoa>Xoá hết</button></div>');
  var a = el('<label class="nut"><span></span><input type="file" accept="image/*"></label>'), loi = el('<p class="dem" role="status"></p>');
  khung(i, [b, t, a, loi]);
  function co() { var r = Math.min(2, devicePixelRatio || 1); [c0, c1].forEach(function (c) { c.width = b.clientWidth * r; c.height = b.clientHeight * r; }); }
  function nen() { layAnh(function (im) { var x = c0.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c0.width, c0.height); if (im) datVua(x, im, 0, 0, c0.width, c0.height); }); a.firstChild.textContent = D.anh ? 'Đổi ảnh khác' : 'Chụp hoặc chọn ảnh hình vẽ trên giấy'; }
  function net() { veNet(c1.getContext('2d'), c1.width, c1.height, D.net); t.querySelector('[data-lui]').disabled = !D.net.length; t.querySelector('[data-xoa]').disabled = !D.net.length && !D.anh; }
  function chon() { t.querySelectorAll('[data-c]').forEach(function (m) { m.setAttribute('aria-pressed', !but.tay && m.dataset.c === but.c); }); t.querySelectorAll('[data-w]').forEach(function (m) { m.setAttribute('aria-pressed', +m.dataset.w === but.w); }); t.querySelector('[data-tay]').setAttribute('aria-pressed', but.tay); }
  chon(); new ResizeObserver(function () { co(); nen(); net(); }).observe(b);
  var dang = null, id = null;
  function diem(e) { var r = c1.getBoundingClientRect(); return [Math.round((e.clientX - r.left) / r.width * 1e4) / 1e4, Math.round((e.clientY - r.top) / r.height * 1e4) / 1e4]; }
  c1.onpointerdown = function (e) { if (dang || e.button) return; e.preventDefault(); id = e.pointerId; try { c1.setPointerCapture(id); } catch (x) {} dang = { c: but.tay ? '' : but.c, w: but.tay ? .05 : but.w, p: diem(e) }; D.net.push(dang); net(); };
  c1.onpointermove = function (e) { if (!dang || e.pointerId !== id) return; var L = e.getCoalescedEvents ? e.getCoalescedEvents() : []; (L.length ? L : [e]).forEach(function (v) { var q = diem(v), n = dang.p.length; if (Math.hypot(q[0] - dang.p[n - 2], q[1] - dang.p[n - 1]) > .004) dang.p.push(q[0], q[1]); }); net(); };
  c1.onpointerup = c1.onpointercancel = function (e) { if (!dang || e.pointerId !== id) return; dang = null; doiNoiDung(); net(); };
  t.onclick = function (e) { var n = e.target.closest('button'); if (!n) return; var d = n.dataset;
    if (d.c) { but.c = d.c; but.tay = false; } else if (d.w) { but.w = +d.w; but.tay = false; } else if ('tay' in d) but.tay = !but.tay;
    else if ('lui' in d) { D.net.pop(); doiNoiDung(); net(); }
    else if ('xoa' in d) hop('Xoá hình vẽ?', 'Cả nét vẽ và ảnh trong ô này sẽ mất.', [['Xoá hết', function () { D.net = []; D.anh = ''; doiNoiDung(); nen(); net(); }, 1], ['Giữ lại']]);
    chon(); };
  a.lastChild.onchange = function () {
    var f = this.files[0]; this.value = ''; if (!f) return; loi.textContent = 'Đang thêm ảnh';
    var u = URL.createObjectURL(f), im = new Image();
    im.onload = function () { var s = Math.min(1, 1200 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = im.width * s; c.height = im.height * s; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); D.anh = c.toDataURL('image/jpeg', .8); URL.revokeObjectURL(u); loi.textContent = ''; doiNoiDung(); nen(); net(); };
    im.onerror = function () { loi.textContent = 'Không đọc được ảnh này. Em thử chụp lại hoặc chọn ảnh khác.'; };
    im.src = u;
  };
}

/* ---------- hộp thông báo ---------- */
function hop(tieu, noi, nut, them) {
  var h = el('<div class="hop" role="dialog" aria-modal="true" aria-label="' + esc(tieu) + '"><div><h2>' + esc(tieu) + '</h2>' + (noi ? '<p>' + esc(noi) + '</p>' : '') + '</div></div>'), d = h.firstChild;
  if (them) d.appendChild(them);
  (nut || []).forEach(function (n) { var b = el('<button class="nut' + (n[2] ? ' chinh' : '') + '"></button>'); b.textContent = n[0]; b.onclick = function () { h.remove(); if (n[1]) n[1](); }; d.appendChild(b); });
  document.body.appendChild(h); var f = h.querySelector('button'); if (f) f.focus(); return h;
}

/* ---------- xuất phiếu đã điền ---------- */
function anhPhieu() {
  return (document.fonts && document.fonts.load ? document.fonts.load('500 24px "Be Vietnam Pro"', 'aăđệ') : Promise.resolve()).catch(function () {}).then(function () { return new Promise(function (xong, hong) {
    var n = new Image(); n.onerror = hong; n.onload = function () { veHinh(function (hv) {
      var c = document.createElement('canvas'), rg = P.rong > P.cao ? 2100 : 1500, k = rg / P.rong; c.width = rg; c.height = Math.round(P.cao * k);
      var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(n, 0, 0, c.width, c.height); x.scale(k, k); x.textBaseline = 'middle';
      P.o.forEach(function (o) {
        if (o.kieu === 've') { if (coNoi(o)) datVua(x, hv, o.x + 4, o.y + 4, o.w - 8, o.h - 8); return; }
        var s = (D.t[o.k] || '').trim(); if (!s) return; if (o.vung) { x.fillStyle = 'rgba(255,255,255,.93)'; x.beginPath(); if (x.roundRect) x.roundRect(o.x, o.y, o.w, o.h, 8); else x.rect(o.x, o.y, o.w, o.h); x.fill(); } var f = vua(o, s), cao = f.size * 1.35, y = o.kieu === 'dong' ? o.y + o.h / 2 : o.y + DEM + cao / 2;
        x.font = '500 ' + f.size + 'px ' + F; x.fillStyle = MUC; f.dong.forEach(function (d, j) { x.fillText(d, o.x + LE, y + j * cao); });
      });
      (P.nhan || []).forEach(function (n) { x.font = '700 22px ' + F; x.fillStyle = '#12312E'; x.fillText(n.chu, n.x, n.y); });
      x.font = '400 ' + (P.ngay.co || 14.5) + 'px ' + F; x.fillStyle = '#48605C'; x.fillText(NC + ngay(), P.ngay.x, P.ngay.y - 5);
      xong(c);
    }); }; n.src = window.NEN_PHIEU; }); });
}
function b64(u) { var s = atob(u.split(',')[1]), a = new Uint8Array(s.length); for (var i = 0; i < a.length; i++) a[i] = s.charCodeAt(i); return a; }
/* cắt ảnh phiếu thành từng trang A4 */
function catTrang(c) { if (TR.length < 2) return [c]; var k = c.width / P.rong, cao = Math.round(c.width * (P.rong > P.cao ? 595.28 / 841.89 : 841.89 / 595.28)), y = 0; return TR.map(function (h) { var t = document.createElement('canvas'), x = t.getContext('2d'); t.width = c.width; t.height = cao; x.fillStyle = '#fff'; x.fillRect(0, 0, t.width, cao); x.drawImage(c, 0, y * k, c.width, h * k, 0, 0, c.width, h * k); y += h; return t; }); }
/* PDF khổ A4 chứa ảnh phiếu */
function taoPDF() { return anhPhieu().then(function (c) {
  var A = catTrang(c).map(function (t) { return [t, b64(t.toDataURL('image/jpeg', .86))]; }), ngang = P.rong > P.cao, W = ngang ? 841.89 : 595.28, H = ngang ? 595.28 : 841.89, E = new TextEncoder(), P_ = [], vt = [], len = 0;
  function g(x) { if (typeof x === 'string') x = E.encode(x); P_.push(x); len += x.length; }
  function ob(n, s) { vt[n] = len; g(n + ' 0 obj\n' + s); }
  var nd = 'q ' + W + ' 0 0 ' + H + ' 0 0 cm /I Do Q';
  g('%PDF-1.4\n'); ob(1, '<</Type/Catalog/Pages 2 0 R>>\nendobj\n'); ob(2, '<</Type/Pages/Kids[' + A.map(function (_, i) { return 3 + i * 3 + ' 0 R'; }).join(' ') + ']/Count ' + A.length + '>>\nendobj\n');
  A.forEach(function (a, i) { var n = 3 + i * 3, c = a[0], j = a[1];
  ob(n, '<</Type/Page/Parent 2 0 R/MediaBox[0 0 ' + W + ' ' + H + ']/Resources<</XObject<</I ' + (n + 2) + ' 0 R>>>>/Contents ' + (n + 1) + ' 0 R>>\nendobj\n');
  ob(n + 1, '<</Length ' + nd.length + '>>stream\n' + nd + '\nendstream\nendobj\n');
  ob(n + 2, '<</Type/XObject/Subtype/Image/Width ' + c.width + '/Height ' + c.height + '/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ' + j.length + '>>stream\n'); g(j); g('\nendstream\nendobj\n'); }); var N = 3 + A.length * 3;
  var x0 = len; g('xref\n0 ' + N + '\n0000000000 65535 f \n' + vt.slice(1).map(function (v) { return ('000000000' + v).slice(-10) + ' 00000 n \n'; }).join('') + 'trailer<</Size ' + N + '/Root 1 0 R>>\nstartxref\n' + x0 + '\n%%EOF');
  return new Blob(P_, { type: 'application/pdf' }); }); }
function tenTep() { return [P.ma, D.t.lop, D.t.ten].map(function (s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, ''); }).filter(Boolean).join('_') + '.pdf'; }
function tai() { return taoPDF().then(function (b) { var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = tenTep(); document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 20000); }).catch(function () { bao('Không tạo được PDF. Em chụp màn hình phiếu để gửi giáo viên.', true); }); }
function duTen() {
  var t = P.o.findIndex(function (o) { return o.batBuoc && !coNoi(o); }); if (t < 0) return true;
  O[t].classList.add('thieu'); bao('Em điền ' + P.o.filter(function (o) { return o.batBuoc && !coNoi(o); }).map(function (o) { return o.ten.toLowerCase(); }).join(' và ') + ' trước nhé.', true); mo(t); return false;
}

/* ---------- nộp ---------- */
function gui() {
  var n = $('bNop'); n.disabled = true; n.textContent = 'Đang nộp'; bao('');
  var ac = new AbortController(), hen = setTimeout(function () { ac.abort(); }, 60000);
  taoPDF().then(function (b) { return new Promise(function (ok, no) { var r = new FileReader(); r.onload = function () { ok(r.result.split(',')[1]); }; r.onerror = no; r.readAsDataURL(b); }); }).then(function (pdf) {
    var tl = {}; P.o.forEach(function (o) { if (o.kieu !== 've') tl[o.ten] = (D.t[o.k] || '').trim(); });
    return fetch(window.DIA_CHI_NOP, { method: 'POST', body: JSON.stringify({ phieu: P.ma, ten: tl['Họ và tên'], lop: tl['Lớp'], traLoi: tl, coHinh: coNoi({ kieu: 've' }), may: D.may, tep: tenTep(), pdf: pdf, phien: EM ? EM.phien : undefined }), signal: ac.signal });   // không đặt Content-Type để Google nhận trực tiếp
  }).then(function (r) { return r.json(); }).then(function (k) {
    if (!k || !k.ok) throw Object.assign(new Error(k && k.loi || ''), { rieng: !!(k && k.loi) }); if (EM && !k.daGhi) throw Object.assign(new Error('Phiên đăng nhập đã hết. Em thoát ra, đăng nhập lại rồi nộp lần nữa. Bài làm vẫn còn trên máy.'), { rieng: 1 });
    var d = new Date(); D.nop = ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2) + ' ngày ' + ngay(); D.lan++; luu(); if (window.parent !== window && EM && k.daGhi) parent.postMessage({ khtn6: 'da-nop-phieu' }, '*');
    bao('Đã nộp phiếu lúc ' + D.nop + '.'); hop('Đã nộp phiếu', 'Giáo viên đã nhận được phiếu của em. Em có thể tải một bản về máy.', [['Tải PDF', tai], ['Xong', null, 1]]);
  }).catch(function (e) { bao(e && e.rieng ? 'Chưa nộp được. ' + e.message : 'Chưa nộp được. Em kiểm tra mạng rồi bấm nộp lần nữa. Bài làm vẫn còn trên máy.', true); })
  .then(function () { clearTimeout(hen); n.disabled = false; dem(); });
}
$('bNop').onclick = function () {
  if (NOP && !EM) return hop('Em cần đăng nhập', 'Đăng nhập bằng tài khoản học sinh thì phiếu mới gửi được tới cô. Em cũng có thể tải tệp PDF về máy.', [['Đăng nhập', function () { (window.top || window).location.href = '../../dang-nhap.html'; }, 1], ['Tải PDF', tai]]);
  if (!duTen()) return; if (!NOP) return hop('Chưa nộp lên web được', 'Phiếu chưa nối với nơi nhận bài của giáo viên. Em tải tệp PDF đã làm rồi gửi cho giáo viên.', [['Tải PDF', tai, 1], ['Đóng']]);
  var t = P.o.filter(function (o) { return !coNoi(o); });
  if (t.length) hop('Còn ' + t.length + ' câu chưa trả lời', t.map(function (o) { return o.ten; }).join(', '), [['Trả lời tiếp', function () { mo(P.o.indexOf(t[0])); }, 1], ['Vẫn nộp', gui]]); else gui();
};
$('bTai').onclick = function () { tai(); };
$('bIn').onclick = function () { anhPhieu().then(function (c) { var g = $('ban-in') || document.body.appendChild(el('<div id="ban-in"></div>')), A = catTrang(c), cho = A.length; g.innerHTML = ''; A.forEach(function (t) { var m = new Image(); m.onload = function () { if (!--cho) window.print(); }; m.src = t.toDataURL('image/jpeg', .92); g.appendChild(m); }); }); };
var MUC_TO = [50, 67, 80, 100, 125, 150, 200, 250], mt = 3;
/* 100%: phiếu ngang thì vừa trọn khung nhìn để thấy hết đề, phiếu dọc thì rộng 860px */
function goc100() { return P.rong > P.cao && innerWidth >= 700 && innerHeight >= 500 ? Math.max(480, Math.min(document.documentElement.clientWidth - 16, (innerHeight - 52 - 20) * P.rong / P.cao)) : P.rong > P.cao ? innerWidth : 860; }
function to_(d) { mt = Math.max(0, Math.min(MUC_TO.length - 1, mt + d)); $('mucTo').textContent = MUC_TO[mt] + '%'; to.parentNode.style.setProperty('--rong', goc100() * MUC_TO[mt] / 100 + 'px'); $('bNho').disabled = !mt; $('bTo').disabled = mt === MUC_TO.length - 1; }
to.parentNode.classList.toggle('ngang', P.rong > P.cao); to_(0); addEventListener('resize', function () { to_(0); });
if (P.rong > P.cao) document.head.appendChild(el('<style>@page{size:A4 landscape;margin:0}</style>'));
$('bNho').onclick = function () { to_(-1); }; $('bTo').onclick = function () { to_(1); };
$('bMoi').onclick = function () { hop('Làm phiếu mới?', 'Nội dung đang có trên máy này sẽ bị xoá.', [['Giữ lại', null, 1], ['Xoá và làm phiếu mới', function () { D = { t: {}, net: [], anh: '', lan: 0, may: Date.now().toString(36) + Math.random().toString(36).slice(2, 8), nop: '' }; tenEm(); luu(); bao(''); veTat(); }]]); };

/* ---------- mã QR cho học sinh quét bằng điện thoại (khi đã đưa lên mạng) ---------- */
if (/^https?:$/.test(location.protocol) && !/^(localhost|127\.)/.test(location.hostname) && window.qrcode && innerWidth >= 700) {
  $('bQR').hidden = false; $('bQR').onclick = function () { var u = location.href.split('#')[0], q = qrcode(0, 'M'); q.addData(u); q.make(); var d = el('<div><div class="qr"></div><p class="link"></p></div>'); d.firstChild.innerHTML = q.createSvgTag({ cellSize: 8, margin: 16, scalable: true }); d.lastChild.textContent = u; hop('Quét mã để mở phiếu', '', [['Đóng']], d); };
}
document.addEventListener('keydown', function (e) { if (e.key !== 'Escape') return; var h = document.querySelector('.hop'); if (h) h.remove(); else dongTam(); });
new ResizeObserver(function () { veTat(); }).observe(to); if (document.fonts && document.fonts.ready) document.fonts.ready.then(veTat);
veTat(); if (D.nop) bao('Phiếu đã nộp lúc ' + D.nop + '.');
window.__phieu = { D: D, tao: taoPDF, anh: anhPhieu };
})();
