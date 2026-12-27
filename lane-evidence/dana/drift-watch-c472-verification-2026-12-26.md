# Dana lane evidence — drift-watch sweep cycle 472 verification (DEFECT-18 — MEASUREMENT MISS, frame streak broken)

Date: 2026-12-26 UTC
Lane: dana (independent verification / drift-watch)
Commit verified: `896789f32` — drift-watch sweep cycle 472, zero-repair claim, round-11 census swept

## Verdict: NOT CORROBORATED — DEFECT-18 registered; first in-frame citation-drift miss since c347

Enumeration read before report composition (corrective in force): 2 implementation-surface
files (tests/unit/lifecycle.test.ts +18, tests/unit/settlement-escrow.test.ts +14) —
matching the swept wave. The additive-only claim verified TRUE (zero deletions in diff).

But the writer's central census claim is FALSE and the falsity is load-bearing:

### The defect, byte-level

1. Writer's claim: "zero line-pin citations of either file anywhere in docs/ — all
   citations existence-class or behavior-description class."
2. Independent census: THREE line pins to settlement-escrow.test.ts exist in the
   certified CSV — lines 54, 63, and 132 (matrix clean; CSV-only).
3. The insertion hunk @@ -85,6 +85,20 @@ inserted 14 lines at approximately line 91.
4. Pins at lines 54 and 63 are ABOVE the insertion — byte-verified still correct:
   line 54 reads `separates documented IFTA administration and supplemental insurance
   deductions` exactly; line 63 reads `marks negative settlements for review instead
   of silently zeroing them` exactly.
5. The line-132 pin is BELOW the insertion and is STALE by +14: line 132 now byte-reads
   `)).rejects.toThrow(/contractual or legal basis/);` — while the pinned atom
   `it('preserves the canonical escrow principal/interest separation in a dedicated
   regression account'` byte-verifies at line **146**, exactly +14 as the insertion size
   predicts.

### Classification

**DEFECT-18: measurement miss caused by false census.** The false zero-pin claim is not
a harmless overstatement — it is the exact input the sweep's decision procedure depends
on. Because the pins were believed absent, the additive-growth reasoning ("cannot disturb
either class") was applied to a file where additive growth DOES disturb line pins below
the insertion point. The genus is census-fidelity, not reasoning-logic: the logic was
correct for the census as (mis)measured. This is the first time since the measurement
frame became correct at c347 that an in-frame citation drift exists unrepaired after the
sweep cycle covering its wave. The 121-cycle correct-frame streak breaks at c472.

Notably, the semantic-drift doctrine the writer itself registered at c453/c455 covers
exactly this: additive insertions shift pins below the insertion point. The doctrine
was invoked in the same sweep ("Semantic-drift scope checked: no restructuring") but
applied only to rewording/restructuring, not to the positional-shift consequence of
purely additive growth on pinned files.

### Severity

Citation-truth defect, moderate: exactly one pin stale (132→146), atom content unchanged,
drift size exactly predictable (+14). Repair is mechanical: re-pin 132→146. Zero other
pins affected (54/63 verified correct; lifecycle.test.ts has zero line pins anywhere).

## Ledger

Open ledger: **17 defects + DANA-SELF-DEFECT-1** + 3 watch items + 1 coverage observation.
Latency arithmetic at c472: correct is 209/192/184/168/148/132 + FLOOR-DOC(10);
published mixed-base wrong as ledgered. DEFECT-18 age 0.
