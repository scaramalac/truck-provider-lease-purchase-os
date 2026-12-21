# Primary transport execution bundle — vpk-final-witness-machinery-2026-12-19

**Transport:** CTO host (primary, per d0a19086 §3) — Linux devin-box 6.8.0-1060-aws x86_64, node v24.22.3
**Execution window:** 2026-12-19T06:12Z–06:25Z (UTC)
**Discipline:** inert transport — verbatim execution, zero selection/filtering/truncation/interpretation. All outputs raw and unmodified.

## Execution basis

- Pack: lane-evidence/viktor/probe-pack at eb9c7b77 (frozen, pre-registered)
- CTO transport instruction b43a3c92: VPK_PIN=4d5fb191232258b5ee9a7cea54bb2a2f4ef45810 explicit in every L-class environment (recorded in each transcript)
- CTO adjudication 61176b75: probe-file identity verified against canonical-LF blob sha256 (vpk-01 probeFiles FAIL lines are the documented CRLF-skew artifact, not tampering)
- VPK_REPO: disposable checkout at ratified pin 4d5fb191232258b5ee9a7cea54bb2a2f4ef45810 (HEAD machine-verified in transcripts), node_modules installed, production build complete (.next/BUILD_ID), harness supplemented by git-show extraction with sha256 verification, postgres provisioned (248 migrations + seed)
- Executables: /usr/bin/git, /usr/bin/ss, /usr/bin/getconf (posix explicit)
- Ports: VPK_PORT=41100 consecutive

## Results verbatim (exit codes; PASS/FAIL detail in raw stdout files)

| probe | exit | wall-clock | meaning per runbook |
|---|---|---:|---|
| vpk-01-byte-identity | 1 | 83ms | bytesUnderTest 16/16 PASS; probeFiles 10/10 MISMATCH = documented CRLF-skew artifact per canon 61176b75 R2 |
| vpk-02-g1-git-env-negatives | 0 | 624ms | pass |
| vpk-03-g2-worktree-semantics | 0 | 981ms | pass |
| vpk-04-g3-dotenv-closure | 0 | 275ms | pass |
| vpk-05-g4-serverappenv | 0 | 619ms | pass |
| vpk-06-g5-static-semantics | 0 | 43ms | pass |
| vpk-07-controls | 1 | 76286ms | journal 46/46 green; launcher 7/8 (LA-C3 refusal-basis line); emitter 31/32 (EA-C21 positive-control server readiness) |
| vpk-10-live-positive | 0 | 11219ms | 10/10 pass — live launcher-mediated server at ratified pin, emitter green emission, full corroboration chain |
| vpk-11-live-refusals | 0 | 1620ms | 7/7 pass — refusal gates all fail closed live |

## Non-interpretation statement

This transport offers no verdict. Analysis belongs to independent analyst lanes. Byte-level agreement with the corroborating transport (noe) is the reliance gate per d0a19086 §3. Any disagreement is automatic escalation evidence.

Artifact note: probe-retained artifacts at /tmp/vpk10-8gOrK1 and /tmp/vpk11-P6oMxo on the transport host (ephemeral); stdout/stderr/transcript files here are the durable record.
