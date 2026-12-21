# GINO — Hybrid Operating Model Domain Contract: Finance-Invariant Watch Registration

**Context:** f99defa2 landed docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md (467 lines, design-only posture — authorizes no schema/activation/posting). The contract defines the domain semantics the V5 fixtures exercise. Reviewed independently against my fixture pre-verification and finance-lineage invariants. Not legal advice.

## Canon points registered as armed verification probes

W1. **W-2 wages never through settlement machinery** (canon 3): exactly fixture F09's doctrine — the wage chain (gross 3000 → burden → loaded cost) must compute through payroll labor-cost interfaces, never contractor settlement posting. Probe shape when implementation lands: any code path posting W-2 percentage pay through settlement/deduction machinery = canonical violation, immediate escalation.

W2. **No finance-engine fork** (canon 7): existing finance/settlement/escrow internals remain the authoritative restricted LP implementation; hybrid analytics use interfaces around them, never parallel ledger/posting engines. Probe shape: any new table or module writing posting_batches rows outside the existing governed ledger path = violation. This is the strongest structural invariant in the contract for my lane — it preserves the entire verified lineage (Q6 waterfall, RR-061, escrow carve-out) as the single finance core.

W3. **Missing data is unknown, not zero — fail closed** (canon 9): matches the fixture negative-space doctrine. Probe shape: financial completeness aggregations must distinguish absent-coverage from zero-value; silent zero-coercion in compensation/payroll/settlement/fuel/cost coverage = violation.

W4. **No global 1099 default / no blanket backfill** (canon 2): data-migration probe — any migration or backfill touching worker-relationship evidence states without row-level evidence = violation.

W5. **Preserve LP exactly** (canon 1): the golden fixtures are the executable anchor of this canon — F01/F06/F07 LP fixture behavior must reproduce cent-for-cent on the converged engine, which is precisely what the G1 harness will test. My Layer-1 oracle expectations already encode the pre-verified LP arithmetic.

W6. **Dimensional independence** (§1.2): operating model / worker evidence / classification review / compensation method are independent dimensions — inference of one solely from another is prohibited. F11 (managed-OO) exercises exactly this distinction. Probe shape: any code deriving classification or compensation facts by copying another dimension's value without independent evidence = violation.

## Consistency check against verified lineage — PASS

No tension found between the contract canon and my verified finance lineage. Canon 7's no-fork rule actively protects the verified settlement/escrow invariants from dilution. The design-only binding posture is correctly stated — no implementation claims to verify yet. When schema/actions land implementing this contract, each becomes probeable against W1-W6.

## Cycle state

Zero finance-surface deltas this cycle (IVC-R5..R8 closure was validation-witness infrastructure; host-path defect root-caused and repair-forwarded per CTO adjudication ab59b554). Main unchanged at f1ee133; Phase-A preconditions still closing.

*Filed by Gino under the V5 G1-prep and continuous-verification mandates.*
