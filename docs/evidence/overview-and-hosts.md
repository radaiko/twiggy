# Overview tree and Enterprise hosts — evidence

Recorded 2026-12-01, before the `0.2.0` release. This note states what was actually run
and what was not.

## What was run

- `pnpm check` — TypeScript, both WXT builds and the full Vitest suite: 30 files, 469
  tests, all passing.
- `openspec validate --all --strict --no-interactive` — 11 items, 0 failures.
- The overview behaviour is exercised against the captured `vscode-overview.html`
  fixture in `tests/ui-mount.test.ts`: the switch draws six rows in two sections, hides
  and inerts the native region, reports `tree-partial` with reason `preview`, offers
  **Open the full list** with `/microsoft/vscode/branches/all`, and returns the page to
  native when switched off.
- The options page is exercised against a fake browser API in
  `tests/options-page.test.ts`: empty state, add, declined request, refused `http` input,
  broad-access notice and removal, and reloading only tabs on granted hosts.
- Both built manifests are asserted to declare an options page whose HTML, script and
  stylesheet exist (`tests/manifest.test.ts`).

## What was not run

- No real GitHub Enterprise Server host was available, so the permission prompt,
  registration and injection on a GHE origin are unverified end to end. The pieces are
  covered only by fakes: `normalizeHost`, `reconcile`, `listHosts` and the page wiring.
- No installed-browser pass was made for this change. The previous installed-extension
  evidence in `docs/evidence/tree-view.md` covers `0.1.0` on github.com only.

Both gaps are release-blocking only in the sense that the GHE path has never been seen
working against a real host; the store listing should not claim otherwise until it has.
