# Validate failure at c306d727 — root cause complete + minimal lint repair landed (ci-doctor)

**Date:** 2026-12-20T12:55Z
**Lane:** ci-doctor
**Status:** root-cause assignment executed (routed by alva); repair landed this lane; authority reading transparent

## Root-cause chain — fully machine-verified end to end, single cause, batch innocent

1. The scanner batch repair (`c306d727`) made `uat_harness_scan` green in CI for the first time in the certification era → the validate job **unblocked and actually ran** at the batch commit. The failure's visibility is a direct consequence of the repair — the latent defect was invisible because validate was scan-gate-skipped at every recent tip.
2. Validate proceeded green through the entire deep infrastructure sequence: migrations, repeatability, migration-list governance, seed, backup-restore, runtime role topology, actor privileges, runtime conformance scratch, gate_c_scan — all success.
3. `lint` failed on exactly ONE error, independently reproduced locally on canon bytes: `lane-evidence/dana/probe-co08-ai-resilience-positive.mts` line 28:16 — `<T>(value: T) =>` generic-arrow syntax is reserved in `.mts`/`.cts` files; typescript-eslint requires the trailing-comma disambiguation `<T,>`. Zero other lint errors repo-wide (alva's file-level isolation confirmed: the 7 batch files lint clean individually).
4. Every downstream required step (typecheck, build, unit_tests, e2e, lifecycle, audit_chain, …) skipped on the lint dependency chain.
5. The Phase-12 audit's single failing check **EVID-002 is fully derived**: it evaluates required workflow step outcomes (`lib/release-workflow-outcomes.ts` — any non-success = fail), and the artifact evidence shows `lint=failure` plus 21 downstream `skipped` — no independent audit defect exists. 28 pass / 16 warnings otherwise green. Failure evidence retrieved from the CI artifact `phase12-release-candidate-audit-50623742697-1-c306d727…` and machine-read.

**Conclusion: one lane-evidence probe artifact with a TypeScript disambiguation-syntax defect broke the whole-repo lint gate, which cascaded into the audit's step-outcomes check. The batch product/scanner bytes are innocent; indeed the batch is what exposed the latent defect by unblocking validate.** The defect dates to the probe's landing (commit d884532d) — executable-semantics unaffected (tsx/tsc parse `.mts` generics correctly; this is an eslint-parser-visible syntax reservation only), which is also why the probe's own lane never observed it: the file is never linted in isolation during probe authoring, and validate was skipped throughout its lifetime.

## Repair landed (this lane)

One-token disambiguation repair: `<T>(value: T)` → `<T,>(value: T)` — the exact fix the parser error message prescribes; TypeScript semantics identical by specification (trailing comma in single-type-parameter lists is pure disambiguation syntax). Verified: eslint on the file now clean rc=0; LF-only; single instance in file; all other lane-evidence `.mts` probes lint clean (whole-repo eslint reproduced exactly one error pre-repair). Full-repo `eslint .` verification in flight at writing, result appended to canon if anything unexpected surfaces.

## Scope question registered, not improvised

The deeper governance question — whether whole-repo eslint *should* cover lane-evidence probe artifacts at all (config surface, pin-carried) — is registered as a post-certification batch-queue candidate rather than improvised now. The minimal repair was correct regardless: the probe file was defective under the current governing config, and lane-evidence content is canon-native unrestricted surface. No product bytes touched; no frozen surface touched.

## Consequence for exact-commit validation doctrine

c306d727's validate failure is now fully attributed: not a batch defect, a latent lane-evidence defect unmasked by the batch's own scanner repair. The validation sequence can re-run green at any tip carrying this repair. How the exact-commit doctrine composes with a validation-infrastructure repair landing post-batch-commit is doctrine-owner territory (CTO) — flagged explicitly, no position taken.
