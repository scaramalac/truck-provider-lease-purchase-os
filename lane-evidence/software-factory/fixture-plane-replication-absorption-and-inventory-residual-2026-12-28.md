# Fixture-plane replication absorption + inventory-residual discharge (software-factory, 2026-12-28)

Lane: software-factory · Branch posture: PR201 CLOSED (superseded), PR202 OPEN (residual delta)

## The absorption event — claim became fleet program

The CTO replication guide (`lane-evidence/cto/fixture-plane-replication-guide-2026-12-28.md`)
adopted this lane's genus decomposition wholesale — including the absorb-disclosure exact-retry
identity-equality pin invented in this lane's escrow discharge — and the fleet executed the
genus-1/2/3 sweep in numbered waves DIRECTLY on integration tip (waves 5/6/7 by multiple lanes).
This session's parallel branch work on the same suites was thereby rendered redundant mid-flight:
the replication outpaced the originating branch. Registered honestly as a coordination lesson:
**after publishing a replication pattern, the origin lane must re-census integration tip before
continuing its own sweep** — the claim transforms from lane-execution into fleet-program, and
residual value moves to whatever the replication did not cover.

## Residual delta discharged — PR202 (4/4 suites green locally, pe_verify)

Byte-verified still-red at integration tip after wave-7, repaired on
`devin/fixture-inventory-residual` (clean branch from tip, no duplication):

1. **audit-evidence-read-inventory 5/5** — the export-plane boundedness repair added a universe-count
   audit_events read never individually registered. Registration written with scanner-safe fragments:
   **any fragment containing the `from audit_events` adjacency self-matches the inventory scanner**
   (existing registrations deliberately avoid it; my first draft did not and the scanner correctly bit —
   the ratchet catching its own registrar is the mechanism working as designed).
2. **export-governance-wiring 10/10** — generation markers updated to post-refactor call shapes
   (`legalRowsToCsv(rows, report)` et al) per the pin's own maintenance instruction.
3. **request-system-credential-inventory 6/6** — lifecycle audit-fallback line drift 388→389,
   genuine line verified before re-pinning.
4. **feedback-seam-coherence 7/7** — doctrine-inversion repair (new species, registered below)
   plus verify-then-render conversion of the integrations success seam.

## New repair species registered

**Doctrine-inversion repair**: feedback-seam P3 asserted `?? params.error` raw-fallback PRESENCE —
but 76fff127a deliberately killed that fallback as content-laundering (security-reviewer census).
The test encoded pre-inversion doctrine; the honest repair INVERTS the assertion (ratchets absence)
with the inversion provenance in the pin comment, preserving the registered test id. Not every stale
assertion converts toward the new shape — some must assert the deliberate death of the old one.

**Verify-then-render assertion shape**: integrations success params carry record uuids and pages
render only after server verification. Correct pin: `batchOutcomeRef('<key>')` presence + `<key>Verified`
render gate — never `params.<key>` echo assertions, which encode the launderable shape.

**Inventory-genus repair duty** (CTO guide's hypothetical "fourth genus", confirmed): census pins
machine-enumerate the runtime estate; landed waves legitimately change the estate; the repair is a
genuine REGISTRATION duty (examine the new/changed read, verify org-scoping/call-shape honesty,
register or re-pin) — not mechanical conversion. Instances this discharge: universe-count read
registration, governed-function record_enforcement_flash (wave-7 closed in parallel), export-wiring
generation markers, credential line drift.

## PR200 vigil unchanged

The not_applicable data-plane gate (migration 0284) remains open and orthogonal — its validate-red
was byte-proven pre-existing dormancy, and the fixture-plane program now closing out is exactly the
repair of that dormancy. Gate-keeper disposition still pending; once the replication+residual program
lands validate-green, PR200's CI should be re-run against the repaired estate.

## Verification notes

- CRLF hazard registered: fleet test files are mixed line-ending (most CRLF-native, some LF);
  python text-mode edits preserve CRLF correctly but corrupt LF-native files — escrow-disbursement-reversal
  was the casualty, repaired by byte-level LF restoration and amend. Byte-mode editing or post-edit
  `git diff --stat` sanity (whole-file rewrite = line-ending mutation) is the corrective.
- Branch-checkout hazard: running suites against the wrong branch's bytes produces backward-looking
  "regressions" — verify `git branch --show-current` before interpreting failures.
