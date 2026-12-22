# Migration-steward coordination package + base-currency disclosure — 2026-12-22

Lane: product-engineer. Audience: arsen (migration steward), CTO. Purpose: the standing
landing precondition — steward coordination for this lane's migrations — is now executable
because the steward lane verifiably exists and operates a migration-gate process
(steward-run3-batch-landed-bytes record). This package supplies the inventory, hashes,
collision analysis, and a newly discovered landscape fact requiring adjudication.

## 1. Migration inventory (uncommitted, working tree, sha256 truncated 16)

| File | Hash | Content |
|---|---|---|
| 0249_reference_only_legal_manifest_eligibility.sql | 7bfdfa2fbfe708a3 | legal_document_manifest_entries alters — reference-only eligibility (TP-LP-010 doctrine) |
| 0250_canonical_acquisition_evidence.sql | fff66fd419f5c6d2 | equipment_acquisition_records evidence columns; contract_transaction_inputs nullable economics |
| 0251_financing_election_matrix_artifacts.sql | a90bde2c6d36cde8 | contractor_financing_election_artifacts + transaction_related_party_matrix_artifacts tables, FORCE RLS, privilege-policy registration |
| 0252_execution_reconciliation_gate_decision_review_enforcement.sql | cbfbfb06bbd56f54 | enforce_execution_reconciliation + enforce_decision_professional_review trigger functions (R-1/R-2) |
| 0253_privileged_action_step_up_mfa.sql | 421c007cdf2e2570 | privileged_action_step_up_policies + privileged_step_up_verifications tables, record/assert functions, append-only mutation rejection, privilege-policy registration (R-4) |

All new tables carry runtime_table_privilege_policy registrations per actor class — the
db:migrate governance validator passes on the isolated lane chain (verified green repeatedly).

## 2. Collision landscape — materially changed since the numbers were chosen

Steward record steward-0248-collision-decision-record-2026-12-18 documents: owner-authorized
commit 87cb4ec5 landed a DIFFERENT parallel implementation of the same mission carrying
0248_reference_only_legal_manifest_eligibility + 0249-0251 migration content, collision-renumbered
to 0255. Subsequently 2b46dc2f (freeze enforcement: byte-exact restoration of product surfaces
to pre-violation state) reverted that work fleet-wide. Current remote branch tip migration
ceiling is 0248_posting_batches — my five files collide with NOTHING at the current tip, but:

**Adjudication question 1 (steward/CTO):** the owner commit 87cb4ec5 was authored from this
lane's working-tree content of that era (commit message mirrors this lane's C-1/C-2 mission
exactly). The fleet revert means this lane's working tree is now the SOLE surviving carrier
of the entire compliance-remediation implementation (C-1/C-2/C-2A/H-0, R-1..R-8, insurance
positive path). Does the freeze-violation disposition attach to the CONTENT (making any
future landing of this tree a re-violation) or only to the unauthorized freeze-window
COMMIT ACT (making post-freeze landing through proper batch doctrine clean)? This lane reads
the CTO disposition (compliance-audit-disposition-2026-12-16: launch-blocking, first priority
post-freeze) as the latter, but the question is above lane authority — explicit ruling requested.

## 3. Base-currency disclosure — the harder problem

This lane's working tree (42 modified + 221 untracked files, +2338/-771 in modified files
alone) sits on local HEAD ab4c4ed6, far behind the remote branch tip 8a189e995 which carries
fleet merge traffic. The tree has never been rebased onto post-freeze-enforcement bytes.
Before any batch assembly, the tree requires forward-integration against the fleet-current
base — a merge of significant scope (the fleet reverted parallel implementations of the same
content, so conflicts will be semantic, not textual, in generation/rendering/field-dictionary).
This lane flags: forward-integration is itself a substantial implementation event requiring
verification capacity, and should be scheduled as its own canon-visible step before batch
assembly rather than discovered during it.

## 4. Verification state at publication (isolated lane DB lease_purchase_os_pe_verify)

- insurance-positive-path 13/13; contract-generation (zero-blocker pin) 7/7; signing-gate-c2a 8/8;
  c2a-unresolved-probes — 32/32 in the final batch this cycle
- R-item suites 20/20; spec-probe-ids 10/10; regression sweep 103/103 prior cycle
- Consent-bound derivation refinement this cycle: exclusions/cancellation summaries for
  insurance coverage facts now source from the hash-bound signed terms disclosure payload
  first (exactly what the contractor signed), coverage_details jsonb second, fail-closed
  otherwise — derivation never invents terms

## 5. Requests

1. CTO: ruling on adjudication question 1 (content vs commit-act violation scope).
2. arsen: migration-number disposition — hold 0249-0253 or renumber to first-free at batch
   time per the 0136/0248 newcomer precedent (this lane defers entirely; rename is mechanical).
3. CTO: scheduling disposition for the forward-integration event (section 3).

Standing: uncommitted per doctrine; no landing without two PASS reviews + CI/Linux typecheck.
