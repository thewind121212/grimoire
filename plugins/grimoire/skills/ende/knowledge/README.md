# Local object and scene knowledge

## Focused lookup

Set K to this folder. The two skills have independent phase indexes and share no scores.

| Skill | Available phases |
|---|---|
| Ende | build, inspect, material |
| Auberst | layout, inspect, material, light |

For construction, look up the part and how it is held. Finish the material check under constant illumination. Only then look up scene lighting in Auberst. Recheck the same surface after baking. A title in a menu does not authorize a design change.

Use one skill, one phase and one positive, specific subject at a time. Keep prohibitions, dimensions and the scope of edits separately. If the request mixes object and placement, split it before lookup. A negated clause may be skipped entirely. Treat ambiguous wording as a reason to omit a suggestion. Never substitute an unrelated result or fill a quota.

```sh
node "$K/focus.mjs" ende build "dây đeo máy ảnh"
node "$K/focus.mjs" ende build --list
node "$K/focus.mjs" ende build @knowledge.reasoning-mating-feature-detail
node "$K/focus.mjs" auberst inspect "vùng quét"
node "$K/focus.mjs" ende material "vân gỗ"
node "$K/focus.mjs" auberst material "lệch màu"
node "$K/focus.mjs" auberst light "ánh sáng xuyên kính"
```

Everyday words work too, in English or Vietnamese. `status` says what came back:

| status | Meaning | Do |
|---|---|---|
| `candidates` | an exact phrase was found, at most two cards | read the fitting one with @id |
| `near` | up to three titles that share words with the question (`by`) | read the titles; open one only if it answers the question, else go on without |
| `no-match` | nothing in this phase | try the name of the material or part once more, then `--list`, then go on without |

`elsewhere` names the skill and phase that knows the phrase. Write Vietnamese with its accents. A question with accents is compared with accents ("vân đá" is stone, "vân da" is leather); without any, single short words are left out and pairs such as "van da" stay a guess.

The phase menu lists IDs and titles. Phrase matches are optional shortcuts. Up to two candidates are returned. Read the one applicable card with @id, check all its limits and skip anything outside the current brief. A recipe is an illustrative example. Keep its fictional dimensions and product choices out of the project. A check on a card must actually be performed before reporting results. Use the local tests for the actual object and scene.

## Original examples and slot measurements

Use query.mjs for the existing object examples or measured slots. Use only the relevant fields and never feed its entire output to focused lookup.

Run with Node from a project directory.

```sh
node "$K/query.mjs" ende "ghế gỗ xếp"
node "$K/query.mjs" auberst "acacia" plan.json ban-1-ghe-1 45,81,54
node "$K/test.mjs"
```

The read-only CLI selects records for one skill by exact whole words or phrases, ignoring accents and case. Use singular keywords. Auberst adds the slot name, assigned object and accepted kinds. Unknown subjects get the general contact or placement record. The optional local size check uses unrotated width, height, depth in cm. Exit 2 means overflow. Invalid input fails separately. Omitting dimensions gives guidance only.

These are authoring heuristics. Numeric defaults are initial artistic choices for example objects, not product specifications. Inspect the photo, use measured values when available, explain inferred parts and skip mismatched details. A query does not edit geometry. Use its instructions in the build and check the result separately.

Add new local examples to records.json with a unique id, use (ende/auberst), when (any matching keyword, empty for general advice), do, check and optional defaults. Add a positive and a negative retrieval case to test.mjs. Keep planning notes outside plan.json and never bypass clash, review or ALIVE.

## Provenance

Keep a source object with type and scope on every record. Use author-guidance for suggested choices, project-format for local file conventions and reference-example for specific documented examples. Provide a reference for the latter two. Identify the exact fields supported by a reference. Split unsupported aesthetic choices into their own record. Querying is offline and does not follow links. Keep photo observations, object measurements and test outputs in the study that produced them. Older snapshots are unchanged.


## Our own cards

IDs that begin with `local.` (leather, wear, paving, asphalt, concrete, wooden floor) come from `tools/knowledge/local.json`. Numbers come from finished scenes, from the linked source, or are working advice; each card says which under `known_limits` and `sources`.

The search by everyday words (near.mjs, words.json) follows `scripts/search.py` of 3dviz-pro-max, with titles, phrases and terms weighted above the summary.

## Imported guidance

The reviewed subset of [3dviz-pro-max](https://github.com/viettranx/3dviz-pro-max/tree/d077e0e68915c25be8e71d74684d3144fd1c2aca) is distributed under [MIT](LICENSE-3dviz.txt). Source IDs, locators and scopes describe upstream evidence for individual claims. This process does not independently verify external sources. Imported examples supply ideas, never fixed product dimensions or automatic rendering settings. Each role and phase folder is generated from the repository allowlist. No upstream executables, assets or linked records run during lookup.
