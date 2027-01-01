# ATLAS continuous verification — session-contamination guard: role isolation byte-verified both directions (2027-01-01)

Mission doctrine item: verify role isolation per census evidence. Measured through genuine rendered interfaces (probe-role-isolation.mjs + probe-owner-portal-content.mjs).

## Direction 1 — contractor → management surfaces: redirect-isolation PASS

contractor1 (no management roles) navigating to `/ancillary-revenue` and `/administration` is byte-verified redirected to `/portal` — the contractor's own surface. Enforcement mechanism is redirection-to-own-plane, not an error page. No management content renders in either attempt.

## Direction 2 — management → contractor portal: boundary-honest empty render PASS

Owner navigating to `/portal` receives a 375-char body consisting entirely of an explicit access boundary notice, byte-captured:

> "Secure contractor portal | Only records owned by the authenticated contractor are shown. Management profitability, other contractors, internal legal analysis, and privileged workflows are excluded. | Access boundary | Management session | You are signed in with a management account. Contractor-scoped data is not shown through this portal."

Zero leakage of every contractor-estate marker probed: ATLAS-CENSUS-CHARGE, Atlas self-elect service, Synthetic census telemetry, equipment ids, charge amounts, election uuids — all absent byte-verified.

## Doctrine significance

The boundary is rendered HONESTLY — the management user is told exactly what is happening and why, rather than being shown fake empty data or a confusing error. This is the positive exemplar of the census doctrine: isolation with truthful communication. Both directions enforce at the surface level, not merely at the action level.

## Estate state

Read-only measurement; no mutations.
