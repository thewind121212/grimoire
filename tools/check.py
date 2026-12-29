#!/usr/bin/env python3
"""Checks every skill against Anthropic's published rules and looks for private text. Exit 1 on any problem."""
import getpass, re, shutil, subprocess, sys
from pathlib import Path
import yaml
ROOT = Path(__file__).resolve().parent.parent
PLUGINS = sorted((ROOT / 'plugins').iterdir()); OBJECT, SCENE = ROOT / 'plugins/grimoire/skills/ende', ROOT / 'plugins/grimoire/skills/auberst'
bad = []
for d in [d for p in PLUGINS for d in sorted((p / 'skills').iterdir())]:
    f = d / 'SKILL.md'
    if not f.is_file(): bad.append(f'{d.name}: no SKILL.md'); continue
    text = f.read_text(encoding='utf8'); m = re.match(r'---\n(.*?)\n---\n(.*)', text, re.S)
    if not m: bad.append(f'{d.name}: no settings block'); continue
    meta, body = yaml.safe_load(m[1]), m[2]; name, desc = meta.get('name', ''), meta.get('description', '')
    say = lambda ok, why: None if ok else bad.append(f'{d.name}: {why}')
    say(name == d.name and re.fullmatch(r'[a-z0-9-]{1,64}', name), 'name must match the folder: a-z, 0-9, hyphens, 64 at most')
    say(not re.search('anthropic|claude', name), 'name uses a reserved word')
    say(0 < len(desc) <= 1024 and not re.search(r'<[^>]+>', desc), f'description must be 1-1024 characters without tags (now {len(desc)})')
    say('Use when' in desc, 'description must say when to use it'); say(not re.search(r'\b(I|you) can\b', desc, re.I), 'description must be in the third person')
    say(len(body.splitlines()) < 500, 'SKILL.md body must be under 500 lines')
    for r in d.glob('references/*.md'):
        t = r.read_text(encoding='utf8'); say(f'references/{r.name}' in body, f'{r.name} is not linked from SKILL.md')
        say(len(t.splitlines()) <= 100 or '## Contents' in t, f'{r.name} is over 100 lines and needs a table of contents')
        say(not re.search(r'references/\S+\.md', t), f'{r.name} links to another reference: keep links one level deep')
    for ref in set(re.findall(r'(?:\.\./[\w-]+/)?(?:scripts|references|assets)/[\w./-]+\.\w+', body)): say((d / ref).exists(), f'{ref} is mentioned but missing')
    print(f'{d.name}: {len(desc)} character description, {len(body.splitlines())} lines')
# files both 3D skills carry must stay the same, or a baked object opens in one and not in the other
for f in ('assets/template/src/load.js', 'assets/template/src/hooks.js', 'scripts/browser.sh', 'scripts/sheet.sh'):
    if (OBJECT / f).read_bytes() != (SCENE / f).read_bytes(): bad.append(f'{f} differs between ende and auberst')
for f in ('clash.mjs', 'inward.mjs', 'assembly.mjs'):
    if (OBJECT / 'assets/template' / f).read_bytes() != (SCENE / 'assets/template' / f).read_bytes(): bad.append(f'{f} differs between ende and auberst')
private = re.compile(r'\b(?:10|192\.168)\.\d+\.\d+\.?\d*\b|/home/\w+|[\w.]+@(?:gmail|outlook|yahoo)\.\w+|password\s*[:=]\s*\S|' + re.escape(getpass.getuser()), re.I)
for f in [f for p in PLUGINS for f in p.rglob('*')]:
    if f.is_file():
        if any(x in f.parts for x in ('node_modules', 'results', 'dist')): bad.append(f'{f.relative_to(ROOT / 'plugins')}: build output, remove it'); continue
        for i, line in enumerate(f.read_text(encoding='utf8', errors='ignore').splitlines(), 1):
            if (m := private.search(line)): bad.append(f'{f.relative_to(ROOT / 'plugins')}:{i}: private text "{m[0]}"')
if shutil.which('claude'):
    for t in (*PLUGINS, ROOT):
        r = subprocess.run(['claude', 'plugin', 'validate', '--strict', str(t)], capture_output=True, text=True, timeout=60)
        if r.returncode: bad.append(f'validate {t.name}:\n{r.stdout}{r.stderr}')
else: print('claude command not found: official validation skipped')
print('\n'.join(['PROBLEMS', *bad]) if bad else 'all checks passed'); sys.exit(bool(bad))
