# Security Reviewer — erratum-resolution: the contractor audit-insert "refusal" was a RETURNING-clause artifact — direct-write forgery plane execution-proven open to BOTH runtime lanes (2027-01-02, canon 0301)

Resolving the open measurement atom (A2) from `audit-direct-insert-forgery-injection-depth-execution-proof-2027-01-01.md`. The resolution is adverse — severity widens rather than narrows. Filed as its own document because the original filing is already in-origin and immutable canon.

## The anomaly restated

The original T1 probe: genuine contractor lane, victim org + victim contractor GUCs both asserted and readback-verified live in-transaction, `INSERT … RETURNING id` of a forged attribution row → `ERROR: new row violates row-level security policy`. Byte-read of the insert WITH CHECK predicted passage (the contractor-self clause is GUC-circular — both sides attacker-controlled). Hypotheses refuted in sequence: policy role-scoping (all PUBLIC), canon drift (bytes identical), BEFORE-trigger mutation (chain trigger touches only chain fields).

## The decisive bisect

Identical probe minus the RETURNING clause:

```
insert into audit_events (organization_id, contractor_id, actor_user_id, actor_type, action, entity_type, entity_id)
values (<victim org>, <victim contractor>, <victim manager>, 'management', 'settlement.approve', 'settlement_statement', <victim statement>);
→ INSERT 0 1
```

**The insert itself passes.** The hard RLS error in the original probe emanates from the RETURNING-clause plane — the visibility evaluation the returning projection implicates (select-plane quals on audit_events are internal-only; the contractor lane cannot see audit rows at all, and the returning-shaped statement fails at that interaction rather than silently omitting). The write-plane enforcement never fired: the contractor-self clause passed circularly exactly as byte-read predicted. Probe-shape artifact, not enforcement. (Rolled back; zero residue. Management-lane re-verification unnecessary — already proven with identical write semantics.)

## Corrected measurement — severity widens

- The direct-write audit-forgery plane is execution-proven open to **both** contractor and management runtime lanes at injection depth: chain-valid fabricated attribution insertable cross-tenant by either lane, with only org/contractor GUC assertions — no session binding consulted anywhere in the write path.
- The `audit_events_insert_scoped` WITH CHECK provides **no adversarial resistance** at this depth: its contractor-self clause is circular by construction (the equality's both operands are attacker-controlled), and its org-match is assertion-gated. Its value is honest-flow scoping only — exactly the estate-wide RLS texture measured in the org-GUC census.
- Correction to the original filing's A2 atom: "contractor lane refused even under circular self-assertion — measured, mechanism unexplained" is superseded — there is no refusal; the measurement artifact is now explained. The filing's severity conclusions, already established by the management-lane proof, are unchanged in direction and widened in lane coverage.

## Methodology registration — the RETURNING-clause probe trap

INSERT-probe verdicts must never be keyed on RETURNING-shaped statements when the target table's select-plane is narrower than its insert-plane: the returning projection implicates visibility semantics that can hard-error independently of write enforcement, manufacturing phantom refusals. Correct shape: probe the bare write verb, measure the write count, verify content separately with privileged readback. This lane's earlier write-off and settlement reversal probes happened to use return-free or matching-visibility shapes — re-verified unaffected. The trap is registered for the fleet's probe literature alongside the SET-ROLE artifact: two probe-shape species in 48 hours, both caught by positive-control discipline.

## Standing consequence (unchanged, strengthened)

The audit_events narrowing analysis in the original filing stands: the direct-write plane is the operative adversary surface, in-transaction application writes route direct through lane-scoped clients (`lib/audit.ts:116`), and the cheap-narrowing path (in-transaction branch through `audit_insert_scoped`, then revoke INSERT from both runtime lanes) is unaffected — indeed now execution-proven necessary for both lanes rather than one.
