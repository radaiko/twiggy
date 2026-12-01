# Spec Delta

## MODIFIED Requirements

### Requirement: REQ-TS-5 The branches overview stays native
On `/<owner>/<repo>/branches`, Twiggy SHALL treat the page as a branches route. With the
switch off it SHALL leave the native document unchanged. With the switch on it SHALL draw
a preview tree of the rows GitHub renders, grouped by GitHub's section titles, marked
with lower-bound counts and never presented as complete, and SHALL offer **Open the full
list** to `/branches/all` with the current query.

#### Scenario: Overview landing
- **WHEN** the overview page loads
- **THEN** the toolbar shows the switch off, no tree is drawn, and the native document is
  otherwise byte-identical

#### Scenario: Navigate to All
- **WHEN** the user navigates from the overview to `/branches/all`
- **THEN** the toolbar appears with the switch off

#### Scenario: Overview switch on
- **WHEN** the user turns the switch on
- **THEN** a tree of the previewed rows is drawn with the preview panel, and the native
  region is hidden exactly as on `/branches/all`

#### Scenario: Preview is never complete
- **WHEN** the preview tree is displayed
- **THEN** its state is `tree-partial` with reason `preview`, and the count reads as a
  lower bound, never as a complete collection

#### Scenario: Open the full list
- **WHEN** the user activates **Open the full list**
- **THEN** the tab navigates to `/branches/all` with the current query and the switch
  there is off
