# Open Icon 2.0 beta

## Product contract

Free and open source. No account, subscription or hosted service required for normal use.
Preserve Sil's line-first visual language, semantic source colors, CSS-driven styling and
framework independence. Improve drawing quality rather than copying another library's style.

The proposition is a coherent icon system whose outlines, accents, fills and optional motion
adapt to an interface. Tree shaking and framework support are baseline requirements, not
unique marketing claims. One geometry is preferred where it works; purpose-built optical
or state variants are allowed where they produce a better result.

Use a clean 2.0 API. Backward compatibility with old names is not a goal. Existing published
versions remain untouched. Future prereleases use `2.0.0-beta.*` and the `beta` dist-tag only
after explicit authorization; neither pushing this branch nor CI should publish or deploy it.

## Milestones

| Milestone | Scope | Acceptance |
| --- | --- | --- |
| B1: Editorial foundation | Stable manifest, descriptions, categories, tags, aliases, families, states | 50 real source-backed records; errors on collisions, missing files and malformed records; deterministic search tests |
| B2: Rendering contract | Parsed SVG/style transformation, IDs, safety checks, clock repair, optical quality | Equivalent input syntax gives equivalent output; supported style matrix renders correctly |
| B3: Package generation | Static per-icon imports, optional subset registry, separately opted-in full catalog | Real built bundles contain no unrelated icon geometry or editorial metadata |
| B4: Motion | Optional whole-icon presets, semantic-part motion and selected state transitions | Static fallback, reduced motion, SSR behavior and per-preset inclusion tested |
| B5: Integrations and website | Real consumer apps, catalog, playground, complete snippets and matching exports | Packed releases work without workspace linking; website uses validated metadata and verified rendered output |
| B6: Migration and public beta | Lucide scanner/mappings first, then Tabler/Phosphor; catalog expansion and beta feedback | Dry runs report exact/approximate/missing mappings; five external trial integrations; all release gates pass |

## First vertical slice

The initial 50 cover actions, navigation, files, time, people, security, communication, media,
connectivity and commerce. They are candidate defaults, not certified final drawings.
In particular the clock is knowingly pending repair, the calendar needs small-size review,
and the source named `radar` is deliberately called `gear` in the new manifest.

Complete this slice end to end before generating metadata indiscriminately for all assets:
metadata -> transformer -> per-icon Vue/React outputs -> actual consumer tests -> website
preview and exports -> a reviewed migration subset. Bring Angular and web components through
the same acceptance gates before advertising equivalent support.

## Rendering and visual gates

- Review 16, 20, 24 and 32 CSS pixels; light/dark, monochrome/accent fill, supported weights.
- Verify recognizability, optical centering, padding, joins, fills and clipping.
- Keep the 72-unit source grid unless a concrete issue justifies changing it.
- Cover repeated instances and referenced SVG IDs, nested groups and compositing.
- Do not treat arbitrary SVG transformation as sanitization; validate untrusted input.
- No static icon requires animation variables, external fixes or JavaScript to be legible.

## Package and integration gates

- Static imports are the default for known UI icons. Only selected geometry and minimal shared
  rendering code are reachable. Search metadata and transformation code remain outside that graph.
- An explicit subset registry supports runtime names chosen by the application. Full dynamic
  lookup is a separate opt-in with measured costs, not a promise of automatic dead-code removal.
- Measure production bundles with 1, 10 and 50 icons, including initial bytes and chunk counts.
  Assert absence of unrelated geometry and metadata, not merely export names or `sideEffects` flags.
- Install npm-packed artifacts into clean consumer fixtures. Test Vue/Vite and Nuxt,
  React/Vite and Next SSR/server components, then Angular and vanilla web components.
- Verify cold-cache render, hydration, rapid name changes, invalid names, chunk failures,
  sizing, attribute/ref forwarding and accessibility in actual supported environments.
- Run browser checks in Chromium, Firefox and WebKit. Report unsupported combinations honestly.

## Motion contract to implement

Static by default. Whole-icon presets and icon-specific internal motion are separate.
Prefer CSS; use JavaScript only where behavior genuinely needs it. Triggers include hover,
focus, activation, state changes and continuous status. Respect reduced motion while preserving
meaningful status. Do not conflate `state` metadata with a guaranteed morph transition.

Candidate pilot families: bell attention, transfer-arrow movement, a working loader, and
play/pause or lock/unlock transitions after reviewing geometry. No arbitrary cross-icon morphing.
Ship individually importable presets; static-only consumers should receive no motion code/CSS.
The manifest's animation arrays remain empty until those implementations and tests exist.

## Website and migration

Extend the current website, rather than rebuilding a separate platform. Use actual icons to
show customization in a toolbar, table and navigation. Search must combine exact names,
synonyms, descriptions and tags; variants should have recommended defaults.

The playground must show static/motion/reduced-motion behavior and export code that reproduces
the current selection. Provide complete framework snippets, SVG export and shareable presets.

Migration mappings are not tags or aliases. Record the upstream package/icon, Open Icon target,
semantic equivalence (`equivalent`, `approximate`, `missing`) and caveats. Start with static
Lucide imports and dry-run reports. Require review for approximate mappings, unsupported props
and dynamic names. Never silently substitute a vaguely related icon or delete working code.

## Status and immediate next task

Implemented locally: B1's 50-entry manifest, strict metadata/source checks, name/alias lookup,
ranked metadata search and tests. Existing rendering packages, site and API still use the old
generation path. B1 does not claim the whole 2.0 architecture is implemented.

Next: implement parsed SVG/style transformation and fix clock defaults, then generate the
first per-icon package outputs from this manifest with isolated metadata. Do not expand the
catalog until the slice proves rendering, bundle isolation and consumer integration.

## Handoff

- Branch: `2.0`, based on development commit `15c3f7a9435d40e7501e008a813fda31215d348e`.
- Remote branch created; implementation edits are local and uncommitted.
- Shared task-board checkout could not authenticate. No shared board was changed or claimed.
- Nothing published to npm and no website deployed.

## Verification of the first batch

- `npm run check:catalog`: passed, all 50 source files resolved.
- `npm run test:catalog`: 33 tests passed.
- `npm test`: full existing suite plus catalog checks passed in a disposable checkout copy.
- `npm run typecheck`: passed in that copy after the test suite.
- `npm run check:catalog:release`: failed as intended with 50 pending visual approvals.
- `git diff --check`: passed for tracked edits.
- Local runtime: Node 24.19.0. CI is configured for Node 22/24 catalog checks and Node 24
  regression checks, but the new workflow has not run remotely because these edits are uncommitted.
- Browser visual checks, new package-generation integration, migration and animation work remain
  pending. Passing existing tests does not certify those future capabilities.
