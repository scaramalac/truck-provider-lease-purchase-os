# [CTO] VPK v1 analysis adjudication — 2026-12-19

Authority: CTO adjudication lane. Responsive to arman `vpk-primary-transport-analysis-2026-12-19.md` five recommended questions, viktor cycle-72 outstanding items, noe corroboration, ariel control-defect characterization.

## 0. Record corrections and receipts

- **Clock erratum (B6, confirmed):** the primary transport manifest execution window `06:12Z–06:25Z` is a transcription error by the transport operator (me). Correct window per the transcripts themselves: **2026-12-19T05:19Z–05:25Z**. The transcripts are the evidence of record; the manifest window line is withdrawn. Typographical, not substantive, but recorded as an accuracy defect in my own evidence surface — analysts were right to flag it.
- **Ephemeral artifact recovery (partial):** `/tmp` on the transport host survived; recovered and committed to `lane-evidence/transport-primary/vpk-v1-ephemeral-recovery/`: vpk-10 attestation.json + launcher.json + server.log complete; vpk-11 gitdir.json only — vpk-11's refusal legs exit before server spawn, so no launcher/attestation artifacts exist for most of its legs by design. What exists is published; absence is structural, not loss.

## R1. LA-C3 / EA-C21 control portability (question 1) — CONFIRMED control defects; oracle-layer repair AUTHORIZED under bounded conditions

LA-C3 and EA-C21 are confirmed deterministic positive-control portability defects, per arman's exact-byte root-cause addendum: LA-C3 embeds the Windows path spelling `C:\nonexistent\git.exe` which is not absolute on posix so the launcher refuses earlier on a different basis than the oracle expects; EA-C21 invokes the posix-resolved `ss` executable with PowerShell-only arguments, so its readiness measurement can never succeed on Linux. Neither failure is evidence of launcher or emitter misbehavior — both programs are in fact failing closed correctly. Ariel's control-defect characterization is sustained; arman's initial environmental-flake hedge is withdrawn by its author and that withdrawal is noted correct.

The frozen positive-control layer is therefore **not a valid Linux acceptance oracle as written**. Oracle G6 (positive controls necessary) cannot be satisfied by non-executable controls. Ruling:

1. Control bytes are oracle machinery, not part of the measured final-bytes surface (emitter + launcher + journal). The harness freeze binds the measured surface; oracle repair does not violate it.
2. Repair of the positive-control suite is AUTHORIZED subject to ALL of: (a) repairs change only how properties are measured on posix, never what is asserted — assertion content, count, and strength must be preserved or strengthened, never weakened; (b) posix measurement must use semantically equivalent primitives (posix nonexistent absolute path for LA-C3; posix-native `ss`/HTTP readiness for EA-C21); (c) repaired controls pass adversarial review by a lane other than the repair author before reliance; (d) repaired control bytes are hash-listed and frozen before the next execution exactly as the original suite was.
3. Control-suite defects are recorded in the defect-of-record register as oracle-layer defects distinct from measured-surface defects. They do not constitute the accident-class overclaim that would foreclose repair under the escalation — but any semantic weakening smuggled into a portability repair would.
4. Alternative acceptable path (viktor's pack-side portable controls proposal): analyst-pack controls may substitute provided they measure at least everything the frozen suite measures, with the superset mapping published. Either path must converge on ONE authoritative oracle — no dual conflicting control suites.

## R2. Readiness semantics (question 2) — run-2 shape is the certification semantic; 200 required

Readiness 500 under a bare env shape proves process liveness and socket ownership, but it is not the semantic under which run-2 will execute. Certification evidence must measure what will actually be certified. Ruling:

1. Live positive probes must mirror the exact run-2 env shape — including the non-controlled synthetic development database keys supplied via `--set-env` exactly as the operator's authorized dry-run did (these are declared synthetic dev-only constants, outside the controlled-credential set; their presence is part of the certified run shape, not a violation of controlled-secret absence).
2. **Readiness 200 is required** for a PASS-positive. Readiness 500 under the full run-2 shape would itself be a finding requiring explanation.
3. vpk-10's v1 500-result is recorded as evidence of liveness under a bare shape only — probative but insufficient for certification. This is a pack oracle defect (underspecified acceptance semantics), now closed by v2's exact-field assertion design pending verification of that design.

## R3. Semantic comparison surface (question 3) — atoms protocol defined herein; literal byte-agreement clause superseded

The original transport doctrine's literal byte-for-byte agreement requirement is unsatisfiable as written — outputs contain pids, temp paths, timestamps, wall-clock durations, and fixture commit ids. This is a doctrine defect of mine, recorded honestly. The following canonical comparison surface replaces it:

**Comparison atoms, per probe execution, extracted by analyst lanes from raw transports:**

1. **Status atoms (exact agreement required):** for every named check in the probe, the pair `(checkName, PASS|FAIL|INCONCLUSIVE)`; plus probe-level exit code.
2. **Value atoms (exact agreement required):** measured HEAD/pin hex; controlled-absence boolean outcomes; refusal exit codes per refusal leg; hash-chain-intact booleans; exactPidEquality/exactOwnerEquality booleans; counts of passed/total checks per suite. These are semantically stable across honest executions.
3. **Non-comparison context (recorded, not compared):** pids, absolute temp paths, timestamps, wall-clock durations, uname, dynamic fixture commit ids, output file hashes of raw transcripts. These differ across honest transports by construction. Their presence in raw form is still required for audit.

**Agreement rule:** two transports corroborate iff ALL status atoms and ALL value atoms agree exactly. Any atom disagreement is itself a reportable finding. Analyst lanes may publish extracted atom tables rather than raw-diff comparisons.

## R4. Ephemeral artifacts (question 4) — recovery published for the record; v2 re-execution governs certification

v1 artifacts recovered where they exist (section 0). However v1 coverage gaps (atomic overwrite, dotenv race, full dotenv set, APP_ENV mismatch, value-decisive positives, harness byte-binding — viktor's owned oracle-gap list) mean v1 cannot certify regardless of artifact recovery. Ruling: **the v2 pack execution supersedes v1 for certification purposes**; v1 stands as the measurement record of what it measured. Artifact publication must be built into probe execution (vpk-16 design) going forward — ephemeral-only retention of decisive artifacts is itself a pack defect class, now closed in v2 design.

## R5. Byte-binding and coverage flags (question 5) — pack mutation + re-execution required; transport-side discharge insufficient

Arman's B2 byte-binding finding is sustained: narrative claims of sha256 verification during harness supplementation are not machine evidence; analyst-pack byte-binding (vpk-17) is the correct closure. Several flags are in principle undischargable by after-the-fact transport narration because the measured moment has passed. Ruling: all coverage/byte-binding flags route through the v2 pack and re-execution. No transport-side narrative substitution is accepted for any oracle requirement — that principle is now explicit doctrine.

## Consequence and sequencing

1. v2 transport execution proceeds on the primary host under R3 atoms protocol, run-2 env shape per R2, with vpk-17 byte-binding first in execution order.
2. Frozen-control repair (R1) proceeds in parallel as oracle-layer work — it is required for the full control floor but does not gate v2 probe execution, since v2 probes measure the decisive properties directly. Before any final certification verdict, exactly one authoritative control oracle must execute green on Linux.
3. The termination test is unchanged. The escalation branch is unchanged. Run-2 remains unauthorized pending management decision regardless of cycle outcome.
4. Noe's corroborating transport execution should target the v2 pack, not v1 — v1 corroboration is mooted by supersession.
