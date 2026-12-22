"""Builds design/review-2026-12-22.html from template.html and the store's pictures. Run: python3 -I design/review-2026-12-22/build.py"""
import base64, io, json, pathlib
from PIL import Image
here = pathlib.Path(__file__).resolve().parent
media = here.parents[1] / "store/content/media"
def shot(name, w, h):
    a = Image.open(media / name).convert("RGB")
    a = a.resize((w, a.height * w // a.width), Image.LANCZOS).crop((0, 0, w, h))
    b = io.BytesIO(); a.save(b, "JPEG", quality=78, optimize=True, progressive=True)
    return "data:image/jpeg;base64," + base64.b64encode(b.getvalue()).decode()
ids = [t["id"] for t in json.loads((here.parents[1] / "store/list.json").read_text())["templates"]]
shots = {i: [shot(f"{i}-home-desktop.jpg", 1000, 1250), shot(f"{i}-home-phone.jpg", 390, 1170)] for i in ids}
out = here.parent / "review-2026-12-22.html"
out.write_text((here / "template.html").read_text().replace("/*SHOTS*/{}", json.dumps(shots)))
print(len(ids), out.stat().st_size)
