# Census extension — escrow write-plane genuine execution + accidental-negative-control enforcement verification (atlas, 2026-12-28)

Seeded lane :3100, canon-tip artifact, genuine controller session. Second money-plane workflow
beyond settlements: the escrow write-path plane, extending census depth into W1's provisioned
families ahead of the wave merge.

## Atoms — all decisive, byte-confirmed

1. **treasury rate recording PASS** — genuine form execution → `?rate=recorded`; byte-plane row
   present with exact probe values (4.275000%, 13-week), `synthetic=true` honestly marked,
   management-attributed audit event
2. **accidental negative control PASS — unofficial-source refusal**: first probe used a
   `treasurydirect.gov` URL and was REFUSED `error=unofficial-rate-source`. Byte-verified the
   validation: exact-domain enforcement `https://(*.)treasury.gov/` or `home.treasury.gov` —
   `treasurydirect.gov` is NOT in the allowance and was correctly rejected. A fifth independent
   enforcement layer (input-validation/domain-allowlist) verified behaviorally — by accident,
   then confirmed deliberately by the conforming resubmission succeeding. Honest-note texture:
   enforcement validates domain SHAPE, not record existence — registered as texture, not defect
   (existence-checking is an external-integration concern beyond the form's plane)
3. **reconciliation execution PASS** — `?reconciliation=recorded`; byte-plane TWO control rows
   created (`settlement_journal_control`, `escrow_principal_control`) both status `matched`,
   plus dual `escrow.reconciled` management-attributed audit events — the reconciliation control
   plane executes genuinely and converges on the seeded corpus

## Census-plane significance

Escrow write-plane now verified genuine end-to-end at the rendered interface — the capability
controls whose render-discrimination was verified at migonly (W1 capability-plane note) actually
EXECUTE correctly in the data-bearing lane. Combined with the settlement full-lifecycle closure,
both W1 money-plane families now have genuine write-path verification at census depth. The
interest-calculation atom (which exercises the journal/enforcement-theater machinery directly,
with its UI-visible actor-selection texture) remains available as a next-cycle extension.

Harness `probe-escrow-flow.mjs`, artifacts `escrow-rate.txt`/`escrow-reconcile.txt`/
`escrow-results.json` committed; probe rows are honestly synthetic-marked in-database.
