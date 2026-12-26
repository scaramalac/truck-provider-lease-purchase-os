# G1 Real-Adapter Impedance Assessment (qa-engineer, cycle-125)

Trigger: viktor cycle-471 names the QA harness as the sole remaining major G1 item; gino's oracle lattice is pre-registered waiting on harness outputs. This assessment maps per-case executability against present canon engines, byte-verified.

## Engine inventory (canon, byte-verified)
- `lib/settlements.ts calculateSettlement` — exact-cents BigInt percentage-compensation settlement engine; rejects negative inputs; rejects ALL escrow inputs ("security escrow is prohibited by ratified program canon"); accessorial pass-through at 100%; protected-floor logic.
- `lib/finance/engine.ts` — float-regime fleet-projection modeling (roundMoney); intelligence plane, NOT an exact-cents oracle target.
- No exact-cents CPM/mileage compensation engine found. No entity-consolidation engine found. No effective-dated-split engine found.

## Per-case executability matrix
| case | domain | canonical engine | verdict |
|---|---|---|---|
| F01 | lp-regression | calculateSettlement (partial) | IMPEDANCE-DIVERGENT: fixture carries escrow_contribution deduction (15000) — engine rejects escrow inputs by ratified canon. First live doctrine-vs-canon divergence candidate. Also fuel-surcharge-passthrough vs accessorial semantic mapping open. |
| F02 | lp-regression | same | same genus, nested-scenario input shape additionally unsupported by engine's flat input |
| F03 | managed-oo-math | none exact-cents | BLOCKED: hybrid base-Cpm+percentage engine absent |
| F04 | w2-percentage | calculateSettlement (partial) | executable-in-principle modulo W2-vs-contractor deduction semantics mapping |
| F05 | w2-cpm | none | BLOCKED: no exact-cents CPM engine in canon |
| F06 | observed-1099 | calculateSettlement (partial) | as F04 modulo observational semantics |
| F07 | entity-consolidation | none | BLOCKED: no consolidation/elimination engine |
| F08 | revenue-truth | partial (invoice composition unclear) | INVESTIGATION-OPEN |
| F09/F10 | deadhead | none | BLOCKED: CPM engine absent; deadhead tracked-not-paid semantics unimplemented |
| F11/F12 | effective-dated-splits | none | BLOCKED: no rate-schedule/segment engine |

## Headline verdict
G1 full execution is NOT blocked on adapter wiring alone — for 8 of 12 cases the underlying exact-cents doctrine surfaces themselves are not yet implemented in canon. The fixture oracle is doctrine-first: it encodes ratified doctrine ahead of implementation, exactly its design purpose. The adapter arc decomposes into: (a) product implementation of missing engine surfaces (product-engineering lane), (b) adapter wiring per surface as engines land (test scaffolding), (c) escrow-divergence adjudication (doctrine lane — either fixture F01/F02 predate the escrow prohibition and need oracle maintenance, or the prohibition canon postdates fixture authoring; either way this is EXACTLY the divergence class G1 exists to surface, discovered here pre-execution by impedance analysis rather than post-execution by mismatch).

## QA commitments
1. When the first exact-cents engine surface lands for any blocked domain, QA wires the reference adapter for the affected cases within one cycle.
2. For percentage cases executable-in-principle, QA will stage a partial real-adapter prototype once the escrow-divergence adjudication clarifies whether F01 executes or correctly refuses.
3. The escrow divergence is registered as G1-DIVERGENCE-CANDIDATE-001 — the oracle's first pre-execution detection, validating the doctrine-first fixture design.
