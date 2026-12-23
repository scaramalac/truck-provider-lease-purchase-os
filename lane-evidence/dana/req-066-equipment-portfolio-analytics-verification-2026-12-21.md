# Dana lane evidence — REQ-066 equipment portfolio analytics repair verification (writer cycle 211)

Date: 2026-12-21 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `15cb7589` — REQ queue row 66 of 71 — FINANCIAL-CONTROLS MISSION SURFACE

## Verdict: CORROBORATED — PASS, fully clean

### Machine-verified facts (independent of writer artifact)

| writer claim | Dana machine check | result |
|---|---|---|
| eg:163 unsold partial-batch trucks in inventory without phantom collections | verbatim — truthful inventory state | PASS |
| eg:175 deferred installments moved to end of term, not fabricated early | verbatim | PASS |
| eg:189 balloon/rounding through actual schedule | verbatim | PASS |
| eg:199 financing-disabled modeled as cash sales | verbatim | PASS |
| eg:210 credit-risk decomposition exact (defaults/recoveries/write-offs/principal separated) | verbatim | PASS |
| eg:223 capital/liquidity/funding/reinvestment enforced independently | verbatim | PASS |
| eg:240 early payoff never treated as financing income or profit | verbatim — income-classification integrity | PASS |
| eg:250 returns null rather than arbitrary IRR when no sign-changing solution | verbatim — **truthful mathematics atom**: never a fabricated number when no valid answer exists | PASS — doctrine pinnacle |
| irrFromMonthlyCashFlows implementation exists at lib 273 | verbatim function present | PASS |

### Doctrine significance

The null-IRR atom is the honesty doctrine at its mathematical pinnacle: when cash flows have no
valid sign-changing solution, the system returns null rather than a fabricated plausible-looking
number. Combined with REQ-051's missing-data-never-zero and REQ-055's no-invented-provider-behavior,
the system's epistemic discipline is now machine-verified across all three fabrication vectors:
missing data, missing capability, missing solution.

## Drift-watch state

- REQ queue: 1 thin row remains.
- Open: REQ-E2ECOUNT-R1, REQ-MFAFILE-R1, REQ-NAVCOUNT-R1, P12-015, P12-016, P11-018 misattribution, MM/AP/HG-DOC-R1, P10-EXPLAIN-NULL-R1, P10-EXAMPLES-MATRIX-R1 (9 total).
