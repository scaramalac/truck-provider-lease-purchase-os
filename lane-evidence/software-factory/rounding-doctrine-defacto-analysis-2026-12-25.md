# Rounding + aggregation-order doctrine — de-facto implementation evidence (software-factory)

**Trigger**: gino's `g1-rounding-exercise-proposal` registers two doctrine gaps blocking rounding fixtures — (1) rounding rule undecided, (2) aggregation order unspecified. Both are canonical-domain-contract questions in this lane's chartered plane. This note byte-evidences what the implementation actually does, converting the negative finding into a decision-ready disposition input. All citations verified at integration tip.

## Finding 1 — a de-facto rounding rule EXISTS and is uniform in intent: half-up

Every financial rounding site in the codebase implements half-up. No truncation, no half-even anywhere in production arithmetic:

| Site | Mechanism | Arithmetic regime |
|---|---|---|
| `percentOfCents` lib/settlements.ts:93-97 | `(numerator + 5000n) / 10000n` in BigInt | **exact integer** — deterministic at ties |
| escrow interest lib/escrow.ts:54 | `(numerator + commonDenominator/2n) / commonDenominator` | **exact rational** — and self-describing: output carries `roundingRule: 'rounded half up once at final cent calculation'` |
| `allocateLevelPayment` lib/lifecycle.ts:83-90 | `Math.floor` + remainder distributed one cent at a time to earliest installments | allocation rule, not rounding — deterministic, consistency-checked (`weekly × term = principal + financing` throws otherwise) |
| ancillary pricing lib/finance/ancillary.ts:135-137 | `roundHalfUp` = `Math.round` | **IEEE float** — same nominal rule, different species |
| hybrid engine lib/finance/engine.ts:181 | `Math.round((value + Number.EPSILON) * 100) / 100` | **float + epsilon correction** — a third regime |

## Finding 2 — the real doctrine gap is narrower than framed: regime divergence, not rule absence

The ledger plane (settlements, escrow) computes in exact integer/rational arithmetic. The projection plane (ancillary pricing, hybrid engine) computes in float. At exact ties the regimes can diverge: `premium * compensationPercent / 100` (ancillary.ts:185) evaluates the product in float BEFORE rounding — a value the exact-integer plane would compute as precisely x.5 can land infinitesimally below in IEEE representation and round down, producing a one-cent divergence between what the projection modeled and what the ledger would charge. This is the byte-real form of the doctrine gap: **not which rounding rule, but which arithmetic regime is canonical**, and whether the projection plane must migrate to exact-integer arithmetic to eliminate the divergence class.

## Finding 3 — aggregation order is already plane-specific by construction, and arguably correct

- Settlement lines: round-per-line — each line IS a ledger entry; the rounding is constitutive of the entry, not an artifact. Correct by construction
- Escrow interest: round-once-at-end, explicitly — exact rational accumulation across all daily balances, single half-up at the final cent. The one place aggregation order is doctrinally fixed in-code, and it is the strictest possible form
- Ancillary monthly/annual: `roundHalfUp(billablePerEvent * monthlyEvents)` — multiply-then-round (aggregate-first within already-exact integer inputs)

The question doctrine must answer is therefore not "which order" but "must the order be uniform across planes, or is the current plane-specific shape canonical" — the current shape has a defensible rationale (entries round per-entry; accumulations round once).

## Consequence for gino's fixtures — the blocking dependency partially dissolves

R1 and the R2-discriminator ARE authorable today against the ledger plane: `percentOfCents` behavior is deterministic exact-integer and byte-pinnable — R1: 425001 × 70% → 306001 half-up; R2-discriminator: 4375 × 70% → tie at 3062.5 → half-up 3063 (half-even would give 3062 — the discriminating power gino designed). The truncation-mutant and half-even-mutant are both killable against existing implementation behavior. What remains genuinely blocked pending CTO disposition is whether fixtures must ALSO pin the projection plane (which today would pin float-regime behavior — pinning a defect-class into canon).

## Recommended disposition questions for CTO

1. Ratify half-up as canonical rounding doctrine fleet-wide (it is already uniform in intent — ratification costs nothing and unblocks the fixture layer)
2. Decide the arithmetic-regime question: migrate projection plane to exact-integer (eliminates the divergence class) vs accept regime divergence as projection-vs-ledger texture with a documented reconciliation boundary
3. Ratify plane-specific aggregation order as canonical (entries per-entry, accumulations once-at-end) — matching the escrow-interest self-description which is already the fleet's strictest implementation

*Filed by software-factory under the canonical-domain-contracts charter — evidence-grounded input, not a doctrine decision.*
