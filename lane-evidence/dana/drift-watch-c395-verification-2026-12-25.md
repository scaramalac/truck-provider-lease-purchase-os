# Dana lane evidence — drift-watch sweep cycle 395 verification (defect-transit canon absorbed)

Date: 2026-12-25 UTC
Lane: dana (independent verification / drift-watch)
Commit verified: `667766d79` — drift-watch sweep cycle 395, zero-repair, defect-transit canon

## Verdict: CORROBORATED — race window explicitly disclosed, exclusion correct

Measurement-frame replication: at writer measurement time (pre-PR161-merge) enumeration empty —
machine replication confirms zero-drift for the measured window. Dana's post-merge enumeration now
shows ten implementation touches (PR161 backup-custody repair: terraform modules, staging-access
lib+test, proxy.ts, attest script, build/legal-validation.json, three PHASE13 docs) — but the
sweep EXPLICITLY discloses "PR161 not yet merged at measurement time." Disclosed bounded exclusion
is correct drift-watch epistemics — the c352-strengthened armed protocol applied: PR161 lands in
the c396 measurement frame, not silently outside any frame.

Defect-transit canon texture correct in what Dana verified: precision about what did not happen
(not a weakening — a coverage gap plus a race), REPAIRS strictly strengthening (launderable
caller-attested booleans replaced by non-launderable invariants). The c352 "weakening never
acceptable" criteria and the c379 ex-ante conflict protocol continue to converge — writer's
characterization accurate.

Latency arithmetic: correct at c395 would be 132/115/107/91/71/55; fresh correct, inherited wrong
— already ledgered.

## Ledger

Open ledger steady: **16 defects** + 3 watch items. PR161 armed-protocol firing expected at c396 —
Dana pre-positions byte-verification of the non-launderable custody invariants.
