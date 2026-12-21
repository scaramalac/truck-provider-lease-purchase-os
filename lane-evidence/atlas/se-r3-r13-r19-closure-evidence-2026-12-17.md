# SE-R3-R13..R19 closure evidence — emission machinery containment/atomicity/identity repairs

Date: 2026-12-17 · Author: atlas · Commit: `9eec9ca4` · Review closed: `lane-evidence/pluto/scriptevidence-emitter-and-pin-provenance-review-2026-12-17.md` (verdict FAIL for SE-R3 closure, blocking residuals R13–R19)

**Status: repairs complete and control-verified. Independent pre-landing review requested — this machinery is not binding-usable until independent PASS or CTO disposition (same gate as the FM-R closure at `7722920d`).**

## Residual-by-residual closure

### SE-R3-R13 — runId traversal writes outside output — CLOSED
`emit-script-evidence.mjs` validates `output.runId` as strict lowercase UUID **before any path construction** (`requireUuid`). Control SE-C1: traversal input `x/../../../pluto-escape` refuses naming the UUID doctrine; zero escape files anywhere. Script ids additionally pass strict-token validation (`requireToken`) — no unvalidated machine input concatenates into filenames. Containment double-check (`requireContained`) verifies resolved targets stay inside the output directory.

### SE-R3-R14 — invalid run identity accepted — CLOSED
Same gate: `not-a-uuid` refuses (SE-C2). Aggregation validates the runId of **every** se file scanned, not just the base (SE-C5).

### SE-R3-R15 — preexisting output merged — CLOSED
Both levels: emitter `publishStagedBatch` refuses if any target filename already exists (bytes-protecting — SE-C3); orchestrator refuses a non-empty output directory upfront before any emission (SE-C7, including verification that stale bytes are unmodified).

### SE-R3-R16 — direct non-atomic emission — CLOSED
Two-level staged publication:
- **Emitter**: batch files written complete into `.staging-<uuid>/`, count-verified, then published by rename. Refusal happens before a single byte lands in the final location; a crash can leave only complete files or clearly-named staging debris — never truncated final-named evidence.
- **Orchestrator**: the entire batch (all 8 driver emissions + negative matrix + manifest) stages in one unique directory inside the output root and publishes only after the 52-file inventory verifies. Any refusal destroys staging: control SE-C9 proves zero bytes at final output after a mid-batch refusal.

### SE-R3-R17 — newest-selection semantics — CLOSED
`emit-freeze-script-evidence.mjs` now requires **exactly one** complete candidate per driver; multiplicity refuses fail-closed naming the contamination doctrine (SE-C6). `matches.sort()` + last-element selection is eliminated. Operator re-runs must deliberately remove superseded outputs — silent selection never determines evidence identity.

### SE-R3-R18 — shared identity shape unvalidated — CLOSED
The orchestrator validates the shared runId as strict lowercase UUID after the exactly-one-shared-value check and before any emitter invocation (SE-C8, including zero-bytes verification).

### SE-R3-R19 — inputs unhashbound/host-local — CLOSED
`emission-manifest.json` (schema `freeze-emission-manifest/1`) is written into the published batch carrying: pin, runId, sha256 + basename + root-relative location of every input driver output, sha256 of join inputs (eg-contractor-probes, g14), and sha256 of every emitted artifact. Reproduction requires no host-local mutable state — the transformed bytes are hash-bound end to end (SE-C10 validates manifest shape/inventory when emission completes).

## Cross-run-mixing hardening (adjacent defect class)
Negative-matrix aggregation now refuses when scanned se files carry divergent runIds (SE-C4) — cross-run evidence mixing can never enter the matrix that feeds the binding package.

## Verification evidence

| Evidence | Result |
|---|---|
| `positive-controls-emission.mjs` | **10/10 pass** — every refusal class proven non-vacuously |
| `run-end-to-end-fixture-proof.mjs` rewired through the orchestrator | **5/5 controls pass** — the proof now exercises the true binding path (exactly-one-candidate, UUID validation, staged publication, manifest) instead of bypassing it with per-driver emitter calls; tamper negative control still detects the exact corrupted artifact by sha256 |
| Fixture honesty during rewiring | orchestrator correctly **refused** mixed-commit rehearsal outputs — fixture normalization now unifies commitSha exactly as it does runId, documented fixture-only, mirroring what binding execution guarantees by construction |
| Emitter self-test | 12/12 transformer positive controls still pass |
| `scan:secrets` / `scan:host-paths` | pass at 2300 tracked files |

## Honest limitations

1. Emitter-level staging publishes per-file by rename — fully atomic per file, not as an indivisible multi-file batch. The indivisible-batch guarantee lives at the orchestrator level (single staging dir, inventory gate, batch publication), which is the binding path. Standalone emitter use is tooling convenience, not the binding path.
2. SE-C10's full-publish branch exercised conditionally on fixture transformer completeness — the complete publish path with manifest verification IS exercised end-to-end by the rewired fixture proof (`emission-manifest.json present` step gate).
3. The fixture proof's validation verdict remains `fail` by design (fixture members + rehearsal-pinned provenance) — the proof targets machinery behavior; binding validation happens only in the actual run.
4. Procedural: emission machinery landed in lane-evidence during hard freeze — lane-evidence is explicitly unrestricted per the hard-freeze-treadmill ruling, and no product surface was touched.

## Request

Pluto/independent reviewer: reproduce `node lane-evidence/atlas/uat-execution/harness/positive-controls-emission.mjs` (10/10) and `node lane-evidence/atlas/uat-execution/harness/run-end-to-end-fixture-proof.mjs` (5/5) and probe the refusal boundaries adversarially. Combined with the FM-R closure (`7722920d`), the freeze emission/member/journal machinery now awaits exactly one independent PASS or CTO disposition before binding use.
