# Proposal

## Why

The tree kept GitHub's row metadata but rendered it as one inline run of text after the branch
name, inside a tinted list with a card-like toolbar and section headings that looked like table
rows. Users comparing it with the native branches table said it still does not look native: the
data is there but unreadable as columns, and the surrounding surfaces are Twiggy's, not GitHub's.

## What Changes

- In a results pane at least 900px wide, a decorative header row per section labels Branch,
  Updated, Check status, Behind / Ahead and Pull request, and every row places its parts in
  the same fixed tracks.
- Indentation moves into the branch-name cell, so metadata never shifts with depth.
- The Default badge moves into the Behind / Ahead column, where GitHub puts it; Protected stays
  beside the name.
- Behind is rendered before ahead, matching GitHub's own header and chart order.
- Check and pull-request states carry GitHub's Octicons, and the pull request becomes a Label
  pill, so a state is legible without its colour.
- Section headings become prose above a bordered list; the toolbar loses its border, tint and
  radius.
- Row height stays 44px; the kebab button grows to a real 44 × 44 target inside its cell.

## Capabilities

- `tree-rendering`: the tree wears GitHub's table columns and surfaces.
- `tree-toolbar`: the toolbar sits on the page surface.

## Impact

`src/ui/tree.ts`, `src/ui/styles.css`, `src/lib/copy.ts`, tests, `docs/design/` (contract,
design system and the alignment brief). No new permission, network call or stored data.
