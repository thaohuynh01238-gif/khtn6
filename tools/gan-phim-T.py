#!/usr/bin/env python3
"""Gắn phím T (gọi Giơ Thẻ) vào các tệp bài có trong menu.json. Chạy lại bao nhiêu lần cũng được.
    python3 tools/gan-phim-T.py                      gắn cho mọi bài chưa có
    python3 tools/gan-phim-T.py --go                 gỡ khỏi mọi bài
    python3 tools/gan-phim-T.py "../GioThe_11.html"  thay Giơ Thẻ trong website bằng bản mới
"""
import json, os, pathlib, re, sys
TOOLS = pathlib.Path(__file__).resolve().parent
SITE = pathlib.Path(os.environ.get('SITE', TOOLS.parent))
KHOI = re.compile(rb'<!-- KHTN6-PHIM-T:.*?<!-- /KHTN6-PHIM-T -->\n?', re.S)

def ghi(p, moi, cu=b''):
    """Chỉ ghi phần đuôi khác bản cũ, không chép lại cả tệp lớn."""
    n = 0
    if cu:
        n = max(0, min(len(cu), len(moi)) - 60000)
        while n and cu[:n] != moi[:n]: n = max(0, n - 60000)
    with open(p, 'r+b' if cu else 'wb') as t:
        t.seek(n); t.write(moi[n:]); t.truncate()

if __name__ == '__main__':
    a = sys.argv[1:]
    if a and a[0] != '--go':
        b = KHOI.sub(b'', pathlib.Path(a[0]).read_bytes())
        if b'GT.startPlay' not in b or b'</title>' not in b:
            sys.exit('Tệp này không giống Giơ Thẻ, chưa thay gì.')
        k = (TOOLS / 'phim-t-gio-the.html').read_bytes()
        (SITE / 'gio-the').mkdir(exist_ok=True)
        ghi(SITE / 'gio-the' / 'index.html', b.replace(b'</title>', b'</title>\n' + k, 1))
        print('Đã đưa Giơ Thẻ vào gio-the/index.html. Chạy tiếp: python3 tools/build.py'); sys.exit()
    k = (TOOLS / 'phim-t-bai.html').read_bytes()
    for L in json.loads((TOOLS / 'menu.json').read_text(encoding='utf-8'))['lessons'].values():
        p = SITE / L['file']
        if p.suffix != '.html': continue
        cu = p.read_bytes(); goc = KHOI.sub(b'', cu)
        if a: moi = goc
        else:
            i = goc.rfind(b'</body>')
            if i < 0: print('bỏ qua, không thấy </body>:', p.name); continue
            moi = goc[:i] + k + goc[i:]
        if moi != cu: ghi(p, moi, cu)
        print('đã gỡ' if a else 'có phím T', p.name)
