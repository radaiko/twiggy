# Proposal

## Why

Installed-extension testing after `0.1.0` found two gaps between what the store listing
promises and what the extension does:

- `/branches` — the page GitHub lands users on — does nothing at all. Twiggy only works
  on `/branches/all`, which the user has to find through a "View more branches" link.
  The overview layout is already recognised; `mount.ts` deliberately refuses it
  (`REQ-TS-5`), so this is a product decision that no longer matches use.
- GitHub Enterprise Server is unreachable from the product. The registry, the optional
  host permission and `normalizeHost` all exist, but nothing in the extension ever asks
  for a host: there is no options page and no `permissions.request` call. A GHE user can
  only get the content script by granting "all sites" in the browser's own settings,
  which is both broader than the promise and not discoverable.

## What Changes

- **The overview gets a tree.** `/branches` draws a tree of the rows GitHub previews,
  labelled as a preview with lower-bound counts, never as a complete scope. The panel
  offers **Open all branches** for the complete tree at `/branches/all`, which stays the
  only place a complete tree can be proved.
- **The extension asks for a GHE host itself.** A new options page lists granted hosts,
  adds one with `permissions.request` on a click, removes one, and reports whether the
  content script is actually registered. After a grant it reloads the matching open tabs,
  because a content script is only injected on navigation.
- **Host input accepts real installs.** A port is accepted and dropped from the pattern
  (match patterns carry no port), and a single-label hostname is accepted. `port` and
  `no-dot` stop being rejection reasons.
- **Broad access is not used.** A granted `https://*/*` is still never registered; the
  options page now says so and offers to remove it.

## Capabilities

- `tree-states`: the overview preview tree replaces "the overview stays native".
- `branch-collection`: a preview is read once, has no pager, and is never complete.
- `host-access`: host input rules, the options page, and registration reporting.
- `extension-build`: the options page ships in both builds.

## Impact

`src/lib/{hosts,host-registry,copy,collector}.ts`, a new `src/lib/host-settings.ts`,
`src/ui/{mount,status,toolbar}.ts`, a new `src/entrypoints/options/` page, tests, and the
spec deltas in this change. No new permission, dependency, network call or stored data:
the options page is an extension page, and the only new browser calls are
`permissions.request`, `permissions.remove` and `tabs.reload` on hosts the user granted.
Version becomes `0.2.0`.
