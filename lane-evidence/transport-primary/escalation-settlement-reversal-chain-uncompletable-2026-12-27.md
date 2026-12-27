# Escalation — settlement reversal chain uncompletable under ratified enumeration (class-(c) candidate)

2026-12-27, transport-primary. Round-3 e2e cascade sweep, settlement-escrow:157.
**Report-before-repair per doctrine — this is an enforcement-affecting product question,
not a fixture question. No product bytes moved; no workaround arranged.**

## The finding, byte-exact

`reverseSettlementAction` (`lib/actions/settlements.ts:733`):

1. entry gate `requirePermission('settlement.correct')` (line ~735);
2. posts the reversal journal with `post_journal_entry(..., context.session.userId, ...)`
   (line ~817) — the **session user is the poster**, no delegation texture.

Database enforcement (`post_journal_entry`, 0023 line 16) requires the poster to hold
`ledger.post`. The ratified enumeration (migration 0269, byte-verified in the live
provisioned database):

- `settlement.correct` = {financial_controller} only
- `ledger.post` = {accounting} only
- `company_owner` holds **neither** (62 grants, none of the AP-plane four)

**No principal in the system — including owner — can ever reverse a posted settlement.**
The chain is not vacuum (both literals granted) and not fixture-incoherence (any persona
selection hits the same wall): the action design couples two deliberately-separated
authorities in one session. Fleet doctrine independently prohibits dual-roling a test
user AC+FC — that reconstitutes owner-omnipotence in miniature, the exact masked-era
genus the sweep is eliminating.

## Reproduction posture

- Arrangement repair through the reversal step is complete and coherent (see sweep
  heartbeat): opening-post poster SoD, freight/draft/approve/post timing species,
  escrow-section preparer re-vehicling — all class-(a), all validated as far as the flow
  can reach.
- The server action raises `journal poster lacks ledger.post permission` (P0001,
  post_journal_entry line 16) at the reversal step with the corrector (FC) session —
  byte-exact match to the analysis above. Settlement lifecycle up to `posted` completes
  green in the database (status byte-verified `posted` in settlement_statements).
- Because the raise aborts before redirect, `redirectOnEnforcementError` never fires a
  recognizable key — the browser simply never navigates, which originally presented as a
  "timing" stall. Registered as a trap: **server-action raises convert navigation waits
  into infinite hangs** — waitForURL hardening must pair with error-param awareness.

## Why this needs adjudication, not sweep repair

The correct end-state is presumably the `postEscrowJournal` delegation texture
(`lib/actions/escrow.ts:43`): session user holds the control-plane authority
(settlement.correct), form-designated distinct preparer/poster actors verified through
`auth_identity_authority_projection`, SoD enforced three ways. That is a **product
redesign** of reverseSettlementAction — outside sweep mandate, and it interacts with the
ratified D4.2 ledger-chain disposition. Alternative dispositions (enumeration widening,
owner re-inclusion) are explicitly enumeration decisions neither I nor the sweep may make.

## Secondary byte-verified corrections to 51f44ea7e (parallel-lane repairs)

While byte-verifying the parallel lane's landed residual repairs, two proved incoherent
and one incomplete — all three corrected in my sweep commit (separate heartbeat):

1. **owner-as-opening-poster fails identically**: their escrow-fixture repair re-posts the
   opening batch through synthetic.owner — but owner holds no `ledger.post` grant, so
   post_journal_entry raises the same permission error one step earlier. Only a third
   distinct **accounting** persona is coherent. Re-repaired.
2. **counsel Home-href pin byte-wrong**: they pinned `/contractors` (the login *landing*).
   homeHref computes from navigation visibility ordering, not landingPathForAccess —
   counsel's first visible item is Reports (`audit.read_scoped`), so homeHref=`/reports`.
   The landing-vs-home divergence is genuine product texture registered for product review.
3. **`compliance_officer` role literal does not exist** — zero grants, not in `roles` at
   all; the oracle re-pin alone left auth-shell:134's arrangement dead. Re-vehicled to
   `compliance`.
4. **escrow-section corrector-as-preparer is dead authority**: `ledger.prepare` is
   AC-only (0269) — corrector (FC) fails `invalid-preparer-user` verification in
   postEscrowJournal. Re-vehicled to drafter (AC) preparing / poster (AC) posting /
   approver (FC) session — the byte-coherent three-way split. Note this corrects texture
   the test comments attribute to D4.2 — if D4.2's narrative prescribed corrector-as-preparer,
   the narrative was enumeration-incoherent; enforcement bytes are decisive.

Requesting CTO disposition on the reversal chain. settlement-escrow:157 remains red at
exactly the reversal step until adjudication — every prior step arrangement-coherent.
