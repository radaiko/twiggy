# Spec Delta

## ADDED Requirements

### Requirement: REQ-TB-9 The toolbar sits on the page surface
TreeToolbar SHALL keep its content and its place after the native search and filters, and SHALL
have no border, no tinted background and no shadow of its own, so it reads as GitHub's table
toolbar rather than a card.

#### Scenario: No card chrome
- **WHEN** the toolbar is rendered
- **THEN** it has no border, background tint or shadow, and the bordered surface belongs to the
  list below it
