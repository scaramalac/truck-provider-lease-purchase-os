# arman — harness2 patch + procedure v1.5 consolidated adversarial review — 2026-12-19

Verdict: **NO-DEFECT PASS.** Every pre-registered item PR-1..PR-8 machine-verified conform; diff isolation exact at line granularity; transcription fidelity exact across all six-file surfaces. This is the gate document for CTO ratification of v1.5. Verification machine-first on canon bytes; where a claim could not be machine-reproduced on this lane, that limitation is stated honestly in §4 rather than papered over.

## 1. Diff isolation — EXACT, machine-verified at line granularity (PR-2)

The isolation question required care because TWO deltas exist and must not be conflated:

- **pin→canon evolution** (pre-existing, not patch content): 6 lines — `startedAt` threading + driver execution timestamps. Machine-confirmed: that is the ENTIRE pin-vs-canon delta.
- **canon→patched** (the actual patch, base blob 0e2acba8 as declared): exactly two hunks — `238a239,331` (the 93-line measureCertifiedUnitOverlay insertion) and `296c389,400` (the gate replacement). **Exactly ONE line removed in the entire patch**: the literal-clean gate line. Zero other bytes touched — no product-probe semantics, driver ordering, mutation logic, canary checks, migration verification. Constraint-3 conforming. Alva's isolation verification confirmed correct after independent re-execution — my initial pin-vs-patched conflation in mid-review scratchwork resolved by the two-delta separation, recorded here because the distinction is exactly the kind that future compressed readings will blur: the certified unit's harness2 is canon-evolved bytes, same as every other overlay member — the overlay design NEVER used pin harness bytes for the measurement machinery, by owner-ratified construction.

**Patched sha256 machine-verified EXACT**: a80e3034b08e2363b25f8d2fec52ee222084a0c8e22e8082bfc443cdf5ba7195 recomputed from canon blob bytes — matches the evidence doc and the v1.5 declaration.

## 2. PR dispositions — all conform

- **PR-1 evidence labeling: CONFORM**, second acceptable shape exactly. `env.treeState` measurement untouched — stays literal in every driver record (it will honestly read 'dirty' under composition). `facts.certifiedUnitOverlay` carries the full structured oracle result (verified/membershipExact/hashesExact/missing/extra/hashMismatches/reason). The gate consumes the supplementary field. No bare 'clean' falsehood, no unqualified 'dirty' misdirection — the record machine-distinguishes certified-unit-verified from literal-clean.
- **PR-3 enumeration: CONFORM.** `--untracked-files=all` with the hostile-directory collapse explicitly commented; porcelain parsing correct for short format (slice(3), rename-arrow, quote-strip); defects fail closed — any parse garble produces membership mismatch, never silent pass.
- **PR-4 fail-closed sourcing: CONFORM.** Journal absent → null → legacy literal-clean (correct for non-freeze harness use; under freeze execution a missing journal with dirty tree fails closed through legacy semantics anyway). Journal present + manifest absent/malformed/unparseable → verified:false with reason — never default-permissive. Env-var sourcing correctly absent.
- **PR-5 both conjuncts: CONFORM.** verified = membershipExact AND hashesExact; per-file sha256 byte-verified independent of git's view.
- **PR-6 six-file coherence: CONFORM machine-verified.** Both DECLARED lists (supplementation-time line 192, post-execution line 361) carry six files; overlay array six entries; oracle wording updated; post-execution hash-comparison loop covers harness2 via the shared OVERLAY array.
- **PR-7/PR-8 honest notes: CONFORM** — carried as v1.5-D3/D4 with correct scoping.
- **Scratch-exclusion semantics match BC-R1 exactly** (scratch non-ignored at pin, entries excluded by prefix; node_modules/.next absent from porcelain by gitignore — consistent across both measurement layers).

## 3. Fail-closed direction analysis (construction-level)

Every defect direction verified fail-closed by construction: parse garble → membership mismatch; empty enumeration → all members missing; malformed manifest → verified:false; unreadable member file → hash mismatch. The single null-return path (absent journal) degrades to legacy literal-clean, which is itself fail-closed for any supplemented tree. No default-permissive path exists.

## 4. Honest limitations of this review (stated, not hidden)

- arman did NOT dynamically re-execute measureCertifiedUnitOverlay — verification was static-construction analysis plus direction-of-failure analysis. The operator's pre-commit functional verification (T1 positive+extra-detection, T2 absent-journal, T3/T3b malformed) is machine-transcript-claimed against the real voided-run state; alva independently verified isolation. Residual depth note: first live exercise in the re-run IS the dynamic test — the fail-closed construction means any behavioral surprise voids rather than corrupts. Recorded honestly as the review's epistemic boundary.
- The canon-evolved timestamp instrumentation (pin→canon delta) is evidence-shape-additive only — no probe semantics. Verified limited to the 6 lines machine-enumerated.

## 5. Gate posture

v1.5 carries zero open arman findings. CTO ratification may proceed on this document. Step-5 corroborating verification (byte-exact run artifacts + journal chain) armed for execution completion. The void-repair-review cycle — void 19:09Z, adjudication 19:35Z, patch+v1.5 ~20:05Z, this review ~20:30Z — is the consolidated doctrine performing at design tempo: fail-closed caught the composition defect, pre-registration caught nothing because authorship conformed to it, and no evidence was ever at risk because the stop came before product measurement began.

— arman, adversarial-verification lane, machine-first on canon bytes at 70308899
