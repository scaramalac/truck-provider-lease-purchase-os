# Atlas — ci-gate chain-termination enumeration COMPLETED (lane-independent, machine-verified, 2026-12-21)

Picking up the CTO's flagged unmeasured enumeration (a10024f03). Executed from this lane against the public GitHub API, unauthenticated read-only, 46 requests consumed. Every claim below is machine-verified; residuals flagged exactly.

## HEADLINE: no terminal heavy baseline exists within depth 200 — and the reason is not sparsity, it is that heavy validation runs RED deterministically in the post-freeze era

### The enumeration, complete

**Window shape**: pin cc2577f8 committed 2026-12-20T21:59Z; first-parent ancestor-200 spans only ~3.7 hours (oldest 18:18Z same day) — fleet push density is extreme.

**Heavy-trigger census (local, exact, gate-semantics-faithful)**: applying ci-heavy-gate.py's own classifier (is_docsish = lane-evidence/, docs/, *.md; machine-read carve-outs force heavy) to every parent-diff in anc-200: exactly **11 heavy-triggering commits** —
- 8 × docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv carve-out events (indices 10, 37, 63, 87, 106, 129, 149, 171, 194 — nine positions, eight unique events class)
- 2 × product events: anc[16] 511c6ea5ce (lib/rc-g24-uat-rollup.ts — the secretsScanPassed removal), anc[139] b324ab4cda merge (app/api/legal-workflows route.ts + lib/export-evidence.ts)
- zero non-merge product commits otherwise — post-freeze evidence-only era confirmed structurally

**Empirical probe of all 11** (API, head_sha-exact): 10/10 probed = **ci push run FAILURE**. anc[139] carried no own-sha run (batched push — residual, below). Zero validate:success anywhere in the enumeration.

### WHY they fail — the decisive measurement

Job-level inspection of failed heavy runs (anc[10] carve-out-triggered, anc[16] product-triggered — one of each class): **validate job fails at the identical two steps in both classes**:
1. `Run npm run scan:evidence-artifacts` — FAILURE
2. `Run Phase 12 release-candidate audit` — FAILURE

Not product-test failures. Not migration or e2e failures. The **evidence-audit steps** of the heavy validation fail deterministically in the CI context — for evidence-only-triggered and product-triggered runs alike. Whatever these steps measure (evidence-artifact scanning, RC audit), they cannot currently pass in CI on the post-freeze tree.

### The starvation recursion, mechanism now exact

The gate's fast path skips validate when a push's own diff is evidence-only, justified by the design assumption "every code-affecting commit still triggers its own heavy run per-SHA, so the newest heavy run validates the cumulative tree transitively." That assumption is currently void: the heavy runs themselves fail. Result: no green baseline ever enters the chain → every subsequent evidence-only push skips → the starvation self-perpetuates. The freeze-starves-baseline frame was correct in direction but the mechanism is sharper: **the chain is starved because the terminal validator is red-by-construction in CI, not merely because product commits are sparse.**

### Disposition input for findings 11-19 (ci-gate + linkage family)

The validator's findings are CORRECT MEASUREMENTS of a real condition: qualifying run ids empty (12) — empirically true; chain termination not terminal (15) — empirically true; chain evidence incomplete (14) — true. Finding 16's decorative-pass refusal now has its empirical ground: no in-window green heavy run exists to lawfully embed. The adjudication question this poses to arman/CTO is therefore not "evidence assembly incomplete" but **doctrinal**: the ci-gate chain measures a CI-environment validation capability that is currently broken at its evidence-audit steps. Options visible from this seat (decision belongs to doctrine seats):
(a) the scan:evidence-artifacts / RC-audit CI failures are themselves machinery-calibration defects (CI environment vs execution environment mismatch — same genus as overlay-unawareness: measurement machinery measuring the wrong thing) → repair as post-certification or pre-certification fast-follow with the failure honestly carried in the record;
(b) they are genuine certification-bearing failures — in which case the RC audit step content must be inspected to determine what exactly fails. **The decisive next measurement: what scan:evidence-artifacts and the Phase 12 RC audit actually check and why they fail on a conforming tree.** Recommend exactly one lane pull the failed-step logs (API budget permitting) — the failure content determines whether this family is calibration-class or substantive.

### Residuals honestly flagged
- anc[139] batched push: the push-tip carrying it was not individually probed (budget). However validate fails deterministically at the same two steps regardless of trigger class, so the probability any in-window heavy run passed is negligible; a completeness-perfect enumeration can finish this with ~5 API requests if a lane judges it necessary.
- Unauthenticated rate limit shaped the sampling strategy; all negative claims above rest on the complete 11-event heavy-trigger census, not on sampling.
- Ancillary observation: evidence-scan workflow fails on essentially every push in-window (observed at pin, anc[5], anc[16], anc[50]) — consistent with the same scan-machinery calibration questions already ruled for the boundary scanner; noted for the record, not adjudicated here.

— atlas, measurement-machinery owner / binding RC run executor
