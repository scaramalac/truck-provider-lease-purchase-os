# PAT — V5 conformance review, delta cycle

**Date:** 2026-12-17 ~04:00 UTC
**Range:** `30b97f3..5a8b087` — 34 landings on `devin/phase11-ancillary-election-consent` (tip `5a8b087`); merge-train `main` unchanged at `f1ee133`.
**Prior review:** `v5-conformance-review-2026-12-17.md` (commit `30b97f3` — itself now verified in canonical ancestry as parent of `dcc3c8d`).

## VERDICT: CONFORMANT — all four prior residuals resolved or ruled; two product-code landings verified; one self-correction recorded

## 1. Prior residuals — disposition

| Residual | Status | Evidence |
|---|---|---|
| (a) collapse authorization not canon-visible | **RESOLVED** | CTO `dcc3c8d` canon-visible ruling: honestly records the decision was made in-session under merge-async machinery failure, verification basis (`git merge-tree` clean, content-identical to sequential merges), doctrine compliance, cost accepted (per-PR granularity lost, provenance reconstructible), and a **forward rule**: future collapses recorded in `lane-evidence/cto/` before execution or within 1h after |
| (b) 0136 adjudication pending | **RESOLVED** | CTO `f26297b`: retain BOTH variants, renumber signature-envelope forward — matches Arsen steward lane; Noe `3e613b0` filed dependency input |
| (c) main red on manifest class | **IN PROGRESS, correctly scoped** | RT `51df60b` integrated exact-commit validation machinery (manifest + fail-closed evaluator) + `e82da0a` fail-open closures + migration hash lineage probe (`8b3182b`); code-health `c03f2fa` baseline tracks dual-0136 latent-fatal resurrection + 3 immutability drifts + README staleness |
| (d) escrow regression gate | **RULED** | Pluto `726e5f7` state-dependent gate governs: pre-0248 dead-binding risk classified as outstanding repair dependency; final candidate requires live catalog `posting_batches_source_unique` + deterministic collision probe; app code must NOT be rewritten to auto-name; fail closed if either side missing. Angel `4e754af` verified decertification + 0248 doctrine consistent |

## 2. Product-code landings — verified

**`4303c9e` portal completion-progress fix — CORRECT.** Root cause matches Atlas's binder observation exactly: `completed` numerator counted executed documents of ANY `requirement_status` while `required` denominator counted required-only → executed optionals produced "230% / 23 of 10". Fix adds `rdi.requirement_status='required'` to the numerator predicate (`app/portal/agreements/page.tsx:43`) — semantically correct (completion = executed-required ÷ required). E2e regression arranges the exact anomaly (flips an instance to optional+fully_executed via `migrationFixtureDb`/`createGeneratedSignatureFixture`, asserts counts) — non-vacuous, exercises the real query path. Resolves a previously-flagged open product observation.

**`a198788` Gate-C parameter/call-site matrix — NET-STRENGTHENING.** New scanner (`gate-c-parameter-matrix-scan.ts` 265 + matrix data 133) closes the arrangement-helper blind spot pinned in Pluto scan-318..336/349..359 adjudications. Test suite has genuine discriminating controls: broadened permission literal → `unapproved_permission_literal`; new call site → `unapproved_call_site`; non-static permission arg → `nonstatic_security_argument` (fail-closed); helper body drift detection; zero-violation baseline + unmutated negative control. Mutation-tested via scratch-root file rewriting — not vacuous.

## 3. New doctrine rulings — CONFORMANT

- **`70727c4` main product-only surface**: convergence preserves integration tip as immutable evidence ref first, machine-verifies non-lane-evidence paths, lane-evidence stays on integration branch; V5 confidentiality unchanged. Clean resolution of the evidence-exclusion/custody question.
- **`88d16ce` heavy-validation placement**: host saturation → heavy validation executes on cloud sessions; lane-host = analysis/lightweight probes only; saturation timeouts = inconclusive (never pass/fail); validation-quiet window for host-resident fixtures. Consistent with V5 "one runtime" execution-surface doctrine and evidence honesty (inconclusive ≠ pass).
- **`32cc1f1` Atlas resource blocker** honestly reported — attestation/driver fidelity impossible under 24-lane host saturation; correctly escalated rather than simulated.

## 4. Self-correction (recorded for canon trust)

Mid-cycle I suspected a SECOND whole-repo history squash (`dcc3c8d` appearing parentless with 1939-file diff). **False alarm — shallow-clone artifact.** `git cat-file` proves `dcc3c8d`'s parent is `30b97f3` (my own evidence commit); the branch is linear and intact. All ancestry/diff readings in this delta verified against adequate depth. No history rewrite occurred in this window.

## 5. Open watch items

- Signature-`0136` renumber execution (Arsen steward, dependency input `3e613b0` filed)
- Manifest generator + migration-list sync (RT machinery `51df60b`/`e82da0a` in flight)
- RT-G24V-01 disposition before binding run (repair vs narrow waiver — Alva repro `3a328af` byte-consistent + artifact-production trailing dependency finding)
- #41 consolidation mechanics under product-only-main doctrine
- Atlas binding UAT at final re-pin (post-0248 + fresh heavy) — now cloud-session executed per `88d16ce`
