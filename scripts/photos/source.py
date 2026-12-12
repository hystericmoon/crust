#!/usr/bin/env python3
"""Find, check and download CC0 / public-domain photos for Crust templates.

Rules (owner, 2026-12-10; docs/photo-sourcing.md):
  only CC0 or public domain; no Pexels, Unsplash or Pixabay; no scraping of
  stock-photo pages; files are stored in the repo (never hotlinked) and every
  file gets a row in ASSET_LICENSES.md. Faces, logos and trademarks are
  checked by eye on the preview before `get`.

  python3 -I scripts/photos/source.py search openverse "dentist chair" [--wordpress] [-n 10]
  python3 -I scripts/photos/source.py search wikimedia "brick workshop"
  python3 -I scripts/photos/source.py search nasa "earth at night"
  python3 -I scripts/photos/source.py search aic "linen texture"
  python3 -I scripts/photos/source.py get <api> <id> <out.jpg> --template clinic --slot "Home, opening photo" [--ratio 16:9] [--max 1920]

`get` asks the API again for the licence, refuses anything that isn't CC0 or
public domain, crops to --ratio around the centre, fits within --max px, strips
metadata, writes a JPEG and appends one row to ASSET_LICENSES.md.
"""
import argparse, datetime, io, json, os, sys, time, urllib.parse, urllib.request

UA = "TemplateAssetAgent/1.0 (contact@yourdomain.com)"  # owner's brief, 2026-12-10
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
LEDGER = os.path.join(ROOT, "ASSET_LICENSES.md")
BANNED_HOSTS = ("pexels.com", "unsplash.com", "pixabay.com")


def fetch(url, binary=False, tries=4):
    for i in range(tries):
        req = urllib.request.Request(url, headers={"User-Agent": UA})
        try:
            with urllib.request.urlopen(req, timeout=60) as r:
                data = r.read()
                return data if binary else json.loads(data)
        except urllib.error.HTTPError as e:
            if e.code == 429 and i < tries - 1:
                time.sleep(min(10 * (i + 1), 60))  # upload.wikimedia.org lets roughly 1 in 3 through
                continue
            raise SystemExit(f"{e.code} from {urllib.parse.urlsplit(url).netloc}")
    raise SystemExit("gave up")


def plain(s):
    """Commons returns names as HTML links; the ledger keeps plain text."""
    import html, re
    return html.unescape(re.sub(r"<[^>]*>?", "", s)).replace("|", "/").strip()


def q(s):
    return urllib.parse.quote(s)


# Each api: search(query, n, opts) -> list of dict(id,title,creator,license,w,h,page,file,preview)
#           info(id) -> one such dict, licence fresh from the API

def ov_row(r):
    return dict(id=r["id"], title=r.get("title") or "", creator=r.get("creator") or "",
                license=r["license"], w=r.get("width"), h=r.get("height"),
                page=r.get("foreign_landing_url") or "", file=r["url"],
                preview=r.get("thumbnail") or r["url"], source=r.get("source"))

def ov_search(query, n, o):
    src = "&source=wordpress" if o.wordpress else ""
    d = fetch(f"https://api.openverse.org/v1/images/?q={q(query)}&license=cc0,pdm&page_size={n}{src}")
    return [ov_row(r) for r in d["results"]]

def ov_info(i):
    return ov_row(fetch(f"https://api.openverse.org/v1/images/{q(i)}/"))


def wm_rows(d):
    out = []
    for p in (d.get("query") or {}).get("pages", {}).values():
        ii = (p.get("imageinfo") or [{}])[0]
        m = ii.get("extmetadata") or {}
        v = lambda k: plain((m.get(k) or {}).get("value", ""))
        out.append(dict(id=p["title"], title=p["title"].removeprefix("File:"), creator=v("Artist"),
                        license=v("LicenseShortName"), w=ii.get("width"), h=ii.get("height"),
                        page=ii.get("descriptionurl", ""), file=ii.get("url", ""),
                        preview=ii.get("thumburl") or ii.get("url", "")))
    return out

WM = "https://commons.wikimedia.org/w/api.php?action=query&prop=imageinfo&iiprop=url|size|extmetadata&iiurlwidth=640&format=json"

def wm_search(query, n, o):
    return wm_rows(fetch(f"{WM}&generator=search&gsrsearch={q(query)}&gsrnamespace=6&gsrlimit={n}"))

def wm_info(i):
    return wm_rows(fetch(f"{WM}&titles={q(i)}"))[0]


def nasa_search(query, n, o):
    d = fetch(f"https://images-api.nasa.gov/search?q={q(query)}&media_type=image")
    out = []
    for it in d["collection"]["items"][:n]:
        m = it["data"][0]
        out.append(dict(id=m["nasa_id"], title=m.get("title", ""), creator=m.get("photographer") or m.get("center", "NASA"),
                        license="copyright: " + m["copyright"] if m.get("copyright") else "public domain (NASA)",
                        w=None, h=None, page=f"https://images.nasa.gov/details/{m['nasa_id']}",
                        file="", preview=(it.get("links") or [{}])[0].get("href", "")))
    return out

def nasa_info(i):
    d = fetch(f"https://images-api.nasa.gov/search?nasa_id={q(i)}")
    row = nasa_search_from(d)
    files = [x["href"] for x in fetch(f"https://images-api.nasa.gov/asset/{q(i)}")["collection"]["items"]]
    jpgs = [f for f in files if f.lower().endswith((".jpg", ".jpeg"))]
    row["file"] = next((f for f in jpgs if "~orig" in f), jpgs[0] if jpgs else "").replace("http://", "https://")
    return row

def nasa_search_from(d):
    it = d["collection"]["items"][0]; m = it["data"][0]
    return dict(id=m["nasa_id"], title=m.get("title", ""), creator=m.get("photographer") or m.get("center", "NASA"),
                license="copyright: " + m["copyright"] if m.get("copyright") else "public domain (NASA)",
                w=None, h=None, page=f"https://images.nasa.gov/details/{m['nasa_id']}", file="", preview="")


AIC_FIELDS = "id,title,artist_title,image_id,is_public_domain,thumbnail"

def aic_row(a):
    t = a.get("thumbnail") or {}
    iiif = f"https://www.artic.edu/iiif/2/{a['image_id']}" if a.get("image_id") else ""
    return dict(id=str(a["id"]), title=a.get("title", ""), creator=a.get("artist_title") or "",
                license="public domain" if a.get("is_public_domain") else "not public domain",
                w=t.get("width"), h=t.get("height"), page=f"https://www.artic.edu/artworks/{a['id']}",
                file=f"{iiif}/full/full/0/default.jpg" if iiif else "",
                preview=f"{iiif}/full/843,/0/default.jpg" if iiif else "")

def aic_search(query, n, o):
    d = fetch(f"https://api.artic.edu/api/v1/artworks/search?q={q(query)}"
              f"&query[term][is_public_domain]=true&fields={AIC_FIELDS}&limit={n}")
    return [aic_row(a) for a in d["data"] if a.get("image_id")]

def aic_info(i):
    return aic_row(fetch(f"https://api.artic.edu/api/v1/artworks/{q(i)}?fields={AIC_FIELDS}")["data"])


APIS = {"openverse": (ov_search, ov_info), "wikimedia": (wm_search, wm_info),
        "nasa": (nasa_search, nasa_info), "aic": (aic_search, aic_info)}


def licence_ok(api, row):
    lic = (row["license"] or "").strip().lower()
    if api == "openverse":
        ok = lic in ("cc0", "pdm") and not any(b in (row["page"] + row["file"]) for b in BANNED_HOSTS)
    elif api == "wikimedia":
        ok = lic in ("cc0", "public domain")
    elif api == "nasa":
        ok = lic == "public domain (nasa)"
    else:
        ok = lic == "public domain"
    return ok and not any(b in row["file"] for b in BANNED_HOSTS)


def cmd_search(a):
    for r in APIS[a.api][0](a.query, a.n, a):
        mark = "ok " if licence_ok(a.api, r) else "NO "
        print(f"{mark}{r['id']}\t{r['w']}x{r['h']}\t{r['license']}\t{r['title'][:60]}\n    preview {r['preview']}\n    page    {r['page']}")


def cmd_get(a):
    from PIL import Image, ImageOps
    row = APIS[a.api][1](a.id)
    if not licence_ok(a.api, row):
        raise SystemExit(f"refused: licence is '{row['license']}' ({row['page']})")
    if not row["file"]:
        raise SystemExit("no downloadable file")
    urls = [row["file"]]
    if a.api == "wikimedia":  # F123: a 1920 px copy first (a standard thumbnail width; others are refused); upload.wikimedia.org often refuses originals here
        big = wm_rows(fetch(f"{WM.replace('iiurlwidth=640', 'iiurlwidth=1920')}&titles={q(a.id)}"))[0]
        if big.get("preview") and big["preview"] != row["file"]:
            urls.insert(0, big["preview"])
    if a.api == "aic":  # the IIIF server refuses `full` for many works; step down
        urls += [row["file"].replace("/full/full/", f"/full/{w},/") for w in (3000, 1686, 843)]
    data = None
    for u in urls:
        try:
            data = fetch(u, binary=True); row["file"] = u; break
        except SystemExit as e:
            last = e
    if data is None:
        raise last
    img = ImageOps.exif_transpose(Image.open(io.BytesIO(data))).convert("RGB")
    if a.ratio:
        rw, rh = (float(x) for x in a.ratio.split(":"))
        W, H = img.size
        if W / H > rw / rh:
            nw = round(H * rw / rh); img = img.crop(((W - nw) // 2, 0, (W - nw) // 2 + nw, H))
        else:
            nh = round(W * rh / rw); img = img.crop((0, (H - nh) // 2, W, (H - nh) // 2 + nh))
    img.thumbnail((a.max, a.max), Image.LANCZOS)
    if min(img.size) < a.min:
        raise SystemExit(f"too small after crop: {img.size} (need {a.min}px on the short side)")
    os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
    img.save(a.out, "JPEG", quality=82, optimize=True, progressive=True)  # no exif/metadata
    rel = os.path.relpath(os.path.abspath(a.out), ROOT)
    if not os.path.exists(LEDGER):
        raise SystemExit("ASSET_LICENSES.md is missing")
    cell = lambda s: str(s or "").replace("|", "/").replace("\n", " ").strip()[:120]
    line = (f"| {cell(a.template)} | `{rel}` | {cell(a.slot)} | {cell(row['title'])} | {cell(row['creator'])} "
            f"| {cell(row['license'])} ({a.api}, checked {datetime.date.today()}) | {row['page']} | {row['file']} |\n")
    with open(LEDGER, "a", encoding="utf-8") as f:
        f.write(line)
    print(f"saved {rel} {img.size[0]}x{img.size[1]} {os.path.getsize(a.out)//1024} KB; ledger row added")


def main():
    p = argparse.ArgumentParser()
    s = p.add_subparsers(dest="cmd", required=True)
    ps = s.add_parser("search"); ps.add_argument("api", choices=APIS); ps.add_argument("query")
    ps.add_argument("-n", type=int, default=10); ps.add_argument("--wordpress", action="store_true")
    pg = s.add_parser("get"); pg.add_argument("api", choices=APIS); pg.add_argument("id"); pg.add_argument("out")
    pg.add_argument("--template", required=True); pg.add_argument("--slot", required=True)
    pg.add_argument("--ratio"); pg.add_argument("--max", type=int, default=1920); pg.add_argument("--min", type=int, default=900)
    a = p.parse_args()
    cmd_search(a) if a.cmd == "search" else cmd_get(a)


if __name__ == "__main__":
    main()
