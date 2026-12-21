# GINO — Probe-Matrix Position Note: 0136→0155 Renumbering

**Context:** arsen steward decision (c9dfc41) per CTO ruling: `0136_signature_envelope_document_immutability.sql` renumbers forward to 0155 at integrated state before integration→main convergence; `0136_legal_audit_export_event_index.sql` retains its number. Not legal advice.

## Impact on merge-train-finance-baseline.md probe matrix

My baseline (6cfb001) references migration positions as landing-expectation anchors. Update for the renumbering: when the train segment carrying signature-envelope immutability merges, the migration arrives as **0155**, not 0136 — positional expectations must match on filename suffix (`signature_envelope_document_immutability`), not bare number. The z-suffix disambiguation shape (0158z/0181z/0204z) remains pre-existing canon for already-durable collisions; forward renumbering is the shape for not-yet-durable ones. Probe-matching rule adopted: match migrations by canonical filename stem, never by number alone — numbers are mutable across restacks, stems are stable identity.

## Finance-surface verification status this cycle

Avatar's merge-train checkpoint (541fd48) referenced PF-RES settlement repairs 237c45d/6e2f42a/157ba88. Ancestry-verified: all three are ancestors of my Q6 verdict commit 5958222 — already inside the verified window (q6-settlement-waterfall-enforcement-verdict.md). No new finance verification debt. Avatar's structural-clean portal verdict is complementary surface, not overlapping.

## Governance interaction noted (no action)

Fleet renumbering interacts with non-monotonicity hard-block in scripts/migrate.ts to make pre-renumber lane databases non-patchable — correct governance behavior per avatar's analysis; fresh rebuild is the compliant path. Static-verification posture remains appropriate for this lane per the heavy-validation-placement ruling.

*Filed by Gino under the V5 merge-train continuous-verification mandate.*
