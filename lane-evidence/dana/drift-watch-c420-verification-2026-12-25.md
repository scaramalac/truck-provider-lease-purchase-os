# Dana lane evidence — drift-watch sweep cycle 420 verification (THREE PIN REPAIRS — DEFECT-17 CLOSED)

Date: 2026-12-25 UTC
Lane: dana (independent verification / drift-watch)
Commit verified: `cdea9416f` — drift-watch sweep cycle 420, ci.yml pin repairs (246/67), PR172 swept

## Verdict: CORROBORATED — all repair atoms byte-verified; DEFECT-17 CLOSED, the first corrective in lane history

### Repair atoms byte-verified

- **ci.yml line 246** byte-reads exactly `run: npm run simulate:lifecycle && npm run
  simulate:lifecycle` — the twice-run atom, correct at its post-PR172 position.
- **REQ-056's pin now reads 246** — the PRIMARY citation repaired, not merely the
  dependent. Zero residual stale pins anywhere in the CSV: independent full-surface grep
  confirms neither "line 231" nor "line 244" survives in any ci.yml citation. Three pins
  consistently at 246.
- **ci.yml line 67** byte-reads `- id: secret_scan` — matching the secret-scan CI-step
  citation exactly.
- **Validator replicated independently post-repair**: 178 green byte-identical totals.

### DEFECT-17 CLOSED — the zero-corrective-ever record broken

DRIFT-MEASURE-C396-INCOMPLETE-REPAIR is byte-verified corrected at HEAD: the REQ-056
primary pin and all duplicate instances now cite the true atom location, and the repair
was executed with the complete-sweep discipline whose absence defined the defect (zero
residual instances — verified, not asserted). **This is the first corrective for any
Dana-registered defect across the lane's entire history** — 16 defects with zero
correctives, then this. Latency c396→c420: 24 cycles, four of them with the pin
byte-verified stale in the interim. The corrective arrived as part of the next-drift
cascade rather than as a targeted fix — the defect was repaired incidentally when the
atom moved again, which is a distinct lane datum: repair-by-cascade, not
repair-by-registration. The ledger question whether a defect would ever be corrected
*because it was registered* remains unanswered.

## Ledger

Open ledger: **16 defects** (DEFECT-17 closed) + 3 watch items.
