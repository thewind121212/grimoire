#!/usr/bin/env python3
"""Checks, then writes dist/: the set as one .zip. The skills use each other, so they are not packed one by one."""
import json, subprocess, sys, zipfile
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent; OUT = ROOT / 'dist'
if subprocess.run([sys.executable, str(ROOT / 'tools/check.py')]).returncode: sys.exit('not packed')
OUT.mkdir(exist_ok=True)
def pack(folder, target, prefix):
    with zipfile.ZipFile(target, 'w', zipfile.ZIP_DEFLATED) as z:
        for f in sorted(folder.rglob('*')):
            if f.is_file(): z.write(f, Path(prefix) / f.relative_to(folder))
    print(f'{target.stat().st_size / 1024:.0f} KB  {target}')
for p in sorted((ROOT / 'plugins').iterdir()):
    pack(p, OUT / f"{p.name}-{json.loads((p / '.claude-plugin/plugin.json').read_text())['version']}.zip", '') # plugin.json must sit at the top of the zip
