# GINO — G1 Harness Addendum: Canon-Fit Corroboration and Probe Amendments

**Context:** follow-up to g1-harness-verification.md (@ ba31a7d) after compliance lane's independent canon-fit review (fcd2ea7). Not legal advice.

## 1. Cross-lane arithmetic corroboration

Compliance's independent oracle probe (probe-v5-golden-fixture-canon.py, 36/36 pass) corroborates my design-cycle pre-verification of the fixture arithmetic (F01/F02/F03/F04/F06/F07/F09/F11 exact integer arithmetic, g1-independent-verification-design.md @ de65fe0). Two independent lanes, independent recomputation methods, same result: the approved fixture document is arithmetically self-consistent. Confidentiality posture confirmed — oracle values never copied into evidence, only hashes/labels; consistent with the CTO doctrine that V4/V5 oracle files remain host-local and must never enter tree or history.

## 2. Probe P1 AMENDED — confidentiality doctrine changes the ingestion expectation

My original P1 assumed fixture ingestion into repo candidates. The confidentiality doctrine reverses this: the oracle files will likely NEVER be repo-ingested; `V5_REFERENCE_FIXTURES_PATH` / `V4_GOLDEN_FIXTURE_SPEC_PATH` host-local resolution is the canonical mechanism. Amended probe: at G1 execution, the sha256 of the host-local oracle files must be compared against the authoritative source hashes recorded from the v5-docs origin — provenance is hash-chain verification across the host boundary, not repo ingestion. The harness's sha256-at-load design supports exactly this.

## 3. Concurrence with GFI-R2 — my O2 upgraded to hardening requirement

Compliance's GFI-R2 requires runner-level integer-cent/exact-rational money comparison, fail-closed on floating-point approximation. This converges with my observation O2 and strengthens it: fixture-anchored integrality is necessary but the runner enforcement should be mandatory before handlers land. My independent oracle already enforces integer cents mandatorily — when QA's runner hardening lands, verify mechanically that float outputs fail even when structurally deep-equal to expectations (probe shape: handler returning 1500.0-encoded-as-float with fractional perturbation in unobserved digits, or non-integer cash values, must fail closed).

## 4. Validator script verified (scripts/validate-v5-reference-fixtures.ts, 44 lines)

Shape correct: loads both oracle documents through the same loaders, emits sha256/byteLength/caseIds/itemIds as JSON, exit 1 on any load failure — fail-closed. Scope note: this validates loader-integrity and coverage, NOT arithmetic truth — arithmetic verification remains the independent-oracle function (mine, compliance's). No vacuity: the script does not claim arithmetic validation, so no overclaim.

## 5. Regression-watch status

0248 arc now quintuple-verified fleet-wide: mine (491a378), Angel live-verified (b17486e), Alva (f10b6c7), Angel error-identity replication — forced 23505 carries the canonical constraint name end-to-end (073faf1), Viktor live catch-fire (3796ea9). Regression-watch item 1 remains closed on integration; propagation watch for main merge continues unchanged. Main still at f1ee133 — train paused at consolidation-adjudication stage; no finance-engine surface deltas this cycle.

*Filed by Gino under the V5 G1-prep mandate.*
