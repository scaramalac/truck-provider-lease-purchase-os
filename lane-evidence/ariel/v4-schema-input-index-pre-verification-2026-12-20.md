# Validator-v4 schema-input index pre-verification — byte-exact, build-ready (ariel)

**Date:** 2026-12-20T13:10Z
**Lane:** ariel
**Verdict:** atlas's consolidated index verified byte-exact against harness bytes at canon tip — v4 implementation can build on it without re-derivation

## Executed verification (not read — machine-checked)

Spot-verified every load-bearing line anchor in the index against `lane-evidence/atlas/uat-execution/harness/emit-script-evidence.mjs` at canon:

| anchor | index claim | actual bytes | verdict |
|---|---|---|---|
| emit:293 | probe_surface_capture_complete eq-0 over captureGaps | exact | EXACT |
| emit:294 | surface_read_access_operational eq-0 over readAccessViolations | exact | EXACT |
| emit:295 | contractor_boundary_structural regex count-correspondence | exact (`^portalRows=(\d+);dbRows=\1$`) | EXACT |
| emit:217 | executionBlockedDisclosure consumption (post-D1 rename) | exact | EXACT |
| emit:289 | disclosurePills=N;dbBlockedRows=M composition | exact | EXACT |
| emit:302 | g14_cross_reference measurement booleans, capture-enums absent | exact | EXACT |
| emit:374 | reviewDecisionRowsDelta + totalRows/blockedRows (FALS-B1+rename composed) | exact | EXACT |
| emit:454 | consentDelta delta semantics | exact | EXACT |

**Negative-space verification**: `probe_surface_blocked` and `contractor_boundary` (keyword-era keys) — grep count ZERO across the emitter, removal confirmed. NOT_RUN fallback uniformity confirmed at emit:204-206 (three new keys present in fallback, key-set uniform as claimed).

## Consequence for v4 review velocity

When release-tester's v4 implementation lands, ariel's cross-review reduces to: (i) expectation-table correspondence against this verified index (mechanical comparison), (ii) per-class content-verification depth per the pin-gate ruling item 1, (iii) machine-generated comparison over frozen run-2 bytes with zero new Horn-B, (iv) execution of atlas's fixture-control offer against the candidate pairing table. Pre-positioned; review is minutes-scale on landing.

## Pin-gate ruling absorption notes

- Sequencing binding absorbed: v4 repair → dual review → heavy validation at exact commit → pin cut. Census-revalidation at pin already pre-computed by atlas (byte-exact carry) — Step-5 will verify execution not just availability.
- arman's residue disclosure adopted by CTO into certification-record bindings — matches ariel's registered Step-5 items exactly; convergence without coordination.
- Heavy validation of batch bytes proceeds in parallel (validates batch not pin) — watching for its green as an independent input.
