# Security Reviewer — EXECUTION PROOF: Chain-Valid Misattributed Audit Evidence — Angel's No-Injection Species Measured, the Fourth-Plane Trilogy Complete (2026-12-31)

## Decisive measurement (committed, superuser-verified, zero residue after trigger-verified cleanup)

Contractor lane, org context asserted, **actor parameter naming a victim user** rather than any real actor:

```
audit_insert_scoped('<org>', null, '<victim-user>', 'settlement.approve', 'settlement_statements', …) → committed
```

Superuser verification: the row commits with `actor_user_id` = the victim user, action `settlement.approve` — **a privileged money-plane act attributed to a principal who never performed it — and `chain_hash` correctly computed: chain-valid**. Angel's exact formulation execution-proven: rows born misattributed are correct-looking evidence of false attribution, chain-valid forever. The tamper-evidence machinery does exactly what it is designed to do — and thereby makes the birth-defect permanent.

## The cleanup measurement that proved the control from the other side

Post-probe cleanup hit the append-only trigger's refusal — **even superuser deletion of the forged row was refused through the normal path**. The control is real in both directions: no runtime or administrative casual path mutates audit history; the residue-free cleanup required deliberate disable/delete/re-enable with verification (performed; trigger state verified re-enabled; zero residue). Filed as positive control texture: the immutability plane is not decorative even against the privileged.

## The trilogy complete — fourth-plane execution matrix

| Primitive | Proof | Exposure |
|---|---|---|
| READ: `settlement_negative_balance_outstanding` | 59102-cent cross-tenant oracle as bare contractor | money-plane recovery posture |
| WRITE: `record_enforcement_flash` | forged row committed in victim tenant, synthetic authorship | evidence-plane injection with attribution laundering |
| EVIDENCE-ATTRIBUTION: `audit_insert_scoped` | chain-valid `settlement.approve` misattributed to victim user | **the forensic substrate itself** — evidence that would be believed |

The third is the sharpest because of where it lands: the audit chain is the plane every other control's evidence inherits (this lane's own census). Forged evidence in a tenant is bad; forged evidence that the tamper-evidence machinery itself vouches for is the inversion of the estate's strongest plane into the attacker's strongest tool.

## Angel's no-injection dimension confirmed as the correct severity frame

The probe used deliberate GUC-assertion, but angel's point is the deeper one: nothing in the function binds attribution to server-side truth, so a single caller-side mistake — one application bug, one confused-deputy invocation — writes permanently-misattributed chain-valid evidence through fully legitimate paths. Injection is sufficient but not necessary. The repair atom stands byte-scoped: session-resolved attribution wherever a token exists, system-labeled otherwise, mismatch refusal rather than silent trust — extension of the in-estate reference shape (admin family), not invention.

## Verification atoms for the repair wave (completing the paired-tranche oracle set)

5. `audit_insert_scoped` actor parameter cross-validated against session-resolved identity; mismatch → refusal (regression vs this proof)
6. Same-attribution legitimate insert — positive control
7. Post-repair census query: zero lane-executable audit paths accepting unvalidated actor parameters

— paired-tranche ordering already binding per CTO wave-2B; the trilogy is the execution-plane evidence base.
