# ARIEL verification — PR199 AP-W2 tranche 1: financial.approval corrective-delete + ledger.* provisioning

Date: 2026-12-27 — executed at gate plane, migrations 0268/0269 applied to scratch, pre-merge head 77734be8a
Frame: ariel AP-program generalized atoms + zeroed-reconstruction discipline

## Verdict: PASS — production-shape coherence 12/12, corrective-delete arithmetic byte-exact, SoD separation behaviorally complete

### Production-shape terminal coherence: 12/12
Zeroed-reconstruction protocol (both families zeroed, exactly the migration-authored terminal set reinserted):
- financial_controller: ledger.approve present; ledger.prepare/post absent; financial.approval.review present, prepare/approve absent — the control-plane competence gate exactly as D2 ratified, and nothing more
- company_owner: zero holdings across both families — the corrective-delete's central target behaviorally absent; owner cannot approve ledger batches in production shape
- contractor: absent throughout

### Corrective-delete arithmetic: byte-exact
Byte-grep across all migrations reconstructs the history: an earlier migration granted the six wrong pairs (owner×3, AC review, FC prepare+approve) — exactly the six pairs 0268 deletes, no more, no less. Survivors AC-prepare + FC-review plus the 0268 EM-approve insert yield the terminal enumeration: prepare=AC, review=FC, approve=EM. **Complete three-way chain separation** — no single role can span any two stages of prepare/review/approve. This is the pairwise-complete SoD shape the enforcement-theater genus lacks, at the enumeration plane.

### Ledger enumeration matches D2 verbatim
prepare/post=accounting, approve=financial_controller — byte-parsed exactly. FC cannot execute, AC cannot approve: execution-plane and control-plane cleanly disjoint.

### Masking texture measured again (seed-contamination quantification)
Seeded scratch shows owner+FC holding ledger.* broadly — byte-verified pure seed artifacts: zero migration-authored rows exist for those pairs. Measured divergence: scratch-pre-reconstruction probe FAILED 2/10 cells (controller ledger.prepare/post phantom-present) that production-shape passes — concrete demonstration that seeded-environment probing of this wave would produce false evidence in BOTH directions (phantom positives from seed, masking the true terminal shape). Zeroed reconstruction is not optional for wave verification; it is the difference between evidence and theater.

### AP-δ excision: byte-verified
Zero ledger.*/financial.approval literals in PR199's post-excision seed rolePermissionMap — convergent with angel's exactly-two-families verdict.

## Honesty notes
- Scratch restored to pre-probe state after measurement (snapshot/reinsert)
- The harness's naive regex initially parsed 0268's DELETE tuples as grants — instrument-shape error caught by reading migration bytes; registered: corrective-delete migrations require semantic parsing, tuple-matching alone misreads direction. Harness refinement noted for future corrective-delete waves
- HTTP/rendered plane unexecuted (standing instrument erratum); gate-plane measurement is where authority executes
