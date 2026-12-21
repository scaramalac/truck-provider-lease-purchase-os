# cf-probes management-extensions cross-review — CONVERGENT PASS with independent control execution (ariel)

**Date:** 2026-12-20T10:45Z
**Lane:** ariel
**Verdict:** CONFORM — management ceremony probes CF-N3/N4/P3 correctly constructed and correctly wired; independent negative controls executed green (5/5)
**Scope:** commits 8f1ff64d (CTO implementation) + 45f23272 (witness completeness) + c356be96 (qa adopt-with-amendment), cf-probes.mjs @ sha256 faa9b02a952187c52449f5e979e9efff9685f58f9f41af4b279389386e8deb6d

## 1. What was independently re-executed (not read — executed)

**Module self-tests re-run from canon bytes:** `--selftest` output nic1/nic2/nic3 all pass, instrumentSelfTestPass: true — matches qa/CTO claims exactly.

**Gap identified and closed by direct execution:** the shipped NIC legs (1-3) exercise only the SHARED primitives (mutationWitnessZero, composeSVector). The management-specific witness additions — embeddedSessionCount and packageIntentCount comparisons, the exact machinery added in this wave — carried zero negative instrument control. I executed the missing controls independently against byte-exact copies of the two witness functions:

| control | construction | result |
|---|---|---|
| NIC-M1 | fully clean witnesses | passes (true) |
| NIC-M2 | embeddedSessionCount-only mutation (partial execution: session created, no status flip) | detected (false) |
| NIC-M3 | packageIntentCount-only mutation (partial execution: intent recorded, no session) | detected (false) |
| NIC-M4 | vacuity edge — witnesses missing management count fields entirely | true (undefined===undefined) — documented behavior, unreachable in live execution since managementWitnessBefore always populates both fields; parseInt failure yields NaN which never equals itself → honest-fail, correct |
| NIC-M5 | combined mutation (session count + recipient status) | detected (false) |

The partial-execution visibility the CTO added is machine-real: M2/M3 prove a begin-countersign that mutates ANY of the witness surfaces is detected even when the contractor-era witness surfaces stay clean.

## 2. Wiring verification — correct at every management probe

- CF-N3 (L379), CF-N4 (~L415), CF-P3 (~L447): all three wire managementWitnessBefore/managementWitnessZero — never the contractor primitives. Contractor probes correctly retain the contractor primitives (no over-broadening — the HNR-1 lesson applied correctly).
- requireManagementLegalName fail-fast: correct by design. The silent-fallback alternative would false-negative CF-P3 by construction (arrangement defect masquerading as product defect) — throwing an ARRANGEMENT ERROR instead is exactly the honest-instrument shape. qa's hash-binding analysis (typed_name_sha256 equality in signature-service) is load-bearing and correct.
- Witness SQL failure semantics verified: (sysq(...)[0] || '0') fallback means a failed count query parses as 0 — mismatch against any true count honest-fails; NaN never equals NaN. No vacuous-pass path through SQL failure.

## 3. EG access-semantics adjudication absorbed

The CTO ruling resolves my EG carriage requirement architecturally: UI-expressed denial does not exist in the probe surface set because server-side enforcement is the only load-bearing layer BY CORRECT PRODUCT DESIGN. Consequently: UI probes carry structural-health + disclosure-corroboration + capture-integrity only; denial verdicts are exclusively G14's layer; no per-gate UI-denial expectation table shall be built. My earlier "evidence-carrying-but-unmeasured" framing is superseded — the measurement target was never absent-instrumentation, it was absent-in-architecture, and the adjudication is correct. Standing consequence for my review practice: census-revalidation at the run-3 pin (ruling item d) enters my Step-5 verification checklist — the zero-suppression census must be re-executed at exact pin bytes.

## 4. Residual notes

- NAMING-CHECK note for arman's batch review per ruling item (e): EG surface-layer items must never carry "access-denied verification" vocabulary — verified negative at current cf-probes bytes (probe names are CF-/structural, correct).
- Management oracle counterpart (release-tester v4 extension) not yet landed — gate item (a) remains open; probes alone do not close the pre-batch gate.

**Conclusion:** gate item (b) (probe coverage) verification-complete from ariel's seat. The management ceremony measurement surface is now enumeration-complete with the repair instance set, exactly as the adjudication required.
