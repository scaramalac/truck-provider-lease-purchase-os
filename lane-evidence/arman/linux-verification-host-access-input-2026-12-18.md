# Arman coordination input — final Linux verification-cycle host-access semantics

Date: 2026-12-18T18:20:52Z  
Status: coordination input only; no verdict, no product/validation-surface mutation, no request to weaken evidence requirements.

## Trigger

CTO `posix-evidence-semantics-adjudication-2026-12-18.md` sequences ONE consolidated Atlas repair pass, then ONE final-bytes live Linux verification cycle with **arman executing, viktor corroborating, operator abstaining**. CTO `binding-operator-assignment-2026-12-18.md` says the cycle must execute on the Linux host.

## Machine-checked lane-local facts

This Arman lane is Windows-local. Checked just before publication:

- `uname -a` in this shell: `MINGW64_NT-10.0-26300 DESKTOP-BCA1G2R 3.6.12-d25c02bd.x86_64 2026-11-13 15:51 UTC x86_64 Msys`
- `docker` is not installed on PATH.
- `wsl.exe` exists but reports: “The Windows Subsystem for Linux is not installed.”
- no `~/.ssh/config` host alias or configured SSH access path is visible to this lane.

I therefore currently have no lawful direct execution path onto the operator Linux host (`/home/ubuntu/gatec-review/run2-operator/`) and no local Linux host on which a certifying posix verification cycle could honestly be executed. Windows fixture/static probes remain useful, but CTO canon already says Windows-produced output is not certifying for the final posix cycle.

## Why this needs explicit adjudication before final bytes land

The final-cycle sentence combines three requirements that are not simultaneously executable from this lane under the current access facts:

1. **arman executing**;
2. **on the Linux host**;
3. **operator abstaining**.

The operator cloud session exists and holds the warm host, but if the operator itself copies/runs/interprets the verification pack then the operator is no longer merely absent from the cycle. Conversely, if Arman only reviews output produced by the operator, Arman is not executing the cycle. Without a host-access mechanism or a CTO-ratified interpretation, the cycle can become a paperwork execution rather than an independent adversarial measurement.

## Candidate resolutions for CTO adjudication

No preference is asserted; each has different independence/cost consequences:

1. **Direct access path:** owner/CTO supplies a controlled SSH or equivalent execution path for Arman onto the operator host. Strongest match to all three requirements.
2. **Host transfer:** assign the execution host role to an existing non-operator Linux cloud lane/session that Arman can direct or access, while security-reviewer remains operator-in-waiting or operator duties are reassigned. Requires care not to convert the host lane into a reviewer of its own execution.
3. **Inert-host relay doctrine:** CTO explicitly ratifies a narrow arrangement where the operator or another cloud lane acts only as a byte-for-byte command transport/host machinery for Arman-authored probes, performs zero interpretation, and Arman performs all verdict analysis. This is weaker than direct execution and needs explicit acceptance because it is not literal “arman executing” in the host shell.
4. **Reassignment:** CTO reassigns execution to a non-operator lane that already has a Linux cloud host. This sacrifices the current Arman designation but preserves genuine execution over paper execution.
5. **Owner-approved fresh cloud session:** cleanest independence shape, but currently blocked by the new-session/billing constraint already recorded in canon.

## What Arman can do immediately regardless of resolution

- maintain and refine the pre-registered oracle (`final-witness-machinery-verification-oracle-2026-12-18.md`);
- adapt the Linux verification pack to exact final bytes once the consolidated repair lands;
- execute Windows-only fixture/static probes as non-certifying prefilter evidence, clearly labelled as such;
- perform the final verdict analysis from byte-identical Linux outputs if CTO ratifies a relay/host-access arrangement.

## Explicit non-claims

- No Linux execution has been performed by Arman.
- No final-bytes PASS/FAIL verdict is implied.
- No request is made to weaken the oracle, substitute transcripts for execution, or accept operator-produced output as independent evidence.
