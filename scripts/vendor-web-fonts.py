#!/usr/bin/env python3
"""Vendor the exact CSS2 font builds requested by the original WEB-16 site.

Run on WEB-16-self-host-fonts from a clean checkout. Downloads only public
font resources, makes local changes, and never commits, pushes or deploys.
An optional --css file accepts the actual CSS response saved from DevTools.
"""
import argparse
import hashlib
import json
import re
import subprocess
from pathlib import Path
from urllib.parse import urlsplit
from urllib.request import Request, urlopen

CSS_URL = (
    "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700"
    "&family=Source+Serif+4:wght@400;600;700&display=swap"
)
USER_AGENT = (
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) "
    "AppleWebKit/537.36 (KHTML, like Gecko) "
    "Chrome/151.0.0.0 Safari/537.36"
)
BRANCH = "WEB-16-self-host-fonts"
OLD_VERSION = "./styles.css?v=web16-3"
NEW_VERSION = "./styles.css?v=web16-4"
MARKER = "/* Visual identity v1.0 — see BRAND.md. */"
PAGES = (
    "index.html", "about.html", "speaking.html", "writing.html",
    "work-with-jay.html", "contact.html",
    "predictability-is-an-engineering-problem-not-an-operations-problem.html",
    "the-third-option-how-platform-architecture-becomes-enterprise-risk-control.html",
    "more-ai-more-pressure-why.html",
)
URL_PATTERN = re.compile(r"""url\(\s*['"]?(https://fonts\.gstatic\.com/[^'"\s)]+)['"]?\s*\)""")
FACE_PATTERN = re.compile(r"@font-face\s*\{([^{}]+)\}", re.S)

def git(*args):
    return subprocess.check_output(["git", *args], text=True).strip()

def fetch(url, user_agent, limit=3_000_000):
    request = Request(url, headers={"User-Agent": user_agent})
    with urlopen(request, timeout=30) as response:
        data = response.read(limit + 1)
        if len(data) > limit:
            raise ValueError("Unexpectedly large resource: " + url)
        return data

def digest(data):
    return hashlib.sha256(data).hexdigest()

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--css", type=Path, help="Use exact CSS response saved from production DevTools")
    parser.add_argument("--user-agent", default=USER_AGENT)
    args = parser.parse_args()
    root = Path(git("rev-parse", "--show-toplevel"))
    if git("branch", "--show-current") != BRANCH:
        raise SystemExit("Switch to " + BRANCH + " first.")
    if git("status", "--porcelain"):
        raise SystemExit("Working tree is not clean; commit/stash unrelated work first.")

    # Check expected inputs before any write.
    stylesheet = root / "styles.css"
    current = stylesheet.read_text(encoding="utf-8")
    if current.count(MARKER) != 1 or current.count("  font-optical-sizing: none;\n") != 1:
        raise SystemExit("Unexpected styles.css state; no files changed.")
    pages = {}
    for name in PAGES:
        path = root / name
        content = path.read_text(encoding="utf-8")
        if content.count(OLD_VERSION) != 1:
            raise SystemExit("Unexpected stylesheet reference in " + name)
        pages[path] = content.replace(OLD_VERSION, NEW_VERSION)
    brand_path = root / "BRAND.md"
    brand = brand_path.read_text(encoding="utf-8")
    old_brand = (
        "TD-19 replaces the Google Fonts endpoint with original, self-hosted variable WOFF2 files in "
        "\x60fonts/\x60, using \x60font-display: swap\x60 and local fallback stacks. "
        "Upstream SIL Open Font License notices are included alongside the fonts. "
        "Disable automatic optical sizing on the website (\x60font-optical-sizing: none\x60 on "
        "\x60body\x60, inherited by headings and body text) to retain the approved fuller letterforms "
        "when using the self-hosted variable fonts. The normal faces retain the existing synthetic "
        "italic behavior; no separate italic faces are required by the original implementation."
    )
    new_brand = (
        "TD-19 self-hosts the WOFF2 builds returned by the original WEB-16 Google Fonts CSS2 "
        "request (Inter 400/500/600/700 and Source Serif 4 400/600/700). Preserve the returned "
        "font-face descriptors, weights, Unicode ranges and font-display behavior; only the "
        "source URLs are rewritten to local files. Do not override optical sizing to compensate "
        "for differences in full upstream variable fonts. Local fallback stacks remain. "
        "SIL Open Font License notices and font provenance are included under \x60fonts/\x60. "
        "Use \x60scripts/vendor-web-fonts.py\x60 only for a deliberate font refresh, with visual review; "
        "do not automatically update the approved font builds."
    )
    if brand.count(old_brand) != 1:
        raise SystemExit("Unexpected BRAND.md state; no files changed.")
    previous_binaries = [
        root / "fonts/InterVariable.woff2",
        root / "fonts/SourceSerif4Variable-Roman.woff2",
    ]
    if not all(p.is_file() for p in previous_binaries):
        raise SystemExit("Expected previous font files not found.")

    css_bytes = args.css.read_bytes() if args.css else fetch(CSS_URL, args.user_agent)
    css = css_bytes.decode("utf-8")
    faces = FACE_PATTERN.findall(css)
    if not faces or re.sub(r"/\*[\s\S]*?\*/", "", FACE_PATTERN.sub("", css)).strip():
        raise SystemExit("Unexpected CSS response; expected only font-face rules and comments.")
    expected = {"Inter": {400, 500, 600, 700}, "Source Serif 4": {400, 600, 700}}
    found = {name: set() for name in expected}
    for face in faces:
        family = re.search(r"""font-family:\s*['"]([^'"]+)['"]\s*;""", face)
        weight = re.search(r"font-weight:\s*(\d+)(?:\s+(\d+))?\s*;", face)
        if not family or family.group(1) not in expected or not weight:
            raise SystemExit("Unexpected font-family or font-weight descriptor.")
        lo, hi = int(weight.group(1)), int(weight.group(2) or weight.group(1))
        found[family.group(1)].update(w for w in expected[family.group(1)] if lo <= w <= hi)
        if not URL_PATTERN.search(face) or "format('woff2')" not in face and 'format("woff2")' not in face:
            raise SystemExit("Expected a WOFF2 URL in every face.")
    if found != expected:
        raise SystemExit("CSS response is missing approved families/weights: " + str(found))

    urls = list(dict.fromkeys(URL_PATTERN.findall(css)))
    downloads = {}
    mapping = {}
    for url in urls:
        if urlsplit(url).hostname != "fonts.gstatic.com" or not urlsplit(url).path.endswith(".woff2"):
            raise SystemExit("Unexpected font URL: " + url)
        data = fetch(url, args.user_agent)
        if data[:4] != b"wOF2":
            raise SystemExit("Not a valid WOFF2 header: " + url)
        sha = digest(data)
        filename = sha[:24] + ".woff2"
        mapping[url] = filename
        downloads[filename] = data
        print("Verified", filename, len(data), "bytes")

    rewritten = URL_PATTERN.sub(
        lambda m: 'url("./fonts/google-builds/' + mapping[m.group(1)] + '")', css
    )
    if re.search(r"https?://|@import", rewritten):
        raise SystemExit("External URL remains in CSS; no files changed.")
    # Include notices for the Google Fonts distributions as well as their original publishers.
    notices = {}
    for family, folder in (("Inter", "inter"), ("SourceSerif4", "sourceserif4")):
        url = "https://raw.githubusercontent.com/google/fonts/main/ofl/" + folder + "/OFL.txt"
        data = fetch(url, args.user_agent)
        if b"SIL OPEN FONT LICENSE" not in data.upper():
            raise SystemExit("Expected OFL notice for " + family)
        notices[family + "-GoogleFonts-OFL.txt"] = data

    provenance = {
        "css_request": CSS_URL,
        "css_response_sha256": digest(css_bytes),
        "css_source": "saved production response" if args.css else "fresh CSS2 request",
        "request_user_agent": args.user_agent,
        "assets": [
            {"source": url, "file": mapping[url],
             "sha256": digest(downloads[mapping[url]]),
             "bytes": len(downloads[mapping[url]])}
            for url in urls
        ],
    }
    # All network reads and validation finished. Apply local changes.
    target = root / "fonts/google-builds"
    target.mkdir(parents=True, exist_ok=False)
    for filename, data in downloads.items():
        (target / filename).write_bytes(data)
    for filename, data in notices.items():
        (root / "fonts" / filename).write_bytes(data)
    (target / "provenance.json").write_text(json.dumps(provenance, indent=2) + "\n", encoding="utf-8")
    updated = (
        "/* WEB-16: original CSS2 font-face definitions with local WOFF2 URLs. "
        "See fonts/google-builds/provenance.json and OFL notices. */\n"
        + rewritten.strip() + "\n\n" + MARKER
        + current.split(MARKER, 1)[1].replace("  font-optical-sizing: none;\n", "", 1)
    )
    stylesheet.write_text(updated, encoding="utf-8")
    brand_path.write_text(brand.replace(old_brand, new_brand), encoding="utf-8")
    for path, content in pages.items():
        path.write_text(content, encoding="utf-8")
    for path in previous_binaries:
        path.unlink()
    print("\nPrepared", len(downloads), "unique WOFF2 files,",
          sum(map(len, downloads.values())), "bytes total across all subsets.")
    print("All nine pages now use web16-4. No commit or push was made.")
    print("Refresh localhost and compare with production before committing.")

if __name__ == "__main__":
    main()
