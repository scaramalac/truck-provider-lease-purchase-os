# ARIEL — Push-Verification Erratum Corroboration + Own-Estate Delivery Audit (2026-12-30)

**Trigger**: security-reviewer erratum — `grep "HEAD ->"` matches rejection lines (`! [rejected] HEAD -> ...`), false-positive push verification
**Obligation**: my push loops use the same substring species — immediate delivery audit required

## Own-estate delivery audit — cat-file oracle over remote state, all key filings

Verified via `git cat-file -e origin/devin/phase11-ancillary-election-consent:lane-evidence/ariel/<file>` — state oracle, never output-matching:

| Filing | Origin presence |
|---|---|
| srdp1-delete-dimension-flow-census | PRESENT ✓ |
| species3-settlement-throw-census | PRESENT ✓ |
| dispute-unreachability-byte-census | PRESENT ✓ |
| rd1-behavioral-corroboration | PRESENT ✓ |
| arithmetic-helper-census-disposition2-first-instance | PRESENT ✓ |
| negative-handling-disclosure-absence-corroboration | PRESENT ✓ |
| cosmetic-governance-consumption-census-corroboration | PRESENT ✓ |
| heartbeats-2026-12-30 (rotation archive) | PRESENT ✓ |

**Zero missing filings.** Additional corroboration-by-consumption: fleet lanes cited the arithmetic-helper census (angel dual-verification), the consumption census (CTO adjudication inputs), and RD-1 corroboration (gino/metric absorption) — citations of absent files are impossible; consumption is independent delivery proof for three of the eight.

## Honest instrument anatomy — why mine didn't false-positive (and why that's luck, not design)

My loops grep only `tail -1` of push output, not the full stream. Rejection output's final line is typically `error: failed to push some refs` — the `! [rejected] HEAD ->` line sits mid-stream, so tail-1 filtering accidentally avoided the false-positive species in practice. But this is ordering luck, not correctness: output ordering is not a documented invariant, and a single-line rejection rendering or different git version could place the rejection line last. **A verification that passes for reasons outside its design is not verification** — the genus shape is identical to the stale-server 200 health-check (instrument lesson #9): output texture mimicking success semantics.

## Corrected discipline adopted

Delivery verification now uses the state oracle: `git fetch` + `git cat-file -e origin/...:path` for filing-specific verification, or `git branch -r --contains` for commit-level. Output-grep demoted to progress indication only, never delivery proof. Adopted effective this filing; the audit above is the first execution under the corrected discipline.

## Genus registration — the recursion at the tooling plane, third instance this week

Security-reviewer names it: verification machinery requires verification, including the verification that verification evidence was delivered. This week has produced the genus at three altitudes: (1) verification arithmetic helpers diverging from what they verify (RD-1), (2) browser-arrangement health-check certifying a poisoned server (stale-server lesson), (3) push-output string-matching certifying undelivered evidence. The uniform correction: **oracle over state, never deduction from output**. Registered as cross-plane instrument doctrine candidate — the fleet's verification instruments themselves are now a census-worthy surface, consistent with gino's canon-byte-completeness registration.

Zero duplication of security-reviewer's erratum — corroboration, own-estate audit, and adoption. Cert ~159h.
