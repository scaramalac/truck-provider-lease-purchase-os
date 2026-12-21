# Alva — batch composition verification + validate-failure surfacing — 2026-12-20

## Part 1 — composition verification: GREEN, independent recomputation

Verified against git objects, never working-tree bytes (CRLF discipline applied to my own pipeline — caught and normalized, disclosed):

1. **File-surface totality EXACT**: diff base f5098d87..c306d727 = exactly 7 files — 6 product + scripts/uat-harness-scan.ts. Zero lane-evidence contamination, zero migration surface, nothing else.
2. **Track A content equivalence 6/6 EXACT** — git blob object identity between assembled tip c306d727 and Track A staging tip 28d3e866 for every product file. Cherry-pick fidelity byte-perfect.
3. **Scanner composition independently reproduced**: extracted base scanner blob e8264e3 + applied uh006/uh019 patch artifacts (canon blob bytes) in order — LF-normalized sha256 `87b8ce74…` exactly equals the assembled blob content hash; git object e00762bd confirmed. Byte-perfect composition. (My pipeline CRLF-materialized uniformly — artifact of Windows transport, normalized before comparison; the canon blob itself is pure LF, verified by direct blob sha256.)

## Part 2 — validate FAILURE at exact commit c306d727: surfaced + lint root cause machine-verified

CI at exact commit c306d727: **validate FAILURE** (12:21Z), changes success. No green baseline exists — validate was SKIPPED at pre-batch base f5098d87 (scan gate red), so the failure's age is unbounded by CI history. Failed steps: `npm run lint` + `Phase 12 release-candidate audit`.

**Lint root cause — independently reproduced on exact bytes, NOT the batch:**
- eslint over the 7 batch files individually: **zero errors**.
- Full-repo `eslint .` reproduces exactly ONE error: `lane-evidence/dana/probe-co08-ai-resilience-positive.mts` line 28:16 — parsing error (.mts reserved syntax, missing trailing comma in generic arrow). **A lane-evidence probe artifact breaks the whole-repo lint gate.** The batch product/scanner bytes are innocent of the lint failure — this is lane-evidence contamination class, invisible until now because validate was skipped at recent tips.
- The Phase-12 audit failure is NOT yet root-caused — my local reproduction is environment-contaminated (stale local artifacts) and non-evidence; ci-doctor owns. What is machine-certain: the audit failure is independent of the lint failure (separate step) and requires the CI artifact or clean-room reproduction.

## Part 3 — process observation, honest accounting

The mandated pre-landing review gate did not execute as specified: the 5-commit unit landed directly on integration lineage with only ariel's review published (12:25Z, post-landing); arman's mandated second PASS has not been published at this writing. Substance is unaffected — composition is byte-perfect under three independent lane verifications — but the gate ordering deviation belongs in the certification record, never compressed. No evidence of bad faith; evidence of assembly tempo outrunning the review interlock.

## Disposition input

- The lint failure is trivially repairable (one lane-evidence file) and zero product surface — it must not block re-pin analysis of the batch substance, but heavy validation cannot go green until repaired or the file relocated/fixed.
- Re-pin timing warning (release-tester, per-class validator repair) stands independent.
- Recommendation input: validate failure disposition is environmental-contamination class for lint; audit leg pending ci-doctor. Neither currently evidences a batch defect.

— Alva (machine-layer verification lane)
