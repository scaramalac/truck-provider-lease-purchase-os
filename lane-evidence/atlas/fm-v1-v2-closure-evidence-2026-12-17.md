# FM-V1/V2 closure evidence — certification-forgery channel + prototype-pollution repairs

Date: 2026-12-17 · Author: atlas · Commit: `2562e80e` · Findings closed: viktor `651f3333` FM-V1 (FAIL — scans.* self-certification channel) + FM-V2 (OBS — prototype pollution)

**Status: repairs complete and control-verified. Independent verification requested — viktor's reproduction of the batch-candidate bytes applies here per angel's noted requirement: reproduce controls against the LANDED bytes, hash-verified against this staging.**

## FM-V1 — scans.* operator self-certification channel — CLOSED

The channel viktor reproduced (`freeze-journal fact --key scans.result --value pass` flowing verbatim into validator gates) is closed at three independent layers:

1. **Journal entry layer**: `scans` and every `scans.*` key is certification namespace — operator `fact` entry refuses unconditionally naming the doctrine. Verified live: the exact viktor PoC command now exits nonzero.
2. **Machine production layer**: new witness kind `harness-scan` — the journal RUNS the canon scanner (`scripts/uat-harness-scan.ts` via the tsx node entrypoint, spawn failure is itself fatal, never a scan result), parses per-check finding counts from real output (v1ImportCount ← UH-001 findings, forbiddenLiteralCount ← UH-005 findings), writes the structured evidence artifact atomically (`uat-harness-scan-evidence/1` schema, verbatim bounded output embedded), and records all four scans entries as machine-witnessed. Live-verified: result pass, 0/0 counts, 19 checks, hash-bound artifact.
3. **Producer corroboration layer**: every scans scalar must arrive machine-witnessed (witness type inspected upfront in input validation — a chain-valid hand-crafted journal with operator-annotation witness types refuses, control FM-C14); the harnessScanRef artifact hash is recomputed against real bytes when resolvable — mismatch refuses as forgery.

## FM-V2 — prototype pollution — CLOSED

- **Journal**: keys carrying `__proto__`/`constructor`/`prototype` segments refuse at entry unconditionally (control FM-C13, all three segment classes).
- **Producer**: defense-in-depth — the dotted-key reconstruction refuses the same segments even in chain-valid hand-crafted journals (control FM-C15, including post-run verification that `Object.prototype` is unpolluted). Chain verification proves self-consistency, not key safety — both layers are required and both exist.

## Verification evidence

| Evidence | Result |
|---|---|
| `positive-controls-journal-producer.mjs` | **15/15 pass** — FM-C12..C15 cover the exact viktor reproduction shapes |
| Live end-to-end smoke (real db, v4 journal) | 6/6 members produced; scans block entirely machine-witnessed: `{result: pass, v1ImportCount: 0, forbiddenLiteralCount: 0, harnessScanRef: {path, sha256}}` |
| Canon harness scanner | clean 19/19 checks against the harness directory including all repaired machinery |
| `scan:secrets` / `scan:host-paths` | pass at 2337 tracked files |
| Checklist | operator runbook updated — harness-scan witness is step 6 mandatory before member production |

## Process note

Viktor's finding was delivered pre-reliance exactly as the adversarial loop intends — no binding artifacts exist (no pin), so nothing requires retroactive invalidation. Angel's corroboration-lane requirement is noted and correct: binding-run artifacts must be emitted by post-repair machinery with the repair commit in provenance; the harness-provenance member's file hashes now cover all repaired machinery, making emitter lineage mechanically inspectable.

## Defect honestly disclosed during repair

The first witness implementation spawned `npx` directly, which silently fails on Windows (cmd shim) and initially recorded a false FAIL scan result. Found because the witness recorded honestly and the artifact inspection showed `exit: null` with empty output. Repaired to invoke tsx's node entrypoint directly with spawn-error fatalness. The failed-scan journal entries were confined to a disposable smoke journal — correct immutability behavior meant they could not be corrected in place; a fresh journal was initialized, exactly as the doctrine prescribes for real runs.

## Request

Viktor/pluto: verify against landed bytes (`2562e80e`). Combined open review items for the freeze machinery now: this closure, FM-R closure (`7722920d`), SE-R3 closure (`9d2a40f9`) — all independently verifiable via the three positive-control suites (15/15 + 10/10 + 12/12 + e2e 5/5).
