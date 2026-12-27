#!/usr/bin/env python3
"""Sửa hiển thị phần Luyện tập Bài 18. Dùng: python3 tools/va-bai-18.py <tệp vào> <tệp ra>
Chỉ cần chạy lại khi thay bai/bai-18.html bằng một bản mới chưa sửa."""
import sys
s = open(sys.argv[1], encoding='utf-8', newline='').read()
if 'NR-SUA-LUYEN-TAP' in s: sys.exit('Đã sửa rồi, không làm gì.')
def thay(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:60]); s = s.replace(a, b)
# 1. Thẻ ghép hình dạng: gói chữ vào một khối để phần trong ngoặc không tách thành cột riêng
thay('<span class="gl">${TOK[i][2]}</span>${TOK[i][1]}</button>', '<span class="gl">${TOK[i][2]}</span><span class="tk-chu">${TOK[i][1]}</span></button>')
# 2. Dải tên trò chơi: luật cũ [role="tab"] ép chữ 16px nên bị cắt; đặt lại cỡ chữ vừa ô
css = '''<style id="NR-SUA-LUYEN-TAP">
.tk-chu{min-width:0}
@media (min-width:761px){
.book-tabs button[role="tab"]{font-size:clamp(13px,1vw,16px);line-height:1.2;padding:4px 6px}
body[data-mode="chieu"] .book-tabs button[role="tab"]{font-size:clamp(14px,1.05vw,18px)}
.book-tabs .tt .ext{display:inline-block;line-height:1.3;white-space:nowrap}
}
</style>
'''
i = s.rfind('<!-- KHTN6-PHIM-T'); assert i > 0
s = s[:i] + css + s[i:]
open(sys.argv[2], 'w', encoding='utf-8', newline='').write(s); print('xong')
