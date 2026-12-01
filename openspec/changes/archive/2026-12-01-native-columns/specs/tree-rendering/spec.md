# Spec Delta

## ADDED Requirements

### Requirement: REQ-TR-16 The tree shows GitHub's table columns
In a results pane at least 900px wide, a branch row SHALL place its updated author and date,
check status, behind/ahead (or the Default badge) and pull request in fixed columns under one
decorative header row per section. The header SHALL be `aria-hidden`, SHALL sit outside the tree
and SHALL never be a tab stop. Indentation SHALL apply to the branch-name column only. Below
900px the header SHALL be hidden and the same parts SHALL follow the name inline.

#### Scenario: Wide pane
- **WHEN** the results pane is at least 900px wide
- **THEN** one header row labels the columns and every branch row places its parts in the same
  tracks, so values line up down the list

#### Scenario: Depth never moves the columns
- **WHEN** a branch sits several levels deep
- **THEN** only its name is indented and its metadata stays aligned with the header

#### Scenario: Narrow pane
- **WHEN** the results pane is narrower than 900px
- **THEN** no header is shown and the same parts appear inline after the name

#### Scenario: The header is decorative
- **WHEN** assistive technology reads the tree
- **THEN** the header is not announced and is not a second list or a tab stop

#### Scenario: The default branch
- **WHEN** a row is the default branch
- **THEN** its Default badge sits in the Behind / Ahead column, as GitHub places it, and
  Protected stays beside the name

### Requirement: REQ-TR-17 The list wears GitHub's surfaces
The tree SHALL present as GitHub's own table: each native section heading SHALL be prose above
its list, one bordered list SHALL hold the header and the rows, and no tinted bar SHALL sit
inside the list. A branch's check state and pull-request state SHALL be distinguishable without
colour, by icon shape and text. Every row control SHALL have a 44 × 44 target.

#### Scenario: Section heading
- **WHEN** the native page has named sections
- **THEN** each heading appears above its own bordered list, not as a row inside it

#### Scenario: State without colour
- **WHEN** the check status is pending, success or failure, or the pull request is open, draft,
  merged or closed
- **THEN** the tree shows the matching Octicon shape as well as the text and the native label

#### Scenario: Targets
- **WHEN** a row is rendered
- **THEN** its disclosure and its actions button are each at least 44 × 44
