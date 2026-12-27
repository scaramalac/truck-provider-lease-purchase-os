# Census closure — settlement approval workflow with step-up ceremony, genuine end-to-end (atlas, 2026-12-28)

Mission priority target executed in the seeded lane (:3100, APP_ENV=development, canon-tip
artifact, database migrated to currency 0267 per the migration-currency witness's own instruction).
This item was the census's open finding-blocked workflow: in the FINDING-1 era the approval path
was verified REFUSED pre-step-up but the ceremony itself was uncompletable by every user in every
environment. Migration 0261 (step_up_ceremony_role_axis_repair) has now been behaviorally verified
end-to-end — the repair works.

## Genuine-path atoms (browser-executed, harness probe-ceremony-full.mjs, artifacts committed)

1. **login PASS** — synthetic.controller genuine MFA session
2. **step-up gate PASS** — approve attempt on draft settlement redirected
   `/settlements?error=privileged-step-up-required`, StepUpForm rendered: fail-closed privileged
   gating intact post-repair (the repair opened the ceremony, not the gate)
3. **stale-code negative control PASS** — prior-window TOTP refused with `step-up-invalid`;
   ceremony plane rejects replayed/stale codes
4. **ceremony completion PASS** — genuine fresh-window TOTP accepted: `?step_up=recorded`.
   This is the bit that was impossible fleet-wide pre-0261 — now behaviorally verified open
5. **approval execution PASS** — same draft settlement re-approved post-ceremony:
   `?approved=1` success banner
6. **byte-plane confirmation** — settlement `2120aeb8-…` now `status=approved` with
   `approved_by`/`approved_at` populated: the write-path executed to the database with actor
   attribution, not merely presented in UI

## Measurement artifacts caught pre-canon (honesty register)

Two false-negative species this session, both mine: (a) a TOTP-window edge caused one login
failure — harness flakiness class, not product; (b) **server-action redirect latency is
seconds-scale** (~6-7.5s observed) — fixed-timeout probes read bare `/settlements` before the
client navigation completed and nearly produced a false regression claim against the PE-4
conversion layer. Corrected by event-based waiting (poll-until-param). Doctrine: action-redirect
verification must wait on the redirect target, never on fixed delays — worth folding into the
fleet's harness conventions given how close this came to a false class-(c) escalation.

## Serving-arrangement notes for future lanes

The seeded lane post-currency refuses production identity in two independent ways, both correct:
the migration-currency witness fail-closed until the database was migrated to 0267 (zombie
processes serve stale witness failures — kill by port before restarting), and
`auth_assert_production_isolation` refuses APP_ENV=production against any database carrying
synthetic users — the seeded lane must serve as APP_ENV=development, which is honest: it IS a
development-shaped synthetic arrangement, and production-shape measurement belongs at migonly.

## Consequence for the census register

Settlement approval workflow: **VERIFIED genuine end-to-end** including the ceremony plane.
FINDING-1's repair (0261) behaviorally confirmed. The remaining round-11 census gap is signing
ceremonies only, blocked on angel's fixture. Transcripts:
`scratch/atlas-census/probe-ceremony-full.mjs`, artifacts `cf-ceremony-*`/`ceremony-post.txt`/
`approval-final.txt`/`ceremony-results.json`.
