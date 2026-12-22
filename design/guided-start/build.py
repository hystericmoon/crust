"""Builds design/guided-start-2026-12-22.html. Run: python3 -I design/guided-start/build.py <screenshot of today's welcome screen>"""
import base64, io, json, pathlib, re, sys
from PIL import Image
here = pathlib.Path(__file__).resolve().parent; root = here.parents[1]
def pic(p, w, ratio=None):
    a = Image.open(p).convert("RGB"); a = a.resize((w, a.height * w // a.width), Image.LANCZOS)
    if ratio: a = a.crop((0, 0, w, min(a.height, int(w * ratio))))
    b = io.BytesIO(); a.save(b, "JPEG", quality=80, optimize=True); return "data:image/jpeg;base64," + base64.b64encode(b.getvalue()).decode()
pics = {i: pic(root / f"store/content/media/{i}-home-desktop.jpg", 900, .75) for i in "bistro corner counsel harbour clinic community portfolio".split()}
pics["table"] = pic(root / "scripts/starter-templates/photos/bistro/laid-table.jpg", 900)
src = (root / "packages/blocks/src/style-library.ts").read_text(); src = src[src.index('id: "spore"'):][:2500]
colors = {n: re.findall(r"#[0-9A-Fa-f]{6}", c) for n, c in re.findall(r'name: "(Lamp|Cellar|Cream)", colors: c\((.*?)\)', src)}
t = (here / "template.html").read_text().replace("/*TODAY*/", pic(sys.argv[1], 1440)).replace("/*PICS*/{}", json.dumps(pics)).replace("/*COLORS*/{}", json.dumps(colors))
out = here.parent / "guided-start-2026-12-22.html"; out.write_text(t); print(out.stat().st_size, colors)
