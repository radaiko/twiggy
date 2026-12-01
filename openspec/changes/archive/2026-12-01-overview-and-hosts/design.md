# Design

## Decision 1 — The overview is a preview tree, not a collection

`/branches` renders two or three titled tables with a handful of rows each and a per
section "View more branches" link. It has no pager, so there is nothing to page through
and nothing that can prove the whole view.

Twiggy renders the tree it can: the rows that are on the page, grouped by GitHub's own
section titles. The outcome is `partial` with the new reason `preview`, which keeps
`viewOf` at `tree-partial` and therefore keeps the existing partial panel, the
lower-bound count and the "never complete" guarantee. No new view state is introduced.

The panel's first action for `preview` is **Open all branches**, which navigates to
`/branches/all` with the current query. The native "View more branches" links are inside
the region the tree hides, so this action is what keeps them reachable. The switch on
`/branches/all` is still off: nothing is auto-enabled across a navigation, and no state
is stored anywhere.

## Decision 2 — Host access is requested by the extension, on a click

`permissions.request` requires a user gesture, so it cannot live in the background. The
options page is the only surface with a gesture and a natural place to explain what the
permission is for.

`src/lib/host-settings.ts` holds the logic (pure, testable); `src/entrypoints/options/`
is a thin DOM layer. Add and remove call `permissions.request` / `permissions.remove`,
then reuse `reconcile` so registration stays derived from the granted set, exactly as
before.

## Decision 3 — Registration is reported, not assumed

A grant that fails to register is the failure mode that produced the "all sites" workaround,
so the options page reads `scripting.getRegisteredContentScripts()` back and shows, per
host, whether the content script is registered. A failed reconcile is shown with its
message instead of being logged.

## Decision 4 — Ports and single-label hosts are accepted

Match patterns carry no port, so `https://ghe.example.com:8443` normalises to
`https://ghe.example.com/*`, which matches every port on that host. Refusing the input
was an implementation detail leaking into the product. Single-label hosts (`https://github/`)
are legal patterns and are accepted for the same reason. `http` stays rejected: the
extension never acts on a plaintext origin. Wildcards, credentials in the URL and
`github.com` itself stay rejected.

## Decision 5 — Broad access stays unused

`https://*/*` is never registered, because that would put the content script on every
site and contradict the listing's "nothing leaves the tab" promise. When the browser
reports it, the options page names it and offers to remove it; it does not silently
pretend the hosts are covered.

## Decision 6 — Tabs are reloaded, not injected

A content script is injected on navigation, so a newly granted host does nothing until
the page reloads. The options page reloads the open tabs whose URL matches a granted
host, using `tabs.query` and `tabs.reload`; no new permission is needed for hosts the
user already granted.
