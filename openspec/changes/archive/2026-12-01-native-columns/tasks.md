# Tasks

Every done bar ends with `pnpm check` exiting 0. A task changes only the files it lists.

- [x] 1. Columns and header
  - tier: normal
  - files: `src/ui/tree.ts`, `src/ui/styles.css`, `src/lib/copy.ts`, `tests/ui-tree.test.ts`, `tests/styles.test.ts`, `tests/ui-mount.test.ts`
  - deps: none
  - reqs: REQ-TR-16
  - done:
    - A section renders one `aria-hidden` header row above its tree, inside the list box and
      outside `role="tree"`.
    - Wide panes place every row part in the shared tracks; the indent lives in the name cell.
    - Narrow panes hide the header and keep the inline group.
    - `pnpm check` exits 0.

- [x] 2. GitHub's surfaces and state icons
  - tier: normal
  - files: `src/ui/tree.ts`, `src/ui/styles.css`, `tests/styles.test.ts`
  - deps: 1
  - reqs: REQ-TR-17, REQ-TB-9
  - done:
    - Section headings sit above a bordered list; the toolbar has no border, tint or shadow.
    - Check and pull-request states use their own Octicon shapes; the kebab button is 44 × 44.
    - `pnpm check` exits 0.
