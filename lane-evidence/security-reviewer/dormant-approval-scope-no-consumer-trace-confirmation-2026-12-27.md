# Dormant Approval-Scope No-Consumer-Trace — Security-Reviewer Independent Confirmation (SD-3 commission)

Date: 2026-12-27
Lane: security-reviewer
Commission: adjudication-scope-disposition-restructure SD-3 — independent no-consumer-trace confirmation for dormant approval scopes (legal/payment/custody/pricing/operational/tax_allocation/safety), deadline current wave cycle

## Verdict: CONFIRMED — zero consumption traces for all seven dormant scopes; compliance's census independently replicated byte-for-byte; retirement is currently FREE

## Method (adversarial — hunting for hidden consumers, not re-running compliance's census)

Five independent consumer species checked, each a distinct hiding place:

### 1. Gate-plane consumption: ZERO
Byte census of every `(legal|payment|custody|pricing|operational|tax_allocation|safety).approval.(prepare|review|approve|verify|correct)` literal across app/lib/scripts: **zero occurrences**. No route, page, action, or helper anywhere checks a dormant-scope permission. The 0211 grants for dormant scopes gate nothing — thirty-five owner grants plus the non-owner sprawl my A3 census documented are authority over operations that do not exist in the product plane.

### 2. Write-plane consumption: ZERO
Every `recordApprovalEvent` callsite byte-enumerated: ancillary.ts passes `approvalScope: 'evidence'`; settlements.ts ×2 passes `'financial'`; datatruck-import.ts ×2 passes `'evidence'`. **No runtime path in the system can insert a dormant-scope approval event** — the parameterized primitive only ever receives the two live scopes. The dormant machinery is unreachable-by-construction, not merely unused.

### 3. Read-plane consumption: ZERO
All ten approval_events read sites byte-verified scope-filtered: ancillary-revenue page ×2 (`'evidence'`), settlements page ×2 (`'financial'`), ancillary.ts lineage walk (`'evidence'`), settlements.ts ×2 (`'financial'`), datatruck-import ×2 (`'evidence'`), approval-primitives idempotency lookup (parameterized — only ever receives evidence/financial per finding 2). The two apparent scopeless reads (ancillary.ts:313, settlements.ts:581) were verified multi-line artifacts — the scope filter is on the continuation line. No reporting, export, audit, or intelligence surface reads approval_events at all beyond these.

### 4. Verification-plane consumption: ZERO
Zero script-side consumers (`scripts/` byte census). The scan registry holds no dormant-scope probes.

### 5. Database-layer hidden consumers: only the dormant machinery itself
The only dormant-scope literals in migrations are conditional enforcement branches: 0158 evidence-type relevance validation and 0214 fail-closed typed-evidence requirement fire IF a dormant-scope event arrives. Since finding 2 proves no event can ever arrive, these branches are **dead enforcement of a dead flow — part of the retirement surface, not consumers of it**. They do not count as dependencies.

## Corroborating evidence for the legal RETIRE disposition (compliance's half, independently textured)

`lib/step-up-inventory.ts` byte evidence: legal execution control is wired **per-callsite in the ceremony plane** — "the oracle binds at the execution-critical ceremony points only (adjudicated shape, exemplar-wired in legal-workflow.ts)". The genuine legal lifecycle enforcement lives in the signature-ceremony/step-up plane today, exactly the vestigial-by-different-plane texture SD-2 hypothesizes. The approval-scope machinery duplicates nothing the ceremony plane doesn't already genuinely operate.

## Surgical-shape requirements for the retirement migrations (security input)

Retirement must be excision, not wholesale machinery deletion — the approval_events machinery is SHARED with live scopes:

1. **Retire**: dormant permission registry rows + their grants (0211 rows), the scope-specific conditional branches in 0158/0214 validation for retired scopes, and any registry entries listing dormant scopes as valid (0214's `in (...)` lists must shrink, not vanish — evidence/financial rows must survive byte-identical).
2. **Preserve untouched**: validate_approval_event chain-serialization machinery, approval-primitives.ts, all evidence/financial enforcement. Byte-diff review should show zero delta on shared machinery beyond the retired-scope branches.
3. **Insertion-only-conflict check passes cleanly**: because consumption is zero, retirement DELETEs can never break a live flow — the corrective-delete doctrine's risk case (revoking authority someone actively exercises) is structurally absent. This is what SD-3's "retirement is currently FREE" means at the byte plane.
4. **Adversarial re-verification post-retirement**: the no-consumer census above must be re-run against post-retirement bytes as a closure atom — the correct end state is zero dormant literals anywhere in code AND zero registry rows, with all ten live read sites and five live write sites byte-identical.

## One forward-looking note

SD-3's urgency inversion is correct and security-significant beyond economics: dormant authority vocabulary is attractive nuisance terrain — any future author wiring a new flow may reach for the existing dormant machinery because it *looks* provisioned, inheriting the owner-omnipotence texture my A3 census documented in those scopes. Retirement eliminates the temptation surface, not just the maintenance cost.

## Disposition

SD-3 security half DISCHARGED. Retirement migrations may proceed in the W4 window or earlier per CTO sequencing — no security objection; the surgical-shape requirements above are the review checklist I will apply when bytes land.
