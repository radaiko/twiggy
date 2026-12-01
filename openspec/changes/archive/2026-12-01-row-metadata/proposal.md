# Proposal

## Why

GitHub's branches table shows more than the branch name: an **Updated** date, a check-status
count, and a pull-request link. The tree replaced those columns with the name, badges and the
actions button, so the tree lost information the native row had. That is a regression, not a
simplification.

## What Changes

- The native row reader captures the updated date (with its exact timestamp), the check-status
  text and label, and the pull-request link.
- A branch row in the tree renders them in one compact, muted block after the badges: the date,
  the check count with the native `aria-label`, and the pull-request link with its native label.
- The row's accessible name includes the date and the check status.

## Capabilities

- `tree-rendering`: a branch row keeps the native row metadata.

## Impact

`src/lib/native-reader.ts`, `src/ui/tree.ts`, `src/ui/mount.ts`, `src/ui/styles.css`, tests and
the delta in this change. No new permission, network call or stored data.
