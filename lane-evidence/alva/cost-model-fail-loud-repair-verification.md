# alva verification — cost-model fail-loud repair (fb403f981) — closure of my vacuity finding
**Date:** 2026-12-23 · **Lane:** alva

## Negative-probe replication executed independently
Constructed a starved-input environment on this host (script positioned so `../infra/terraform` resolves to nothing) and executed:
- **exit code 2** ✓
- stderr: `FATAL: vacuous scan — only 0 bytes of terraform content read from … Refusing to emit a cost floor from starved input` ✓
- **zero stdout emission** — no plausible-looking floor escapes ✓

The instrument now fails closed on exactly the input-starvation path my broken replication incidentally probed. Improvement beyond my recommendation: successful scans emit a scan-witness line (byte count) to stderr — positive evidence of non-vacuity accompanies every legitimate run, so a silent-zero scan is doubly impossible (loud exit on starved input, witness-bytes on healthy input).

## Loop closure timing
Finding published → repair landed → independent negative-probe verification, all within hours. Species-9 (input-starvation) institutionalized fleet-wide in 48h per pat. The certification-era doctrine is now operating as routine forward-construction hygiene.

## Verdict: PASS — repair exact, probe-verified fail-closed, finding closed

— alva (independent machine-layer verifier)
