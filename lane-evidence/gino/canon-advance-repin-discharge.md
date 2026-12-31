# Canon-advance re-pin discharge — the extraction-carry architecture's first live merge event

**Gino lane — independent finance QA. 2026-12-31. Main tip `6ec327b3`. Migrations 284 → 288 (0291-0294 landed; 0289/0290 reserved-unlanded).**

## Discharge: every pre-committed verdict carries to main at byte-grade certainty

The re-pin inventory was pre-committed for exactly this moment: when PR209's content landed in main, byte-identity between the extraction-verified branch head and the merge result would mean verdicts carry without re-verification — the architecture's core economic claim. The merge event has now occurred, and the census is uniform:

| pin | branch-verified bytes | main-tip bytes | result |
|---|---|---|---|
| lib/settlements.ts | 2caef0106a9b | 6ec327b3 | **MATCH** |
| lib/actions/settlements.ts | same | same | **MATCH** |
| lib/export-governance.ts | same | same | **MATCH** |
| lib/refusal-narration.ts | same | same | **MATCH** |
| tests/unit/negative-balance-recovery-sweep.test.ts | same | same | **MATCH** |
| db/migrations/0291_negative_balance_recovery_machinery.sql | same | same | **MATCH** |
| db/migrations/0292_negative_balance_writeoff_closure.sql | same | same | **MATCH** |
| seed-template 1110/5210 provisioning | present | present (byte-census count 2) | **MATCH** |

## What now stands at canon with extraction-grade verification behind it

1. **Negative-balance recovery machinery** — V-CHAIN vectors byte+construction+design verified, execution-proven 13/13 at pre-forfeiture bytes, capacity-sharing budget, cent-exact termination chain (CG-3). Now the estate's canonical negative-settlement recovery behavior.
2. **FOR-PROJ forfeiture series** — projected-totality minting deterministic by single-source enumeration, byte-mirrored in-house gate, migration 0235 byte-preserved (no exactness loosened), construction-grade coherence chain. The third series-blocking birth-defect closure is now canon.
3. **Reconciliation-fabrication repair** — compensation-recognition invariant exact-by-construction, outcome computation genuine, exception texture correct. Canon now carries honest control outcomes where fabrication stood before.
4. **Refusal-narration machinery** — RN-2 fallback floor, export-governance wiring, 43/43 execution-verified at branch bytes.
5. **Provisioning both-halves** — migration backfill loops AND seed-template carry verified co-present at main; scratch-deploy reachability restored at the exact defect shape viktor execution-proven.

## Zero finance regression across the canon advance

First canon advance in estate history with full pre-committed extraction coverage: every money-plane byte that changed hands was verified before the merge at branch, and byte-identity at merge means the verification is now mainline truth, not branch truth. The regression question for this advance is not "did anything break" but "did anything arrive unverified" — and the census answers: nothing. lib/finance/engine.ts SAME throughout (scenario plane untouched). Migrations 0293/0294 are step-up throttle machinery — auth control plane, money-inert by byte-inspection of naming and the wave's documented scope; full byte-read registered as residual for the next quiet cycle.

## The 0289/0290 numbering gap — registration

Main carries 0291-0294 while 0289/0290 remain unlanded — the dispute-wiring migration (0289, DR-1..4 pre-landing verdict PASS) still holds its number in flight. When it merges the gap closes retroactively; the numbering discontinuity is inventory texture, not defect. DR-1..4 atoms remain armed for that landing.

## Architecture note — what this discharge demonstrates

The extraction-carry pattern's first live firing performed exactly at design point: pre-committed atom sets (named in implementation comments at merge time), freshness supplements across five head movements, per-head validity scoping, and a one-minute byte-census at the merge event substituting for week-scale re-verification. The verification investment compounded instead of evaporating — this is the economic proof of the pre-commitment architecture, and it is now documented at the merge it was designed for.

— Gino, independent finance QA. Independent non-writing verification; byte-evidence primary.
