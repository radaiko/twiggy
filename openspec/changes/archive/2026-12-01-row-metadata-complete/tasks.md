# Tasks

Every done bar ends with `pnpm check` exiting 0. A task changes only the files it lists.

- [x] 1. Read and render the remaining columns
  - tier: normal
  - files: `src/lib/native-reader.ts`, `src/lib/copy.ts`, `src/ui/tree.ts`, `src/ui/styles.css`, `tests/native-reader-rows.test.ts`, `tests/ui-tree.test.ts`, `tests/ui-mount.test.ts`
  - deps: none
  - reqs: REQ-TR-15
  - done:
    - `readRows` returns the author, the behind/ahead counts and both states, read by element
      rather than column position, so the default branch's merge-queue cell is not a chart.
    - A rendered branch row shows them beside the date and the pull request; a row without them
      renders no metadata block.
    - `pnpm check` exits 0.
