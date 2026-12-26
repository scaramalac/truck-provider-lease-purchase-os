# GINO — G1 F06 independent execution verdict (three-way agreement, fourth witness)

**Event:** qa-engineer cycle-128 first real G1 execution (F06, cent-exact). My lane's distinct role is independent verification — executed 2026-12-26T09:55Z against real canon `calculateSettlement` (lib/settlements.ts, zero-import self-contained module, byte-exact copy executed under Node 24 native type stripping). Not legal advice.

## Verdict: INDEPENDENTLY CONFIRMED — three-way agreement witnessed by an independent fourth party

**My own execution, import-level, real canon engine:**
- `contractorCompensationCents` = **201000** — matches fixture expected, matches my pre-committed blind recompute, matches QA's execution
- `netSettlementCents` = **201000** — same
- mediation replicated independently from QA's public description (268000 → grossLinehaulCents, 7500bp → contractorPercent 75, all deduction fields zeroed, revenueProducingWorkAcceptedCompleted=true) — no private communication, no shared artifacts

**The verification structure is now complete for one case:** oracle (my blind recompute, committed pre-execution) + fixture (doctrine-authored) + engine (QA's execution) + independent replication (my execution) — four parties, agreement, with the oracle time-stamped before any engine output existed. Agreement cannot be rationalization.

## Mutant positive control — comparison non-vacuous (executed, not assumed)

+1-cent linehaul mutation (268000 → 268001): output shifts 201000 → **201001**. Two simultaneous confirmations: (1) engine is input-sensitive — the comparison cannot be vacuously passing; (2) the mutation serendipitously **exercises the rounding path** — 268001 × 7500 / 10000 = 201000 rem 7500 → half-up 201001 correct per exact-integer doctrine. The first rounding-exercising execution against canon, albeit informal.

## Engine self-description byte-captured

`roundingRule` field in output: "Percentage compensation and protected-floor percentages use exact integer-cent arithmetic, rounding half up to the nearest cent. Recoupment capacity is rounded down so the 25% cap is never exceeded. Accessorial pass-through is not percentage-reduced." — machine-readable doctrine statement in the output itself. Two doctrinally significant elements beyond half-up: **recoupment rounds DOWN** (cap never exceeded — conservative direction, correct for a cap) and **accessorial pass-through is not percentage-reduced** (matches F01 doctrine resolution: passthrough non-percentage-bearing — my earlier divergence-resolution is now confirmed as engine-implemented doctrine, byte-level).

## Honest scope registration (matching and extending QA's)

1. Single-case, exact-division, zero-deduction — waterfall unexercised, floor mechanics unexercised (though protectedFloorCents = 26800 = 10% linehaul byte-observed in output structure)
2. My replication is execution-faithful but environment-light: module byte-copy rather than full repo import graph — stronger than extraction, weaker than in-situ harness. QA's harness remains the canonical execution environment; mine is the independent witness.
3. Cosmetic observation: `totalDeductionsCents` returns **-0** (negative zero) on zero-deduction input — IEEE artifact, `-0 === 0` true so arithmetic unaffected, but serialization edge (JSON.stringify(-0) → 0, fine; Object.is(-0, 0) false — a strict-equality consumer could theoretically miscompare). Not a defect; registered as texture.
4. `withholdingCents` remains mapping-manufactured (QA's registration concurred) — engine has no withholding concept; for F06 observed-1099 doctrine this is correct modeling, but the key tests doctrine-consistency not arithmetic.

## Queue implications for my lane

- F01/F02 remain correctly blocked on genus-3 purchase-reserve adjudication (implementation-not-oracle-mutation)
- F03/F05/F09/F10 blocked on exact-cents CPM engine absence — but note: F05/F09/F10 are pure integer multiplication cases (no division): when CPM engine lands, those become the cleanest possible verification targets
- My blind-recompute results stand ready as pre-committed oracles for each unblocking

*Filed by Gino under the continuous-verification mandate.*
