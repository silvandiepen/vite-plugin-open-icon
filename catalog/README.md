# Open Icon 2.0 manifest

`manifest.json` is the proposed editorial source of truth for the 2.0 beta slice.
It references actual files under `icons-src/`; it does not duplicate SVG geometry.
The current 1.x generators still operate independently. Switching their consumers is a
separate, tested migration, not implied by adding this file.

## Identity and discovery

| Field | Contract |
| --- | --- |
| `id` | Stable lowercase kebab-case identity, independent of category or source path |
| `name` | Preferred public name; initially matches the ID but may be renamed deliberately |
| `label` | Human-readable label |
| `description` | Plain description of the drawing and intended use, not marketing filler |
| `source` | Relative SVG path inside `icons-src/`; no traversal or escaping symlinks |
| `category` | One primary browsing category declared in this manifest |
| `tags` | Search concepts, which may overlap between icons; not runtime aliases |
| `aliases` | Explicit equivalent lookup names; globally unique against names and other aliases |
| `family` | Semantic family such as `folder`, `visibility`, or `playback` |
| `state` | Meaningful state or variant such as `closed`, `hidden`, or `paused` |
| `direction` | `none`, `up`, `right`, `down`, or `left`; not an automatic RTL policy |
| `quality` | `pending` or `approved`, with notes; pending prevents editorial release approval |
| `animations` | Empty until an implemented, tested motion contract is introduced |

All object fields are strict: misspellings produce errors. Two entries cannot claim the
same source file. Aliases never silently win by ordering. Source file existence and
physical containment are checked. This is **metadata validation**, not SVG sanitization
or proof of visual quality.

Historical `icon_` filenames remain source references for now, not new public naming rules.
There are no compatibility aliases for the old API. A clean 2.0 break is intentional.

## Editing and validation

Edit metadata directly in the manifest, then run:

```bash
npm run check:catalog
npm run test:catalog
```

Use `npm run check:catalog:release` for the stricter editorial release gate. It should
fail today because all 50 entries are pending visual review. Do not mark them approved
to make CI green. Approval requires the visual matrix described in the beta plan.

The new search module is a site/tooling foundation: exact canonical names rank first,
then aliases, then all-token matches across descriptions/tags, then conservative
one-edit typo matches. It has not yet replaced live website search.

Do not import the manifest or metadata search into rendering entrypoints. Future package
generation must emit per-icon geometry separately from descriptions, search and migration
data. Migration mappings will have their own reviewed equivalence records, not aliases.
