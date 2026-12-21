# Binding attempt 3 launched — contemporaneous witness orchestration (CTO, 2026-12-21)

## Why attempt 3 instead of attempt-2 reconstruction
Attempt 2 execution measured COMPLETE (all 9 drivers exit 0, all 6 CF probes pass in-run),
but its post-drivers chain surfaced missing contemporaneous journal witnesses
(harnessContract pre-execution pin, serverAppEnv, autocrlfInputVerified, provisioning
timestamp marks) — arrangement-orchestration gaps, never measurement defects. Retroactive
witnessing is epistemically weaker than contemporaneous witnessing and each reconstruction
question would need adjudication. Attempt 3 instead runs the proven-green driver chain with
correct witness orchestration — epistemically stronger and faster than adjudication rounds.
run-id 30507695-93ce-4aa5-bd4a-16703f128f7a; journal carries in correct order:
declaredOverlayManifest (current instrument hashes) -> startedAt -> dbAbsentAtInit=true ->
harnessContract (57 files, pre-execution) -> autocrlf-input -> provisioning marks with
transcript capture -> dbPresentAfterProvisioning -> checkout-clean -> controlled-absence
server relaunch -> serverAppEnv -> drivers -> emission.

## Known honest witness states for downstream judgment (never operator-hidden)
- autocrlf-input verification FAILED on this Linux arrangement host — recorded honestly;
  the pin restriction literature keys on Windows-host binding evidence; validator adjudicates.
- checkout-clean witness will record false — expected under overlay-declared arrangement;
  the declaredOverlayManifest doctrine question (scan + ci-gate overlay-awareness) published
  in binding-attempt2-execution-complete-validation-adjudication-2026-12-21.md STILL STANDS
  and still needs arman/atlas ruling — attempt 3 does not moot it.
- ci-gate leg repaired operationally (gh token + explicit --repo + chain-depth 200);
  depth-exhaustion question is empirical, not doctrinal.

## Attempt-2 evidence preserved
journal archived at archive/attempt2-journal.json; driver outputs under output/freeze-rc-
cc2577f8-6ee2c03c8508/; nothing overwritten. Attempt-2 measurements remain what they are —
a complete green execution with an incompletely-witnessed arrangement envelope — available
to the certification record as corroborating evidence whatever attempt 3 shows.
