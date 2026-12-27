/* Đọc đề dán từ Word hoặc Excel thành danh sách câu. Dùng được cả trong Node để thử. */
(function (W) {
'use strict';
/* HTML trong bộ nhớ tạm của Word → chữ; phương án gạch chân, tô đỏ hoặc tô nền được đánh dấu * */
function tuHtml(h) {
  var d = new DOMParser().parseFromString(h, 'text/html'), out = ''; if (d.querySelector('table') && !/Câu\s*\d/i.test(d.body.textContent)) return null;
  function dam(e) { var s = (e.getAttribute && e.getAttribute('style') || '').toLowerCase(), c = /(?:^|[;\s])color:\s*(red|#ff0000|#c00000|#ee0000|rgb\((?:2\d\d|19\d),\s*\d{1,2},\s*\d{1,2}\))/.test(s) || /^(red|#ff0000|#c00000)$/i.test(e.getAttribute && e.getAttribute('color') || ''); return c || e.tagName === 'U' || /text-decoration[^;]*underline/.test(s) || /background:\s*(yellow|lime|aqua)/.test(s); }
  function di(e, s) { if (e.nodeType === 3) { var t = e.nodeValue.replace(/[\r\n\t\u00a0 ]+/g, ' '); if (s && /^\s*[A-D]\s*(?:[.)]|$)/.test(t)) t = t.replace(/^(\s*)/, '$1*'); out += t; return; } if (e.nodeType !== 1 || /^(STYLE|SCRIPT|O:P)$/.test(e.tagName)) return; var T = e.tagName, k = /^(P|DIV|LI|TR|H[1-6]|TABLE)$/.test(T); if (T === 'BR') { out += '\n'; return; } if (k) out += '\n'; if (T === 'SUB' || T === 'SUP') { out += (T === 'SUB' ? '_{' : '^{') + e.textContent.trim() + '}'; return; } var m = s || dam(e); e.childNodes.forEach(function (x) { di(x, m); }); if (T === 'TD') out += ' '; if (k) out += '\n'; }
  di(d.body, false); return out.replace(/ ?\n ?/g, '\n').replace(/\n{2,}/g, '\n').trim(); }
var g = function (s) { return String(s || '').trim(); }, DANG = { ABCD: 'ABCD', TN: 'ABCD', DS: 'DS', 'ĐS': 'DS', 'Đ/S': 'DS', 'ĐÚNG SAI': 'DS', 'ĐÚNG/SAI': 'DS', TLN: 'TLN', 'TRẢ LỜI NGẮN': 'TLN' };
function dsChu(s) { return String(s || '').normalize('NFC').toUpperCase().replace(/ĐÚNG/g, 'Đ').replace(/SAI/g, 'S').replace(/[A-D]\s*[).:\-]\s*/g, '').replace(/Đ/g, 'D').replace(/[^DS]/g, ''); }
function bang(t) { return t.split('\n').map(function (r) { return r.split('\t').map(function (x) { return g(x).replace(/^"([\s\S]*)"$/, '$1').replace(/""/g, '"'); }); }).filter(function (r) { return DANG[r[0].normalize('NFC').toUpperCase()] && r[1]; }).map(function (r) { var k = DANG[r[0].normalize('NFC').toUpperCase()]; return { dang: k, hoi: r[1], a: r[2] || '', b: r[3] || '', c: r[4] || '', d: r[5] || '', dap: k === 'DS' ? dsChu(r[6]) : k === 'ABCD' ? g(r[6]).charAt(0).toUpperCase() : r[6] || '', giai: r[7] || '' }; }); }
function doc(t) {
  t = String(t || '').normalize('NFC').replace(/\r/g, '').replace(/[\u00a0\u2009]/g, ' '); if (/\t/.test(t)) { var B = bang(t); if (B.length) return B; }
  /* bảng đáp án ở cuối: "1A 2B", "1.A 2.B", "1-A; 2-B" */
  var key = {}, mau = /(?:^|[\s;,|])(?:câu\s*)?(\d{1,3})\s*[.\-:)]?\s*([A-D])(?=$|[\s;,|.])/gi;
  t = t.split('\n').filter(function (l) { if (/^\s*câu\s*\d+\s*[.:]\s*\S.{6,}/i.test(l) && !/^\s*(?:câu\s*)?\d+\s*[.\-:)]?\s*[A-D](?:[\s;,|]+(?:câu\s*)?\d+\s*[.\-:)]?\s*[A-D])+\s*[.;]?\s*$/i.test(l)) return true; var h = l.replace(/^\s*(?:bảng\s*)?đáp án\s*:?/i, ''), m = h.match(mau); if (m && m.length > 1 && !h.replace(mau, '').replace(/[\s;,|.]/g, '')) { h.replace(mau, function (_, n, c) { key[+n] = c.toUpperCase(); }); return false; } return true; }).join('\n');
  t = t.replace(/([^\n])[ \t]+(\*?[B-D]\s*[.)]\s*)(?=\S)/g, function (m, a, b) { return a + '\n' + b; });   // A. … B. … trên cùng một dòng
  var ds = [], c = null, o = '', so = 0;
  t.split('\n').forEach(function (l) { l = g(l); if (!l) return; var m;
    if (m = /^(?:câu(?:\s*hỏi)?\s*(\d+)\s*[.:)\-]?|(\d{1,3})\s*[.)])\s*(?:\[[^\]]*\]\s*)?(.*)$/i.exec(l)) { if (m[1] || !c || o !== 'hoi' && (+m[2] === so + 1)) { so = +(m[1] || m[2]); c = { so: so, hoi: m[3], a: '', b: '', c: '', d: '', dap: '', giai: '', dau: [] }; ds.push(c); o = 'hoi'; return; } }
    if (!c) return;
    if (m = /^(?:đáp án(?: đúng)?|đ\/?a|trả lời|chọn)\s*(?:là)?\s*[:.]?\s*(.+)$/i.exec(l)) { if (/^chọn/i.test(l) && !/^chọn\s*:?\s*[A-D]\s*\.?$/i.test(l)) { them(l); return; } c.dap = m[1].replace(/\s*\.$/, ''); o = 'dap'; return; }
    if (m = /^(?:lời giải|giải thích|hướng dẫn(?: giải)?|giải|hd)\s*[:.]\s*(.*)$/i.exec(l)) { c.giai = m[1]; o = 'giai'; return; }
    if (o !== 'giai' && (m = /^(\*)?\s*([A-D])\s*[.)]\s*(.*)$/.exec(l))) { o = m[2].toLowerCase(); c.kieu = 'ABCD'; c[o] = m[3]; if (m[1]) c.dap = m[2]; return; }
    if (o !== 'giai' && (m = /^\*?([a-d])\s*[.)]\s*(.*)$/.exec(l))) { o = m[1]; c.kieu = 'DS'; var x = /^(.*?)\s*[\[(–\-]?\s*(Đúng|Sai|Đ|S)\s*[\])]?\s*\.?$/.exec(m[2]); if (x && /[\[(–\-]\s*(?:Đúng|Sai|Đ|S)\s*[\])]?\s*\.?$/.test(m[2])) { c[o] = x[1]; c.dau['abcd'.indexOf(o)] = x[2].charAt(0) === 'S' ? 'S' : 'D'; } else c[o] = m[2]; return; }
    if (/^phần\s+[IVX\d]+/i.test(l) || /^(?:bảng\s*)?đáp án\s*:?$/i.test(l)) { o = 'bo'; return; } them(l); });
  function them(l) { if (o && o !== 'bo' && o !== 'dap') c[o] += (c[o] ? (o === 'hoi' ? '\n' : ' ') : '') + l; }
  return ds.map(function (c) { var k = c.kieu || 'TLN', r = { dang: k, hoi: g(c.hoi), a: g(c.a), b: g(c.b), c: g(c.c), d: g(c.d), giai: g(c.giai) }; if (k === 'ABCD') { var m = /^\s*([A-D])\b/i.exec(c.dap); r.dap = m ? m[1].toUpperCase() : key[c.so] || ''; } else if (k === 'DS') r.dap = dsChu(c.dap) || (c.dau.length ? 'abcd'.split('').filter(function (y) { return r[y]; }).map(function (_, i) { return c.dau[i] || '?'; }).join('').replace(/\?/g, '') : ''); else r.dap = g(c.dap); return r; });
}
function loi(c) { var y = 'abcd'.split('').filter(function (k) { return c[k]; }); if (!c.hoi) return 'Câu hỏi trống'; if (c.dang === 'ABCD') return y.length < 2 ? 'Cần ít nhất 2 phương án' : !c.dap || !c[c.dap.toLowerCase()] ? 'Chưa có đáp án, bấm vào phương án đúng' : ''; if (c.dang === 'DS') return c.dap.length !== y.length ? 'Chưa đủ đúng/sai, bấm vào từng ý' : ''; return c.dap ? '' : 'Chưa có đáp án'; }
W.DOC_DE = { doc: doc, loi: loi, tuHtml: tuHtml }; if (typeof module === 'object' && module.exports) module.exports = W.DOC_DE;
})(typeof window === 'undefined' ? globalThis : window);
