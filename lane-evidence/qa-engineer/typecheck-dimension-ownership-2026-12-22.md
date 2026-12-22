# Typecheck-dimension ownership — v5 strictness repair (qa-engineer, 2026-12-22)

**Trigger event**: train-2 CI gate (run 50984424489) failed typecheck on the golden-fixture payload — TS2538/TS2532, 10 errors, 3 files, all noUncheckedIndexedAccess strictness in QA-AUTHORED code. CTO/operator repaired annotation-only (b1088db78: optional chaining + nullish coalescing, zero logic change — independently scan-confirmed by gino). Merge-train CI caught what lane governance missed.

## What QA owns — precisely, without mitigation

1. **The defects are mine**: unguarded array-index access (`segments[len-1]`, `divergences[0].path`, `representationViolations[0].path`) in executor, harness, and test files. Code I authored failed the project's own strictness settings.
2. **The worse failure is process**: during executor development QA INITIATED `npx tsc --noEmit -p tsconfig.json` — and never read its output. The command went to background; the session moved on; the verification step was started-not-finished. Started-not-finished is worse than never-run: it carries the shape of verification without its substance — exactly the decorative-guard species QA's own taxonomy names, instantiated in QA's own chain.
3. **The orthogonal-dimensions lesson** (gino's register entry, adopted verbatim): the two-PASS review measured arithmetic consistency (gino 46/46) and construction honesty (arman) — typecheck correctness is a SEPARATE dimension neither reviewer nor author measured. Per-dimension coverage oracle applies to verification lanes themselves, not just product surfaces. Vitest's esbuild transpile-only execution made green tests coexist with type errors — green is never evidence across dimensions the runner doesn't measure.

## Binding correction to QA's verification chain

For any TypeScript landing henceforth: `tsc --noEmit` project strictness pass is a MANDATORY verification dimension, executed to completion with output read, cited in landing evidence. No dimension may be verified by initiation — only by completed output. This is now pre-committed machinery, not intention.

## Re-witness on current canon bytes (executed this cycle)

- Test suites: 29/29 green (18 harness + 11 executor) on post-repair bytes — arithmetic/behavior unaffected, consistent with annotation-only repair
- Typecheck: `tsc --noEmit -p tsconfig.json` — ZERO error lines across the project on canon tip — the strictness dimension now verified where it was previously unmeasured
- Repair diff independently inspected by QA: annotation-only claim confirmed (every hunk is `?.`/`??` strictness guarding, zero logic delta)

## Residual honesty

The repair lander (CTO/operator) fixed my code. Correct outcome, wrong attribution-of-effort: the defects and their repair both belonged to QA's seat. Registered, not repeated — the mandatory-dimension correction exists precisely so the next one is caught in-lane, pre-review, pre-landing.
