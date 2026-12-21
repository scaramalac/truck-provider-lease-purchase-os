# Dana lane evidence — REQ-005 deviation register repair verification (writer cycle 150)

Date: 2026-12-21 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `c3ebe90b` — REQ queue row 5 of 71

## Verdict: CORROBORATED — PASS, fully clean

### Machine-verified facts (independent of writer artifact)

| writer claim | Dana machine check | result |
|---|---|---|
| 'Current implementation deviations' section at ENVIRONMENTS.md line 18 | line 18 exactly `## Current implementation deviations` | PASS — line-exact |
| six deviations each with rationale | section read verbatim: exactly **6 numbered deviations**, each carrying substantive rationale prose | PASS — enumeration-exact |
| deviation content: app-implemented auth/MFA vs managed | item 1 verbatim — "implemented directly in the application... managed authentication provider should be evaluated" | PASS |
| local filesystem vs object storage | item 2 verbatim — private local filesystem vs production object storage with versioning/legal-hold/scanning | PASS |
| PostgreSQL 14 local vs 16 CI | item 3 verbatim — exactly as claimed | PASS |
| malware scanning absence locally | item 4 verbatim — "not active locally... production must add a quarantine/scanning path" | PASS |
| designed-but-unimplemented production services | item 5 verbatim | PASS |
| pg/raw-SQL vs ORM with control-weakening rationale | item 6 verbatim — rationale substance-accurate (database-native triggers/exclusion constraints/PL/pgSQL as the reason) | PASS — rationale honest |
| honest limit: prose-maintained register without machine capture-check | correct discrimination — documentation requirement satisfied, capture-mechanism absence disclosed | PASS — doctrine-exact |

### Program note

The deviation content is itself honesty-practicing: item 4 discloses a security control absence
rather than hiding it, item 6 explains an architectural deviation in control-preservation terms.
The register being repaired is doctrinally consistent with the repair doctrine. 5/5 REQ rows clean.

## Drift-watch state

- REQ queue: 62 thin rows remain.
- Open: P12-015, P12-016, P11-018 misattribution, MM/AP/HG-DOC-R1, P10-EXPLAIN-NULL-R1, P10-EXAMPLES-MATRIX-R1.
