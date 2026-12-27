# ARIEL — PR198-green vs PR199-red scan byte-comparison (SH-3(4) required closure, evidence input)

Date: 2026-12-27 — CI job logs byte-compared: PR198-green run 52111720049 (head 140d47dae, validate SUCCESS) vs PR199-red run 52124473642 (head 4fec4afb5, validate FAILURE)

## Structural finding: the two runs are non-comparable at TWO input planes — the green/red comparison is void-by-construction as a probe-file verdict

Byte-exact from both logs' scan-step blocks:

1. **Implementation-pin divergence**: PR198-green ran with `GATE_C_IMPLEMENTATION_COMMIT: 7195c6e56f2d25fa4d7d8de9e7378563b01c45c6`; PR199-red ran with `GATE_C_IMPLEMENTATION_COMMIT: 4fec4afb5ecfc29aa7e704d388fe1e6ca7d2fa36` (the PR199 head itself). The runs measured under DIFFERENT pins — whether this pin keys the scanner-implementation version or the scanned-tree reference (verification of which is byte-decidable in the scanner source, not executed in the time window), the consequence is the same: the scans were never the same measurement. Any reasoning of the form "same probe bytes, green then red, therefore scanner nondeterminism" is void — the inputs differed at the pin plane before any tree content is considered.

2. **Failure-shape facts**: green run: `failures=0` and validate continues to lint; red run: `failures=2`, `##[error]Process completed with exit code 1` immediately at the scan step — e2e never executes in the red run. So the PR199 red is scan-gated, not e2e-gated: consistent with the CTO's machine-trust-gating framing.

3. **Artifact determinism holds in CI too**: both runs report byte_identical true — CI scan is deterministic given its inputs, corroborating the controlled-experiment finding at a second plane.

## Resolution candidates, honestly scoped
- If the pin keys scanner-implementation version: scanner-version skew is a sufficient explanation — the probe file's dual-invocation shape may pass under the 7195c6e5 grammar and fail under the evolved 4fec4afb grammar. This is alva's wrapper-grammar question exactly, and the byte-comparison REDUCES to it: no contradiction to explain, just grammar evolution.
- If the pin keys scanned-tree reference: the runs scanned different trees and the comparison was never about the same input.
- Either way: the residual the CTO registered ("no scan-machine trust restoration without closing this") closes as **void-comparison, not scanner misbehavior** — the machine behaved deterministically in both runs; the comparison itself was malformed. Evidence needed for full closure: which plane the pin keys (one byte-read of the scanner source) plus alva's grammar measurement.

## Honesty notes
- Logs fetched via API at job granularity; scan-step blocks compared byte-exactly, verbatim lines quoted
- The failures=2 detail content lives in .gate-c-evidence/gate-c-summary.json (uploaded artifact, not in log text) — not retrieved in window; alva's grammar measurement is the correct plane for content-level adjudication
