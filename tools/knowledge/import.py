"""Offline projection of a reviewed, pinned source. No network or remote code execution."""
import argparse
import hashlib
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
OUT = HERE.parents[1] / 'plugins/grimoire/skills/ende/knowledge'
REV = 'd077e0e68915c25be8e71d74684d3144fd1c2aca'
ROOT = 'https://github.com/viettranx/3dviz-pro-max/blob/' + REV + '/'
DATA = 'skills/3dviz-pro-max/data/'
SCOPE = {'ende': {'build', 'inspect', 'material'}, 'auberst': {'layout', 'inspect', 'material', 'light'}}


def project(snapshot):
    source = snapshot/'upstream' if (snapshot/'input.tsv').is_file() else snapshot
    files = {'LICENSE': (source/'LICENSE').read_bytes()}
    for path in (source/DATA).rglob('*.json'):
        files[path.relative_to(source).as_posix()] = path.read_bytes()
    digest = hashlib.sha256(b''.join(files[k] for k in sorted(files))).hexdigest()
    if digest != 'a9b4f04f7eb367692f8ec3ece73a70eed7d28c87344356478a5541a44a41a8ae':
        raise SystemExit(f'Unexpected data or license. Use a clean source snapshot at {REV}.')
    records = {}
    for path, data in files.items():
        if path.startswith((DATA+'knowledge/', DATA+'recipes/')):
            row = json.loads(data)
            assert row['id'] not in records
            records[row['id']] = (path, row)
    assert len(records) == 663
    sources = {s['id']:s for s in json.loads(files[DATA+'sources.json'])}
    result = {'LICENSE-3dviz.txt':files['LICENSE']}
    seen = set()
    groups = {}
    for line in (HERE/'routes.txt').read_text().splitlines():
        if not line or line.startswith('#'):
            continue
        if line.startswith('['):
            role, stage = line[1:-1].split()
            assert stage in SCOPE[role]
            group = f'{role}/{stage}'
            assert group not in groups
            groups[group] = {}
            continue
        key, phrases = line.split(' ',1)
        rid = key if key.startswith('recipe.') else 'knowledge.'+key
        assert rid not in seen, rid
        seen.add(rid)
        path, r = records[rid]
        assert r['status']=='active'
        fields = ('applies_when','not_for','negative_signals','known_limits','constraint_level',
                  'check_method','claims','record_kind')
        detail = {k:r[k] for k in fields if r.get(k)}
        if 'content' in r:
            detail.update(r['content'])
        else:
            detail.update(example=r['object_craft'], observable_checks=r['invariants'])
        refs = sorted({s['source_id'] for c in r.get('claims',[]) for s in c['source_refs']})
        detail['sources'] = [sources[sid] for sid in refs]
        detail['origin'] = ROOT + path
        groups[group][rid] = dict(revision=r['revision'], kind=r.get('knowledge_kind','recipe'),
                                  title=r['title']['en'], phrases=phrases.split('|'), summary=r['summary'],
                                  terms=[t for t in dict.fromkeys(r.get('aliases',{}).get('en',[])+r.get('subject_terms',[])+r.get('tags',[])) if t != r.get('knowledge_kind')])
        result[f'{group}/{rid}.json'] = encode(detail)
    for group, cards in json.loads((HERE/'local.json').read_text()).items():
        for rid, card in cards.items():
            assert rid.startswith('local.') and rid not in seen and card['known_limits'] and card['observable_checks'], rid
            seen.add(rid)
            groups[group][rid] = dict(revision=1, kind='local-guidance', title=card['title'],
                                      phrases=card['phrases'].split('|'), summary=card['summary'], terms=card['terms'])
            detail = {k:v for k,v in card.items() if k not in ('title','phrases','summary','terms')}
            result[f'{group}/{rid}.json'] = encode(detail | dict(origin='tools/knowledge/local.json'))
    for group, index in groups.items():
        result[f'{group}/index.json'] = encode(index)
        print(group, len(index))
    own = sum(r.startswith('local.') for r in seen)
    print(f'{len(seen)-own} of {len(records)} selected, {own} of our own')
    return result


def encode(obj):
    return (json.dumps(obj,ensure_ascii=False,indent=2)+'\n').encode()


if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('snapshot',type=Path)
    p.add_argument('--check',action='store_true')
    args = p.parse_args()
    if not __debug__:
        raise SystemExit('Run with Python assertions enabled')
    projected = project(args.snapshot)
    stale = {str(f.relative_to(OUT)) for role in SCOPE for f in (OUT/role).glob('*/*.json')} - projected.keys()
    if stale:
        raise SystemExit(f'Review obsolete entries first: {sorted(stale)}')
    for name, data in projected.items():
        dest = OUT/name
        if args.check:
            if dest.read_bytes()!=data:
                raise SystemExit('Drift in '+name)
        else:
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_bytes(data)
