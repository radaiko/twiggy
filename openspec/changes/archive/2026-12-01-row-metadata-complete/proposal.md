# Proposal

## Why

`REQ-TR-14` kept the updated date, the check count and the pull-request link, but GitHub's
branches table shows more per row: who updated the branch, the behind/ahead counts, and the
state behind the check and pull-request icons. The tree still dropped those, so switching to it
lost data the native row had.

## What Changes

- The native row reader captures the author of the update, the behind/ahead counts with
  GitHub's own sentence, and the state of the check badge and the pull-request link.
- A branch row renders them in the same compact metadata block: author, date, a state dot with
  the check count, `↑ahead ↓behind`, and the pull request in its state colour.
- The behind/ahead counts always carry GitHub's sentence as their accessible name, never bare
  numbers, and the row's accessible name gains all of it.

## Capabilities

- `tree-rendering`: a branch row keeps every column GitHub shows.

## Impact

`src/lib/native-reader.ts`, `src/lib/copy.ts`, `src/ui/tree.ts`, `src/ui/styles.css`, tests and
the delta in this change. No new permission, network call or stored data.
