#!/usr/bin/env python3
"""Chuyển tệp .glb thành .js để kho mô hình mở được khi bấm đúp index.html.
    python3 tools/them-mo-hinh.py duong-dan/ten.glb [...]
Rồi thêm một dòng M('ten', ...) vào mo-hinh/models.js."""
import base64, pathlib, sys
DICH = pathlib.Path(__file__).resolve().parent.parent / 'mo-hinh/models'
DICH.mkdir(exist_ok=True)
for p in map(pathlib.Path, sys.argv[1:]):
    (DICH / (p.stem + '.js')).write_text("(window.GLB=window.GLB||{})['%s']='%s';" % (p.stem, base64.b64encode(p.read_bytes()).decode()))
    print('Đã thêm', p.stem)
