#!/usr/bin/env python3
"""Sinh index.html (trang chính) từ menu.json + app.template.html. Chỉ cần Python 3, không cài thêm gì.
    python tools/build.py
"""
import hashlib, html as H, json, pathlib, sys
from urllib.parse import quote

TOOLS = pathlib.Path(__file__).resolve().parent
SITE = TOOLS.parent
GRADES = ['6', '7', '8', '9', '10', '11', '12', 'mo']   # 'mo' = mở rộng, chuyên sâu
KINDS = {'th', 'mp', 'qt', 'mh', 'tm', 'tc'}                   # thực hành, mô phỏng, quy trình, mô hình, thuyết minh

cfg = json.loads((TOOLS / 'menu.json').read_text(encoding='utf-8'))
errors, items, used = [], {}, set()

for lid, L in cfg['lessons'].items():
    if L['kind'] not in KINDS:
        errors.append(f'{lid}: kind "{L["kind"]}" không hợp lệ (dùng {sorted(KINDS)})')
    if not (SITE / L['file']).is_file():                 # đường dẫn tính từ thư mục website
        errors.append(f'{lid}: không thấy tệp {L["file"]}')
    items[lid] = dict(t=L['title'], h='/'.join(x if x == '..' else quote(x) for x in L['file'].split('/')), k=L['kind'], d=L['desc'])
    if L.get('so'):
        items[lid]['n'] = L['so']
    nv = L.get('nhiemVu')                                  # màn hình học sinh: tên tệp HTML hoặc danh sách [tên, hướng dẫn]
    if isinstance(nv, str):
        if not (SITE / nv).is_file():
            errors.append(f'{lid}: không thấy tệp nhiệm vụ {nv}')
        items[lid]['nv'] = '/'.join(x if x == '..' else quote(x) for x in nv.split('/'))
    elif nv:
        items[lid]['nv'] = nv

menu = []
for sid, S in cfg['subjects'].items():
    grades = cfg['menu'].get(sid)
    if not grades:
        continue                                         # môn chưa có bài thì không hiện
    out = []
    for g in GRADES:
        if g not in grades:
            continue
        for ch in grades[g]:
            for lid in ch['lessons']:
                if lid not in items:
                    errors.append(f'menu {sid}/{g}: không có bài "{lid}" trong lessons')
                used.add(lid)
        out.append(dict(g=g, ch=[dict(t=c['chapter'], ids=c['lessons']) for c in grades[g]]))
    errors += [f'menu {sid}: lớp "{g}" không hợp lệ' for g in grades if g not in GRADES]
    menu.append(dict(id=sid, name=S['name'], color=S['color'], grades=out))
errors += [f'menu: môn "{s}" chưa khai báo trong subjects' for s in cfg['menu'] if s not in cfg['subjects']]
errors += [f'{lid}: chưa được xếp vào menu' for lid in items if lid not in used]
if errors:
    sys.exit('LỖI, chưa ghi index.html:\n - ' + '\n - '.join(errors))

data = json.dumps(dict(menu=menu, items=items, grades=GRADES), ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
TG = cfg['tacGia']
nums = sorted({int(G['g']) for S in menu for G in S['grades'] if G['g'].isdigit()})
# Danh sách bài cho góc học tập của học sinh và trang quản lí
ds = [dict(ma=k, so=L['so'], ten=L['title'], file=items[k]['h'], video=items[k + '-video']['h'] if k + '-video' in items else '', phieu=items[k]['nv'] if isinstance(L.get('nhiemVu'), str) else '', soPhieu=L.get('soPhieu', 1)) for k, L in cfg['lessons'].items() if L.get('so')]
(SITE / 'lop-hoc' / 'bai.js').write_text('/* Sinh tự động từ tools/menu.json */\nwindow.DS_BAI=' + json.dumps(ds, ensure_ascii=False).replace('</', '<\\/') + ';\n', encoding='utf-8')
html = (TOOLS / 'app.template.html').read_text(encoding='utf-8')
for key, val in {
    '/*APP_DATA*/null': data,
    '{{GRADES}}': (str(nums[0]) if nums[0] == nums[-1] else f'{nums[0]}–{nums[-1]}') if nums else '—',
    '{{TEN}}': H.escape(cfg['ten']), '{{PHU}}': H.escape(cfg['tieuDePhu']), '{{GIOI_THIEU}}': H.escape(cfg['gioiThieu']),
    '{{ANH}}': H.escape(TG['anh']), '{{NHAN_ANH}}': H.escape(TG['nhanAnh']), '{{TG_TEN}}': H.escape(TG['ten']),
    '{{TG_DONG}}': ''.join(f'<span>{H.escape(x)}</span>' for x in TG['dong']),
    '{{KICKER}}': H.escape(cfg['kicker']), '{{N_ITEMS}}': str(len(used)), '{{N_SUBJ}}': str(len(menu)),
}.items():
    html = html.replace(key, val)
# Mã phiên bản: trang đang mở tự tải lại khi thấy mã này đổi
ma = hashlib.sha1(html.encode())
for f in sorted((SITE / 'nhiem-vu').rglob('*')) + sorted((SITE / 'lop-hoc').rglob('*')) + sorted(SITE.glob('*-*.html')) + [SITE / 'gio-the' / 'index.html']:
    if f.is_file():
        ma.update(f.read_bytes())
ma = ma.hexdigest()[:12]
html = html.replace('{{PHIEN_BAN}}', ma)
(SITE / 'phien-ban.js').write_text(f"window.PHIEN_BAN='{ma}';\n", encoding='utf-8')
(SITE / 'index.html').write_text(html, encoding='utf-8', newline='\n')
for L in cfg['lessons'].values():                          # bài mới thêm mà chưa có phím T thì nhắc
    p = SITE / L['file']
    if p.suffix == '.html':
        with p.open('rb') as t:
            t.seek(max(0, p.stat().st_size - 20000))
            if b'KHTN6-PHIM-T' not in t.read():
                print(f'NHẮC: {p.name} chưa có phím T, chạy: python3 tools/gan-phim-T.py')
print(f'index.html: {len(menu)} môn, {len(used)} bài')
