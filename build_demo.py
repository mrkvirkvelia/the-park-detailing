#!/usr/bin/env python3
"""Собирает docs/ для GitHub Pages: сайт без сервера и без админки, запись понарошку."""
import hashlib, json, shutil
from pathlib import Path
R = Path(__file__).resolve().parent
D = R / "docs"
D.mkdir(exist_ok=True)
for f in ("app.js", "style.css", "logo.svg", "icon.svg", "rinse.js", "snow.webp", "clean.webp", "polish.webp", "cars.webp"):
    shutil.copy(R / "public" / f, D / f)
shutil.copytree(R / "public/fonts", D / "fonts", dirs_exist_ok=True)
cat = json.dumps(json.loads((R / "services.json").read_text("utf-8")), ensure_ascii=False)
(D / "demo.js").write_text((R / "demo.js").read_text("utf-8").replace("__CATALOG__", cat), "utf-8")
h = (R / "public" / "index.html").read_text("utf-8")
tag = '<script src="app.js"></script>'
assert h.count(tag) == 1
h = h.replace(tag, '<script src="demo.js"></script>\n' + tag).replace("</head>", '<meta name="robots" content="noindex">\n</head>')
# Pages caches static assets. Keep returning visitors on the scripts matching this HTML.
for asset in ("style.css", "demo.js", "app.js", "rinse.js"):
    version = hashlib.sha256((D / asset).read_bytes()).hexdigest()[:10]
    h = h.replace(f'"{asset}"', f'"{asset}?v={version}"')
(D / "index.html").write_text(h, "utf-8")
(D / ".nojekyll").write_text("")
print("docs/ готова")
