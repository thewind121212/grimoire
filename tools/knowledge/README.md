# Grimoire knowledge maintenance

Runtime instructions are in [the catalog](../../plugins/grimoire/skills/ende/knowledge/README.md). Both templates run offline after their dependencies have been installed. The reference snapshot is only needed to regenerate the selected data.

## Scope

The original 16 examples still use the same IDs and measured-slot interface. They are separate from 117 reusable knowledge records and 11 recipe extracts selected from [3dviz-pro-max](https://github.com/viettranx/3dviz-pro-max/tree/d077e0e68915c25be8e71d74684d3144fd1c2aca). A recipe contributes its construction examples and invariants. Knowledge contributes principles, implementation guidance and observable checks. Both keep revision, record type, applicable limits, claim scopes, locators and upstream references where available.

| Work | Ende | Auberst |
|---|---:|---:|
| Original examples | 10 | 6 |
| Construction or layout | 36 | 19 |
| Inspection | 11 | 6 |
| Material | 30 | 8 |
| Scene light | 0 | 24 |
| Total | 87 | 63 |

Only the selected index is read for matching. Detailed guidance is fetched by exact ID in the selected domain. There is no global ranking, automatic neighbor traversal, foreign asset loader or automatic parameter assignment. Full task recipes, themed scenes, unrelated scientific demonstrations, character workflows and runnable blueprints stay outside the plugin.

Six cards are our own (`local.json`): write what a finished scene has proven, with its numbers, and say what is only guidance. The importer puts them beside the others.

`text.mjs` reads the question: accents, refusals ("bỏ bóng đổ", "fog-free"), words that mean something else. `near.mjs` ranks titles for everyday words when no phrase fits; `words.json` holds related words. Longer phrases use up their words first, so give a word that means something else its own empty entry ("cà phê đá": []).

## Editing and validation

Run from the repository root. Use a clean local checkout of the pinned source or the offline research snapshot as SOURCE. The importer verifies the digest of the data and license. It does not execute upstream code. Runtime requires neither the original checkout nor Python.

```sh
python3 tools/knowledge/import.py "$SOURCE" --check
node plugins/grimoire/skills/ende/knowledge/test.mjs
node tools/knowledge/test.mjs
node --test tools/assembly.test.mjs
sh tools/test-3d/run.sh
python3 tools/check.py
```

Review the subject, decision and checks before adding a line in routes.txt. Choose a single role and phase and write narrow English and Vietnamese phrases. Add a workflow case and an example that must remain empty. Rerun the import without --check and review the diff. Removed entries are reported for manual inspection to avoid deleting local files. New upstream versions require reviewing changes to claims, scopes, project-specific assumptions and the license before changing the pin.

The 3D runner installs dependencies in disposable folders, builds both templates and tests material transfer before lighting. It uses real Three.js and meshoptimizer with simulated browser image I/O. It does not certify the browser renderer, Blender output, art direction or a specific existing scene. Old projects are independent copies of templates. Updating this repository does not rebake their assets.
