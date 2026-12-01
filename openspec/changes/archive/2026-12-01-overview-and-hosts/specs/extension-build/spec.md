# Spec Delta

## ADDED Requirements

### Requirement: REQ-EB-6 The options page ships in both builds
Both built manifests SHALL declare an options page whose HTML file exists in the build
output, and that page SHALL load a script file that exists. A build test SHALL read the
generated manifests, so a build without the options page fails `pnpm check`.

#### Scenario: Chromium build
- **WHEN** `.output/chrome-mv3/manifest.json` is read
- **THEN** its options page exists and its script file exists

#### Scenario: Firefox build
- **WHEN** `.output/firefox-mv3/manifest.json` is read
- **THEN** its options page exists and its script file exists
