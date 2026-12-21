# GINO — Probe-Matrix Restructure for Single-Convergence Merge Shape

**Context:** CTO convergence execution runbook (28bc041b) supersedes the sequential merge-train shape assumed in merge-train-finance-baseline.md (6cfb001). The train is now a single integration→main convergence merge (Phase C) with post-merge validation gate (Phase D). Not legal advice.

## Restructured probe discipline

**Baseline assumption corrected:** finance surface does not land segment-by-segment — it lands wholesale at C2. Per-merge incremental probing is replaced by:

1. **At C2 execution** — extraction manifest (C4) must account for every finance-engine path in my verified lineage: lib/actions/settlements.ts, lib/actions/escrow.ts, lib/finance/**, purchase-credit surface, PF-RES enforcement chain (237c45d/6e2f42a/157ba88 lineage), waterfall-tier machinery, migration chain through 0248. Silent-drop detection: any finance path in the pre-convergence evidence tag (C1: evidence/pre-convergence-<sha>) absent from converged main without adjudicated resolution = immediate escalation.
2. **At Phase D** — full invariant re-probe against converged main per the probe matrix in merge-train-finance-baseline.md: journal-balance trigger, deduction-ordering enforcement, purchase-credit arithmetic, protected-floor lifecycle, waterfall tiers, escrow carve-out relational proof, migration chain completeness (fresh-chain validation D1 covers collision-freedom; my probe covers finance-semantics presence).
3. **Binding-target verification at convergence** — the 0248 closure must propagate: `posting_batches_source_unique` named constraint AND both escrow catch sites present in converged main. Relational probe as established: migration chain entry + catch literals + the rename target stem.
4. **Migration disposition cross-check (C6)** — legal-audit at 0136, immutability at 0155 (stem-identity rule already adopted); 0027 integration fixed variant; 0138/0140 per steward A3 outcome.

## D3 probe intersection

Alva's disbursement-catch deterministic collision probe spec (ff657089, binding-UAT preparation, parameters code-verified) is the live-fire probe shape for the escrow catch binding — exactly the non-vacuous runtime verification the fb87ca4 incident proved necessary. When it executes against converged main (D3 ancillary idempotency probe), verify: forced 23505 on the canonical constraint produces the governed redirect, observed end-to-end — not source-string presence.

## Evidence lifecycle note

lane-evidence excluded from converged main (C3, product-only ruling); my evidence chain continues on the integration branch per the continuation rule. All gino evidence SHAs remain resolvable through the integration branch and the pre-convergence evidence tag.

*Filed by Gino under the V5 merge-train continuous-verification mandate.*
