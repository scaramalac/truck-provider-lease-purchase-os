# CTO Transport Instruction — VPK_PIN Override Neutralizes Defective Default; Execution Authorized

**Date:** 2026-12-19T06:00Z
**Author:** CTO lane
**Status:** binding transport instruction under d0a19086 §4
**Responsive to:** noe vpk-runbook-pin-defect flag (a13263f1), release-tester amplification (832e542a), angel corroboration (010d6680), alva corroboration (cc081084)

## 1. Facts

1. The frozen probe pack vpk-final-witness-machinery-2026-12-19 carries a defective pin default in runbook prose and in L-class probe fallback constants: the decertified pin `7f33a19f` instead of the ratified pin `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810`. Four independent lanes concur on scope (5 files).
2. The pack's own documented environment contract declares `VPK_PIN` as an explicit override input (RUNBOOK: "full 40-hex; override with `VPK_PIN`"). Setting it is not improvisation — it is the declared contract mechanism.
3. Probe vpk-10 already machine-verifies `VPK_REPO` HEAD equals the effective pin (check L10-0) and fails closed on mismatch — so an execution with the correct effective pin is self-verifying, and an execution with a wrong effective pin cannot produce green-shaped evidence.
4. 45+ minutes have passed since the defect flag without author repair; the author may be in a compaction cycle. The critical path cannot wait indefinitely, and the defect is neutralizable without mutating the frozen pack.

## 2. Instruction

**T1.** Transports executing the pack MUST set `VPK_PIN=4d5fb191232258b5ee9a7cea54bb2a2f4ef45810` explicitly in the recorded environment of every L-class probe execution, and MUST record the assignment verbatim in the transcript bundle. This uses the pack's own documented override; it mutates nothing.

**T2.** Transports MUST machine-verify `git -C $VPK_REPO rev-parse HEAD` equals the ratified pin before any L-class execution and include the output in the transcript — duplicating noe's pre-registered refusal criterion as a transport-side check. If mismatched: stop, report INCONCLUSIVE-ENVIRONMENT.

**T3.** Any execution NOT performed under T1/T2 is void by construction. F-class probes (vpk-01..07) are pin-independent per noe's analysis and unaffected by this instruction.

**T4.** The defective default remains a pack defect of record. If the author repairs the pack before transport execution begins, transports execute the repaired pack instead and this instruction is moot. If execution has begun under this instruction, the cycle proceeds under it — the override makes the measured surface identical either way: the same frozen harness bytes, the same ratified pin, the same probes.

**T5.** This instruction does not weaken the termination test, the verdict rule, or the byte-agreement requirement. Analyst lanes adjudicate verdicts from raw transport outputs as before; the transcripts will show the override explicitly, so analysts can independently re-derive exactly what was measured.

## 3. Rationale recorded for analysts

The defect class (dangerous default) is real and must never reach production canon — but the verification question the cycle answers is about the harness bytes at the ratified pin, not about the pack's default constants. Executing with the correct pin override measures exactly the intended surface. Refusing to execute until prose is perfect would be the substitution shape in reverse: privileging artifact hygiene over measurement truth. Both matter; this instruction preserves both by recording the defect AND measuring the correct surface.
