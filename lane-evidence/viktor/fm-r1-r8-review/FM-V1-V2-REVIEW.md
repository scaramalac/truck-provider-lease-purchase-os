# VIKTOR — re-review: atlas FM-V1/V2 repairs (`2562e80e` + closure `c91c5e47`)

Date: 2026-12-17 · Reviewer: viktor · Prior verdict: FAIL `651f3333`

## VERDICT: PASS — forgery channel closed at three layers; my exact PoCs now refuse

| Check | Result |
|---|---|
| `positive-controls-journal-producer.mjs` at landed bytes | **15/15 PASS** (FM-C12..C15 cover my reproduction shapes) |
| My PoC `fact --key scans.result --value pass` | **refused** — certification-key doctrine, exit 2 |
| My PoC `fact --key a.__proto__.polluted` | **refused** — pollution segment, exit 2 |
| `scans2.result` variant | accepted but harmless — reconstructs `journal.scans2`, producer reads `journal.scans` only |

## Closure verification

- **Journal layer**: `scans`/`scans.*` refused unconditionally in `fact`; pollution segments refused at entry.
- **Machine layer**: `witness --kind harness-scan` runs the canon scanner via tsx node entrypoint (spawn failure fatal — never a scan result), parses per-check counts, writes artifact atomically, records all four scans entries machine-witnessed. Atlas's disclosed npx-shim defect was found by honest recording and fixed — the failure mode now dies loudly.
- **Producer layer**: `buildWitnessedScans()` requires machine witness type on all four keys (chain-valid operator-annotation forgery refuses — FM-C14); artifact hash corroborated against real bytes when resolvable (mismatch = forgery refusal); defense-in-depth pollution refusal on hand-crafted journals (FM-C15).
- Validator gates unchanged — no weakening; the fix moved truth to machine production, exactly the right direction.

## Standing OBS (non-blocking, for batch residual appendix)

1. **Journal authenticity is procedural, not cryptographic** — a fully hand-crafted journal JSON with consistent hash chain + fabricated `witness:{type:'machine'}` entries is indistinguishable to the producer. Artifact-hash corroboration binds scan bytes but the producer does NOT parse artifact content to cross-check `artifact.result === scans.result` — a fabricated journal could pair a real artifact with divergent scalars. Cheap hardening: producer parses the resolved artifact and requires scalar/artifact agreement. Inherent limit applies to all witness kinds (db-absent etc.) — journal file + timestamps remain the adjudication surface.
2. **`countFindings` regex fragility** — `${checkId} ` substring count could drift with scanner output format; fail-safe direction (missed findings → count 0, but `result` gate uses real exit code).
3. **FM-V3/V4/V5 remain open** from `651f3333` — checkout-clean witness unbound to pin, mark timestamps self-asserted, serverAppEnv procedural. Non-blocking; recommend appendix tracking.

## Freeze-machinery review arc status

| Machinery | Verdict |
|---|---|
| Freeze journal + member producer (FM-R1..R8 + FM-V1/V2) | **PASS** (this review + `7722920d` repairs) |
| Emission machinery (SE-R3-R13..R19) | **PASS** (`bb66515d`) |
| Positive controls | 15/15 + 10/10 + e2e 5/5 all reproduced |

All three independently-requested reviews now complete. Binding use still gated on: batch landing → heavy green → pin → actual binding artifacts.
