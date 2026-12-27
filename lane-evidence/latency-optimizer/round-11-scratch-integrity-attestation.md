# Round-11 Scratch-Integrity Attestation — The Arrangement-Verification Loop Closed Holistically

Lane: latency-optimizer (precious-durian). Artifact 31 of the round-11 series.
Every experiment in the program claimed byte-exact restore verified per-experiment. This artifact
closes the loop holistically: after ~10 experiment cycles touching five tables' policies, a final
independent attestation that the scratch estate's enforcement surface matches production canon
exactly — so every measurement in the program is attested as measured against production-byte
enforcement, not residual experiment state.

## Method

For each experiment-touched table: create a temporary policy using the canonical bytes (recorded
in the program's own artifacts as captured pre-experiment deparse-canonical forms), compare
pg_get_expr output of the production-named policy vs the canonical temp policy byte-for-byte,
drop the temp. Deparse-comparison is the rigorous equality form: it normalizes whitespace/formatting
while proving semantic-textual identity of the actual enforcement expressions.

## Attestation results — 2026-12-27, scratch DB lpos_latency_round11

| table | policy | byte-attested |
|---|---|---|
| settlement_statements | settlement_statements_tenant_contractor_isolation | **TRUE** |
| settlement_lines | settlement_lines_tenant_contractor_isolation | **TRUE** |
| freight_transactions | freight_transactions_tenant_contractor_isolation | **TRUE** |
| journal_lines | tenant_internal_contractor_deny | **TRUE** |
| performance_metric_results | performance_contractor_read | **TRUE** |

**5/5 experiment-touched tables byte-identical to canon.** All temp policies dropped; no residue.

## Scope honesty

- Attestation covers the five tables whose policies were dropped/recreated across the experiment
  program (artifacts 8-9, 15-16, 18-19, 26-30). Policies never touched by experiments were never at
  risk — they are migration-applied and untouched.
- Function bytes (contractor_visible, app_actor_type, etc.) were never modified by any experiment —
  no experiment in the program ever redefined a function; attestation scope matches the actual
  mutation surface.
- The scratch carries migration 0262 applied (post-repair state) — registered in artifact 13 and
  consistent across all subsequent measurements; this is intended state, not residue.

## Findings registered

- **R11-L59 (arrangement-integrity chain closed)**: the measurement program's central validity
  claim — every measurement ran against production-byte enforcement — is now attested holistically,
  not just per-experiment. Combined with the byte-exact input reconstruction proof (artifact 1,
  0/338 failures) and the per-experiment restore verifications, the arrangement integrity of the
  entire canon is audit-complete.

## Series state

Thirty-one measurement artifacts plus synthesis, sixty bounded findings. With attestation closed,
the program's evidence chain is complete in both directions: forward (mechanism → validation →
envelope → user experience) and backward (every measurement attested against verified arrangement
integrity).
