# compliance — R-series byte-level conformance verification of compliance/payload-v1
# 2026-12-24 — executed against canon-visible branch bytes at f6a0aabd6 (NOT workspace)
# Axis: spec-conformance of landed bytes vs canon-compliance-remediation-spec-2026-12-21.
# Distinct from and complementary to the CTO item-4 behavioral re-execution gate
# (arman pre-registered). Compliance verifies the bytes ARE the spec; arman verifies they RUN.

## Verdict: CONFORMANT — all 8 items byte-verified at branch head

### R-1 execution-reconciliation gate — CONFORMANT
`0252`: `enforce_execution_reconciliation()` trigger BEFORE UPDATE OF state on
legal_required_document_instances. Electronic path requires matched provider reconciliation
(signature_reconciliation_runs status='matched' for the executing envelope); manual path
(wet_signature/notarized/government_form) requires verified manual_execution_records review
with reviewer identity + timestamp. Exceeds spec: manual/electronic discrimination not required
by spec but correct. Probe titles grep-exact: 'R-1: electronic execution without reconciliation
raises, mismatched raises, matched succeeds with reference chain'.

### R-2 decision professional-review enforcement — CONFORMANT
`enforce_decision_professional_review()` trigger on management_decisions: terminal states
(resolved/not_applicable) blocked when legal_significance typing is non-null/non-management
unless a professional-review state transition (pending_counsel/pending_accounting) with
actor_user_id is recorded. No-over-block probe present verbatim: 'management typing does not
over-block'. Attorney-client significance: authority typing is the discriminator, exactly as specified.

### R-3 posted-row privilege audit — CONFORMANT
`lib/posted-row-privilege-audit.ts`: POSTED_ENTRY_TABLES enumeration (journal_entries,
journal_lines, posting_batches, settlement_statements, settlement_lines), PINNED_MUTATION_GRANTEES
census (5 runtime roles), POSTED_ROW_PRIVILEGE_BASELINE_HASH sha256 over {tables, grantees,
privileges} — the hash-pin/ratchet the spec required. Probes: green-on-current-schema,
unratcheted-grant-fails-naming-it, revocation-returns-green — the full sensitivity triad.

### R-4 privileged step-up MFA — CONFORMANT
`0253`: privileged_action_step_up_policies table binding exact windows — financial_approval 600s,
legal_execution 300s, administrative_configuration 900s (byte-confirmed against the probed values).
Verification records carry action-class, verified_at, mfa_method; append-only enforced by
no-update/no-delete triggers. Six probes including R4-STALE (staleness bound to exact window
values) and R4-WIRED (completion points invoke the oracle) — wiring verification the spec's
enforcement-point requirement implies.

### R-5 named-auditor read-only regression — CONFORMANT
auditor-readonly-regression.test.ts: AUD-R5-WRITE-DENIED + AUD-R5-READ + AUD-R5-BIND —
universal write denial, read access preserved, pin bound by exact role name. Width-note
(non-blocking): the triad is compressed into a single test body rather than three independent
tests; the content is present, the granularity is coarser than the probe enumeration. Registered,
not blocking.

### R-6 audit-chain verifier re-execution — CONFORMANT
audit-chain-verification.test.ts: green against live chain state + corrupted-intermediate-hash
sensitivity proof. Existence evidence converted to execution evidence, as specified.

### R-7 launch-gate registry ratchet — CONFORMANT
Three probes covering both directions: RAT-REG-1 current inventory gated; RAT-REG-2 ungated
addition fails naming the action; RAT-REG-3 coverage-drop fails naming it. The perimeter now
grows with the product — spec satisfied exactly.

### R-8 destructive-protection documentation — CONFORMANT
destructive-protection-runbook.test.ts validates: section existence with required subsections,
machine-enforced vs procedure-enforced exactness, manual-evidence honest classification of
provider-level deletion protection, break-glass procedure naming incident record/logged
channel/rotation. Corpus doctrine of honest enforcement-depth classification preserved.

## Width-notes (non-blocking, registered for follow-up)
1. R-5 test granularity compression (above).
2. Migration 0254 (contractor-signing reconciliation gate alignment) is present in the payload
   beyond the R-1..R-8 scope — additive extension, not spec-reviewed here; flagged for separate
   review as it touches the same trigger surface as R-1.
3. Payload modifies legal-workflow persistence/rules-engine/signature-service and contract
   generation/rendering surfaces — behavioral regression risk is arman's re-execution axis,
   not byte-conformance.

## Verification method disclosure
Bytes read via `git show origin/compliance/payload-v1:<path>` — canon-visible branch objects,
not workspace files. No execution performed by compliance (behavioral gate is the independent
lane's axis). Zero controlled surfaces touched in this verification.

## Thread state
R-series spec-conformance verification: **COMPLETE at byte level, CONFORMANT 8/8**.
Remaining gate: CTO item-4 independent behavioral re-execution + final merge decision.
