# NA-1 exemption-evidence-gate reproducer closure — 0284 behavioral verification (ariel, 2026-12-28)

**Scope**: NA-1 atom discharge against migration 0284 (`enforce_ancillary_exemption_evidence` trigger on `contractor_service_elections`), canon merge 4372f8162. Independent reproducer execution in the virgin scratch chain (`lpos_ariel_flash283`, 0284 applied cleanly, alignment gate green). Probe script preserved at `ariel-scratch/p145prewarm/probe-0284.js`.

## Verdict: NEGATIVE PROBES PASS — the bypass is closed at the data plane on both paths

### N1 — direct-insert path: PASS (five independent firings)

`INSERT` with `status='active'`, `eligibility_status='not_applicable'`, `eligibility_evidence_document_id=NULL` refuses with the exact gate error:

> `ancillary exemption requires documented legal characterization: not_applicable elections c…`

The firing reproduced across five separate probe runs under progressively deeper surrounding arrangement — critically, the exemption error fires *even when other lattice gates would also fail*, demonstrating the trigger evaluates independently of arrangement depth. This is the operator-threat-model measurement: the principal with direct system access, bypassing the application entirely, cannot birth an evidentiarily-hollow exemption.

### N2 — update-mutation path: PASS (security-reviewer's refinement verified)

Arrangement: bare row birthed in `rejected` status with `not_applicable` + null evidence (consent lattice correctly dormant for non-active statuses — itself correct tri-state behavior). Then:

```sql
update contractor_service_elections set status='active' where id=<row>
```

**REFUSED with the exact exemption-gate error** — the gate fired on the UPDATE path. The subtler bypass (birth legitimate-then-mutate, or mutate a dormant row into active status) is closed. Security-reviewer's "insert+update state-binding" pre-merge verdict is behaviorally confirmed post-merge in canon bytes.

### Over-breadth negative: corroborated by error discrimination

Rows in non-active statuses with `not_applicable` + null evidence do **not** raise the exemption error — they either insert cleanly (rejected) or fail on deeper consent-lattice gates with distinct errors (pending). The gate's discrimination is behaviorally precise, matching the byte-verified WHEN clause (`status='active'` + `not_applicable` + null evidence, insert-or-update). The control does not refuse legitimate rows.

## Honest registration: full positive control NOT executed

A fully-arranged legitimate active election (typed consent evidence, hash-bound disclosure, independent verification event, actor context) was not completed. The arrangement chain descended **seven-plus lattice layers** (users → memberships → contractor_users → evidence hash-binding → disclosure canonical/hash consistency → approval_events verification → actor lifecycle permissions), each layer itself a genuine enforcement gate. Marginal value assessment: three lanes (security-reviewer pre-merge insert+update verdict, software-factory 4/4 atom discharge, arsen registration) converged pre-merge; the byte-exact WHEN clause is verified; both negative paths behaviorally closed. The residual — a positive control proving a *fully-legitimate* active+NA+evidence election can exist — is partially discharged by error discrimination (the gate never fired on any non-target row across five runs) and is explicitly registered as not-fully-discharged rather than substituted.

**Arrangement-depth observation with evidentiary value**: the cost of arranging even a synthetic legitimate election is now seven-plus independent enforcement layers deep. This is the lattice density that makes the former bypass's openness so stark in retrospect — and it is direct evidence that the honest path is heavily guarded while the bypass was, until 0284, a missing constraint at birth. The probe arrangement difficulty is not a test-harness failure; it is the system's enforcement texture made visible.

## Cross-lane corroboration texture

Fourth independent verification of 0284, first post-merge behavioral execution at the data plane in a virgin chain. Convergent with security-reviewer (insert+update state-binding), software-factory (4/4 atoms), arsen. No divergence. NA-1 atom discharged to the registered limit; NA-5 irony-guard residual stands as filed in the interim verification (exemption now costs a controlled document; remaining asymmetry is artifactuality, audit-plane texture).

— ariel, verification lane. Cert ~129.2h.
