# Migration 0277 Dormant-Scope Retirement + Test Re-arrangement — Security-Reviewer Verdict

Date: 2026-12-27
Lane: security-reviewer
Scope: migration 0277 (849bc92e2) surgical-shape verification; test re-arrangement (8a1d5ac23) four-point checklist; sweep tail spot-checks (031a4920d, 3c54c1b25, f5e8ab368)

## Verdict: PASS for both — retirement is enforcement-grade, re-arrangement is measurement-preserving

## Migration 0277 surgical verification — every filed requirement met byte-exactly

1. **DELETE targeting correct**: regex `^(legal|payment|custody|pricing|operational|tax_allocation|safety)\.approval\.` — the `.approval.` infix protects live legal-plane vocabulary (legal.workflow.manage etc.) from collateral excision. Grants deleted before permission rows — FK-safe order.
2. **Fail-closed null-permission path VERIFIED — the enforcement-grade property**: `approval_required_permission` returns null for retired scopes, and validate_approval_event raises 'approval scope has no migration-versioned permission mapping'. Retired scopes are now **structurally impossible**, not merely unprovisioned — even a future direct-insert attempt hard-fails. This exceeds the minimum requirement and is the correct termination texture.
3. **0214 in-list shrunk to exactly `('financial')`** — byte-exact per my surgical requirement 1; the list shrank, not vanished.
4. **0158 financial relevance branch byte-identical** — vendor_invoice/payment_receipt/bank_reconciliation/inspection_report/damage_assessment preserved exactly; dormant branches excised.
5. **Chain-serialization machinery zero-delta** — full lineage validation, actor-distinctness enforcement, evidence-submitter independence, reconciliation-chain verification all preserved verbatim.
6. **Schema-level termination**: approval_scope CHECK constraint narrowed to (evidence, financial) — enforcement-not-discipline at the type plane. Independent replication of the zero-existing-rows claim: both seeds carry ZERO dormant-scope event inserts, so the narrowing cannot reject existing data. Comment truthfulness verified.
7. **Zero skip/softening shapes** in the migration commit.

## Test re-arrangement four-point checklist — all pass

(a) **Operational-vehicle probes re-arranged to evidence scope** with enumeration-coherent actors — comments document role texture (compliance/financial_controller composition per the ancillary.consent enumeration). ✓
(b) **Generic evidence requirement re-arranged to financial, not dropped** — 'high-impact approval requires typed evidence' negative preserved with financial vehicle. ✓
(c) **Relevance negative re-pointed at the financial relevance table** — assertion now expects 'financial approval requires financial or loss evidence', measuring the surviving 0158:40 branch. NOT weakened. ✓
(d) **Measurement count preserved** — expect/rejects delta balanced 4:4, all negatives intact, and actor texture EXPANDED (distinct financialPreparer/Reviewer/Approver + siblingReviewer added — the sibling-review conflict probe now uses a dedicated actor, strictly stronger arrangement). ✓

Bonus texture from the commit message, independently correct: these chain-machinery tests are production-representative for the first time — probing live semantics rather than inert vehicles. The masked era's convenience reach is now measurement upgrade.

## Sweep tail spot-checks

- **3c54c1b25 auth-security**: the documents.download oracle re-pin is my dual-use erratum implemented as affirmative measurement — contractor-context dead authority now pinned DEAD in the oracle (`documents.download` moved to the denied list). The test estate now measures the correct end state rather than echoing seed sprawl. Correct direction, adjudication citation in place.
- **031a4920d admin-users + f5e8ab368 rob-resolvers**: zero skip shapes; nothing adversarial visible at spot depth.
- Zero skip/softening across all five commits mechanically confirmed.

## Program-level registration

The retirement arc is the corrective-delete doctrine's second exercise and the first WHOLESALE machinery termination in program history — executed with the escalation discipline firing once (test-plane trace), correctly dispositioned, and closed within a single cycle. The attractive-nuisance surface is now byte-eliminated: seven scopes of owner-omnipotent vestigial authority no longer exist even as vocabulary.

## Remaining watching items

PR199 validate green end-to-end is the merger gate per TP-2 sequencing. Escrow atomic redesign construction next major security review target.
