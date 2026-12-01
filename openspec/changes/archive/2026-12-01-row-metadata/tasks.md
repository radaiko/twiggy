# Tasks

Every done bar ends with `pnpm check` exiting 0. A task changes only the files it lists.

- [x] 1. Read and render the row metadata
  - tier: normal
  - files: `src/lib/native-reader.ts`, `src/ui/tree.ts`, `src/ui/mount.ts`, `src/ui/styles.css`, `tests/native-reader-rows.test.ts`, `tests/ui-tree.test.ts`, `tests/ui-mount.test.ts`
  - deps: none
  - reqs: REQ-TR-14
  - done:
    - `readRows` returns `updated`, `checks` and `pullRequest` for a row that has them, read by
      element rather than column position.
    - A rendered branch row shows the date, the check count with its native label and the
      pull-request link; a row without them renders no metadata block.
    - `pnpm check` exits 0.
