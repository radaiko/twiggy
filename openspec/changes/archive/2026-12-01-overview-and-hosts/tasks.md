# Tasks

Every done bar ends with `pnpm check` exiting 0. A task changes only the files it lists.

## 1. Overview preview tree

- [x] 1.1 Read the overview once and mark it preview
  - tier: normal
  - files: `src/ui/mount.ts`, `src/lib/copy.ts`, `src/lib/collector.ts`
  - deps: none
  - reqs: REQ-TS-5, REQ-BC-17
  - done:
    - With the switch on at `/branches`, `readRows` runs once, no collector starts, no Next
      is activated and the address is unchanged; the outcome is `partial` with reason
      `preview` and the rows keep their native section titles.
    - `pnpm check` exits 0.

- [x] 1.2 Preview panel and action
  - tier: normal
  - files: `src/ui/status.ts`, `src/ui/mount.ts`, `src/lib/copy.ts`, `src/ui/toolbar.ts`
  - deps: 1.1
  - reqs: REQ-TS-5, REQ-BC-17
  - done:
    - The preview panel has its own title and reason text, **Open all branches** as its
      first action and **Show GitHub list** as its second; the action navigates to
      `/branches/all` with the current query.
    - The completion announcement is not used for a preview.
    - `pnpm check` exits 0.

## 2. Host access

- [x] 2.1 Accept ports and single-label hosts
  - tier: trivial
  - files: `src/lib/hosts.ts`, `tests/hosts.test.ts`
  - deps: none
  - reqs: REQ-HA-2
  - done:
    - `ghe.example.com:8443` and `localhost` normalise to `https://<host>/*`; `http`,
      wildcards, credentials and `github.com` still fail with their typed reason.
    - `pnpm check` exits 0.

- [x] 2.2 Host settings library
  - tier: normal
  - files: `src/lib/host-settings.ts`, `src/lib/host-registry.ts`, `tests/host-settings.test.ts`, `tests/host-registry.test.ts`
  - deps: 2.1
  - reqs: REQ-HA-3, REQ-HA-4, REQ-HA-5
  - done:
    - `listHosts` reports granted host patterns, those registered, and whether `https://*/*`
      is granted; `addHost` requests exactly one pattern and reconciles; `removeHost`
      removes the permission and reconciles; a refused request is reported, not thrown.
    - `pnpm check` exits 0.

- [x] 2.3 Options page
  - tier: normal
  - files: `src/entrypoints/options/index.html`, `src/entrypoints/options/main.ts`, `src/entrypoints/options/style.css`, `tests/manifest.test.ts`
  - deps: 2.2
  - reqs: REQ-HA-5, REQ-EB-6
  - done:
    - The page lists hosts with their registration state, adds and removes them, names a
      broad grant and offers to remove it, and reloads only tabs on granted hosts.
    - Both built manifests declare the options page and its files exist.
    - `pnpm check` exits 0.

## 3. Verification and release

- [x] 3.1 Tests and evidence
  - tier: normal
  - files: `tests/ui-mount.test.ts`, `tests/ui-status.test.ts`, `tests/copy.test.ts`, `tests/host-registry.test.ts`, `docs/evidence/overview-and-hosts.md`
  - deps: 1.2, 2.3
  - reqs: REQ-TS-5, REQ-BC-17, REQ-HA-2, REQ-HA-5
  - done:
    - The overview fixture is asserted as a preview tree, the panel strings are asserted,
      and the host rules are asserted; the evidence note records what was run and what
      still needs a real GHE host.
    - `pnpm check` exits 0.

- [x] 3.2 Version 0.2.0
  - tier: trivial
  - files: `package.json`
  - deps: 3.1
  - reqs: none
  - done:
    - `version` is `0.2.0`; `pnpm check` exits 0 and `pnpm zip` produces the three zips.
