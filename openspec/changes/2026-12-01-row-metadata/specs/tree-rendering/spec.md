# Spec Delta

## ADDED Requirements

### Requirement: REQ-TR-14 A branch row keeps GitHub's row metadata
A branch row SHALL keep the metadata GitHub's own table shows beside the name: the updated
date, the check-status count and the pull-request link when the native row has them. Each part
SHALL carry the native label it came from, and the row's accessible name SHALL include the
date and the check status.

#### Scenario: All three parts
- **WHEN** the native row has a date, a check badge and a pull request
- **THEN** the tree row shows all three, the check badge keeps "Status checks: …" as its label,
  and the pull-request link keeps its native label

#### Scenario: Nothing to show
- **WHEN** the native row has no date, check badge or pull request
- **THEN** the tree row renders no metadata block

#### Scenario: Accessible name
- **WHEN** a tree row with metadata is read by assistive technology
- **THEN** its name includes the full branch name, the date and the check status
