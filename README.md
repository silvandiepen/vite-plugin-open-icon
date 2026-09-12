# open-icon-libs

Monorepo for open-icon SVG tooling.

## 2.0 beta development

The `2.0` branch is preparing a free, open-source icon system with curated metadata,
dependable styling, optional micro-animations, minimal per-icon imports and migration tools.
See the [beta roadmap](docs/2.0/PLAN.md) and [manifest contract](catalog/README.md).

The first implemented step is a 50-icon editorial manifest with validation and metadata
search tests. The existing packages, API and website **do not yet consume this manifest**.
No icon has received 2.0 visual approval and no 2.0 animation is advertised as implemented.

```bash
npm run check:catalog
npm run test:catalog
```

These checks need only Node.js 22 or newer, without installing dependencies. The explicit
`npm run check:catalog:release` check intentionally fails until visual approvals are recorded.
It is an editorial gate, not a substitute for the planned integration and visual tests.

## Packages

1. `open-icon`
   The main Open Icon package with catalog helpers, runtime icon lookup, and tree-shakable icon exports.

2. `open-icon-svg`
   Raw SVG asset package that exposes `./icons/*` for direct imports.

3. `open-icon-transform`
   A framework-agnostic transformation engine that converts raw SVG content using the open-icon pipeline.

4. `vite-plugin-open-icon`
   A Vite plugin wrapper that applies `open-icon-transform` at import time for `*.svg` modules.

## Pick The Right Package

- `open-icon`: choose this when you want the main icon package with catalog helpers and SVG access.
- `open-icon-svg`: choose this when you only need raw packaged SVG files.
- `open-icon-transform`: choose this when you need direct programmatic SVG transformation outside Vite.
- `vite-plugin-open-icon`: choose this when your app uses Vite and you want transform-at-import behavior.

Most projects combine packages:

- `open-icon` + `vite-plugin-open-icon` for app-facing icon selection plus Vite transforms.
- `open-icon-svg` + `vite-plugin-open-icon` for direct file imports that still want transform-at-import behavior.
- `vite-plugin-open-icon` alone if you only need transform behavior on local SVG imports.

## Monorepo Layout

```text
packages/
  open-icon-transform/
    src/
    test/
  open-icon/
    src/
    test/
  open-icon-svg/
    icons/
    test/
  vite-plugin-open-icon/
    src/
    test/
```

## Why Split It This Way

- You can use transforms independently in scripts, CLIs, Node services, or other bundlers.
- The main app-facing API lives in `open-icon`.
- Raw SVG source data stays isolated in `open-icon-svg`.
- The Vite plugin stays minimal and focused on Vite lifecycle integration.

## Workspace Scripts

From repo root:

```bash
npm install
npm run build
npm run test
npm run typecheck
npm run clean
```

## Test Coverage Strategy

- `open-icon-transform` tests validate all transformation steps and combinations.
- `open-icon` tests validate catalog generation, alias resolution, runtime SVG lookup, and named icon exports.
- `open-icon-svg` tests validate raw asset packaging.
- `vite-plugin-open-icon` tests validate loader behavior and transformer integration.

## Publishing

Publishing is automated via `.github/workflows/publish.yml`.

On every push to `master`, the workflow will:

1. bump all package versions (patch)
2. publish `open-icon`
3. publish `vue-open-icon`
4. publish `react-open-icon`
5. publish `wc-open-icon`
6. publish `ng-open-icon`
7. publish `open-icon-transform`
8. publish `open-icon-svg`
9. publish `vite-plugin-open-icon`
10. verify every published version is visible on npm before committing
11. commit the version bump back to `master` with `[skip ci]`

Manual `workflow_dispatch` runs also support a `dry_run` input that builds, tests, writes a GitHub Actions job summary with the exact package versions, bumps versions in the workflow workspace, and validates each package with `npm pack --dry-run` without publishing or pushing a release commit.

Trusted publishing setup required in npm (once per package):

1. Open each package in npm: `open-icon`, `vue-open-icon`, `react-open-icon`, `wc-open-icon`, `ng-open-icon`, `open-icon-transform`, `open-icon-svg`, and `vite-plugin-open-icon`
2. Add a Trusted Publisher for GitHub Actions
3. Set owner/repo to `silvandiepen/open-icon-libs`
4. Set workflow filename to `publish.yml`
5. Set environment to `github-actions` (or update the workflow job environment to match your protected environment)

No `NPM_TOKEN` secret is required with this flow.

Workflow runtime requirement for npm trusted publishing: Node `>=22.14.0` and npm `>=11.5.1`.

Manual fallback:

```bash
npm --workspace open-icon publish
npm --workspace vue-open-icon publish
npm --workspace react-open-icon publish
npm --workspace wc-open-icon publish
npm --workspace ng-open-icon publish
npm --workspace open-icon-transform publish
npm --workspace open-icon-svg publish
npm --workspace vite-plugin-open-icon publish
```

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) for development, testing, and release guidelines.
