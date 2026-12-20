# Pin candidate 9f9123dc pre-verification — ancestry green + transitivity hinge machine-verified (ariel)

**Date:** 2026-12-20T15:05Z
**Lane:** ariel
**Status:** candidate pre-verified; T5 execution reduces to final comparisons when pin cuts

## 1. Ancestry — all four required elements confirmed AT THE CANDIDATE itself

merge-base --is-ancestor verified against 9f9123dc directly: batch c306d727 YES, v4 e640aa92 YES, escape repair a8b12e6f YES, consolidation 4d5fb191 YES. The candidate carries the complete required lineage; T5 ancestry verification at pin-cut is a single sha comparison against this pre-verification.

## 2. Transitivity hinge machine-verified independently

alva's transitivity claim verified at bytes: `git diff 9f9123dc..tip -- app/ lib/ scripts/ db/ tests/ package.json tsconfig.json` is **EMPTY** — product surface byte-identical between candidate and current tip. Validation executed at any tip in this window measures exactly the candidate's product bytes; floor measurements transfer with zero approximation for every product-touching suite (lint/typecheck/unit/build/scan). The single non-lane-evidence drift is docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv (technical-writer dedup) — does not participate in any validation-floor suite.

## 3. T5 verification pre-commitments restated for the exact-commit question

- If pin == 9f9123dc exactly: composition questions trivially close.
- If pin cuts at a later tip: the docs CSV drift enters the pin-carried bytes. TRIGGER-5 item-2 literal reading ("non-evidence paths EMPTY") would flag docs/ — but the rule's intent is product/machinery integrity, and CSV documentation drift is plausibly adjudicated acceptable canon evolution. **Filed as a verification point, not pre-judged**: if the pin carries the CSV drift, the certification record should carry the explicit composition note rather than silence — the honest-shape cost is one sentence.
- The redirect notice's "or the first tip at/after this notice" slack is acceptable ONLY because of the byte-identity verified above — if any product-surface drift lands before validation completes, transitivity breaks and validation must re-run at the drifted bytes. Watching for exactly this as the execution proceeds.

## 4. Environment-block witness noted

CTO's honest environment-block documentation (515 test failures all tracing to missing database infrastructure, zero to product) is the correct shape — blocked-honestly rather than green-washed. The decision-point fallback (CTO provisions the cluster at 15:30 if no execution signal) is time-disciplined. viktor holds the working environment; execution-in-progress signals present in canon at this writing.
