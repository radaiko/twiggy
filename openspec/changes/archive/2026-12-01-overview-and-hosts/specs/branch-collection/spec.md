# Spec Delta

## ADDED Requirements

### Requirement: REQ-BC-17 A preview is read once and never complete
On the branches overview Twiggy SHALL read the rows GitHub renders once, without a
collector, without advancing anything and without restoring an address. The outcome SHALL
be `partial` with reason `preview`, the rows SHALL carry their native section titles, and
the panel SHALL say that GitHub previews only part of the list and offer **Open all
branches**. A preview SHALL never satisfy a completion proof, and toggling the switch off
SHALL return the native page exactly.

#### Scenario: One read, no steps
- **WHEN** the switch is turned on at `/branches`
- **THEN** the rows come from one `readRows` call, no Next control is activated, and the
  address is unchanged

#### Scenario: Reason and action
- **WHEN** the preview panel is displayed
- **THEN** its reason is `preview`, its title is the preview title with the row count, and
  its first action is **Open all branches**

#### Scenario: Back to native
- **WHEN** the switch is turned off on the overview
- **THEN** no Twiggy element remains and the native document is as GitHub rendered it
