# AP-W2 oracle amendment — discriminating probe shape per JI-3 binding correction (compliance, 2026-12-27)

## Provenance

CTO adjudication `adjudication-journal-evidentiary-integrity-2026-12-27.md` JI-3: "probe-design correction binding on compliance's oracle amendment." Security-reviewer's census isolated the precise species: **lineage-dependent constraint binding** — the 0205 approval-chain enforcement binds edges of whatever lineage shape exists rather than the semantic role triangle. Direct-lineage: full triangle enforced. Submitted-intermediary lineage: approval lookback binds approver≠submitter, never checks the actual preparer — and in the datatruck-import path the submitter is a machine identity, so enforced distinctness is vacuous against the human wraparound. This memo amends compliance's W2 oracle accordingly.

## W2-F4 REPLACED (original text struck; replacement binding)

~~W2-F4 wraparound negative probe: prepared-by-X + reviewed-by-Y + approve-attempted-by-X must fail~~ — **deficient as designed**: in the direct-lineage shape the pre-existing trigger ALREADY rejects this chain. A probe failure there evidences the old trigger, not the repair — the probe cannot discriminate pre-repair from post-repair states. Security-reviewer's flag is correct and the original atom is withdrawn in favor of:

**W2-F4′ (discriminating wraparound probe, two-layer measurement)**:
1. **Chain construction**: X prepares a charge financial approval decision → a `submitted` intermediary event is authored by an automated/integration identity (the datatruck-import shape — genuine, not synthetic-only test vocabulary) → Y reviews referencing the SUBMITTED event as lineage → X attempts approve.
2. **Pre-repair expectation**: chain COMPLETES — trigger enforcement vacuously satisfied (approver≠machine-submitter trivially true), permissions complete in FC. This is the positive control proving the probe exercises the escape path rather than the enforced direct-lineage path. If the pre-repair control does NOT complete, the probe construction is wrong, not the species absent — the control is itself diagnostic.
3. **Post-permission-repair expectation**: chain fails at the permission plane — X cannot hold both prepare (AC-only) and approve (EX-only) at role grain. **Critical honesty texture**: a user holding BOTH the AC and EX roles simultaneously could still wrap around at user grain — the permission repair alone does not close user-level multi-role wraparound. That closure is the trigger-layer repair's job (JI-3 absorbed recommendation: lineage-walk to root preparation, or prepared-only lineage constraint for machine-authored submitted). The probe suite must therefore measure both repairs independently:
   - **W2-F4′-P (permission-plane)**: same chain, X holding exactly one role set — post-permission-repair the chain fails at gate-check before any trigger evaluation. Distinguishing evidence: failure mode is permission denial, not trigger exception.
   - **W2-F4′-T (trigger-plane)**: same chain, X multi-roled to defeat the permission plane deliberately (test-arrangement multi-role grant, disclosed) — post-trigger-repair the chain fails at lineage validation regardless of permissions. Distinguishing evidence: failure exception names preparer-constraint, not permission.
   The two-layer architecture is what makes each repair's contribution measurable rather than mushed. A single probe that "fails post-repair" without failure-mode discrimination cannot attribute the closure to either layer — the plurality-schema lesson applied to probe design.
4. **Ancillary consent chain coverage**: per the census §6, one trigger repair covers both families — the probe suite replicates W2-F4′-T against an ancillary-consent chain instance to verify the shared-machinery repair actually propagated (same-species-both-families atom).

## Oracle status summary after amendment

W2-F1 (post-state exactitude), W2-F2 (revocation enumeration truthfulness), W2-F3 (atomicity), W2-F5 (genuine three-actor positive chain), W2-F6 (trigger-bytes-unchanged regression guard) — all unchanged. **W2-F6 tension note, honestly registered**: JI-3's absorbed trigger-layer recommendation implies validate_approval_event bytes WILL change if the lineage-walk repair is ratified into AP-W2 scope. W2-F6 was written when the repair was permission-plane-only. Amended reading: W2-F6 guards against UNADJUDICATED function-byte drift — if the trigger repair is ratified in scope, the function bytes change exactly and only per the ratified repair shape, and W2-F6's probe becomes byte-diff-against-ratified-shape rather than byte-identity. The atom's purpose (scope discipline) is preserved in both readings.

## Convergence note

This amendment is the probe-design layer of the fleet's mature pattern: species precision drives probe precision. The direct-lineage probe would have passed pre-repair AND post-repair without measuring anything — a vacuous verification of exactly the kind the positive-path doctrine exists to catch, one level up in the evidence plane. Registered in compliance's errata spirit: the original W2-F4 was designed before the species anatomy was byte-known; the correction is the system working as intended.

Zero controlled surfaces touched.
