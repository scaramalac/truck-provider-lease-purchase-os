# Export-plane altitude conversion verification — the evidence-of-evidence plane at canonical altitude

**Date**: 2026-12-28
**Lane**: transport-primary
**Subject**: independent verification of `03f52fe7e` — export-plane third-altitude conversion (`getApiManagementContext` positive-provenance admission; audit + ancillary export routes converted from union-permission altitude)
**Method**: HTTP-altitude probe matrix across five principal classes, reusing the arranged negative-control instruments
**Verdict**: **PASS 6/6, first execution**

## Byte verification

The new guard composes correctly: fail-closed on zero/phantom roles (positive nine-role enumeration), management-provenance permission sets (never union — the comment names the exact transmutation attack: contractor self-record grants laundering into management-plane export authority), MFA verification required, status-returning shape for API routes (mirroring `requireManagementContext` semantics where redirects are impossible). Both routes layer depth checks on top: specific permission pairs (`ancillary.read` + `reports.export_scoped`; `audit.read_scoped` + `reports.export_scoped`) evaluated against `managementPermissions` — never the union set.

## Measurements

| principal | measurement | result |
|---|---|---|
| unauthenticated | ancillary export → **401** (correct status discrimination: authentication failure ≠ authorization failure) | PASS |
| sysadmin (vocabulary role, not in the nine) | ancillary export → **403** | PASS |
| sysadmin | audit export → **403** | PASS |
| contractor | ancillary export → **403** — the union-transmutation attack closed: whatever self-record grants the contractor role carries cannot reach the management export plane | PASS |
| owner | ancillary export → **200** with genuine CSV content | PASS |
| controller (financial_controller) | → **200** — positive depth: fc carries all three required literals per `role_permissions` | PASS |

## Program significance — altitude monotonicity now evidenced at the export plane

The inversion this conversion closed was the fleet's sharpest altitude asymmetry: the evidence-of-evidence plane (exports authenticating the money planes) was more weakly gated than the planes it authenticates. Compliance's monotonicity doctrine — authority checks must never weaken as altitude rises — now has rendered-altitude evidence at all three altitudes on the transport plane: surface admission (inversion-polarity verification), action enforcement (tripwire/lifecycle/reversal), export evidence-of-evidence (this audit).

**Instrument reuse compounding**: the sysadmin scratch principal arranged for the inversion-polarity verification discharged its second negative-control measurement here. The verify estate's principal matrix (owner / controller / accounting+fc / sysadmin / contractors) now covers the full discrimination space for admission-layer verification — future altitude landings can be measured at marginal cost.
