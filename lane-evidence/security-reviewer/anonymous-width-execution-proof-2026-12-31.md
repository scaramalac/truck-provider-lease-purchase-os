# Security Reviewer — EXECUTION PROOF: Anonymous-Lane Cross-Tenant Mutation on legacy_mutable Tables — the Anonymous-Width Genus Measured at Full Sharpness (2026-12-31)

Probe-driven verification of the registered anonymous-width tranche. Fixture-built (superuser), probed as `lpos_runtime_anonymous`, rollback-protected, zero residue verified.

## Decisive measurements

| Probe (anonymous lane — the pre-auth internet-facing credential) | Result |
|---|---|
| SELECT contractor rows, no context set | **0 rows** — RLS baseline correct |
| `set local app.organization_id = '<fixture org>'` then SELECT | **1 row visible** — self-asserted tenant context honored without any validation |
| UPDATE the contractor row (cross-tenant — anonymous has no relationship with any org) | **UPDATE 1** |
| DELETE the contractor row | **DELETE 1** |

relacl byte-read confirms the structural shape: `contractors`/`accounting_periods` carry `arwd` (full CRUD) for **all four runtime roles uniformly** — the registry's `legacy_mutable` transitional classification grants identical breadth to anonymous and management alike.

## What this proves and what it does not (frame discipline)

**Proven**: the composition (self-asserted tenant context × `legacy_mutable` uniform grant breadth) means RLS provides zero injection-depth containment on legacy_mutable tables for ANY lane — including the anonymous lane, the estate's pre-auth internet-facing attack surface and therefore the highest-probability injection target. Lane separation is real (probe-verified yesterday: cross-lane identity dead), but on legacy_mutable tables every lane's power is identical, so the separation is vacuous exactly where classification hasn't landed yet. This is the first execution-plane measurement of the registered anonymous-width genus — the registration was byte-inferred; it is now execution-proven at its sharpest formulation.

**Not proven / not claimed**: this is injection-depth — it requires SQL injection or anonymous-credential access, not mere unauthenticated HTTP access. No application-plane path was shown or sought. RLS policy logic itself is correct — the no-context baseline refuses properly; the exposure is the composition, not a policy bug.

## Sharpening beyond the registration — why anonymous width is the worst width

The write-depth genus was registered contractor-first (P-W1) because the contractor is the protected party. This probe inverts the priority logic at the attack-probability plane: the anonymous credential powers login, invitation acceptance, and password-reset ceremonies — the surfaces most exposed to unsanitized input and most probed by internet traffic. Every legacy_mutable narrowing tranche that lands protects the anonymous lane exactly as much as the management lane, because the breadth is uniform. The tranche ordering should price attack-probability, not only data-value: anonymous-width narrowing is the highest leverage single reclassification direction in the genus.

## Verification atoms for the tranche when it lands

1. Anonymous lane, self-asserted org context, SELECT on each reclassified table → permission denied or zero rows at grant plane (stronger than RLS)
2. UPDATE/DELETE same → permission denied
3. Pre-auth ceremony tables (auth_sessions, auth_login_attempts, auth_invitations) retain exactly their ceremony-required grants — positive control
4. Management lane post-reclassification retains its classified power — no regression
5. The relacl uniform-breadth texture (`arwd` × 4 roles) eliminated table-by-table as classification lands — byte-checkable in pg_class

## Program note

This probe closes the loop on the estate's deepest structural story: lanes are real (identity probe-verified), but lane power on unclassified tables is uniform — so the classification tranches ARE the lane separation. Every tranche merge is therefore not breadth-reduction bookkeeping but the actual construction of the lane boundary the architecture promises.
