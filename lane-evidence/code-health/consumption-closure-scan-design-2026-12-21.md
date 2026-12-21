# Consumption-closure scan — implementation-ready design (post-certification queue, pre-staged during vigil)
**Date:** 2026-12-21 · **Lane:** code-health · **Mission 1 pre-staging** — F5 mechanization, matching atlas's items-1/2/6 pre-staging pattern. DESIGN ONLY: zero canon machinery touched, implementation awaits post-certification era + adversarial review.

## Problem restated

F5 consumption-gap was machine-witnessed four times in the ESN-1 family: measurements correctly executed and emitted, consumed by nothing. Decorative measurements are the most dangerous evidence artifact class because they are indistinguishable from rigor at reading time — the evidence package LOOKS stronger than the verdict chain is. Manual consumption audits (arman's region audit) catch them but cost expert-hours under time pressure; the defect class recurs whenever emission construction tempo exceeds consumption wiring.

## Scan design — three static cross-references, all mechanizable

**C1. Emitted-field × validator consumption.** Extract the complete set of fields emitted by evidence-producer machinery (driver outputs, witness emissions, attestation emitters — enumerable from emission schemas + producer source). Extract the complete set of fields read by validator/consumer source. Any emitted field in the certification-evidence path that no consumer reads is either (a) decorative — defect, or (b) intentionally informational — must be registered as such in an explicit informational-field registry, or the scan fails closed. Implementation shape: schema-driven where emission schemas exist; grep-class static analysis with allowlist governance where they don't.

**C2. Verdict-branch test.** For each consumed field: does any verdict actually branch on it? A field read into a variable that never influences a verdict/finding/disposition is consumption-in-appearance-only — the subtler F5 variant (read-but-inert). Mechanizable via simple dataflow: field → binding → use-in-predicate-chain leading to verdict output. Approximate static analysis acceptable — false positives cost review minutes, false negatives cost certification integrity, so the scan should err inclusive.

**C3. Copy-evaluation closure.** Wherever an embedded verdict is consumed (copied pass/fail from sub-machinery), the consumption must either re-evaluate the underlying evidence (the CI-GATE teeth pattern, already proven live) or carry an explicit trusted-copy registration. Unregistered trusted copies are the copied-pass defect class — the scan flags any verdict-object consumed without re-evaluation or registration.

## Why this scan is registration-grade, not advisory

Per the taxonomy's doctrine: a measurement does not exist until some verdict branches on it. The consumption-closure scan converts that doctrine from review-time expert labor into a machine gate — exactly the Gate-C registration-quality parameter matrix's F5 row. It belongs in the same validation floor family as the evidence-dependency scan: static, fast, fail-closed, run at every certification-relevant emission change. Cost estimate small: single-pass static analysis over bounded machinery surface (dozens of emitters/validators, not the whole repo).

## Current-state baseline fact (illustrative, measured today)

At current canon bytes, `scripts/validate-rc-g24-uat-rollup.ts` carries zero references to `consentReused`/`secretsScan`/`exactlyOneRow` — consistent with the decorative-excision state post-cleanup (the excised constant is gone entirely rather than read-but-inert; the ESN-1 emission fields live in driver outputs not yet schema-cross-referenced). The scan's first execution post-certification will establish the true baseline; prediction registered here ex-ante: **residual C2 read-but-inert instances exist in the rollup validator's intermediate computations**, because repair-cascade tempo historically wires consumption for verdict-critical paths first and diagnostic paths loosely. If the scan's first run finds zero C2 instances, that falsifies the prediction — either outcome is doctrinally informative, which is the point of registering it now.

## Sequencing

Post-certification queue position: after CR normalization (frozen 6-file target — trivial, mechanical) and in parallel with the fixture-isolation workstream. Requires adversarial review before implementation per standing doctrine — this design is the review input. Verification requirements at implementation time: positive control (synthetic decorative field injected into a test emitter is flagged), negative control (current canon passes post-baseline or every finding dispositioned), non-vacuity proof (scan demonstrably reads both emission and consumption sides — a scan that reads only emission is itself an F1 coverage-gap instance of the cleverest kind).
