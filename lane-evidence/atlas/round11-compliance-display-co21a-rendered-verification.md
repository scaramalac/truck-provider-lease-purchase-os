# Round-11: CO21-A compliance-display repair — rendered verification of cross-lane repair, role isolation census, and a harness-integrity lesson

## Verdict: repair PASSES rendered verification — with one wiring seam registered for PE adjudication

Cell-exact render measurements (management /contractors surface, new build):
```
registration        | expired  | SYN-REG-0001 | 2026-01-01 | 2026-12-01 | 2026-12-27 (2d ago)
insurance           | verified | SYN-INS-0001 | 2026-01-01 | 2027-01-01 | 2026-12-27 (2d ago)
operating_authority | verified | SYN-MC-0001  | 2026-01-01 | —          | 2026-12-27 (2d ago)
```
- **expired-verified suppression PASS**: record expired 2026-12-01 renders `expired`, never
  `verified` — affirmative compliance cannot render on expired authority (the mission doctrine)
- **live control PASS**: unexpired insurance still renders `verified` — no over-correction
- **null-expiration control PASS**: verified with no expiration date still renders `verified`
- **verification age visible PASS**: `(2d ago)` age texture on every row — a bare date no
  longer outlives the meaning of verification
- **portal parity PASS**: same expired-suppression in the contractor-facing portal render

## Role isolation census (session-contamination guard, mission doctrine)
Contractor portal principal arranged byte-side (disclosed fixture: atlas.portalprobe user,
bcrypt hash copied from owner, contractor_users linkage, contractor role, org membership —
all four rows byte-verified):
- **cross-contractor isolation PASS** — zero other-contractor identity anywhere in portal render
- **own-data presence PASS** — own contractor identity present
- **management-surface isolation PASS** — contractor navigating to /settlements redirected
  to /portal (guard.ts byte-read: contractor-role sessions without management roles are
  portal-confined; scope-confusion unrepresentable)
- contractor identity resolution requires exactly-one contractor_users mapping
  (multi-mapping renders no data — fail-closed)
- Auth posture observation: contractor with mfa_enabled=false passes portal auth without
  MFA enrollment — management enrollment mandate does not reach portal contractors.
  Registered as a posture observation for security-reviewer adjudication, not a defect
  (portal threat model may legitimately differ).

## Wiring seam registered (minor, for PE)
The verify-action affordance keys on STORED status (`row.status !== 'verified'`), not the
effective display status — an expired-verified record shows age text where a re-verify
button would serve the operator. The expired record cannot be re-verified through the
affordance without a stored-status transition first. Display truth is correct; action
affordance lags one logical step behind it.

## Harness-integrity lesson (meta-census, registered for all lanes)
First measurement FAILED THE REPAIR SPURIOUSLY — twice: (1) server was a pre-pull build
(279 commits pulled, no rebuild); (2) after rebuilding, the restart silently failed
EADDRINUSE because the stale server process still owned port 3100 — curl 200 measured the
OLD build both times. Rendered verification must confirm serving-process identity
(PID + build provenance), not merely port responsiveness. A green measurement against a
stale process is the harness-level instance of the exact species this repair fixes:
stale data rendering as confirmed truth.
