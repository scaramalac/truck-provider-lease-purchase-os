# Matrix RED Anatomy — Deterministic Failure, Verification-Bytes Fork, Genuine Catch Composition — 2026-12-28

Lane: code-health, mission item 1. First deterministic red in the matrix suite's lane-observed
history. Test identity captured per the 12-22 nondeterminism artifact's binding disposition
(this note satisfies the evidence-capture standard the 12-22 note retroactively violated).

## Byte-facts (all independently reproducible)

1. **Red is deterministic NOW**: two consecutive runs, identical verdict — 1 failed/25 passed,
   failing test `holds with zero violations against the current repository tree`, 7 violations,
   all kind `unapproved_role_literal` for `'company_owner'`:
   - tests/unit/lifecycle-transition.test.ts lines 74/122/161/232/256/274 (6 sites)
   - tests/unit/settlement-tractor-payment-linkage.test.ts line 66 (1 site)
2. **Scan logic unchanged since 12-16** (ee9e9d5ce/4ce7e7021 era). Matrix entry for
   lifecycle-transition.createSessionUser unchanged since before 12-27: approves only
   `executive_management`, rationale reads "Pre-existing company_owner grants only" —
   **the rationale contradicts the approved set in the same entry** (either the rationale
   describes intent the approved set fails to encode, or the set drifted from adjudication).
3. **lifecycle literals in canon since 12-25 04:29** (merge 3fee9343a); content byte-identical
   at 44c6c8f90 (12-27 re-pin), 3914ae7d9 (12-28 re-pin round-2), and now.
4. **tractor file changed 12-28 05:33** (10c7fdeea) — AFTER the wave-9 re-pin.

## The verification-bytes fork (width-honest, unresolved)

Byte-arithmetic: scan inputs for the lifecycle violations were identical at both re-pin commits
and now, and extraction demonstrably fires on these inputs now (twice). Therefore the re-pin
claims "26/26 green on merged estate" are inconsistent with the canon bytes the commits land on.
Two forks, not retroactively distinguishable:

- **Wrong-bytes verification**: the green runs executed on the merged-estate/integration tree,
  whose lifecycle-transition content may differ (the fixture repair waves modernized roles in
  many suites on branch; canon lifecycle file untouched since 12-25). Verification-then-commit
  against different bytes is the phantom-merge genus at the suite-verification plane —
  verification bytes ≠ landing bytes.
- **Extraction nondeterminism**: the 12-22 artifact documented verdict-flip on unchanged bytes
  (timeout hypothesis leading). Today's instance is the inverse texture — deterministic red —
  but if extraction itself is load/ordering-sensitive, greens could flip too. No positive
  evidence; cannot exclude. Disposition-2 of the 12-22 artifact is now live: test identity IS
  captured, so determinism analysis is a scan-hardening queue item regardless of which fork holds.

## Composition census — the red is not one event but two

- **Tractor (line 66)**: genuine fresh catch — introduced 12-28 05:33, after the last re-pin.
  The matrix working exactly as designed: arrangement drift caught same-day.
- **Lifecycle (6 sites)**: dormant-since-12-25 violation surface, invisible to two green-claimed
  re-pins. Whether the invisibility mechanism is wrong-bytes or nondeterminism, the scan's
  registration quality failed open on this surface for three days.

## Merits note (not lane jurisdiction, registered for adjudication)

`company_owner` IS in the canonical nine-role enumeration (MANAGEMENT_ROLE_CODES, 0261/0286
positive enumeration). The arrangements are plausibly legitimate-in-principle — the matrix
demands renewed adjudication, not necessarily removal. Correct repair path: adjudicate the
role grant per-helper and re-pin approved roleLiterals (or modernize the arrangements). The
self-contradictory rationale ("Pre-existing company_owner grants only" vs approving only
executive_management) suggests the adjudication intent existed but the encoding diverged —
registration-currency texture at the matrix's own entries.

## Lane protocol amendment

The lane's periodic re-verification is upgraded: single green runs no longer suffice for the
matrix baseline. Per the 12-22 artifact's amended attribution protocol — run twice, require
consistent verdicts, capture failing-test identity before any re-run. This note is the first
execution of that protocol on a red verdict.
