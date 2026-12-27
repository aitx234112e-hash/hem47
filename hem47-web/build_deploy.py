"""Copy only the public files of the site into ../hem47-deploy, and with --publish put them live on Netlify.

Run:  python build_deploy.py             (only refresh ../hem47-deploy)
      python build_deploy.py --publish   (refresh, then deploy it to the live Netlify site)
--publish needs the Netlify CLI (npm install -g netlify-cli), logged in once with `netlify login`
and this folder linked once to the site with `netlify link` (the link is kept in .netlify/, never deployed).
Secret keepsakes (js/keepsakes.js and the real close-up images) and unused source art are left out.
"""
import fnmatch
import shutil
import subprocess
import sys
from pathlib import Path

SRC = Path(__file__).resolve().parent
OUT = SRC.parent / "hem47-deploy"

INCLUDE = ["index.html", "css", "js", "img", "fonts", "audio"]  # fonts/ keeps its OFL license.txt and readme.txt
EXCLUDE = [
    "js/keepsakes.js",          # real keepsake names and captions (secret)
    "img/env_closeup_*",        # real keepsake pictures (secret)
    "img/shadow/*",             # keepsake silhouettes: the board is off the page (G10 2.3)
    "img/hem47-sign-board.png",     # old 1MB sign (had an AI watermark)
    "img/hem47-sign-board-704.png", # old compressed copy, replaced by the pixel-art hem47-sign-board-px.png
]


def skipped(rel: str) -> bool:
    return any(fnmatch.fnmatch(rel, pattern) for pattern in EXCLUDE)


# empty the folder (not delete it: it may be open in Explorer or a terminal)
OUT.mkdir(exist_ok=True)
for old in OUT.iterdir():
    shutil.rmtree(old) if old.is_dir() else old.unlink()
count = 0
for item in INCLUDE:
    path = SRC / item
    files = [path] if path.is_file() else [p for p in path.rglob("*") if p.is_file()]
    for f in files:
        rel = f.relative_to(SRC).as_posix()
        if skipped(rel):
            continue
        dest = OUT / rel
        dest.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(f, dest)
        count += 1
size = sum(p.stat().st_size for p in OUT.rglob("*") if p.is_file())
print(f"{count} files, {size / 1024:.0f} KB -> {OUT}")

if "--publish" in sys.argv:
    netlify = shutil.which("netlify")
    if not netlify:
        sys.exit("Netlify CLI not found: npm install -g netlify-cli")
    # run from this folder so the CLI finds the linked site in .netlify/state.json
    result = subprocess.run([netlify, "deploy", "--prod", "--dir", str(OUT), "--message", "build_deploy.py"], cwd=SRC)
    sys.exit(result.returncode)
