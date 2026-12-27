#!/usr/bin/env python3
"""Tách bài HTML quá lớn để Cloudflare nhận được (mỗi tệp tối đa 25 MiB). Không giảm chất lượng.

Dùng:  python3 tools/tach-tep-lon.py            kiểm tra và tách mọi bài trong thư mục bai/
Khối dữ liệu lớn (<template id> hoặc <script id type="application/octet-stream">) được chuyển sang
tệp bai/<bài>.phan-N.js, nạp lại đúng chỗ cũ khi mở trang. Vẫn chạy khi bấm đúp, không cần mạng."""
import glob, json, os, re, sys

GOC = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
NGUONG = 24 * 1024 * 1024      # tách khi tệp vượt mức này
MOI_PHAN = 12 * 1024 * 1024    # mỗi phần tối đa
KHOI = re.compile(r'(<template id="([\w-]+)"[^>]*>|<script id="([\w-]+)" type="application/octet-stream"[^>]*>)([^<]{1000000,})(</template>|</script>)')


def tach(tep):
    s = open(tep, encoding='utf-8', newline='').read()
    if len(s.encode()) <= NGUONG:
        return False
    ten = os.path.basename(tep)[:-5]
    for cu in glob.glob(os.path.join(os.path.dirname(tep), ten + '.phan-*.js')):
        os.remove(cu)
    n = 0
    while len(s.encode()) > NGUONG:
        ds = [m for m in KHOI.finditer(s) if '&' not in m.group(4)]
        if not ds:
            sys.exit(f'{tep}: vẫn quá lớn mà không còn khối dữ liệu nào để tách')
        m = max(ds, key=lambda x: len(x.group(4)))
        ma, du = m.group(2) or m.group(3), m.group(4)
        dich = 'document.getElementById(%s)%s.textContent+=' % (json.dumps(ma), '.content' if m.group(2) else '')
        the = ''
        for i in range(0, len(du), MOI_PHAN):
            n += 1
            f = f'{ten}.phan-{n}.js'
            with open(os.path.join(os.path.dirname(tep), f), 'w', encoding='utf-8') as o:
                o.write(dich + json.dumps(du[i:i + MOI_PHAN], ensure_ascii=False) + ';\n')
            the += f'<script src="{f}"></script>'
        s = s[:m.start()] + m.group(1) + m.group(5) + the + s[m.end():]
    open(tep, 'w', encoding='utf-8', newline='').write(s)
    print(f'{ten}: đã tách {n} phần')
    return True


if __name__ == '__main__':
    for t in sorted(glob.glob(os.path.join(GOC, 'bai', '*.html'))):
        tach(t)
    lon = [(p, os.path.getsize(p)) for p in glob.glob(os.path.join(GOC, '**', '*'), recursive=True) if os.path.isfile(p) and os.path.getsize(p) > 25 * 1024 * 1024]
    for p, k in lon:
        print('QUÁ 25 MiB:', os.path.relpath(p, GOC), round(k / 1048576, 1), 'MiB')
    if not lon:
        print('Mọi tệp đều dưới 25 MiB.')
