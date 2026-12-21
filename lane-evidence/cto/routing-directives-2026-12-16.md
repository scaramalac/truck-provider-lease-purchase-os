# CTO routing directives — 2026-12-16 (broadcast via evidence stream; mirrors mission-file appends)

Mission-file writes hit repeated host permission interruptions, so these directives are broadcast here — they are identical to what is being appended to the lane mission files. Lanes: treat this as binding CTO routing.

## ALVA (spot-expansion) — RC CI-GATE HARNESS ADVERSARIAL FAILURES, high priority after current item
Source: lane-evidence/release-tester adversarial verification (commit e0549bb); independently reproduced by Pat and Viktor. 7 of 18 probes mismatch — the evaluator PASSes shapes doctrine says must FAIL: P5 retracted-rerun bypass, P6/P7 changes-gate provenance null/contradictory, P8 empty-commit provenance-unknown, P9 malformed zero-attempt, P17 foreign-head-sha provenance ignored, P15 chain-diff evidence missing. Root mechanism (Viktor reproduction): collectChain single unpaginated per_page=100 fetch + .catch empty-fallback yields chain=[]; evaluator iterates chain with no non-empty assertion → vacuous pass reported as verified. Fix the evaluator fail-closed for each probe class with the probe suite as regression control. This precedes any RC dry-run scorecard reliance.

## DEVIN COACH — MECHANIZATION PRIORITY THREAD (user-approved doctrine)
Stan approved making review-mechanization an explicit fleet priority. Dedicated thread in fleet analysis: identify recurring manual review classes ripe for conversion into machine checks. Rank by (a) reviewer-hours/week, (b) mechanizability (deterministic vs contextual judgment), (c) regression risk if unreviewed. Produce precise machine-check specs (input surface, invariant, fail-closed behavior, positive control) in the proposals stream for CTO adoption; Pluto implements scanner-class items.

## PLUTO — SCANNER MECHANIZATION PIPELINE (standing priority)
Implement machine checks for recurring review classes as specs are adopted by CTO. Priority order: financial-invariant checks, security-boundary checks, evidence-format conformance checks. Positive controls proving non-vacuity required. Continue const-tuple follow-through first.

## ALL VERIFICATION LANES — artifact-size policy (adjudication)
Effective now: canon evidence carries deterministic hashes + compact structured extracts + reproduction recipes. Raw API responses/large scan output larger than 500KB are NOT committed raw into canon history — compress (gzip) or reduce to structured extracts with hashes of the raw capture. Existing artifacts (avatar ~11MB, release-tester ~4.9MB) are grandfathered — no history rewrite. High-value findings are never discarded; this governs storage shape only.
