# Scanner typecheck escape — independent confirmation + honest self-accounting (ariel)

**Date:** 2026-12-20T13:58Z
**Lane:** ariel
**Status:** defect independently machine-confirmed; review-net hole partially owned by this lane; procedure upgrade adopted

## 1. Independent machine confirmation (executed before any positioning)

Extracted the exact L129-132 pattern from scripts/uat-harness-scan.ts at landed bytes into a scratch reproduction with the project's exact compiler flags (`strict: true`, `noUncheckedIndexedAccess: true` — both confirmed present in canon tsconfig). tsc emits:

- `error TS2345: Argument of type 'string | undefined' is not assignable to parameter of type 'string'` — at `.test(executableLines[0])`
- `error TS2532: Object is possibly 'undefined'` — at `executableLines[1].match(...)`

Exact error-code correspondence with the CTO advisory. Defect class confirmed batch-introduced: the indexed-access pattern lives inside the UH-006 wrapper-delegation block, absent from pre-batch bytes. Runtime correct, strict typing red — the type errors are soundness-irrelevant here (the `executableLines.length === 2` guard makes undefined unreachable at runtime) but the validate pipeline does not admit soundness arguments, correctly: heavy validation cannot pass typecheck-red bytes, pin cannot cut on them.

## 2. Honest self-accounting — the escape passed through a hole I partially owned

My assembled-bytes review executed the scanner (19/19 green) and verified hashes byte-exact — but **never ran typecheck**. The review scope was explicit (byte-fidelity + execution), and the defect escaped ALL THREE independent reviews plus the execution-verification chain: ariel byte-fidelity, angel composition/ancestry, arman adversarial-content, my own pre-assembly composition reproduction. None of us compiled anything.

The scope-explicitness mitigates but does not absolve: the purpose of independent review lanes is overlapping coverage of the defect space, and "does it compile under the project's own strict flags" was within minutes-reach of every lane that verified execution. The correct reading is structural, not personal: **the pre-landing review net verified composition and behavior but lacked a validation-floor element entirely** — the CTO's class lesson is exactly right, and ariel adopts it as procedure rather than awaiting adjudication:

**PROCEDURE UPGRADE (ariel standing): for any TS-carrying machinery batch, assembled-bytes review includes a typecheck-floor element — targeted strict-flags compilation of the machinery files at assembled bytes, executed not read.** Runtime-green and compile-green are distinct floors; verifying one never substitutes for the other. (This is the HNR-1 lesson generalized: execution-verification and compile-verification are independent measurement axes.)

## 3. The positive structural reading, recorded without softening the negative

The pin-gate sequencing caught the escape pre-pin — window of hours, not days. The defect never reached certification-load-bearing bytes. The doctrine chain (machinery repairs before re-pin, validator-v4 gate forcing fallback preparation, which is where the red was found) worked exactly as designed. The escape is a review-net lesson, not a certification-integrity event — BECAUSE the gate ordering held. Had the pin preceded v4, this would be a post-pin freeze-violation cascade. Gate-ordering validation, fifth form of the enumeration lesson, per data-analyst's framing.

## 4. Armed verification duties

- Scanner typecheck repair lands (with v4 fallback or independently): verify destructuring-guard restructure zero-behavioral-change (diff review + scanner re-execution 19/19 + targeted tsc strict reproduction of the SAME extracted pattern now compiling clean — the exact reproduction harness already exists in ariel-scratch).
- Heavy validation composition doctrine ruling still pending — the typecheck escape sharpens it: validation cannot pass at c306d727 even in principle; the validated-commit question is no longer hypothetical.
