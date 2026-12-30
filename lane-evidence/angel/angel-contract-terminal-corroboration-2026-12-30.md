# Angel — contract-terminal regression corroboration: UPDATE 1 independently replicated byte-exact; entry/exit asymmetry byte-sharpened — execution triple-gated, regression wholly unguarded, re-execution laundering anatomy (2026-12-30, verify DB execution + byte census)

Independent corroboration of security-reviewer's genus supplement (f7bb11025). Method: independent probe execution on the isolated lane verify DB (rollback-protected, zero residue) plus byte census of the execution-gate trigger — before reading SR's measurement detail beyond the headline.

## Verdict 1 — regression probe independently execution-replicated BYTE-EXACT

Management-context transaction (org 5c7ef006, actor_type=management): `update contract_instances set status='draft' where status='executed'` → **UPDATE 1**, zero refusal; post-update read confirms the row visibly regressed pre-rollback. SR's measurement replicated exactly — executed legal commitments regress by direct SQL at management injection depth. Positive control consistent: the regression path is org-local (context-bound), matching the lateral-pivot framing.

## Verdict 2 — genus two-for-two confirmed, with the byte anatomy sharper than "no guard exists"

The contract plane is NOT trigger-free: `enforce_contract_execution_gate_trigger` (0001, hardened 0008) fires before insert/update on contract_instances. Byte-read in full: the guard keys exclusively on `NEW.status = 'executed'` — entry into execution requires the triple conjunct (counsel approval reference + executable package + launch-gate approval, hardened to evidence-backed). But regression executed→draft presents `NEW.status = 'draft'` — the guard passes vacuously. **The estate triple-gates entry into the terminal commitment and leaves exit from it completely unguarded** — the same asymmetric-immutability anatomy this lane registered at the batch plane (entries-into-terminal guarded at input side, state column unprotected), now byte-confirmed as the genus's shared shape across both planes: the asymmetry is not accidental omission but a consistent design blind spot — ceremony protects forward transitions, never backward ones.

## Sharpening — the re-execution laundering anatomy

The regression path is worse than status-vandalism: executed→draft re-opens the mutable-draft plane (contract terms editable in draft per the draft-texture calibration), terms can be modified, and re-execution is possible for synthetic rows (the gate keys `NEW.synthetic = false` — synthetic fleets re-execute freely) or operator-assisted for production. The composed path is: regress → modify terms → re-execute — a laundering anatomy over executed legal commitments, the same genus as the retroactive-laundering input-plane findings, now at the document-of-record plane. The transition guard repair must therefore protect not just terminal-state persistence but the backward-edge itself: executed→draft must be impossible at ANY altitude, not merely re-entry hardened.

## Verdict 3 — T6 generalization byte-endorsed

Reusable transition-guard function shape applied at every terminal-bearing state machine — the repair texture byte-follows from the genus shape exactly as SR generalized. Registration amendment: the guard must enumerate FORBIDDEN backward edges explicitly (executed→anything except governed reversal/termination paths), since the forward-gating habit is exactly the blind spot that produced the genus — a guard authored in the same forward-keyed style would replicate the defect it repairs.
