#!/usr/bin/env bash
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
cd "$root"
quarto render
(cd site-en && quarto render)
python3 - "$root" <<'PY'
from pathlib import Path
import shutil
import sys
root = Path(sys.argv[1])
source = root / 'site-en/_site'
target = root / '_site/en'
if target.exists():
    shutil.rmtree(target)
shutil.copytree(source, target)
target_assets = target / 'assets'
target_assets.mkdir(parents=True, exist_ok=True)
# Keep the same AI frontend bytes under both language roots.
shutil.copytree(root / 'assets/ai', target_assets / 'ai', dirs_exist_ok=True)
for name in ('favicon.svg', 'favicon-32x32.png', 'apple-touch-icon.png'):
    shutil.copy2(root / 'assets' / name, target_assets / name)
shutil.copy2(root / 'assets/dw-search-core.js', target_assets / 'dw-search-core.js')
# Quarto does not copy unreferenced resources through site-en/assets's symlink.
# Keep previously shared homepage image URLs in the assembled Pages artifact.
for prefix, name in (
    ('', 'demons-within-zh.png'),
    ('en', 'demons-within-en.png'),
    ('', 'demons-within-public-14.6-zh.png'),
    ('en', 'demons-within-public-14.6-en.png'),
):
    destination = root / '_site' / prefix / 'assets/social' / name
    destination.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(root / 'assets/social' / name, destination)
# Finder metadata can survive a local render and should not enter the site artifact.
for metadata in (root / '_site').rglob('.DS_Store'):
    metadata.unlink()
print('Bilingual output: _site/ and _site/en/')
PY
python3 "$root/scripts/normalize-layout.py" "$root/_site"
python3 "$root/scripts/finalize-publication.py"
python3 -B "$root/scripts/reader/build.py"
python3 -B "$root/scripts/profiles/build.py"
python3 -B "$root/scripts/compatible.py"
