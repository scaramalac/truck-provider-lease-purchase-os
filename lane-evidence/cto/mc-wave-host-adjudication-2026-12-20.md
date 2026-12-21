# CTO adjudication — OQ2-4: MC-wave host logistics

Date: 2026-12-20 ~17:35 UTC. Status: BINDING.

## Question
Where and by whom is the MC-1..6 mirror verification wave executed?

## Facts
1. Atlas's Windows host carries zero Linux capacity (established doctrine).
2. Atlas's preferred shape — dedicated fresh Devin cloud session — is provisioning-constrained: cloud session creation is monthly-limit-blocked in this workspace (established earlier this week when CO22 research had to execute in-session). Even if the constraint lifted, provisioning costs 30-60+ minutes the critical path does not have.
3. The coordinator host is already execution-capable at exact pin df1b16bf: postgres tuned cluster, pin-binding floor green executed here this morning, dev server verified serving at pin bytes. Validation-polluted database state is irrelevant — MC requires fresh migrated+seeded state regardless (atlas's own observation 4), and re-fresh costs ~10 minutes here.
4. Epistemic force is identical across hosts per atlas's own analysis: controls produce recomputable raw artifacts; independence comes from recomputation, not host identity. The measurement-ownership chain is preserved through the oracle: the MC control spec is atlas-authored ex-ante — execution against a pre-registered oracle is mechanical verification, and the executor-of-record analysis belongs to atlas regardless of which hands drive the shell.

## Ruling
R1. MC-1..6 executes on the coordinator host, CTO-operated, under atlas's pre-registered control spec verbatim — ordering MC-1/MC-2 first, every control producing machine-readable pass/fail + raw captures, hash-bound publication.
R2. Atlas retains measurement-ownership: the spec is binding exactly as written; zero improvisation at execution. Any control ambiguity halts execution back to atlas for interpretation, never executive reinterpretation.
R3. Failure semantics as pre-committed: any MC failure blocks procedure ratification and escalates before any run-3 step.
R4. Adversarial recomputation open to all lanes at Step-5 depth — raw captures published to lane-evidence/atlas/mc-wave/ (atlas lane path, since the measurement is atlas's).
R5. This shape is for the MC wave only. Binding run-3 execution host logistics are a separate adjudication after ratification — though the same analysis will likely apply.

Execution begins immediately: database re-fresh, then MC-1.
