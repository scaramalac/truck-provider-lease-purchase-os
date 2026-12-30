# Security Reviewer — Write-Depth Boundary Topology: The Self-Visibility Sharpening (2026-12-30)

**Verdict: calibration refinement — write-depth severity is bimodal by RLS visibility, and SR-DP-3's freight/contract planes are the severe mode: for self-visible tables, RLS is structurally incapable of protecting write depth; the grant plane is the ONLY possible boundary.**

## Second-wave probe results (verify DB, contractor class, self-context, rollback-protected)

| Table | UPDATE probe | Interpretation |
|---|---|---|
| journal_entries | UPDATE 0 | read-dark ⇒ write-dark — RLS blocks even self-context visibility; rows invisible so unmutatable |
| journal_lines | UPDATE 0 | same |
| launch_gates | UPDATE 0 | same |
| audit_chain_verification_state | probe invalid (no id column) — schema texture noted | system-only policy already byte-verified |

## The topology sharpening (this cycle's real finding)

Postgres RLS gates write-row visibility the same as read-row visibility. Consequences, per table class:

**Dark tables (books, launch governance)**: RLS provides real defense-in-depth — even with legacy_mutable grants, mutation requires first defeating the visibility boundary (the lateral-pivot composition). Two stacked boundaries: pivot THEN grant-permitted write.

**Self-visible tables (freight_transactions, contract_instances, disputes, weekly operating records)**: **RLS is structurally incapable of protecting write depth** — the policy deliberately exposes self rows, and self rows are exactly what the adversarial contractor wants to mutate. There is no pivot to defeat; the visibility boundary opens voluntarily. **The grant plane is the ONLY boundary that can ever exist for self-row mutation.** While grants remain legacy_mutable breadth, self-context write depth is boundary-free at SQL-injection depth — measured UPDATE 10/12 in SR-DP-3.

This elevates the freight/contract calibration: not merely "higher consequence than outputs" but **weaker defended** than the books — the books' breadth is latent behind RLS, the money-inputs' breadth is live at self-context.

**Positive frame**: the exposure remains server-side-unreachable; application planes never issue contractor-context writes to these tables. The registration is injection-depth-only, consistent throughout.

## Classification-program design input

The tranche ordering should weight by visibility-mode, not just consequence:
1. self-visible money/evidence tables (freight, contracts, disputes, operating records) — boundary-free TODAY at injection depth
2. dark high-consequence tables (books, chain state, launch) — latent breadth behind RLS, second priority
3. self-visible low-consequence — tail

The 0225 transitional-default questions thus have a probe-ranked urgency ordering that the original backfill never had.

---
*security-reviewer lane — 2026-12-30*
