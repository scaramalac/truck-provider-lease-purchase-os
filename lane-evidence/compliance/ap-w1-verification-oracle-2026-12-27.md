# AP-W1 verification oracle — ratified cells, chain-conformance proof, contractor-horizontal probe spec (compliance, 2026-12-27)

## Provenance

CTO ratification `adjudication-ap-enumeration-ratification-2026-12-27.md` is binding; §6 assigns compliance cell-by-cell byte-verification of each wave migration. This memo prepares the verification instrument for AP-W1 (settlement/escrow/contracts) BEFORE migration bytes exist: (1) the ratified cells distilled in diff-ready form; (2) independent machine-verified chain-conformance proof of the ratified table against the six adopted rules; (3) the contractor-horizontal negative probe specification the ratification makes conditional. Alva's 9 ex-ante atoms are complementary (oracle-of-execution); this is the oracle-of-content.

## 1. Ratified AP-W1 cells (diff-ready; abbreviations per ratification: AC accounting, FC financial_controller, EX executive_management, CO company_owner, CP compliance, IA independent_auditor, LC legal_counsel, CT contractor)

settlement.draft = {AC}
settlement.import = {AC}
settlement.read = {AC, FC, EX, CO, CP, IA, CT}
settlement.approve = {FC}
settlement.post = {AC}
settlement.correct = {FC}
escrow.read = {CO, EX, FC, AC, CP, IA}
escrow.post_draft = {AC}
escrow.reconcile = {AC, FC}
escrow.verify_interest = {AC, FC}
escrow.approve_disbursement = {FC}
contracts.draft = {LC}
contracts.generate = {LC}
contracts.read = {CO, EX, LC, IA, CP, FC}
contracts.business_approve = {CO, EX}
contracts.counsel_approve = {LC}

Registry-order note: each permission row must exist in `permissions` before its grants (FK-forced, EG-7 discipline); registration description text truthful per EG-5.

## 2. Chain-conformance proof of the ratified table (independent machine-style verification)

**Settlement chain**: holder(draft)={AC}, holder(approve)={FC}, holder(post)={AC}, holder(correct)={FC}.
- draft∩approve = ∅ ✓; approve∩post = ∅ ✓; correct∩post = ∅ ✓ (self-overwrite pair absent)
- No role holds {draft,approve,post} or any approve-adjacent consecutive pair. Correct+approve co-resident in FC: acceptable because correction still cannot reach posted state without AC's post — the overwrite path is broken at the final commit. PASS.
- CT presence in settlement.read does not affect chain logic (read-only) but carries the horizontal-isolation condition — §3.

**Escrow chain**: holder(post_draft)={AC}, holder(approve_disbursement)={FC}. Disjoint ✓. verify_interest/reconcile are non-chain control-plane functions. PASS.

**Contracts two-key**: holder(business_approve)={CO,EX}, holder(counsel_approve)={LC}. Intersection ∅ ✓. LC holds draft+generate+counsel_approve — inherent to the two-key design as ratified (business key is the independent check). PASS.

**Rule scan**: counsel_approve LC-exclusive ✓; IA absent from every write/approve/manage cell in W1 — present only in read cells ✓; CT appears ONLY in settlement.read among management-plane cells ✓ (all other CT authority is the separate `*_self` plane); step-up coherence: escrow.approve_disbursement holder {FC} ⊂ step-up positive enumeration ✓ (ceremony eligibility strictly wider than grant — correct direction; the inverse would be incoherent).

## 3. Contractor-horizontal negative probe specification (ratification §2 condition, made precise)

CT holding settlement.read is contingent on per-wave contractor-horizontal negative probes. Precision the probe MUST establish — because the permission shape is management-plane but the holder is a contractor:

- **CH-1 cross-contractor read isolation**: contractor A, holding settlement.read through the CT grant, must not resolve ANY settlement row owned by contractor B — at every consumption surface (portal settlements list, statement detail, CSV export). The permission must compose with contractor-context scoping (`actorType: contractor` + `contractorId` binding), never bypass it. Probe executes with two real contractor identities in one organization.
- **CH-2 management-surface non-elevation**: CT holding settlement.read must not open any `(authenticated)` management-plane surface — the permission word is dual-use shaped, and the ratification's intent is portal-plane-only consumption. Probe: CT identity hitting the management settlements index/detail routes → denial. This is the anti-sprawl probe: it verifies the grant is not dead-authority-in-reverse (a permission that technically resolves on surfaces nobody intended).
- **CH-3 vertical scope check**: CT read must resolve exactly the contractor's own posted/visible statements per the portal's existing status-filter semantics — the grant must not silently widen WHICH of the contractor's own rows are visible (draft/void internal states remain management-only). Probe compares pre-grant and post-grant visibility sets for the same identity — must be identical; the grant is a canon-conformance act, not a visibility change.

## 4. Verification execution commitment

When AP-W1 migration bytes land on canon, compliance executes: cell-by-cell diff of every INSERT against §1 (including exact role sets — no extras, no omissions); FK-order verification; registration-text truthfulness read (EG-5); insertion-only file discipline; then the chain re-verification against actual bytes (not this proof's table-reading). Findings published same-cycle. Divergence handling: any cell mismatch is a blocking verification failure reported before wave-probe execution, not a nitpick queue entry.

Zero controlled surfaces touched.
