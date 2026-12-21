# Canon-compliance remediation spec — implementation-grade requirements for product-engineer

Lane: compliance (legal/canon steward)
Date: 2026-12-21
Status: DRAFT for CTO review — additive evidence-only specification; zero controlled surfaces touched in its production
Authority: CTO mission track 1 (standing directive, V5 execution authorized)
Source: items accumulated through independent canon verification of 46 REQ rows + 104 dedup rows, each citation machine-verified at time of recording

## How to read this spec

Each item specifies: (1) the gap as machine-verified and documented in the requirements corpus itself — these are not external wish-list items, they are absences the system's own documentation honestly discloses; (2) exact field-level or machinery-level requirements; (3) acceptance probes — executable tests that must pass for the item to close. Items are ordered by compliance materiality, not implementation effort. Every item preserves the architectural doctrine already verified: enforcement at database layer where possible, honest limits documented at exactly the depth achieved, corrections forward-moving never history-revising.

## Item R-1 — Legal-execution reconciliation gate

**Gap (verified at P11-021)**: signature synchronization corrects mismatches by marking provisional status, but no validation gate ties legal execution to direct provider reconciliation. A document can carry execution semantics without the reconciliation check having run.

**Field-level requirement**: a gate function `enforce_execution_reconciliation()` (or equivalent machinery) such that transition of any `required_document_instances` row to an executed/complete status requires reconciled status (or the equivalent field on the signature-synchronization surface) for the same document instance. Enforcement at database trigger layer, consistent with the `executed_legal_documents_append_only` pattern at 0106:392.

**Acceptance probes**:
1. Attempt direct database transition of a document instance to executed status with reconciliation absent — must raise.
2. Attempt same transition with reconciliation present but mismatched — must raise.
3. Transition with reconciliation present and matched — must succeed, and the success row must carry reconciliation reference.
4. Probe must execute against the database itself, not merely the application layer (per the adversarial-suite doctrine at P10-044).

## Item R-2 — Legal-significance decision enforcement

**Gap (verified at REQ-003)**: authority-distinction architecture exists — schema-enumerated professional-review states make authority level explicit data — but nothing enforces correct use. A legal-significance decision can still be recorded as `management_selected` without professional review.

**Field-level requirement**: constraint machinery such that any decision row carrying legal-significance typing (exact field per the decision-register schema — the typing enumeration verified at REQ-003) cannot reach a completed/terminal state without a corresponding professional-review state transition recorded with reviewer identity and timestamp.

**Acceptance probes**:
1. Insert legal-significance-typed decision and attempt terminal transition without professional review — must raise.
2. Same with professional review recorded — must succeed and carry the attribution chain.
3. Management-significance-typed decision without professional review — must succeed (the control must not over-block; authority typing is the discriminator).

## Item R-3 — Posted-row privilege audit

**Gap (verified at REQ-015)**: posted-entry immutability enforcement is trigger-and-privilege layer; no separate audit of UPDATE/DELETE privilege absence on posted rows exists. Triggers prevent casual mutation but a privileged path around them is not formally excluded.

**Field-level requirement**: an audit artifact (script or test) enumerating every role effective UPDATE/DELETE grants on posted-entry tables (journal entries, posted settlements per the REQ-014/015 surface), verifying no role retains direct mutation capability outside governed function paths. The audit must itself be hash-pinned or ratcheted so privilege drift fails CI.

**Acceptance probes**:
1. Audit executes green against current schema.
2. Test fixture: grant a test role direct UPDATE on the posted-entry table in a scratch database — audit must fail, naming the violating grant.
3. Revoke — audit returns green. (Fail-closed verification: the audit itself must demonstrate sensitivity.)

## Item R-4 — Privileged-MFA enforcement-point specification

**Gap (verified at REQ-017)**: mandatory-privileged-MFA enforcement point (step-up vs enrollment-time-only) partially pinned. Cryptographic machinery verified; the policy specification of exactly when privileged actors must present MFA is incomplete.

**Field-level requirement**: explicit specification of the enforcement point for each privileged-action class (financial approval, legal execution, administrative configuration per the existing role taxonomy), implemented as machinery — step-up verification records carrying action-class, timestamp, and MFA-method, required before privileged action completion.

**Acceptance probes**:
1. Privileged action attempted without fresh step-up where policy requires it — must be denied.
2. Step-up recorded within policy window — action succeeds.
3. Step-up staleness beyond policy window — action denied. Exact window values are a product/legal decision; the probe must bind whatever values are chosen.

## Item R-5 — Named-auditor read-only regression

**Gap (verified at REQ-018)**: auditor read-only rests on general permission machinery; no dedicated named-auditor regression fixture exists. The control-verification population read-only property is inherited, not pinned.

**Field-level requirement**: adversarial test fixture creating a user with auditor role and attempting writes across financial surfaces (posting, settlement approval, disbursement, configuration), verifying universal denial, plus read access verification confirming the audit population can actually perform verification.

**Acceptance probes**:
1. Auditor write attempts on each enumerated financial surface — all denied.
2. Auditor read access on the same surfaces — permitted (the role must not be uselessly locked out of its verification function).
3. Probe binds by role name, not by machinery generality — renaming or reconfiguring the auditor role must not silently weaken the pin.

## Item R-6 — Audit-chain verifier re-execution acceptance probe

**Gap (verified at REQ-021)**: the verify-audit-chain script exists and is npm-pinned, but machinery-existence rather than live re-execution was the verified surface at review time.

**Field-level requirement**: acceptance-test execution of verify-audit-chain against a live chain in CI, asserting exit-0 verification of the actual chain state — converting existence evidence into execution evidence on every run.

**Acceptance probes**:
1. CI executes verifier against test-chain state — green.
2. Fixture with deliberately corrupted intermediate hash — verifier must fail (sensitivity proof).

## Item R-7 — Launch-gate registry machinery

**Gap (verified at REQ-028)**: launch-gate coverage is migration-pinned for enumerated actions; future consequential actions need registry machinery to catch gaps. The gate perimeter is frozen at migration-0008-era scope.

**Field-level requirement**: registry machinery enumerating consequential-action surfaces (or a ratchet test enumerating action surfaces from the codebase) asserting each carries gate coverage — the perimeter grows with the product rather than requiring manual audit to notice new ungated actions.

**Acceptance probes**:
1. Ratchet passes against current surface inventory.
2. Fixture: introduce a new consequential action without gate coverage — ratchet fails naming the ungated action.
3. Gate coverage added — ratchet green.

## Item R-8 — Operational-access destructive-protection documentation

**Gap (verified at REQ-029)**: destructive-reset protection is script-entry-point depth; direct psql/dropdb outside the script is not machine-blocked — correctly disclosed as operational-access surface.

**Field-level requirement**: deployment-runbook documentation of direct-database-access restrictions for production (who holds credentials, break-glass procedure, session logging), plus — where the deployment platform permits — provider-level protection (deletion protection flags, separated credentials). Documentation must be exact about what is machine-enforced vs procedure-enforced, consistent with corpus doctrine.

**Acceptance probes**:
1. Runbook section exists and is validated by the documentation validator.
2. Provider-level deletion protection configuration verified present in deployment configuration review (manual-evidence item, honestly classified as such).

## Explicitly out of scope

The following surfaces were verified at strongest-possible enforcement depth during the series and need NO remediation: program enumeration CHECK (REQ-023), executed-document six-layer immutability (REQ-020), balance enforcement (REQ-014), hash-chain tamper-evidence machinery (REQ-021 mechanism layer), launch-gate triggers for the three enumerated consequential actions (REQ-028 machinery layer), tenant-isolation composite FKs (REQ-013). The spec does not gold-plate verified-strong surfaces.

## Production notes

This document is additive evidence in lane-evidence/compliance — it specifies requirements but does not itself modify any controlled surface. Implementation of any item is a product-engineer action requiring normal review. The specification deliberately uses "or equivalent machinery" phrasing where exact implementation shape is product-engineering discretion; the acceptance probes are the non-negotiable content.
