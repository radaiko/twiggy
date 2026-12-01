# host-access Specification

## Purpose
Defines which sites Twiggy may act on: github.com from install, and each GitHub Enterprise Server host only after the user grants that one host.

## Requirements

### Requirement: REQ-HA-1 github.com needs no grant
The extension SHALL inject its content script on `https://github.com/*` from install, using a static manifest match.

#### Scenario: Static match
- **WHEN** both built manifests are read
- **THEN** exactly one content script has `matches` `["https://github.com/*"]` and a `js` file that exists in the build output

### Requirement: REQ-HA-2 A GHE host is accepted only as a plain https host
`normalizeHost(input)` SHALL turn a user-typed host into the match pattern
`https://<hostname>/*`, lower-cased with path, query, credentials and whitespace dropped,
and a port SHALL be accepted and dropped from the pattern. A single-label hostname SHALL
be accepted. It SHALL reject anything else with a typed reason: `empty`, `wildcard`,
`insecure`, `builtin` (github.com, www.github.com) or `invalid`.

#### Scenario: Accepted inputs
- **WHEN** `normalizeHost` runs on `ghe.example.com`, `  https://ghe.example.com  `,
  `https://GHE.Example.com/a/b?x=1`, `ghe.example.com:8443` and `localhost`
- **THEN** each returns `https://<hostname>/*` with no port and no path

#### Scenario: Rejected inputs
- **WHEN** `normalizeHost` runs on `""`, `*`, `*.example.com`, `http://ghe.example.com`,
  `https://user:pass@ghe.example.com`, `github.com`, `https://www.github.com/x` and
  `not a host`
- **THEN** each returns an error whose `reason` is `empty`, `wildcard`, `insecure`,
  `builtin` or `invalid`, matching the case

### Requirement: REQ-HA-3 Registration follows the browser's granted origins
The background SHALL keep one dynamic content-script registration, with id `twiggy:<pattern>` and the built content-script file, for every origin the browser reports as granted other than github.com. It SHALL reconcile on install, on browser startup and on every permission change, so that registrations equal the granted set.

#### Scenario: A grant adds a registration
- **WHEN** the fake browser reports `https://ghe.example.com/*` as newly granted
- **THEN** `scripting.registerContentScripts` is called once with id `twiggy:https://ghe.example.com/*`, that pattern in `matches` and the content-script file

#### Scenario: A revoke removes it
- **WHEN** the fake browser reports that origin as removed
- **THEN** `scripting.unregisterContentScripts` is called with that id and no registration remains for it

#### Scenario: Startup reconciles drift
- **WHEN** the worker starts with granted origins `A` and `B` and an existing registration for `C`
- **THEN** `A` and `B` are registered and `C` is unregistered

#### Scenario: Reconcile is idempotent
- **WHEN** reconcile runs twice with the same granted set
- **THEN** the second run makes no register or unregister call

### Requirement: REQ-HA-4 The extension never asks for or registers broader access than a host
The extension SHALL NOT register a content script for `https://*/*`, `<all_urls>` or any
wildcard host. Only patterns `normalizeHost` produces are registered; any other granted
origin is ignored. `permissions.request` SHALL be called only from a user gesture on an
extension page, and only for one normalised host pattern at a time.

#### Scenario: Broad origin is ignored
- **WHEN** the fake browser reports `https://*/*` and `*://*.example.com/*` as granted
- **THEN** no registration is created for either

#### Scenario: One host at a time
- **WHEN** the options page adds a host
- **THEN** `permissions.request` receives exactly the one pattern `normalizeHost` produced

### Requirement: REQ-HA-5 An options page manages granted hosts
The extension SHALL ship an options page that lists every granted host pattern, adds a
host with `permissions.request` on a click and `reconcile` afterwards, removes a host with
`permissions.remove` and `reconcile`, and reports for each host whether the content script
is registered. It SHALL name a granted `https://*/*` as unused access and offer to remove
it. After a successful add it SHALL offer to reload the open tabs whose URL matches a
granted host, and SHALL never reload any other tab.

#### Scenario: Add a host
- **WHEN** the user enters `ghe.example.com` and activates add
- **THEN** the pattern is requested, registered, listed as registered, and the matching
  open tabs can be reloaded

#### Scenario: Declined request
- **WHEN** the browser refuses the permission request
- **THEN** the page reports that the host was not granted and lists no host for it

#### Scenario: Invalid input
- **WHEN** the user enters `http://ghe.example.com`
- **THEN** the page shows the `insecure` reason and asks the browser for nothing

#### Scenario: Remove a host
- **WHEN** the user removes a listed host
- **THEN** the permission is removed, the registration is removed, and the host disappears
  from the list

#### Scenario: Broad access is named
- **WHEN** `https://*/*` is granted
- **THEN** the page says it is unused and offers to remove it, and still registers nothing
  for it
