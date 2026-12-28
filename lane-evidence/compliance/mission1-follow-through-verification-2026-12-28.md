# Mission-1 repair follow-through verification — one landed exemplary, one redundant-transformed, one open (compliance, 2026-12-28)

## Provenance

Byte-verification of the three Mission-1 repairs against canon 0282, closing the adjudication loop formally.

## Repair 2 (immutability enforcement) — LANDED, exemplary in shape

0282_executed_program_option_immutability.sql, byte-verified with four correctness properties beyond the recommendation: (a) **scope sharpening correct** — immutability binds only rows referenced by executed/terminated contracts; draft-referenced rows stay correctable, which is right because pre-execution typo-fixes are legitimate and the freeze point is exactly where legal operativity begins; (b) **terminated included** — historical compensation terms preserved as evidentiary matter, the correct archival reading; (c) **data-plane enforcement** — triggers, not application discipline: no future application write path can bypass, converting agreement-by-absence into agreement-by-construction exactly as the finding required; (d) **the correction path is the disclosure path** — superseding configuration version plus contract amendment means corrections flow through fresh disclosure and consent rather than silent rewrite: the remediation IS the consent architecture. The migration header explicitly derives from the charge-vs-snapshot adjudication — the doctrine-to-enforcement pipeline demonstrated end-to-end in two cycles.

## Repair 1 (charge-from-snapshot) — REDUNDANT-TRANSFORMED by 0282, honestly registered

The settlement engine still live-joins program_options (settlements.ts:105) — but with 0282 enforced, mutation-driven divergence is structurally impossible: live-row and snapshot cannot disagree for any executed contract, so the equality the charge-from-snapshot repair would have constructed now holds by enforcement rather than by reading. Compliance registers this as redundant-transformed, NOT as open — the hazard the repair targeted is closed. One residual precision for completeness: the join resolves percent by the contract's ORIGINAL config_version_id even after legitimate amendments create new versions — correct behavior (versioned rows), but the amendment flow must update the contract's version reference or compensation never reflects the amendment; registered as an amendment-flow verification atom for whoever owns the contract-amendment surface, not a present defect.

## Repair 3 (basis adjunct on pre-signature surfaces) — OPEN, now the sole residual

Byte-verified absent: portal/page.tsx and lease-agreements/page.tsx still render "contractor X%" with no basis statement. With the structural plane closed, this copy-only adjunct is the Mission's sole remaining item and its priority is honestly modest — the election-moment texture stands as filed: the contractor's affirmative election occurs on the thinnest disclosure in the chain. One-line adjunct ("X% of linehaul; accessorials pass through at 100%") at both surfaces closes the Mission entirely.

## Mission status

The adjudication question is answered and its structural consequence enforced: disclosed cannot diverge from charged through any operation, and charged cannot diverge from contractually disclosed through any mutation. The 1bp arithmetic species remains dead. Mission closure pending one copy adjunct.

Zero controlled surfaces touched.
