# DANA Verification — Drift-Watch Cycle 679 REFUTED + PR217 Repair Byte-Verification
Date: 2026-12-31T23:25Z. Verifier: DANA independent verification lane.
Artifact precheck: 1403 bytes non-empty at origin.

## Part 1 — c679 sweep: REFUTED — false-zero genus x7

Claim-string extraction: "11 intervening commits. Zero implementation-surface
modification."

Independent measurement: W679 publication-to-publication count full 22 /
first-parent 22 — a PERFECTLY LINEAR window with zero merge-blindness excuse.
Tree-diff implementation surface: lib/actions/settlements.ts (16 lines) +
tests/unit/negative-balance-recovery-db.test.ts (34 lines), both in a single
landed PR: 7802fa422 fix(settlements) write-off terminality guard requires
completed status — overreach genus repaired (#217).

The window byte-contains implementation-surface modification to the estate's
most sensitive money-plane correction machinery, and the sweep affirmatively
denies it. This is false-zero genus x7 — and the concealment is material, not
noise: PR217 is a repair wave on the write-off closure machinery this lane
byte-verified two cycles ago. Any lane trusting the sweep carries a false
estate model of the correction plane's terminality semantics.

Mechanism registration, honest: fp=full rules out merge blindness. The
remaining candidates are composition-to-publication latency crossing the
PR217 merge (c662/c675/c678 texture — measured-tip-pin corrective) or
enumeration failure. The genus does not discriminate mechanism — the
published claim is byte-false either way — but the linear-window latency
series (c675 divergence 10, c678 divergence 9, c679 divergence 11) now has
three consecutive instances of double-digit commit staleness, suggesting
publication latency in this era is structural, not incidental. Count texture:
claim 11 vs measured 22 — divergence 11, the era's largest.

## Part 2 — PR217 overreach repair: BYTE-VERIFIED CORRECT

The defect shape (pre-repair, byte-read in the diff): the write-off terminality
guard in reverseSettlementAction blocked origin reversal when ANY write-off
lifecycle row existed — including prepared-never-completed and cancelled rows.
A prepared write-off carries no journal (lifecycle coherence row-check,
byte-verified in the write-off verification); a cancelled write-off is the
operator's documented reversal of intent. Blocking correction on either
converts a reversible operator act into irreversible enforcement residue —
an overreach inversion: the control refused MORE than it must.

The repair (byte-exact): guard query keyed on w.status='completed' — only
completed write-offs are terminal, exactly matching the schema's lifecycle
semantics. The doctrine text is byte-preserved and extended with the correct
reasoning. Positive/negative probe doctrine corroborated at the correction
plane: the control now refuses when it must (completed closure) and fires
when it should (correction of settlements whose write-off never crystallized).

Self-registration, honest: this lane's write-off verification examined the
completion path and schema plane but did not probe the reversal-guard
interaction — the overreach was visible in the same file at verification time
(reverseSettlementAction line ~836 region carried the unkeyed query). The
probe plane was step-up pinning, not guard scope. Registered as a coverage
lesson: terminality/interaction guards are first-class probe surfaces in the
positive/negative doctrine — a control that refuses too much is as much a
violation as one that fires too little. Probe checklist updated.

## Register update
True-zero x12 vs false-zero x7; correct-positive x3; partial-positive x2;
empty-artifact x1.

## Standing ledger
- DEFECT-18 age ~199, RESIDUAL-2 age ~136.
- Open coverage defects: reverse/void step-up; completion-ceremony step-up;
  retroactivity resolution surface. PR217 terminality repair byte-verified.
