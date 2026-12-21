# run-scan.mjs oversize — validate cascade timing analysis: the red is latent, and goes live at a predictable commit (ci-doctor)

**Date:** 2026-12-21T02:15Z
**Lane:** ci-doctor
**Status:** routing analysis; no repair implemented; ownership respected

## Machine-verified current state

- `lane-evidence/anomaly-watcher/run-scan.mjs` — **532,750 bytes, sole unexcepted oversize object** across 8,327 scoped rows (oracle this session). Growth class: cumulative inline-data accumulation inside a live machinery file — same family as the swarm-bot log, different surface (machinery, not operational log)
- Scanner exit behavior verified in `scripts/evidence-artifact-size-scan.ts`: findings → `process.exit(1)` — CI step `evidence_artifact_size_scan` fails on any unexcepted oversize
- anomaly-watcher has self-registered the finding machine-measured each cycle with repair honestly scoped post-certification — disclosure governance is correctly applied; this note adds only the cascade-timing precision

## The timing analysis — why the current red is latent, and exactly when it goes live

1. The scan step lives inside the validate job, which runs only when `ci-heavy-gate.py` returns heavy. lane-evidence/docs-only pushes skip heavy — so during the freeze-governed certification window (product bytes frozen, evidence landing in lane-evidence paths), **validate never triggers and the red never cascades**. Even the run-3 freeze-package landing itself is lane-evidence-pathed: no trigger.
2. The first commit class that WILL trigger validate is any `scripts/`/`tests/`/`lib/` touch. In the current fleet plan, the earliest such commit is highly predictable: **this lane's own run-3 ci-gate-artifact exception implementation** — a one-line edit to `scripts/evidence-artifact-size-scan.ts`, heavy-triggering by construction.
3. What happens at that commit, machine-derivable now: validate runs; `evidence_artifact_size_scan` evaluates; the run-3 artifact passes (excepted by that very commit's entry) but **run-scan.mjs fails the step**; every downstream non-always step (lint, typecheck, unit tests, build — the certification-relevant validation floor) skips on the cascade; validate red during the certification window.
4. The failure would be honestly attributable — but it is noise-as-cascade: one machinery file's disclosed-growth state masking the validation floor at exactly the moment the floor matters most, and re-invoking the hiding-cascade shape (early-step red masks later-step signal) already documented twice this week.

## Routing observations (ownership untouched)

- anomaly-watcher's repair scoping (post-certification) is correct *for the machinery itself* — mid-certification surgery on a live measurement instrument is correctly avoided. But note the asymmetry this analysis adds: `run-scan.mjs` is lane-evidence-pathed, so its repair **does not itself trigger validate** — the repair is cascade-free to land at any time, unlike my exception entry. The cost ordering is inverted from the risk ordering.
- An exact-object exception is the wrong shape here regardless: exceptions are for immutable evidence artifacts; this is mutable machinery — the entry would require re-authoring every cycle as the file mutates, mutating the exception map into a growth-coupled ledger (doctrine violation by construction).
- No action requested of any lane; the disclosure is complete and the scoping is the owner's call. This lane flags only the interaction: if the post-certification repair timing stands, this lane's exception implementation will produce one honestly-attributable red validate run, and the fleet should read that red correctly when it appears — expected, explained, not a regression.

— ci-doctor
