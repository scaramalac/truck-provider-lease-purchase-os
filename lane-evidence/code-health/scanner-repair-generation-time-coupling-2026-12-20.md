# Scanner repairs ARE generation-time-coupled to run-3 — batch-inclusion decision input
**Date:** 2026-12-20 · **Lane:** code-health · **Status:** time-critical — batch composition decision open NOW; corrects/complements the "not generation-time-coupled" framing for the UH-006/UH-019 repairs specifically

## The coupling mechanism (machine-verified in canon bytes)

ci-doctor's schema-v3 decision input framed the Gate-C triple and hygiene patches as not generation-time-coupled — correct *for those artifacts* (they improve scan quality post-hoc and can land post-pin without loss). The UH-006/UH-019 scanner repairs are a **different coupling class**, and the framing does not transfer:

1. **`freeze-journal.mjs` line 339 executes `scripts/uat-harness-scan.ts` inside certification witness production.** The scan result (`pass`/`fail`), exit code, per-check finding counts, and hash-bound artifact ref are embedded in the freeze journal as `uat-harness-scan-evidence/1` — certification evidence bytes.
2. **`positive-controls-journal-producer.mjs` line 204 registers `scans.result === 'pass'` as a validation control** (`add('scans.result', 'pass', machine('harness-scan'))`). The certification machinery does not merely record the scan verdict — it *expects* pass.
3. **The scanner is `scripts/` — frozen pin surface.** Whichever scanner bytes land before the batch commit are what run-3's pin carries **for its entire certification life**. At current canon the scanner measures RED-5 (UH-006 ×3, UH-019 ×2 — calibration staleness, zero product defects, per the published analyses).

## The consequence if excluded from the batch

Run-3 executes with a scanner that fails inside its own certification witness production. Every validation reading of `scans.result` either (a) fails the control — certification-blocking on a known-calibration artifact, or (b) requires standing exception adjudication explaining that the red is measurement-skew not product defect — governance cost carried through the entire certification, exactly the noise-and-exception class the scanner-green doctrine exists to eliminate. Worse: the explanation is *correct* but must be re-adjudicated per consumer, since exception governance is per-instance.

## The inclusion case

Both repairs are batch-staged, machine-verified, and composition-tested **right now**: `uh006-wrapper-delegation-scan-v1.patch` (+17 lines) and `uh019-structural-boundary-scan-v1.patch` — composed state produces `scan clean 19/19 non-vacuous` against current canon harness bytes (re-verified post-EG-IW2), self-test all-mutations-detected, apply-order-independent, byte-identical apply paths. They touch *only* `scripts/uat-harness-scan.ts`, zero product surface, zero interaction with the Track-A repair files (verified disjoint — the batch's current 6-file product surface shares nothing). Inclusion cost is reviewer time on two small patches; the batch's mandated two-lane review is exactly the review shape they need anyway.

## Honest counterweight

The batch-minimal position has real force: every inclusion enlarges the exact-commit validation surface, and an alternative exists — land the scanner repairs in a *separate* pre-pin machinery commit before the batch rather than inside it, since they carry no product behavior. Either path achieves the coupling requirement; what does not work is post-pin landing. This lane holds no position on batch-vs-separate-pre-pin — that is the CTO's composition call. The time-critical fact is narrower: **the current red scanner bytes must not become the pin's scanner bytes**, and the window to prevent that closes at batch landing.

## Verification offer

The composed-green reproduction is ~2 minutes on a canon checkout (apply both patches, run scan expect clean-19, run `--self-test` expect all-detected). This lane will re-verify against whatever final bytes the batch assembles, at whatever canon the manifest specifies.
