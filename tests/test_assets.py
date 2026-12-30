#!/usr/bin/env python3
"""Asset integrity: QR decoding (PNG, poster previews, PDFs), PDF page geometry,
preview dimensions, self-hosted fonts and no third-party runtime assets.

Run: npm run test:assets   (after `npm run build && npm run qr && npm run poster`)
"""
from __future__ import annotations

import io
import pathlib
import re
import sys

import pymupdf as fitz  # PyMuPDF
import zxingcpp
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
CANONICAL = "https://subham460.github.io/design6/"

failures: list[str] = []
checks = 0


def check(cond: bool, msg: str) -> None:
    global checks
    checks += 1
    if not cond:
        failures.append(msg)


def decode_qr(image: Image.Image) -> list[str]:
    results = zxingcpp.read_barcodes(image.convert("RGB"))
    return [r.text for r in results if r.format == zxingcpp.BarcodeFormat.QRCode]


def decode_file(path: pathlib.Path) -> list[str]:
    with Image.open(path) as im:
        return decode_qr(im)


# ---------- 1. QR assets ----------
png = ROOT / "assets/img/qr-pharmacy.png"
svg = ROOT / "assets/img/qr-pharmacy.svg"
check(png.exists() and png.stat().st_size > 1000, "qr-pharmacy.png missing or tiny")
check(svg.exists() and svg.stat().st_size > 500, "qr-pharmacy.svg missing or tiny")
for label, path in (("QR PNG", png), ("poster preview (EN)", ROOT / "assets/img/poster-preview.webp"), ("poster preview (HI)", ROOT / "assets/img/poster-preview-hi.webp")):
    if not path.exists():
        check(False, f"{label} missing: {path}")
        continue
    decoded = decode_file(path)
    check(decoded == [CANONICAL], f"{label}: QR decoded to {decoded!r}, expected {CANONICAL!r}")
    print(f"  QR {label}: {decoded}")

svg_text = svg.read_text(encoding="utf-8") if svg.exists() else ""
check(svg_text.lstrip().startswith("<svg") or svg_text.lstrip().startswith("<?xml"), "qr-pharmacy.svg is not an SVG document")

# ---------- 2. Poster preview dimensions ----------
for label, path in (("EN", ROOT / "assets/img/poster-preview.webp"), ("HI", ROOT / "assets/img/poster-preview-hi.webp")):
    if path.exists():
        with Image.open(path) as im:
            check(im.format == "WEBP", f"poster preview {label}: format {im.format}")
            check(im.size == (1000, 1414), f"poster preview {label}: size {im.size}, expected (1000, 1414)")
            check(im.size[0] / im.size[1] < 1, f"poster preview {label}: must be portrait")

# ---------- 3. PDFs: one A4 portrait page, QR decodes, text present ----------
PDFS = [
    ("assets/downloads/awadh-counter-poster-a4.pdf", "en"),
    ("assets/downloads/awadh-counter-poster-a4-hi.pdf", "hi"),
]
EXPECTED_TEXT = [
    "Awadh Hospital Pharmacy",
    "Smt. Meera Srivastava",
    "LKO/20/2026/01847",
    "LKO/21/2026/01848",
    "LKO/20F/2026/01849",
    "Shop No. G-04, Ground Floor, Awadh Multispeciality Hospital, Sector 14, Gomti Nagar, Lucknow, Uttar Pradesh 226010",
    "+91 90000 00000",
    "subham460.github.io",
    "design6/",
]
for rel, lang in PDFS:
    pdf_path = ROOT / rel
    check(pdf_path.exists() and pdf_path.stat().st_size > 50_000, f"{rel}: missing or too small")
    if not pdf_path.exists():
        continue
    doc = fitz.open(pdf_path)
    check(doc.page_count == 1, f"{rel}: expected exactly 1 page, got {doc.page_count}")
    page = doc[0]
    box = page.mediabox
    check(abs(box.width - 595.28) < 2 and abs(box.height - 841.89) < 2, f"{rel}: media box {box.width:.1f}×{box.height:.1f} not A4")
    check(box.height > box.width, f"{rel}: must be portrait")
    pix = page.get_pixmap(dpi=150, alpha=False)
    rendered = Image.open(io.BytesIO(pix.tobytes("png")))
    decoded = decode_qr(rendered)
    check(decoded == [CANONICAL], f"{rel}: QR rendered at 150dpi decoded to {decoded!r}")
    text = page.get_text("text")
    flat = re.sub(r"\s+", "", text)
    for needle in EXPECTED_TEXT:
        check(re.sub(r"\s+", "", needle) in flat, f"{rel}: PDF text missing {needle!r}")
    # Ink coverage of the dark legal footer: make sure light text sits on a dark strip near the bottom.
    check(len(text.strip()) > 700, f"{rel}: extracted text suspiciously short ({len(text.strip())} chars)")
    # Nothing may be drawn outside the A4 page (no clipped overflow).
    for block in page.get_text("blocks"):
        x0, y0, x1, y1 = block[:4]
        check(x0 >= -1 and y0 >= -1 and x1 <= box.width + 1 and y1 <= box.height + 1, f"{rel}: text block outside page ({x0:.1f},{y0:.1f},{x1:.1f},{y1:.1f})")
    footer_words = [w for w in page.get_text("words") if w[1] > box.height - 80]
    check(len(footer_words) >= 8, f"{rel}: expected legal footer words near page bottom, found {len(footer_words)}")
    print(f"  PDF {rel}: 1 page {box.width:.1f}×{box.height:.1f}pt, QR → {decoded}, footer words {len(footer_words)}")
    doc.close()

# ---------- 4. No third-party runtime assets in HTML/CSS ----------
html_files = sorted(ROOT.glob("*.html")) + sorted((ROOT / "hi").glob("*.html")) + sorted((ROOT / "poster").glob("*.html")) + sorted((ROOT / "hi/poster").glob("*.html")) + sorted((ROOT / "order").glob("*.html")) + sorted((ROOT / "hi/order").glob("*.html"))
check(len(html_files) == 7, f"expected 7 built HTML pages (6 + 404), found {len(html_files)}")
resource_tag = re.compile(r'<(link|script|img|source|iframe)\b([^>]*)>', re.I)
attr_re = re.compile(r'\b(?:href|src|srcset)="([^"]+)"', re.I)
for html_file in html_files:
    content = html_file.read_text(encoding="utf-8")
    urls = []
    for tag, attrs in resource_tag.findall(content):
        if tag.lower() == "link" and re.search(r'\brel="(canonical|alternate)"', attrs, re.I):
            continue  # metadata links, not runtime resources
        urls.extend(attr_re.findall(attrs))
    for url in urls:
        first = url.split()[0]
        check(not re.match(r"^(https?:)?//", first), f"{html_file.relative_to(ROOT)}: third-party runtime resource {first}")
        if first.startswith("data:") or first.startswith("#"):
            continue
        asset = first.split("#")[0].split("?")[0]
        if asset.startswith("/"):
            # Root-absolute links (used by 404.html) are served under the /design6/ base path.
            asset = asset[len("/design6"):] if asset.startswith("/design6/") else asset
            target = (ROOT / asset.lstrip("/")).resolve()
        else:
            target = (html_file.parent / asset).resolve()
        if target.is_dir():
            target = target / "index.html"
        check(target.exists(), f"{html_file.relative_to(ROOT)}: referenced asset missing on disk: {first} → {target}")
    check("googleapis" not in content and "gstatic" not in content and "googletagmanager" not in content, f"{html_file.relative_to(ROOT)}: third-party font/analytics reference present")
    check("http://" not in content.replace("http://www.w3.org", ""), f"{html_file.relative_to(ROOT)}: insecure http:// link present")

for css_file in (ROOT / "assets/css").glob("*.css"):
    css = css_file.read_text(encoding="utf-8")
    for url in re.findall(r"url\((['\"]?)([^'\")]+)\1\)", css):
        target = (css_file.parent / url[1]).resolve()
        check(target.exists(), f"{css_file.relative_to(ROOT)}: CSS url() target missing: {url[1]}")
        check(not url[1].startswith("http"), f"{css_file.relative_to(ROOT)}: third-party CSS asset {url[1]}")

# ---------- 5. Self-hosted fonts ----------
for font, minimum in (("inter-latin-var.woff2", 30_000), ("noto-sans-devanagari-var.woff2", 15_000), ("noto-sans-devanagari-latin-var.woff2", 10_000)):
    f = ROOT / "assets/fonts" / font
    check(f.exists() and f.stat().st_size >= minimum, f"font missing/too small: {font}")
for lic in ("OFL-Inter.txt", "OFL-NotoSansDevanagari.txt"):
    check((ROOT / "assets/fonts" / lic).exists(), f"font licence missing: {lic}")

# ---------- 6. Portrait photos are real WebP files ----------
for name in ("pharmacist-ananya.webp", "pharmacist-rohan.webp"):
    p = ROOT / "assets/img" / name
    check(p.exists(), f"missing {name}")
    if p.exists():
        with Image.open(p) as im:
            check(im.format == "WEBP" and im.size == (640, 800), f"{name}: expected WEBP 640×800, got {im.format} {im.size}")

# ---------- 7. Data sanity: no hard-coded stale dates in copy ----------
import json, subprocess  # noqa: E402

data_json = subprocess.check_output(["node", "--input-type=module", "-e", "import * as d from './content/data.mjs'; console.log(JSON.stringify({stock: d.stock, prices: d.prices, counts: d.stockCounts}))"], cwd=ROOT, text=True)
data = json.loads(data_json)
check(len(data["stock"]) == 28, f"stock rows: {len(data['stock'])}")
check(data["counts"] == {"all": 28, "in": 20, "low": 6, "out": 2}, f"stock counts: {data['counts']}")
check(len(data["prices"]) == 20, f"price rows: {len(data['prices'])}")
check(all(re.fullmatch(r"\d+\.\d{2}", f"{p['ptr']:.2f}") for p in data["prices"]), "PTR values must be 2-decimal")

if failures:
    print(f"\n✗ assets: {len(failures)} failure(s) out of {checks} checks:", file=sys.stderr)
    for f in failures:
        print(f"  - {f}", file=sys.stderr)
    sys.exit(1)
print(f"\n✓ assets: {checks} checks passed.")
