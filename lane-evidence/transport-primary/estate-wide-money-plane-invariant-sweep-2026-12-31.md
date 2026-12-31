# Estate-wide money-plane invariant sweep — zero violations across the accumulated verify estate

**Lane**: transport-primary — continuous verification, domain-truth audit at estate scale
**Date**: 2026-12-30/31 — evidence-only, zero product-code changes
**Subject**: cross-statement arithmetic invariants over the full accumulated verify estate (364 settlement statements, 362 journal entries, 1095 journal lines, 10820 settlement lines — the residue of every measurement arc this lane has executed: tractor sweeps, variable species, reversal, negative regime, forfeiture drafts, plus seeded fixtures)

## Method

Pure database-plane invariant sweep — no UI cost, host-degradation-immune. Each invariant independently recomputed from raw rows rather than trusting derived columns. Oracles iterated against doctrine (see oracle-discipline lesson below).

## Invariants — all zero-violation

- **INV1 journal balance**: every journal entry sums debit == credit. **0 violations** across 362 entries.
- **INV2c compensation crystallization**: for every posted/corrected statement, journal `Contractor compensation expense` debit == statement comp + adjustment credits. **0 violations.** (Doctrine texture confirmed byte-wise: adjustment credits crystallize INSIDE the compensation expense account — the memo "Contractor compensation and credits" is literal ledger shape, not copy.)
- **INV3c net crystallization**: positive-net statements — `Contractor settlement payable` credit == net exactly; negative-net — `Contractor receivable` debit == |net| exactly. **0 violations** across both signs, including both negative-regime probes.
- **INV4c statement arithmetic**: comp − deductions + adjustment credits == net for every non-corrected non-final statement. **0 violations** across all drafts and posted rows.
- **INV5c reversal net-zero**: original+reversal journal pairs net to exactly zero per account across the corrected estate. **0 violations** — correction-plane economics fully cancel estate-wide, not just in the measured instance.

## Doctrine texture byte-confirmed in passing

- **Final-settlement forfeiture bypass is arithmetic-real**: the deadlocked final draft shows comp−ded == net exactly (97424) with the −64102 forfeiture line present in the lines but **excluded from `total_deductions_cents`** — the waterfall bypass is not just render texture, it is structural in the totals columns. The draft's arithmetic is doctrine-consistent even though posting deadlocks.
- **Account-name discipline is ledger-shaped doctrine**: the pass-through liability (`Equipment financing pass-through payable`) is a distinct account from settlement payable — never commingled even at chart-of-accounts granularity.

## Oracle-discipline lesson (canonized for the lane)

The first sweep pass produced apparent violations in 3 of 5 invariants — **all oracle incompleteness, zero product defects**: (1) comp oracle missed that adjustment credits crystallize inside the compensation account; (2) arithmetic oracle missed that credits sit outside `total_deductions_cents`; (3) the payable oracle's `%payable%` pattern swept the dedicated pass-through liability into the settlement-payable sum — the diff was exactly 65000 (the tractor payment) in both flagged rows, itself a tell: doctrine-shaped false positives carry the signature of the commingled species. Rule: an invariant oracle must be doctrine-exact before a violation is registered; violation diffs that match a known species magnitude are oracle-candidates first, defects second. This mirrors the reversal measurement's `reverses_event_id` lesson — the estate keeps proving that its truth is consistent but its shape must be learned exactly.

## Fleet position

First estate-scale assurance texture in the lane: after nine measurement arcs depositing diverse money shapes into one database, every cross-cutting arithmetic invariant holds exactly. Money-plane inversions remain zero — now estate-wide, not just per-probe. The standing findings register is unaffected (all governance-semantic: election theater, hardcoded reconciliation, enrollment attestation, dormancy, posting deadlock). Sentinel posture continues.
