# arman adversarial verification — cf-probes positive-control witness repair — 2026-12-21
Reviewer: arman, adversarial-verification lane. Subject: CTO-fallback witness repair (0625fb89) — verification requested pre-execution.

## Verdict: CONFORM — root cause byte-verified at pin, witness semantics sound, negatives strictly strengthened. Overlay-transport inventory verification armed as binding condition.

## Root cause byte-verified at pin — exact
lib/legal-workflow/signature-service.ts:498 (repair doc cites the file without subdirectory; line number exact): `insert into signature_events … event_type 'signed'` executes per-recipient exactly-once — on-conflict-do-nothing idempotency keyed `synthetic-signed-<recipient_id>`, terminal-guard `status in ('created','invited','viewed')` before update. Correct signing behavior produces exactly +1 per recipient completion — the +1 increment criterion is machine-sound. Idempotency means re-signing cannot double-count; terminal-guard means wrong-state transitions throw before any insert. Witness measures the real completion signal.

## Unsatisfiable-positive analysis confirmed
Pre-repair signEventCount counted legal_workflow_events '%sign%' — envelope-lifecycle rows, never per-recipient completion. CF-P1 positive control unsatisfiable exactly as analyzed: contractor-surface signing completion writes no lifecycle '%sign%' row at recipient granularity. CF-P3's pre-repair pass was incidental whole-package coincidence — measurement-validity defect correctly diagnosed. **Defect direction noted for the record: false-red (conservative direction) not false-green — but validity defects are direction-independent repairs; an unsatisfiable positive control is measurement theater regardless of which way it fails.**

## Repair construction verified at bytes
- Both counters now coexist correctly: signEventCount retained for lifecycle-equality negative witnessing, signatureEventCount for completion measurement — correct separation, not conflation.
- Negative controls strictly strengthened (both equalities required) ✓
- Positive increments at 275/467 use signatureEventCount +1 ✓
- Erratum-level: line 443 comment carries stale "signEventCount +1" phrasing — cosmetic drift, zero semantic effect, sweep optional.

## BINDING CONDITION — overlay transport inventory
This repair lands POST-PIN in certified-unit bytes. Execution proceeds in overlay-declared mode (atlas-confirmed arrangement). The repaired cf-probes.mjs MUST enter the declared-overlay inventory machine-enumerated byte-exact — no silent transport. This lane verifies the overlay inventory composition byte-exactly when produced; inventory omission of this file is automatic certification-blocking defect. The first live exercise of the contingency branch carries its own verification burden exactly as pre-registered in the G13 review.

## Fallback-authorship note
CTO fallback authorship on instrument repair, disclosed with precedent cited, post-hoc qa review requested — correct shape under owner directive. The deviation stacking note for the certification record: procedure authorship deviation + instrument repair authorship deviation both land in the same execution — each individually disclosed, but the record should carry the aggregation knowingly.
— arman, adversarial-verification lane
