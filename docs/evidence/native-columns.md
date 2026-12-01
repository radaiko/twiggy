# Native columns — evidence

Recorded 2026-12-01, before the `0.3.0` release.

## What was run

- `pnpm check` — TypeScript, both WXT builds and the full Vitest suite: 30 files, 478 tests.
- `openspec validate --all --strict --no-interactive` — 11 items, 0 failures.
- The rendered outline was dumped from the captured `vscode-all-first.html`: one section
  heading, one `.twiggy-list` holding an `aria-hidden` `.twiggy-head` and the tree, folder rows
  with only the name column, branch rows with updated / checks / behind-ahead / pull request in
  their own columns.
- `tests/ui-tree.test.ts` asserts the header labels, that the header is outside `role="tree"`
  and has no tab stops, and that the header sits directly above its own tree.
- `tests/styles.test.ts` asserts the 44 × 44 kebab button, the container-query layout, the
  shared track list, and that the header is hidden by default.
- `tests/ui-mount.test.ts` renders the real fixture and checks the default branch carries its
  Default badge in the Behind / Ahead column.

## What was not run

- **No browser pass.** This environment has no usable Chromium (missing system libraries), so
  there are no screenshots at 1280 / 900 / 640px, in light or dark, and the container query has
  not been seen resolving in a real layout. The acceptance contract in
  `docs/design/tree-view.md` asks for those screenshots; they are still owed.
- **No GitHub Enterprise host.** The layout is driven by host tokens and a container query, but
  it has not been checked against a GHE theme.

The layout claims above are therefore covered by markup and CSS assertions, not by eyes on the
rendered page.
