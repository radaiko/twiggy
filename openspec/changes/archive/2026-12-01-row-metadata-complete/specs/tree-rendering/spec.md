# Spec Delta

## ADDED Requirements

### Requirement: REQ-TR-15 A branch row keeps the remaining native columns
A branch row SHALL keep the rest of what GitHub's branches table shows beside the name: who
updated the branch, the behind/ahead counts, and the state of the check badge and of the
pull-request link. The behind/ahead counts SHALL always carry GitHub's own sentence, never bare
numbers, and the row's accessible name SHALL include the author, the counts and both states.

#### Scenario: Who updated it
- **WHEN** the native "Updated" cell names an author
- **THEN** the tree row shows that author beside the date, labelled "Updated by …"

#### Scenario: Behind and ahead
- **WHEN** the native row has a behind/ahead chart
- **THEN** the tree row shows both counts, with GitHub's "… ahead, … behind" sentence as the
  accessible name

#### Scenario: No chart on the default branch
- **WHEN** the native row's ahead cell is a label rather than a chart
- **THEN** the tree row shows no behind/ahead counts

#### Scenario: States
- **WHEN** the check badge says pending, success or failure, or the pull request is open, draft,
  merged or closed
- **THEN** the tree row conveys that state as well as the text, and keeps GitHub's label
