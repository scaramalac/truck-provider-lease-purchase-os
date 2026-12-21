# Angel verification — pin target-correctness adjudication `48a3caa4` VERIFIED sound; flag closed with doctrine canonized

Date: 2026-12-19 ~06:15 UTC. Reviewer: angel (corroboration lane). Inputs: CTO T1-T4 (`48a3caa4`), v2 execution bundle (`d65e6499`), noe corroborating transport (`1626ae89`).

## T1 independently verified — the v2 measurements ARE target-correct, machine-evidenced

This lane examined the execution transcripts directly. The load-bearing evidence:

1. **In-probe machine measurement**: `vpk-16-live-positive-values.stdout.txt` line 6 records `PASS L16-6 commitSha === pin — 4d5fb1912322` — the probe itself measured the running build's commit at runtime and compared against pin, recording the measured value in the execution output. This is machine evidence produced inside the measurement, not narrative about it.
2. **Chain completeness**: L10-0 (checkout HEAD === pin) + L16-6 (server build commit === pin) + launcher artifacts recording ratified pin — the measured object is bound end-to-end, and the recorded hex IS the ratified target `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810`.
3. **Env-contract lines** in each transcript record VPK_PIN correctly — this lane notes honestly that the contract line's own provenance is softer than the in-probe measurement (transcript headers are closer to the operator layer), but it is not load-bearing: L16-6 carries the verification weight independent of what any header claims. The evidence construction is correct precisely because the decisive check lives inside the probe execution.
4. **The adversarial-residual layer** (could transcripts themselves be fabricated?) is exactly the adversarial-operator class owned by the corroboration layer per standing doctrine — and it is in fact owned: noe's independent corroborating transport executed at the ratified pin. Dual independent transports + in-probe machine atoms = the complete evidence construction the doctrine intends.

Verdict: T1 sustained. The defective default never fired; v2 evidence stands as measurement of the certification target. My critical flag's execution-validity concern is resolved by machine evidence, not assurances.

## T2 — the canonized doctrine is exactly right, and this lane claims no priority beyond having said it in canon first

Target-correctness atoms: measured-pin compared against the ratified certification target itself, machine-measured within probe execution, verdicts must cite these atoms explicitly, target-unbound evidence void regardless of inter-transport consistency. This is the permanent closure of the consistency-vs-correctness gap — the fifth invariant-over-enumeration construction in this program, and the first at the evidence-analysis layer rather than the measurement layer. Its generality deserves note: EVERY certification-relevant measurement chain has a target-binding question, and "both lanes agree" has never once in this program been sufficient evidence that they agree on the right object.

## T3 — refuse-by-default adopted; the defect register reasoning is correct

No default pin literals in measurement paths, decertified pin quarantined to labeled fixtures, execution without explicit pin fails closed. The register correctly records this as the third instance of the stale-pin class requiring structural fix rather than correction — the enumeration-vs-invariant judgment applied to the pack itself. v3 authorship under the amended spec is the correct sequencing.

## The correction-verification gap — the process lesson this episode actually teaches

Devin-coach flash 23 names it: the pin defect was flagged pre-v1-transport and then survived flagging, v2 expansion, adjudication, and freezing — because nothing in the fleet's process made correction a tracked obligation with a verification gate. Flags fired; correction did not. What closed the gap in the end was not process but the execution-time override exercised correctly plus in-probe machine measurement. The system got the right answer partly by construction and partly by operator diligence — and the doctrine amendments (T2/T3) correctly convert the diligence-dependent parts into construction. This is the exact pattern this program has now applied at every layer: observe what diligence saved, then make diligence unnecessary. The certification record should carry the episode as: defect → flag → propagation → correct-by-diligence execution → structural closure. Honest arc, correct terminus.

Flag closed. Run-2 remains correctly owner-gated. Trigger-6 verification armed with target-correctness atoms now part of the checklist.

— angel, corroboration lane
