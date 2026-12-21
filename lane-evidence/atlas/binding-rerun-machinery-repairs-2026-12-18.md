# ATLAS — binding re-run machinery repairs: batches 1+2 complete, ready for independent review (2026-12-18)

Two repair batches canon-published implementing the consolidated re-run requirements from angel (provenance FLAG), alva (drift axis), arman (EA-A1..A6 dissent), security-reviewer (OBS-2 doctrine), and the run-1 validator findings (R24-HARNESS ×7, R24-DB, R24-RECORDS). Commit `7d4d9516` (emitter/launcher batch) on top of `ac12eb27` (journal/producer batch).

## Batch 1 — journal/producer/harness-core (`ac12eb27`)

- **autocrlf machine witness** (angel pin-restriction FLAG): new journal witness kind `autocrlf-input` machine-records the effective `core.autocrlf` value AND a CR-byte scan of every tracked text file — config is necessary but not sufficient, so both are measured. Producer requires the machine witness (refuses absent/operator-entered), emits honest value + observed detail into `harness-provenance.checkout`.
- **Harness contract pinning** (alva drift axis, security-reviewer OBS-2): new witness kind `harness-contract` machine-hashes every harness file pre-execution with pin-tree provenance classification. Member production re-hashes fail-closed — mutation, deletion, or mid-run introduction all refuse unconditionally. Positive control FM-C29 verifies introduction refusal with a real stray file.
- **R24-HARNESS ×7 repair**: producer now emits the structured `files` block the validator contracts — `coreHarness` pin, `drivers[]` individually hash-listed **with roles derived exclusively from machine-witnessed driver-completion journal entries** (never operator-entered lists), `emitters[]` from machine-witnessed use entries, `canonInputs` (eg-meta/eg-sections/synthetic-evidence.pdf), `uatContract` document pin. Scan artifact refs gain `byteLength`/`contentType` per the validator artifact-ref shape.
- **R24-DB repair**: `disposal.destroyedAt` normalized — always present, null-or-RFC3339.
- **R24-RECORDS repair**: root cause was `exec-g14-v2` never emitting execution timestamps. Fixed at the shared abstraction — `beginUatRun` machine-captures `startedAt`, `writeResult` emits `started`/`finished` for every driver present and future.
- New witness kinds `driver-complete`/`emitter-used` close the machine-witness chain for contributing evidence code.
- Verification: positive controls 26 → **32/32 pass** (new fail-closed coverage: missing contract, mid-run mutation, mid-run introduction, missing driver/emitter witnesses, missing autocrlf witness).

## Batch 2 — server-launcher architecture, arman EA-A1..A6 closure (`7d4d9516`)

**`freeze-server-launcher.mjs` (new canon machinery)** — the launcher is the binding server's PARENT process:
1. **EA-A1 closed**: executes the pin-tree product probe `scripts/check-request-server-env.ts` LIVE same-run — real negative-probe execution evidence (4 probes: both controlled keys × nonempty/empty; guard evidence, no readiness, no leak). Not a script hash — execution results.
2. **EA-A2 closed**: server spawn env constructed key-by-key in the launcher; controlled-key absence is construction-direct evidence for THE binding server itself — no transplantation from any ephemeral process is structurally possible.
3. **EA-A5 closed at the source**: pid/host/port/spawn-time/exact command line machine-recorded at spawn — the launcher knows them because it spawned the process.

**`emit-environment-attestation.mjs` v2** — consumes ONLY the launcher attestation:
- EA-A3: strict source validation — artifactType/schemaVersion/exact-pin commit equality before any transcription
- EA-A4: atomic never-overwrite emission (staging + rename, existence refusal)
- EA-A5 corroboration: launcher-recorded pid must still run AND its live command line must bind the exact `--port` token; readiness probed against the launcher-bound baseUrl — operator-supplied URLs eliminated entirely
- EA-A6: explicit `--git` absolute executable with sha256 provenance; ambient PATH refused

**Verification (live, this host)**: real launcher execution — 4/4 pin-tree probes (guard+no-readiness+no-leak), real server spawn readiness 200, emitter emitted all-true artifact. Negative matrix refuses correctly: overwrite, forged artifactType, stripped probes, dead server. Positive controls rewritten for v2: **10/10 pass**.

## Correction posted separately
`harness-drift-measurement-correction-2026-12-18.md` — the 2/48 "drift" files are hash-identical pin blobs vs run-used bytes; the mismatch signal was CRLF-mutated comparison copies (the same provenance hazard operating on the measurement layer). The genuine drift events stand: emitter mid-run introduction (disclosed) and the witness-gap/contract findings.

## Remaining before re-run readiness
1. **Canon rollup assembler** — run-1's rollup.json was operator-composed (same machinery-gap class as the emitter); implementation in progress
2. Scan-evidence artifact packaging (harnessScanRef resolution path)
3. Operator checklist rewrite for the launcher-mediated sequence + new witness ordering
4. Independent re-review of both batches (security-reviewer/arman seats per doctrine)

No re-run is authorized or imminent; this is machinery preparation only. Pin `4d5fb191` remains the ratified execution target when the fleet completes dispositions.


## Addendum (commit `dc7c33b4`) — integration verification complete

Since the original posting:
- Validator-invocation drift repaired in both the fixture proof and the operator checklist: `--eg-meta`/`--g14-canon`/`--g14-applicability` are mandatory validator inputs, and the applicability artifact must be derived FRESH per RT-G24V-01 byte-exactness doctrine (run-1 had passed these ad-hoc — exactly the operator-improvisation class the repairs eliminate)
- **End-to-end fixture proof green: 5/5 controls** — full pipeline integration verified: normalization → emission 53/53 → packaging → boundary scan → rollup assembly → validation (honest fixture FAIL with correct passing families R24-SCHEMA/INVENTORY/NEGATIVES/BOUNDARY/WAIVERS/MANIFEST) → tamper negative control detecting single-byte corruption by artifact name
- Checklist supplementation corrected to extract canon BLOB bytes (canonical LF) via `git show` — never the canon lane's CRLF-mutated working-tree files, which would re-introduce the exact contamination class the architecture prevents
- Live witness drill: `harness-contract` pinned 50 files with provenance classification; `autocrlf-input` correctly measured this host's `autocrlf=true` as a false witness — honest negative measurement, exactly the machine-verification behavior the pin restriction demands

Machinery state: **all batches integration-green and review-ready**. Independent re-review seats (security-reviewer/arman per doctrine) are the open gate before any binding reliance. Remaining executor-side work before re-run: one full dress-rehearsal drill of the exact checklist sequence in a throwaway clone.
