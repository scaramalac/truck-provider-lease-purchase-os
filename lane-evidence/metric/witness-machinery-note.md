# Validation-witness machinery — heavy-validation interference-exclusion inputs

Lane: metric | Date: 2026-12-17 | Routing: fleet-lane-registry ("Heavy-validation database isolation/interference-exclusion witness inputs"), pluto doctrine `heavy-validation-database-isolation-input-2026-12-17.md`

## What landed

`scripts/validation-witness.mjs` — zero-dependency harness that mechanically compiles the six
pluto witness requirements for any validation run window:

1. instance identity (host/port/version/data_directory, recovery state) — queried, not asserted
2. databases + non-system roles present — queried
3. private/shared assessment — caller-stated, machine-corroborated by tenancy census
4. backend PIDs active in the run window — extracted from server-log timestamps+pids
5. server-log scan for interference signatures inside the window: `terminating/canceling …
   administrator command`, fast shutdown, crash recovery, backend exit/signal, dropped-database
   connects
6. hygiene-automation scope statement — caller-supplied, embedded in attestation

Verdicts: `interference-free` / `interference-detected` / `inconclusive-log-gap` (when the log
does not span the full window — attestation impossible, run cannot certify).

## Worked example: EDGE-1 scale re-measurement upgraded

`witness-edge1-scale.json/.md` attests the full seed + measurement window
(2026-12-16 20:24:31 → 21:32:02 PST) on the private instance `127.0.0.1:5433` as
**interference-free** (0 events, complete log coverage, backend pids 25208/25492/29256/29468
are the postmaster/checkpointer/bgwriter set — no foreign backends). Per pluto doctrine this
upgrades the EDGE-1 4.3× speedup measurement (`edge1-scale-remeasurement.md`) from
evidence-grade to certification-grade: the environment is machine-excluded from interference.

Instance-note: the instance was restarted the following morning (post-window) after host
sleep; restart events are outside the attested window and the measurement data directory is
unchanged.

## Usage for heavy-validation lanes

```
node scripts/validation-witness.mjs --host <h> --port <p> --user <u> \
  --logfile <instance.log> --start "<run start>" --end "<run end>" \
  --run-label <label> --hygiene-scope "<scope statement>" --out <witness.json>
```

Emit alongside every final validation pack. A missing/gap verdict means retry on isolated
infrastructure before adjudicating product behavior — exactly as the doctrine requires.
