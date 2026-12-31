# Security Reviewer — Probe: Write-Off Evidence-Content Mutability — Genus Reaches Newest Table With Sharp Definition (2026-12-31)

**Probe results (management lane, rollback-protected, zero residue; 42 completed rows live in verify DB)**

| Probe (targeting adversarially valuable columns per the corrected doctrine) | Result |
|---|---|
| UPDATE `amount_cents` on completed write-offs | **UPDATE 42 — the closure amount is direct-SQL mutable post-completion** |
| UPDATE `write_off_basis` on completed write-offs | **UPDATE 42 — the documented basis of the closure decision rewritable post-hoc** |
| UPDATE `status` completed→prepared (regression) | **REFUSED — check constraint `settlement_negative_balance_write_offs_check1`** |

## The measurement's precision

The newest money-plane table (born 0292, after the write-depth genus was registered) carries **partial protection with a sharp boundary**: lifecycle state coherence is constraint-enforced (the state machine can't regress), but evidence CONTENT — the amount and the documented basis — is mutable by the management lane at the SQL plane. The `write_off_basis` exposure is the sharper one: the basis is the justification-of-record for eliminating a contractor's documented obligation; rewriting it post-hoc is precisely the attestation-laundering shape (evidence narrating a justification that was never the actual basis). The amount exposure compounds: the closure magnitude itself can diverge from what the journal posted — derivation-vs-evidence divergence by direct SQL.

## Frame consistency — injection-depth, not new finding

Mutation requires management-lane SQL control (the registered injection-depth frame) — this does not widen any application-plane exposure. Filed as the precise tranche atom rather than a new finding: **when the money-immutability/transition-guard tranche lands, this table's completed-state content immutability is a measured in-scope atom — UPDATE amount/basis must refuse post-completion while prepared-state legitimate mutation continues working**. The check-constraint texture shows the construction lane already thinks in state-coherence terms for new tables; the tranche extends the same protection to evidence content — extension of an in-table pattern, minimal-invention again.

## Tranche-scope note

The measurement confirms the genus is not legacy-only: new construction inherits content-mutability by default because no generalized machinery exists yet. Every new money-plane table born before the tranche lands expands its scope — strengthening the case for the generalized transition-guard/assertion machinery over per-table patching, exactly as the adopted DB-plane doctrine (narration-free enforcement) prescribes.
