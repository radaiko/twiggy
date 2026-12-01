# Native alignment — design brief

Status: adopted. Evaluated by GPT-6.2 Sol; see the verdict at the end.

## Problem

Twiggy's tree replaces GitHub's branches table, so the two are compared directly. Today the
tree reads as a different product: its rows have no column labels, its metadata is an inline
run of text after the name, its section headings are muted bars inside the list, and its
toolbar is a bordered grey band. GitHub's own table has a header row
(**Branch · Updated · Check status · Behind Ahead · Pull request**), aligned columns, 12px
muted headers, and a plain list surface.

Goal: the tree should read as GitHub's branches table that happens to be grouped into folders.

## Direction

Keep the tree's signatures — indentation, disclosure, folder suffix with its count, separate
levels, never a compacted `a/b/c` row. Everything else follows the host's own table anatomy
and Primer tokens. No new surface, no shadow, no second accent, no colour of its own.

## What changes

1. **Column header row.** Above each section's tree, one row of labels in GitHub's own words:
   Branch, Updated, Check status, Behind Ahead, Pull request. 12px, weight 600, muted ink,
   bottom border, same inline padding as a row. It is a visual label, not a table header: the
   tree keeps `role="tree"`, and the header is `aria-hidden` so nothing is read twice.
2. **Rows become a grid.** Five content tracks plus the fixed 44px actions cell:
   name `minmax(160px, 1fr)`, updated, check status, behind/ahead, pull request. Metadata sits
   in its own track, so values line up the way GitHub's columns do. Folders occupy the name
   track only, and their row ends there.
3. **Row rhythm.** 40px minimum row height with the current 44px only when a badge needs it;
   row controls stay 32px square. GitHub's own branch rows are 40px with 28–32px controls, and
   the taller rhythm is the main reason the tree feels heavy.
4. **Native labels, not coloured text.** Check status and pull request get GitHub's Label
   anatomy (1px border, 2em radius, 12px) with the state carried by the native Octicon we
   already inline: dot/check/x for pending/success/failure, the pull-request icon for
   open/draft/merged/closed. Colour stays on the icon, not on the text, exactly as GitHub
   does it.
5. **Section headings leave the box.** GitHub's headings sit above its tables as 16px/600
   prose with the count beside them, not as a tinted bar inside a bordered list. Do that; the
   bordered list starts under the heading and holds only rows.
6. **Toolbar loses its chrome.** Same content (switch, scope, Expand all, Collapse all), but on
   the page surface with no border or tinted background, aligned to the table's inline edge —
   a table toolbar, not a card.

## Breakpoints

- ≥1024px: header row and grid tracks as above.
- 900px: same, with narrower meta tracks; names keep their 160px minimum.
- ≤900px: the header row is hidden and each row's metadata returns to one inline group after
  the name (the current layout), because five tracks stop fitting. Nothing may widen the page;
  the tree still scrolls horizontally for deep indentation.

## Constraints that do not change

- Bounded by `twiggy.indent: 20px`, `twiggy.iconSize: 16px`, host mono for names, no remote
  fonts, no stored data, no new permission.
- Keyboard: one roving tab stop, Tab to the active row's link and actions button, type-ahead,
  Shift+F10 opens the menu. A header row must never become a tab stop or a second list.
- Accessibility: the tree's labels and counts stay authoritative; the header is decorative.
- Partial and preview states keep their strips and lower-bound counts.
- 500+ branch scopes: the header is one extra row per section, not per branch.

## Open questions for the evaluation

1. Does the header row earn its complexity on a tree, given folders have no columns, or does it
   create false alignment expectations?
2. 40px rows against the current 44px target: a real gain in native feel, or a hit to the
   comfortable target the contract asks for?
3. Should the default branch's `Default` badge move into the Behind Ahead track, where GitHub
   puts it, or stay beside the name?
4. Does moving metadata into aligned tracks hurt scannability of long branch names at 900px?

## Evaluated: GPT-6.2 Sol

This brief was reviewed by an outside model before implementation, on the repository files
above. Requested model: GLM 5.3 FlashX. It has no live endpoint on OpenRouter (the catalogue
entry exists with zero providers), so the review ran on **GPT-6.2 Sol** instead.

Verdict: **partially adopt**. Ship the aligned columns, the decorative header, the plain
toolbar and the headings above the list. Drop the 40px row.

Adopted:

- One header row per section, `aria-hidden`, outside `role="tree"`, inside the same horizontal
  scroll surface as the rows, sharing one set of tracks with them.
- Indentation moves into the branch-name cell. Padding the whole row would shift the metadata
  away from its header at every level.
- 44px rows and 44px targets stay. The kebab's *actual button* grows to 44px to match its cell.
- The Default badge moves into the Behind/Ahead column, where GitHub puts it; Protected stays
  beside the name.
- Compact mode (results pane under 900px) keeps the inline group and hides the header. The
  breakpoint measures the results pane, not the viewport, because hosts differ.
- Behind is rendered before ahead, matching GitHub's header and chart order.
- Check and pull-request states get GitHub's own Octicons, so a state is legible without its
  colour; the pull request becomes a Label pill.
- Headings become 16px/600 prose above a bordered list; the toolbar loses its border, tint and
  radius.

Dropped:

- 40px rows and 32px controls. They break `twiggy.rowHeight`/`twiggy.target`, three hard style
  assertions, and would fight the pills, which need the taller row anyway.

Noted for later, not in this change: the pull request link is reachable as a tab stop on the
active row (`retabIn` enables every anchor in that row); that is now the documented behaviour.
