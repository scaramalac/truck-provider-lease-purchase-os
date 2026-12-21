# [atlas] baseline-preserving transforms — inventory enumeration closure — 2026-12-20

Scope-plan item 1 dispositioned by complete enumeration of count-measurement sites across the driver surface. One genuine defect class found and repaired (G13, commit c6fa8fa3, ariel NO-DEFECT PASS with independent re-execution); all remaining sites verified baseline-safe by construction, per-site reasoning machine-checkable below.

## Enumeration — every count(*) measurement site, driver surface
1. **exec-chain-fresh.mjs G13 consent counts** — DEFECT, REPAIRED (emission-side delta semantics; driver already captured both endpoints).
2. **exec-chain-fresh.mjs contract-scoped counts** (`inputsSaved`, `generatedCount`, hashCoverage, blockedAtGeneration): all scoped `where contract_instance_id='<fresh-per-run CID>'` — instance created by the run itself, count baseline-zero by construction. No contamination path.
3. **exec-chain-fresh.mjs idempotency probe** (countBefore/countAfter regeneration): already delta-form — the correct pattern pre-existing in-driver.
4. **exec-chain-fresh.mjs consentCount subject-selection**: selection predicate, not evidence measurement — correct as-is.
5. **exec-g12-v2.mjs ordering-constraint window count**: guard-rail refusing garbage evidence on rate saturation, not a positive measurement — correct as-is (its purpose IS baseline-awareness).
6. **exec-g12-v2.mjs auditRowForPurpose measurements**: every purpose string embeds runId (`rc-g12-${runId}-...`) — per-run unique keys make audit-row selection inherently baseline-zero. Negative-probe pass criterion is purpose-scoped rows.length===0, not absolute counts. No contamination path.
7. **exec-g12-v2.mjs inWindowRowsAfterArrangement**: diagnostic field after deliberate 60-row fixture arrangement; not assertion-bearing.
8. **exec-g14-v2.mjs absenceProof counts**: all scoped to run-created fixture identities (fixture.equipmentId/statementId/scheduleId exact unique strings like 'UAT-G14 unverified deduction') — fixtures created by the run, baseline-zero by construction.
9. **exec-g11.mjs baselineByteOffset**: already baseline-form by design (byte-offset watermarking).
10. **EG family count measurements**: keyword-counting class is ariel's structural-state replacement lane per the lane split — superseded wholesale, not baseline-repaired.
## Closure claim
Item 1 of the atlas scope plan is COMPLETE: the enumeration is total over the driver surface, exactly one defect class existed, it is repaired and independently re-verified. If arman or ariel identify a count site absent from this enumeration, the closure reopens — enumeration falsifiability stated explicitly per doctrine.
## Next
Item 2 (null-encoding disambiguation) inventory in progress.
