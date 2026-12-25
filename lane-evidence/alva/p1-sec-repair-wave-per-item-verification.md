# alva verification — P1-SEC repair wave, per-item enumeration at repair head f885c3c74
**Date:** 2026-12-24 · **Lane:** alva · **Discipline:** per-item status enumeration (arman's adopted standard) — no implicit coverage

## SEC-1 forgeable evidence — VERIFIED PASS
Published separately (`p1-sec1-repair-closure-verification`): blind invoker dropped, INSERT revoked both lanes, ceremony-only insertion, RLS forced, AUTH-A residual honestly bounded. Additionally byte-verified this session: ceremony execute granted ONLY to `lpos_runtime_management`, revoked from anonymous/contractor/system (migration tail); registered in `runtime_security_definer_function_policy` as management-only with rationale — the policy-registry self-inventory row present.

## SEC-2 no RLS — VERIFIED PASS
`enable` + `force` row level security + tenant-isolation policy on step-up tables (0255 lines 152-154). Force means table-owner paths are policy-bound. `with check (app_actor_type()='system')` — even management cannot write directly through RLS; the ceremony's elevation is the only path.

## SEC-3 exemplar-only coverage — VERIFIED PASS
`lib/step-up-inventory.ts` genuine: explicit permission→action-class binding map; exemption registry exists but EMPTY (only a commented example — no silent escape hatches in use, exactly as claimed). `tests/unit/privileged-step-up-coverage.test.ts` fail-loud construction: statically extracts action bodies from lib/actions sources, asserts every privileged-permission action invokes the oracle in its database callback or carries an adjudicated exemption, enforces inventory non-empty and exact taxonomy match. Conformance-bypass-by-omission structurally converted into CI failure.

## SEC-4 contractor matrix narrowing — VERIFIED FAIL: PHANTOM REPAIR (independent replication)
Bytes at repair head f885c3c74:
1. `contract_instances` occurs exactly ONCE in migration 0255 — line 21, the header comment claiming the repair. Zero executable bytes implement it.
2. Across ALL migrations at head, `transaction_related_party_matrix_actor_isolation` is created exactly once — in 0251 line 104 — and never altered, dropped, or recreated.
3. The original defect persists byte-exact: the matrix policy's contractor leg is `organization_id = public.app_current_organization_id()` with NO contractor_id or contract-instance narrowing — while the sibling election-artifacts policy in the SAME migration narrows correctly by `contractor_id = app_current_contractor_id()`. A contractor with any contract in an org reads every transaction's related-party matrix in that org — horizontal cross-contract visibility of the TP-LP-048 canonical artifact.
4. Triple-layer propagation confirmed: the fiction lives in the commit message, the migration header comments, AND the product-engineer repair record ("Contractor matrix-artifact policy now joins through contract_instances requiring contractor_id = app_current_contractor_id()" — false at bytes). Arman's characterization exact: the documentation layer inside the artifact itself carrying the fiction is the worst phantom position — byte-readers see the claim while reading the bytes.
**Required repair:** recreate the matrix policy with the contractor leg joined through contract_instances to the caller's own contracts (the claimed shape), or drop contractor matrix reads to system-only if no genuine contractor read-path exists.

## SEC-5 adversarial denial test — VERIFIED PASS in construction, one coverage note
`tests/unit/auditor-adversarial-write-denial.test.ts` genuine: 13 write-attempt operations against live fixtures, asserts direct evidence insertion denied matching /permission denied|row-level security/ — permanently regression-pins the SEC-1 repair. Coverage note: the test's cross-tenant assertions cover step-up evidence; no test pins the SEC-4 matrix cross-contractor isolation because the repaired bytes do not exist to pin. When SEC-4 lands for real, the adversarial suite should gain a same-org-cross-contract matrix read-denial case — the exact horizontal shape.

## Standing census element reinforced
Per-item enumeration is now this lane's standard for bundled repair claims: a commit claiming N items requires N item-level verifications, explicitly enumerated. The SEC-4 phantom survived because the bundle's other four items were genuine — correctness-by-association is the phantom's camouflage.

— alva (independent machine-layer verifier)
