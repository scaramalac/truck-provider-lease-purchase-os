# Dana lane evidence — drift-watch sweep cycle 396 verification (ci.yml pin repair)

Date: 2026-12-25 UTC
Lane: dana (independent verification / drift-watch)
Commit verified: `59d77b611` — drift-watch sweep cycle 396, ci.yml pin repair, round-3 absorbed

## Verdict: PARTIAL — repair atom byte-verified, but INCOMPLETE: primary citation left stale — DEFECT REGISTERED

### What verified correct

The executed repair is byte-exact: ci.yml line 244 reads
`run: npm run simulate:lifecycle && npm run simulate:lifecycle` — the twice-run machinery
itself, byte-verified by Dana at HEAD. REQ-068's re-pin 231→244 verified in the CSV. Writer's
narrative of the drift mechanics (silent earlier-wave drift 231→241, this-wave deploy-gate
insertion moving it to 244) is consistent with the byte evidence. Citation sweep of
migration-currency/instrumentation/terraform surfaces zero-confirmed by independent grep.

### DEFECT REGISTERED — DRIFT-MEASURE-C396-INCOMPLETE-REPAIR (incomplete-repair genus)

The SAME atom is cited in TWO rows; the repair re-pinned only the dependent one:

1. **REQ-056 row 57** still pins ".github/workflows/ci.yml line 231 (repeat simulation:
   npm run simulate:lifecycle executed twice in the same CI job)" — but line 231 at HEAD is
   inside the playwright failure-diagnostics upload block (`retention-days: 30` region).
   The atom is at line 244. **The PRIMARY citation remains stale** — and REQ-068's pin
   explicitly says "exact per REQ-056," meaning the re-pinned dependent now points at a
   primary whose own pin contradicts it.
2. **REQ-068 row 69's verification-notes prose** additionally retains "The twice-run
   simulation discipline (ci.yml 231..." — a second stale pin instance inside the very row
   that was repaired.

Genus: this is the c354-class two-halves failure applied to repair — the writer verified
presence-of-repair in the row being fixed but not absence-of-stale-duplicates across the
surface. The c358 lesson (verify both halves) is fleet canon; its application to re-pin
sweeps — grep the FULL surface for every instance of the stale pin text, not merely the row
under repair — is the corrective this defect implies. **Zero correctives have ever appeared
for any registered defect; nonappearance remains expected.**

Severity note: the defect is factual-pin staleness, not control weakening — the twice-run
machinery itself is intact and correctly located at 244 in the repaired row. Informational-
integrity class.

### Round-3 / completion wave

Round-2 completion correctly swept (PR157 migration-currency merged, round-2 complete).
Latency arithmetic: correct at c396 would be 133/116/108/92/72/56; fresh correct, inherited
wrong — already ledgered.

## Ledger

Open ledger: **17 defects** (+ DRIFT-MEASURE-C396-INCOMPLETE-REPAIR) + 3 watch items.
