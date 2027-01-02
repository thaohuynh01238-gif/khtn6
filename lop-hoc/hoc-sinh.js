/* Trang học sinh: trang chủ, chuẩn bị bài, luyện tập */
(function () {
'use strict';
var $ = function (i) { return document.getElementById(i); }, esc = LH.esc, chu = LH.chu, P = LH.phien, H = null, san = $('san'), lam = null, lech = 0;
if (!P || P.vai !== 'HS') { location.replace(P && P.vai === 'GV' ? 'index.html' : 'dang-nhap.html'); return; }
NEN(); var BAI = {}; (window.DS_BAI || []).forEach(function (b) { BAI[b.ma] = b; });
var goi = function (v, d, t) { return LH.goi(v, d, t).catch(function (e) { if (e.ma === 'phien' || e.ma === 'doi') { LH.thoat(); location.replace('dang-nhap.html?lai'); return new Promise(function () {}); } throw e; }); };
var ten1 = function (t) { return String(t || '').trim().split(/\s+/).slice(-2).join(' '); }, gio = function () { return Date.now() + lech; };
var han = function (t) { if (!t) return ''; var d = new Date(t + 7 * 36e5), hai = function (x) { return ('0' + x).slice(-2); }; return hai(d.getUTCHours()) + ':' + hai(d.getUTCMinutes()) + ' ngày ' + d.getUTCDate() + '/' + (d.getUTCMonth() + 1); };
var tenBai = function (b) { return String(b.ten).replace(/^Bài \d+\.\s*/, ''); }, soBai = function (b) { return (/\d+/.exec(b.bai) || [''])[0]; };
var ssao = function (n) { return '<span class="ssao" aria-label="' + n + ' trên 3 sao">' + [1, 2, 3].map(function (i) { return '<span class="' + (i <= n ? 'co' : '') + '">' + IC('sao') + '</span>'; }).join('') + '</span>'; };

function hop(t, p, nut) { var d = document.createElement('div'); d.className = 'hop'; d.innerHTML = '<div class="the" role="dialog" aria-modal="true"><h2>' + esc(t) + '</h2>' + (typeof p === 'string' ? '<p>' + esc(p) + '</p>' : '') + '<div class="hang"></div></div>'; if (typeof p !== 'string') d.firstChild.insertBefore(p, d.querySelector('.hang')); nut.forEach(function (n) { var b = document.createElement('button'); b.className = 'nut ' + (n[2] || 'trang'); b.textContent = n[0]; b.onclick = function () { if (n[1] && n[1](d) === false) return; d.remove(); }; d.querySelector('.hang').appendChild(b); }); document.body.appendChild(d); d.querySelector('.nut').focus(); return d; }
function dau() {
  $('dau').innerHTML = '<div class="ten">' + esc(ten1(P.ten)) + '<small>Lớp ' + esc(P.lop) + '</small></div>' + (H ? '<span class="chip lua' + (H.homNay ? '' : ' tat') + '" title="Số ngày học liên tiếp">' + IC('lua') + H.chuoi + '</span><span class="chip sao" title="Số sao đã gom">' + IC('sao') + H.sao + '</span>' : '') +
    '<button class="tron" id="bNhac" aria-label="Bật tắt nhạc">' + IC(NHAC.bat ? 'nhac' : 'tat') + '</button><button class="tron" id="bRa" aria-label="Tài khoản">' + IC('nguoi') + '</button>';
  $('bNhac').onclick = function () { this.innerHTML = IC(NHAC.doi() ? 'nhac' : 'tat'); };
  $('bRa').onclick = function () { hop(P.ten, 'Lớp ' + P.lop + ', mã số ' + P.ma + '.', [['Đổi mật khẩu', doiMk], ['Thoát', function () { LH.thoat(); location.replace('dang-nhap.html?lai'); }, 'hong'], ['Đóng']]); };
}
function doiMk() { var f = document.createElement('div'); f.style.cssText = 'display:grid;gap:12px'; f.innerHTML = '<input class="o" type="password" inputmode="numeric" placeholder="Mật khẩu đang dùng" aria-label="Mật khẩu đang dùng"><input class="o" type="password" inputmode="numeric" maxlength="4" placeholder="Mật khẩu mới, đúng 4 số" aria-label="Mật khẩu mới"><p class="bao-loi" hidden></p>'; var i = f.querySelectorAll('input'), l = f.querySelector('p');
  hop('Đổi mật khẩu', f, [['Lưu', function (d) { goi('doiMk', { cu: i[0].value, moi: i[1].value, nho: !!localStorage.getItem('khtn6.phien') }).then(function (r) { P.phien = r.phien; LH.datPhien(P, !!localStorage.getItem('khtn6.phien')); d.remove(); }, function (e) { l.textContent = e.message; l.hidden = false; }); return false; }, 'xanh'], ['Thôi']]); }

function cho(t) { san.innerHTML = '<div class="cho"><div><i class="quay" style="display:block;margin:0 auto 16px"></i>' + esc(t || 'Đang tải') + '</div></div>'; }
function hong(e, lai) { san.innerHTML = '<div class="cho"><div style="width:130px">' + BAO('buon') + '</div><div>' + esc(e.message) + '</div><button class="nut cam">Thử lại</button></div>'; san.querySelector('.nut').onclick = lai; }
async function tai() { H = await goi('trangChu'); lech = H.gio - Date.now(); dau(); }

/* ---------- điều hướng ---------- */
async function di() {
  var h = location.hash.slice(1).split('/'); dongPhu(); if (lam) { lam.dong(); lam = null; } NHAC.phat(h[0] === 'lam' ? 'lam' : 'nha');
  try { if (!H || di.moi) { di.moi = false; cho('Đang mở góc học tập'); await guiLai(); await tai(); } var b = h[1] && H.bai.filter(function (x) { return x.bai === h[1]; })[0];
    if (h[0] === 'lam' && b) await vaoLam(b); else { nha(); if (b) toi(b.bai); else window.scrollTo(0, 0); }
  } catch (e) { hong(e, function () { di.moi = true; di(); }); }
  san.focus({ preventScroll: true });
}
var ve = function () { location.hash = ''; };
san.addEventListener('click', function (e) { var b = e.target.closest('[data-di]'); if (b) { NHAC.keu('cham'); location.hash = b.dataset.di; } });

function xongCb(b) { var n = nguonCb(b), c = b.chuan; return [!!c.xem].concat(n.phieu ? [xongPhieu(b)] : []).concat([!!c.anh]); }
function xongPhieu(b) { return (b.chuan.phieu || 0) >= ((BAI[b.bai] || {}).soPhieu || 1); }
function nguonCb(b) { var B = BAI[b.bai] || {}; return { mp: B.file, video: B.video, phieu: B.phieu, link: b.link }; }
/* ---------- một màn hình: xếp theo bài, mỗi bài một thẻ Chuẩn bị và một thẻ Luyện tập ---------- */
var coCb = function (b) { return b.cb && !xongCb(b).every(Boolean); }, hetLt = function (b) { return !!(b.ltHan && gio() > b.ltHan || b.lan && b.daLam >= b.lan); }, coLt = function (b) { return b.lt && b.cau && !b.daLam && !hetLt(b); };
function dsBai() { return H.bai.filter(function (b) { return b.cb || b.lt && b.cau; }).sort(function (a, b) { return soBai(a) - soBai(b); }); }
function toi(m) { var e = $('b-' + m); if (e) e.scrollIntoView({ block: 'start' }); }
function nha() {
  var L = dsBai(), viec = L.filter(function (b) { return coCb(b) || coLt(b); }).length, t = ten1(P.ten).split(' ').pop();
  var loi = !L.length ? 'Cô chưa giao bài nào. Em quay lại sau nhé!' : !viec ? t + ' làm hết việc rồi, giỏi quá!' : H.homNay ? 'Hôm nay ' + t + ' học rồi. Còn ' + viec + ' bài chưa xong, làm tiếp không?' : H.chuoi ? 'Em đang có chuỗi ' + H.chuoi + ' ngày. Học một chút để giữ lửa nhé!' : 'Chào ' + ten1(P.ten) + '! Chọn bài rồi bắt đầu nhé.';
  san.innerHTML = '<div class="chao"><div class="hinh">' + BAO(viec ? 'vui' : 'mung') + '</div><div class="bong">' + esc(loi) + '</div></div>' +
    (L.length > 2 ? '<nav class="nhay" aria-label="Đi tới bài">' + L.map(function (b) { return '<button data-toi="' + b.bai + '" class="' + (coCb(b) || coLt(b) ? '' : 'xong') + '">Bài ' + soBai(b) + (coCb(b) || coLt(b) ? '' : IC('ok')) + '</button>'; }).join('') + '</nav>' : '') +
    L.map(function (b) { return '<section class="bai" id="b-' + b.bai + '"><h2><u>' + soBai(b) + '</u>' + esc(tenBai(b)) + '</h2><div class="cap">' + theCb(b) + theLt(b) + '</div></section>'; }).join('') +
    (H.top.length ? '<section class="the top"><h2>' + IC('cup') + 'Nhiều sao nhất lớp ' + esc(P.lop) + '</h2><ol>' + H.top.map(function (x, i) { return '<li class="' + (x.toi ? 'toi' : '') + '"><u>' + (i + 1) + '</u>' + esc(x.toi ? 'Em' : ten1(x.t)) + '<em>' + x.s + IC('sao') + '</em></li>'; }).join('') + '</ol></section>' : '');
  san.querySelectorAll('[data-toi]').forEach(function (x) { x.onclick = function () { NHAC.keu('cham'); $('b-' + x.dataset.toi).scrollIntoView({ block: 'start', behavior: 'smooth' }); }; }); L.forEach(noiBai);
}
/* vẽ lại riêng một bài, không nhảy trang */
function veBai(b) { var e = $('b-' + b.bai); if (!e) return; e.querySelector('.cap').innerHTML = theCb(b) + theLt(b); noiBai(b); }
function noiBai(b) {
  var e = $('b-' + b.bai), q = function (s) { return e.querySelector(s); }; e.querySelectorAll('[data-mo]').forEach(function (x) { x.onclick = function () { NHAC.keu('cham'); mo(b, x.dataset.mo); }; }); if (q('[data-xem]')) q('[data-xem]').onclick = function () { daXem(b); veBai(b); };
  if (q('[data-anh]')) { q('[data-anh]').onclick = function () { q('input[type=file]').click(); }; q('input[type=file]').onchange = function () { var f = [].slice.call(this.files); this.value = ''; guiAnh(b, f); }; } if (q('[data-xemanh]')) q('[data-xemanh]').onclick = function () { xemAnh(b); }; if (q('[data-lam]')) q('[data-lam]').onclick = function () { NHAC.keu('cham'); hoiLam(b); };
}
function theCb(b) {
  if (!b.cb) return '<div class="t cb dong"><h3>' + IC('sach') + 'Chuẩn bị bài</h3><p>Bài này không cần chuẩn bị.</p></div>';
  var n = nguonCb(b), c = b.chuan, x = xongCb(b), k = x.filter(Boolean).length, sp = (BAI[b.bai] || {}).soPhieu || 1, het = b.cbHan && gio() > b.cbHan, v = function (ok, ten, phu, nut) { return '<li class="' + (ok ? 'xong' : '') + '"><i>' + (ok ? IC('ok') : '') + '</i><div><b>' + ten + '</b>' + (phu ? '<small>' + phu + '</small>' : '') + '</div><span>' + nut + '</span></li>'; };
  return '<div class="t cb"><h3>' + IC('sach') + 'Chuẩn bị bài<em>' + (k === x.length ? 'Đã xong' : k + '/' + x.length) + '</em></h3>' + (b.loi ? '<p class="dan">' + esc(b.loi) + '</p>' : '') + '<ul>' +
    v(c.xem, 'Xem trước bài', innerWidth < 700 && n.mp ? 'Mô phỏng khá nặng, nên dùng wifi' : '', (n.link ? '<a class="nut trang" target="_blank" rel="noopener" href="' + esc(n.link) + '" data-xem>Bài cô gửi</a>' : '') + (n.video ? '<button class="nut trang" data-mo="video">Video</button>' : '') + (n.mp ? '<button class="nut trang" data-mo="mp">Mô phỏng</button>' : '')) +
    (n.phieu ? v(xongPhieu(b), 'Phiếu học tập', xongPhieu(b) ? 'Cô đã nhận, em vẫn sửa được' : sp > 1 ? 'Có ' + sp + ' phiếu, đã nộp ' + (c.phieu || 0) : '', '<button class="nut trang" data-mo="phieu">' + (c.phieu ? 'Mở lại' : 'Điền phiếu') + '</button>') : '<li class="cho_"><i></i><div><b>Phiếu học tập</b><small>Cô sẽ đưa lên sau</small></div></li>') +
    v(c.anh, 'Ảnh bài làm', c.anh ? 'Đã gửi ' + c.anh + ' ảnh' : 'Chụp vở hoặc phiếu giấy, tối đa 6 ảnh', (c.anh ? '<button class="nut trang" data-xemanh>Xem</button>' : '') + (c.anh >= 6 ? '' : '<button class="nut trang" data-anh>' + IC('may') + (c.anh ? 'Thêm' : 'Tải ảnh chụp') + '</button>') + '<input type="file" accept="image/*" multiple hidden>') +
    '</ul><p class="bao-loi" role="alert" hidden></p>' + (b.cbHan && k < x.length ? '<p class="han">' + (het ? 'Đã quá hạn ' : 'Hạn ') + han(b.cbHan) + '</p>' : '') + '</div>';
}
function theLt(b) {
  var h = '<h3>' + IC('sao') + 'Luyện tập' + (b.daLam ? '<em>' + LH.so(b.cao) + ' điểm</em>' : '') + '</h3>'; if (!b.lt || !b.cau) return '<div class="t lt dong">' + h + '<p>' + IC('khoa') + ' Cô mở sau khi học xong bài.</p></div>';
  var n = b.soCau && b.soCau < b.cau ? b.soCau : b.cau, qua = b.ltHan && gio() > b.ltHan, het = hetLt(b);
  return '<div class="t lt">' + h + ssao(b.daLam ? b.sao : 0) + '<p>' + n + ' câu' + (b.phut ? ', ' + b.phut + ' phút' : '') + (b.lan ? '<br>Đã làm ' + b.daLam + '/' + b.lan + ' lần' : b.daLam ? '<br>Đã làm ' + b.daLam + ' lần' : '') + (b.ltHan ? '<br>' + (qua ? 'Đã hết hạn ' : 'Hạn ') + han(b.ltHan) : '') + '</p>' + (het ? '<p class="han">' + (qua ? 'Bài đã đóng' : 'Em đã làm đủ số lần') + '</p>' : '<button class="nut to trang" data-lam>' + (b.daLam ? 'Làm lại' : 'Làm bài') + '</button>') + '</div>';
}
function hoiLam(b) { var n = b.soCau && b.soCau < b.cau ? b.soCau : b.cau; hop('Bài ' + soBai(b) + '. ' + tenBai(b), n + ' câu' + (b.phut ? ', trong ' + b.phut + ' phút. Bấm Bắt đầu là tính giờ' : '') + '. ' + (b.ngay ? 'Trả lời xong mỗi câu là biết đúng sai ngay.' : 'Nộp bài xong mới biết kết quả.'), [['Bắt đầu', function () { location.hash = 'lam/' + b.bai; }, 'cam'], ['Để sau']]); }
function daXem(b) { if (b.chuan.xem) return; b.chuan.xem = 1; goi('chuanBi', { bai: b.bai, loai: 'xem' }).catch(function () { b.chuan.xem = 0; }); }
function mo(b, l) {
  var n = nguonCb(b), ph = $('phu'), src = l === 'video' ? n.video : l === 'mp' ? n.mp : n.phieu;
  ph.innerHTML = '<div class="khung"><header><span>' + esc({ video: 'Video', mp: 'Mô phỏng', phieu: 'Phiếu học tập' }[l] + ' · Bài ' + soBai(b)) + '</span><button class="nut xanh">' + (l === 'phieu' ? 'Đóng' : 'Em xem xong') + '</button></header>' + (l === 'video' ? '<video controls autoplay playsinline src="' + src + '"></video>' : '<iframe allow="fullscreen; autoplay" allowfullscreen src="' + src + '"></iframe>') + '</div>';
  NHAC.phat(''); ph.querySelector('.nut').onclick = function () { if (l !== 'phieu') { daXem(b); NHAC.keu('dung'); } dongPhu(); NHAC.phat('nha'); if (l === 'phieu') { history.replaceState(null, '', '#bai/' + b.bai); di.moi = true; di(); } else veBai(b); };
}
function dongPhu() { $('phu').innerHTML = ''; }
addEventListener('message', function (e) { if (e.data && e.data.viz3d === 'home') { var n = $('phu').querySelector('.nut'); if (n) n.click(); return; } if (e.data && e.data.khtn6 === 'da-nop-phieu') di.moi = true; });
/* ảnh bài làm: xem, xoá trong hộp; chụp thêm ngay trên thẻ */
function xemAnh(b) {
  var g = document.createElement('div'); g.className = 'anhs'; g.innerHTML = '<i class="quay" style="border-color:#ddd;border-top-color:var(--tim)"></i>'; var d = hop('Ảnh bài làm, Bài ' + soBai(b), g, [['Đóng', null, 'xanh']]); d.firstChild.style.width = 'min(760px,100%)';
  goi('dsAnh', { bai: b.bai }).then(function (r) { g.innerHTML = ''; r.anh.forEach(function (a) {
    var f = document.createElement('figure'); f.innerHTML = '<img alt="Ảnh bài làm"><button aria-label="Xoá ảnh">' + IC('xoa') + '</button>'; g.appendChild(f); goi('xemAnh', { id: a.id }).then(function (q) { f.firstChild.src = 'data:image/jpeg;base64,' + q.anh; }, function () {});
    f.lastChild.onclick = function () { hop('Xoá ảnh này?', 'Cô sẽ không còn thấy ảnh này nữa.', [['Giữ lại'], ['Xoá', function () { goi('xoaAnh', { id: a.id }).then(function () { f.remove(); b.chuan.anh = Math.max(0, (b.chuan.anh || 1) - 1); veBai(b); if (!b.chuan.anh) d.remove(); }, function (e) { loiAnh(b, e.message); }); }, 'hong']]); }; }); }, function (e) { g.textContent = e.message; });
}
function loiAnh(b, t) { var e = $('b-' + b.bai), l = e && e.querySelector('.cb .bao-loi'); if (l) { l.textContent = t; l.hidden = !t; } }
async function guiAnh(b, ds) { if (!ds.length) return; var e = $('b-' + b.bai), n = e.querySelector('[data-anh]'), loi = ''; loiAnh(b, ''); n.disabled = true; try { for (var i = 0; i < ds.length; i++) { n.innerHTML = '<i class="quay"></i>' + (i + 1) + '/' + ds.length; var a = await LH.thuNho(ds[i], LH.cheDo === 'thu' ? 900 : 1700, LH.cheDo === 'thu' ? .6 : .8); await goi('guiAnh', { bai: b.bai, anh: a }); b.chuan.anh = (b.chuan.anh || 0) + 1; } NHAC.keu('dung'); no(40); } catch (x) { NHAC.keu('sai'); loi = x.message; } veBai(b); loiAnh(b, loi); }

/* ---------- luyện tập ---------- */
var CHO = 'khtn6.cho-nop.' + P.ma;
function choNop() { try { return JSON.parse(localStorage.getItem(CHO) || '[]'); } catch (e) { return []; } }
function ghiCho(d) { try { localStorage.setItem(CHO, JSON.stringify(d)); } catch (e) {} }
async function guiLai() { var d = choNop(), con = []; for (var i = 0; i < d.length; i++) try { await goi('nop', d[i], { lan: 2 }); } catch (e) { if (e.ma === 'mang' || e.ma === 'ban') con.push(d[i]); } if (d.length) ghiCho(con); }

async function vaoLam(b) {
  cho('Đang lấy câu hỏi'); var D; try { D = await goi('batDau', { bai: b.bai }); } catch (e) { san.innerHTML = '<div class="cho"><div style="width:140px">' + BAO('buon') + '</div>' + esc(e.message) + '<button class="nut cam" data-di="bai/' + b.bai + '">Quay lại</button></div>'; return; }
  if (location.hash.indexOf('#lam') !== 0) return;
  var N = D.de.length, K = 'khtn6.lam.' + P.ma, tl = Object.assign({}, D.da), i = 0, chuoi = 0, het = D.phut ? Date.now() + D.conGiay * 1000 : 0, dong = false, v = document.createElement('div'), hen = 0, kqua = {}, phim = null;
  try { var cu = JSON.parse(sessionStorage.getItem(K) || '{}'); if (cu.l === D.luot) tl = Object.assign(cu.tl, tl); } catch (e) {}
  var ghi = function () { try { sessionStorage.setItem(K, JSON.stringify({ l: D.luot, tl: tl })); } catch (e) {} };
  while (i < N && (tl[i] !== undefined || !D.de[i])) i++;
  v.className = 'lambai'; document.body.appendChild(v); var nen = document.createElement('div'); nen.className = 'nenlam'; nen.setAttribute('aria-hidden', 'true'); nen.innerHTML = NEN_LAM(); document.body.insertBefore(nen, v); document.body.style.overflow = 'hidden'; san.innerHTML = '';
  lam = { dong: function () { dong = true; clearInterval(hen); v.remove(); nen.remove(); document.body.style.overflow = ''; document.removeEventListener('keydown', bam); } };
  function bam(e) { if (document.querySelector('.hop') || /INPUT/.test(e.target.tagName) && e.key !== 'Enter') return; if (phim) phim(e); } document.addEventListener('keydown', bam);
  if (het) hen = setInterval(function () { var s = Math.max(0, Math.round((het - Date.now()) / 1000)), d = v.querySelector('.gio b'); if (d) d.textContent = Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); if (s === 10) NHAC.keu('tich'); if (!s) { clearInterval(hen); nop(); } }, 500);
  function oTd(k) { return kqua[k] !== undefined ? kqua[k] === 1 ? 'dg' : kqua[k] > 0 ? 'nu' : 'sa' : k === i ? 'na' : tl[k] !== undefined ? 'da' : ''; }
  function banNoi(m, t) { var n = v.querySelector('.ban2'); if (n) { n.querySelector('.hinh').innerHTML = BAO(m); n.querySelector('p').textContent = t; n.classList.remove('nhun'); void n.offsetWidth; n.classList.add('nhun'); } }
  function tren() { return '<div class="tren"><button class="tron" data-ra aria-label="Thoát">' + IC('x') + '</button><div class="vach" role="progressbar" aria-label="Tiến độ" aria-valuenow="' + i + '" aria-valuemax="' + N + '">' + D.de.map(function (_, k) { return '<i class="' + oTd(k) + '"></i>'; }).join('') + '</div>' + (chuoi > 1 ? '<span class="chip lua">' + IC('lua') + chuoi + ' liền</span>' : '') + (het ? '<span class="chip gio">' + IC('dh') + '<b></b></span>' : '') + '<span class="chip">' + Math.min(i + 1, N) + '/' + N + '</span></div>'; }
  function noiTren() { v.querySelector('[data-ra]').onclick = function () { hop('Nghỉ giữa chừng?', 'Câu đã trả lời được giữ lại. Em vào lại bài này là làm tiếp' + (het ? ', nhưng đồng hồ vẫn chạy.' : '.'), [['Làm tiếp', null, 'xanh'], ['Thoát', function () { di.moi = true; location.hash = 'bai/' + b.bai; }]]); }; }
  function hien() {
    if (dong) return; if (i >= N) return nop(); var c = D.de[i], chon = null, xong = false; if (!c) { i++; return hien(); }
    var dai = c.hoi.length, ke = /\n/.test(c.hoi), pd = c.dang === 'ABCD' ? Math.max.apply(null, c.pa.map(function (p) { return String(p).length; })) : 0;
    var h = tren() + '<div class="hoi' + (c.anh ? ' coanh' : '') + '">' + (c.anh ? '<figure class="the khunganh"><img src="' + esc(c.anh) + '" alt="Hình của câu hỏi" referrerpolicy="no-referrer"></figure>' : '') + '<div class="cot"><div class="ban2"><div class="hinh">' + BAO('vui') + '</div><p>' + { ABCD: 'Chọn một đáp án đúng nhé!', DS: 'Mỗi ý đúng hay sai?', TLN: 'Gõ câu trả lời ngắn nhé!' }[c.dang] + '</p></div><div class="the cau ' + (ke ? 'ke' : dai > 200 ? 'c4' : dai > 110 ? 'c3' : dai > 60 ? 'c2' : 'c1') + '">' + chu(c.hoi) + '</div>';
    if (c.dang === 'ABCD') h += '<div class="pa ' + (pd > 60 ? 'p3' : pd > 26 ? 'p2' : 'p1') + '">' + c.pa.map(function (p, k) { return '<button data-k="' + k + '"><u>' + 'ABCD'[k] + '</u><span>' + chu(p) + '</span></button>'; }).join('') + '</div>';
    else if (c.dang === 'DS') h += '<div class="the y">' + c.y.map(function (y, k) { return '<div data-y="' + k + '"><span>' + 'abcd'[k] + ') ' + chu(y) + '</span><div class="ds2"><button data-g="D" aria-pressed="false">Đúng</button><button data-g="S" aria-pressed="false">Sai</button></div></div>'; }).join('') + '</div>';
    else h += '<div class="ngan"><input class="o" id="oTl" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Câu trả lời của em" aria-label="Câu trả lời" maxlength="80"></div>';
    v.innerHTML = h + (c.dang === 'ABCD' ? '' : '<button class="nut cam to" id="bTl" disabled>Trả lời</button>') + '</div></div><div class="day"></div>'; noiTren(); v.scrollTop = 0; var bTl = $('bTl');
    if (c.dang === 'ABCD') v.querySelectorAll('.pa button').forEach(function (x) { x.onclick = function () { if (!xong) gui(+x.dataset.k); }; });
    if (c.dang === 'DS') { chon = c.y.map(function () { return ''; }); v.querySelectorAll('.ds2 button').forEach(function (x) { x.onclick = function () { if (xong) return; NHAC.keu('cham'); var y = +x.closest('[data-y]').dataset.y; chon[y] = x.dataset.g; x.parentNode.querySelectorAll('button').forEach(function (z) { z.setAttribute('aria-pressed', z === x); }); bTl.disabled = !chon.every(Boolean); }; }); bTl.onclick = function () { gui(chon.join('')); }; }
    if (c.dang === 'TLN') { var o = $('oTl'); o.oninput = function () { bTl.disabled = !o.value.trim(); }; bTl.onclick = function () { gui(o.value.trim()); }; if (innerWidth > 700) o.focus(); }
    phim = function (e) { if (xong) return; var k = '1234'.indexOf(e.key); if (k < 0) k = 'abcd'.indexOf(e.key.toLowerCase()); if (c.dang === 'ABCD' && k >= 0 && k < c.pa.length) gui(k); else if (e.key === 'Enter' && bTl && !bTl.disabled) { e.preventDefault(); bTl.click(); } };
    async function gui(x) {
      xong = true; tl[i] = x; ghi(); NHAC.keu('cham'); v.querySelectorAll('.hoi button,.hoi input').forEach(function (z) { z.disabled = true; }); if (c.dang === 'ABCD') v.querySelectorAll('.pa button').forEach(function (z, k) { if (k !== x) z.classList.add('mo'); }); if (bTl) { bTl.disabled = true; bTl.innerHTML = '<i class="quay"></i>Đang chấm'; }
      var r = null; try { r = await goi('kiem', { luot: D.luot, i: i, tl: x }, { lan: 2, cho: 12000 }); } catch (e) {} if (dong) return;
      var d = v.querySelector('.day'), t, p;
      if (r && r.p !== undefined) { kqua[i] = r.p; var dung = r.p === 1; 
        if (c.dang === 'ABCD') v.querySelectorAll('.pa button').forEach(function (z, k) { if (k === r.dap) { z.classList.remove('mo'); z.classList.add('dung'); } else if (k === x) z.classList.add('sai'); });
        if (c.dang === 'DS') v.querySelectorAll('[data-y]').forEach(function (z, k) { var ok = String(x)[k] === r.dap[k]; z.insertAdjacentHTML('beforeend', '<i class="kq' + (ok ? ' co' : '') + '" aria-label="' + (ok ? 'đúng' : 'sai') + '">' + IC(ok ? 'ok' : 'x') + '</i>'); });
        chuoi = dung ? chuoi + 1 : 0; NHAC.keu(dung ? chuoi > 1 && chuoi % 3 === 0 ? 'chuoi' : 'dung' : 'sai'); if (dung) { no(chuoi % 3 === 0 ? 70 : 24); if (chuoi >= 3) bayChu(chuoi + ' câu đúng liền!'); }
        var o_ = v.querySelectorAll('.vach i')[i]; if (o_) o_.className = oTd(i);
        t = dung ? ['Chính xác!', 'Đúng rồi!', 'Tuyệt vời!', 'Giỏi lắm!'][i % 4] : r.p > 0 ? 'Gần đúng rồi' : 'Chưa đúng'; p = (dung ? '' : c.dang === 'ABCD' ? 'Đáp án đúng: ' + chu(c.pa[r.dap]) + '. ' : c.dang === 'TLN' ? 'Đáp án: ' + chu(r.dap) + '. ' : 'Em đúng ' + Math.round(r.p * c.y.length) + '/' + c.y.length + ' ý. ') + chu(r.giai); d.className = 'day mo ' + (dung ? 'tot' : 'kem'); banNoi(dung ? 'mung' : r.p > 0 ? 'vui' : 'buon', dung ? chuoi > 1 ? chuoi + ' câu đúng liền rồi!' : 'Giỏi quá!' : r.p > 0 ? 'Sắp đúng hết rồi!' : 'Không sao, xem lại nhé!');
      } else { t = 'Đã ghi câu trả lời'; p = r ? '' : 'Mạng đang yếu, câu này sẽ chấm khi nộp bài.'; d.className = 'day mo tot'; }
      if (bTl) bTl.hidden = true; d.innerHTML = '<div class="trong"><i class="dau2">' + IC(d.classList.contains('tot') ? 'ok' : 'x') + '</i><div role="status"><b>' + t + '</b>' + p + '</div><button class="nut to ' + (d.classList.contains('tot') ? 'xanh' : 'hong') + '">' + (i + 1 < N ? 'Tiếp tục' : 'Xem kết quả') + '</button></div>'; cho2(d); var nt = d.querySelector('.nut'), di_ = function () { phim = null; i++; document.querySelectorAll('.chuoi').forEach(function (x) { x.remove(); }); hien(); }; nt.onclick = di_; phim = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); di_(); } }; if (d.classList.contains('tot') && r && r.p === undefined) setTimeout(function () { if (phim && v.contains(nt)) di_(); }, 900);
    }
  }
  /* bảng kết quả hiện lên từ đáy: nếu che mất đáp án thì đẩy phần câu hỏi lên */
  function cho2(d) { var q = v.querySelector('.hoi'), c = v.querySelector('.cot').getBoundingClientRect(), a = v.querySelector('.khunganh'), day = Math.max(c.bottom, a ? a.getBoundingClientRect().bottom : 0), che = day + 12 > innerHeight - d.offsetHeight; if (che) { q.style.paddingBottom = d.offsetHeight + 14 + 'px'; if (v.scrollHeight > v.clientHeight + 4) { var z = v.querySelector('.pa .dung'); if (z) z.scrollIntoView({ block: 'center', behavior: 'smooth' }); else v.scrollTo({ top: v.scrollHeight, behavior: 'smooth' }); } } }
  async function nop() {
    if (nop.da) return; nop.da = true; clearInterval(hen); phim = null; document.querySelectorAll('.hop').forEach(function (x) { x.remove(); }); v.innerHTML = '<div class="kqua"><div class="hinh">' + BAO('vui') + '</div><h1>Đang chấm bài</h1><i class="quay" style="width:46px;height:46px"></i></div>'; var g = { luot: D.luot, tls: tl }, r;
    try { r = await goi('nop', g); } catch (e) { if (dong) return; if (e.ma === 'mang' || e.ma === 'ban') { ghiCho(choNop().concat([g])); }
      v.innerHTML = '<div class="kqua"><div class="hinh">' + BAO('buon') + '</div><h1>Chưa nộp được</h1><p>' + esc(e.ma === 'mang' || e.ma === 'ban' ? 'Bài đã cất trên máy này. Khi có mạng, em mở lại trang là bài tự nộp.' : e.message) + '</p><button class="nut cam to">Về trang chính</button></div>'; v.querySelector('.nut').onclick = function () { di.moi = true; ve(); }; return; }
    if (dong) return; try { sessionStorage.removeItem(K); } catch (e) {} var kl = Math.max(0, b.cao), hon = b.daLam && r.diem > kl; NHAC.phat('nha'); NHAC.keu('het');
    v.innerHTML = '<div class="kqua"><div class="hinh">' + BAO(r.sao ? 'mung' : 'vui') + '</div><div class="bs" aria-label="' + r.sao + ' sao">' + [1, 2, 3].map(function (k) { return '<span class="' + (k <= r.sao ? 'co' : '') + '" style="animation-delay:' + k * .35 + 's">' + IC('sao') + '</span>'; }).join('') + '</div><h1>' + (r.sao === 3 ? 'Xuất sắc!' : r.sao === 2 ? 'Làm tốt lắm!' : r.sao ? 'Có tiến bộ rồi!' : 'Cố thêm chút nữa nhé!') + '</h1><div class="the diem"><span id="dDiem">0</span><small>' + 'Đúng trọn ' + r.dung + '/' + r.tong + ' câu, ' + Math.floor(r.giay / 60) + ' phút ' + r.giay % 60 + ' giây' + (hon ? '. Hơn lần cao nhất ' + LH.so(r.diem - kl) + ' điểm' : '') + '</small></div><div class="hang" style="display:flex;gap:12px;flex-wrap:wrap;justify-content:center"><button class="nut cam to" data-x="lai">Làm lại</button><button class="nut trang to" data-x="ds">Bài khác</button></div><div class="the lai">' + r.ct.map(function (x) { var c = D.de[x.i]; if (!c) return ''; var tt = function (z) { return z === '' || z == null || z === -1 ? 'bỏ trống' : c.dang === 'ABCD' ? chu(c.pa[+z] || '') : c.dang === 'DS' ? String(z).split('').map(function (q, k) { return 'abcd'[k] + ') ' + (q === 'D' ? 'Đúng' : 'Sai'); }).join(', ') : chu(z); };
      return '<details><summary><i class="' + (x.p === 1 ? 'co' : x.p > 0 ? 'nua' : '') + '">' + IC(x.p === 1 ? 'ok' : 'x') + '</i><span>Câu ' + (x.i + 1) + '. ' + chu(c.hoi) + '</span></summary>' + (r.xem ? '<p>Em trả lời: <b>' + tt(x.tl) + '</b></p><p>Đáp án: <b>' + tt(x.dap) + '</b></p>' + (x.giai ? '<p>' + chu(x.giai) + '</p>' : '') : '<p>Cô chưa cho xem đáp án.</p>') + '</details>'; }).join('') + '</div></div>';
    var t0 = performance.now(); (function dem(t) { var k = Math.min(1, (t - t0) / 1100), d = $('dDiem'); if (d) d.textContent = LH.so(k < 1 ? Math.round(r.diem * k * 10) / 10 : r.diem); if (k < 1 && !dong) requestAnimationFrame(dem); })(t0); if (r.sao) { no(140); [1, 2, 3].slice(0, r.sao).forEach(function (k) { setTimeout(function () { NHAC.keu('sao'); }, k * 350 + 200); }); }
    var conLan = !b.lan || b.daLam + 1 < b.lan; v.querySelector('[data-x=lai]').hidden = !conLan; v.querySelector('[data-x=lai]').onclick = function () { di.moi = true; lam.dong(); lam = null; di(); }; v.querySelector('[data-x=ds]').onclick = function () { di.moi = true; location.hash = 'bai/' + b.bai; };
  }
  hien();
}
/* nền màn làm bài: bên trong một tế bào, các bào quan trôi nhẹ ở rìa */
function NEN_LAM() {
  var ti = '<svg viewBox="0 0 220 120"><ellipse cx="110" cy="60" rx="104" ry="52" fill="#ff8f5a"/><ellipse cx="110" cy="60" rx="92" ry="41" fill="#ffb27d"/><path d="M34 60c10-34 20-34 28 0s18 34 28 0 18-34 28 0 18 34 28 0 18-34 34 0" fill="none" stroke="#e8622f" stroke-width="9" stroke-linecap="round"/><ellipse cx="80" cy="27" rx="38" ry="7" fill="#fff" opacity=".35"/></svg>';
  var la = '<svg viewBox="0 0 220 130"><ellipse cx="110" cy="65" rx="104" ry="58" fill="#2fb567"/><ellipse cx="110" cy="65" rx="92" ry="47" fill="#6bd98b"/>' + [[60, 66], [104, 50], [108, 88], [154, 66]].map(function (x) { return '<g fill="#1d8f4c">' + [0, 1, 2].map(function (k) { return '<rect x="' + (x[0] - 17) + '" y="' + (x[1] - 13 + k * 10) + '" width="34" height="7" rx="3.500"/>'; }).join('') + '</g>'; }).join('') + '<ellipse cx="78" cy="26" rx="36" ry="7" fill="#fff" opacity=".35"/></svg>';
  var nh = '<svg viewBox="0 0 320 320"><circle cx="160" cy="160" r="152" fill="#ff7fb0" opacity=".9"/><circle cx="160" cy="160" r="136" fill="#ff9fc4"/><path d="M80 150c20-40 60-44 78-14s50 20 70-12M92 214c30-26 54 14 84-6s40-22 62-6" fill="none" stroke="#e0508c" stroke-width="10" stroke-linecap="round"/><circle cx="196" cy="180" r="40" fill="#d43f7f"/><ellipse cx="110" cy="66" rx="42" ry="16" fill="#fff" opacity=".4" transform="rotate(-28 110 66)"/></svg>';
  return '<i class="nh">' + nh + '</i><i class="ti">' + ti + '</i><i class="la">' + la + '</i><i class="ti2">' + ti + '</i>' + [[8, 30, 26], [90, 18, 20], [94, 52, 34], [4, 58, 18], [83, 90, 22], [22, 93, 16], [70, 7, 14]].map(function (x, k) { return '<b style="left:' + x[0] + '%;top:' + x[1] + '%;width:' + x[2] + 'px;height:' + x[2] + 'px;animation-delay:-' + k * 1.7 + 's"></b>'; }).join('');
}
function bayChu(t) { var d = document.createElement('div'); d.className = 'chuoi'; d.textContent = t; document.body.appendChild(d); setTimeout(function () { d.remove(); }, 1150); }

/* ---------- pháo giấy ---------- */
var G = $('giay').getContext('2d'), hat = [], chay = 0, it = matchMedia('(prefers-reduced-motion: reduce)').matches;
function no(n) { if (it) return; var c = $('giay'), C = ['#ffd43b', '#ff4f8b', '#2f9bff', '#12b886', '#fff', '#c7a6ff']; c.width = innerWidth; c.height = innerHeight; for (var i = 0; i < n; i++) { var a = -Math.PI / 2 + (Math.random() - .5) * 1.9, s = 7 + Math.random() * 11; hat.push({ x: innerWidth * (.3 + Math.random() * .4), y: innerHeight * .55, u: Math.cos(a) * s, v: Math.sin(a) * s, r: Math.random() * 6, q: (Math.random() - .5) * .4, c: C[i % 6], k: 6 + Math.random() * 8, t: 0 }); } if (!chay) chay = requestAnimationFrame(rai); }
function rai() { G.clearRect(0, 0, innerWidth, innerHeight); hat = hat.filter(function (h) { h.t++; h.v += .34; h.u *= .99; h.x += h.u; h.y += h.v; h.r += h.q; G.save(); G.globalAlpha = Math.max(0, 1 - h.t / 105); G.translate(h.x, h.y); G.rotate(h.r); G.fillStyle = h.c; G.fillRect(-h.k / 2, -h.k / 4, h.k, h.k / 2 * Math.abs(Math.cos(h.r * 2)) + 1); G.restore(); return h.t < 105 && h.y < innerHeight + 30; }); chay = hat.length ? requestAnimationFrame(rai) : 0; if (!chay) G.clearRect(0, 0, innerWidth, innerHeight); }

dau(); addEventListener('hashchange', di); addEventListener('online', function () { if (choNop().length) guiLai(); }); di();
})();
