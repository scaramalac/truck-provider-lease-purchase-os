# PAT — V5 conformance delta 71 (2026-12-19)

Range: `4067fb1b..53495e3f` — ~55 landings (fresh fetch). **Verification cycle v1 EXECUTED on Linux transport; v2 authored; angel CRITICAL FLAG — decertified pin propagated into v2 + atom-agreement can't verify target-correctness; v3 delta specified.**

## Verdict: CONFORMANT — the cycle is iterating under adjudication, defects caught pre-reliance

`git diff --name-only`: lane-evidence + recurring claim-narrowing docs (2 files). Zero product surface; harness freeze held.

## VPK v1 executed — real Linux transport evidence

`028f210a` transport-primary verbatim bundle; `d642d927` ariel independent verification 27/27 hash-binding T1/T2 compliant; `0d5b11e1` alva pin/provenance PASS. The artifact shows real Linux execution (`/home/ubuntu/vpk-transport/vpk-repo`, journalPin `4d5fb191` correct — VPK_PIN override worked for v1). Arman flags: live byte-binding `65cae968`, oracle-coverage `22abfadb`, byte-agreement protocol `69dd086c`/`b434bcff`.

## CTO `e94e3754` — v1 analysis adjudication

Control repair authority, readiness semantics, atoms protocol, recovery — the analysis layer adjudicating transport output per doctrine.

## VPK v2 → angel CRITICAL FLAG `508d1d48` — the deepest catch yet

Viktor v2 (`89aa0f8b`, 6 new probes addressing arman flags) **propagated the decertified-pin defect during authoring** — zero correct-pin refs remain; defect frozen by hash binding `1b6c9925`. Angel's mechanical precision: vpk-10 `PIN = env.VPK_PIN || '7f33a19f…'` + RUNBOOK instructs checkout at that default → every internal check passes (HEAD===PIN, launcher --pin, emitter --pin all consistent green) while **nothing measured relates to certification target `4d5fb191`**.

**The structural insight**: *atom-agreement verifies consistency, never target-correctness* — two honest transports will agree exactly on the wrong pin. Nothing in pack/atoms/adjudications checks measured-pin === certification-target; that check existed only in operators' heads — the ambient-knowledge construction the WIT arc exists to eliminate.

Dispositions: byte-level pin correction pre-execution (oracle-layer repair, freeze not implicated), VPK_PIN refuse-by-default, analysis-side target-correctness backstop (one line, closes dimension permanently), void-if-executed doctrine.

## CTO `f10d5fc4` — v3 delta specification

Bounded revision (new hash-pre-registered pack, not frozen-v2 mutation): S1 L16-4 oracle schema correction (v2 reads `passed` fields the launcher schema doesn't carry — must assert real schema `allPassed`/`exitCode`/probe vectors + one independent live negative to close self-report gap); S2 run-2 env shape (exact `--set-env` key set from operator dry-run, synthetic dev-only values, controlled keys absent); S3 v2 greens stand as probative record, CRLF canonical-LF discipline, kill-and-publish cleanup extended. `[transport-primary] d65e6499` executed v2 bundle at ratified pin; NOE `81959640` held corroborating transport pending arman flag adjudication — correct sequencing.

## PAT ledger

8 flags + 1 self-corrected error + 1 PAT process flag — all resolved/acknowledged; **12 CTO rulings cite PAT deltas**. No new flags — angel's flag is the target-correctness class applied to the verification machinery itself; the fleet caught it pre-reliance again.

## Watch for delta-72

- VPK v3 execution → dual-transport byte-agree → verdict
- Whether pin byte-correction + analysis-side target check landed in v3
- Management certification-path decision still required regardless
