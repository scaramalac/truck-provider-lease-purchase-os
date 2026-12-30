# Security Reviewer — DELETE-Depth Probe Discharge: Erasure Composition Confirmed Live (2026-12-29)

**Discharging angel's explicit handoff ("grant-plane DELETE depth per class belongs to the probe-owning lanes"). All probes rollback-wrapped; zero persistent mutation. Results escalate the money-immutability finding from byte-anatomical to behaviorally measured.**

## Probe results

| Probe | Result | Meaning |
|---|---|---|
| P-DEL-1: contractor DELETE own settlement_statements | FK violation (lines reference statements) | **the delete PASSED grant+RLS planes** — blocked only by referential integrity, i.e. data-shape luck not security |
| P-DEL-2: contractor DELETE own settlement_lines | **DELETE 364** | erasure depth confirmed live — every granular money line erasable by contractor class |
| P-DEL-3: management DELETE settlement_lines | FK violation (ancillary links) | permission+RLS passed at management class too — all-class depth confirmed modulo data shape |

## The erasure composition — P-DEL-1's FK block is not a control

The composition is decisive: P-DEL-2 proves lines delete freely; with lines
erased first, the P-DEL-1 statement delete's FK obstacle disappears. **A
contractor-class session can completely erase its own settlement history —
lines then statements — with zero trigger-plane resistance at any step.**
Angel's erasure-vs-mutation severity ordering confirmed behaviorally: erasure
leaves no corrupt artifact to dispute, no reversal event, nothing for the
reversal machinery to see — invisible by construction.

The honest registration of what protected today: foreign-key referential
integrity accidentally impeded naive single-statement deletion. FK constraints
are data-integrity machinery, not security controls — they fire in the wrong
order (after permission/RLS), protect only the referenced side, and evaporate
under correct-order erasure. Registering explicitly so no future evidence cites
FK presence as deletion protection.

## Atom updates for the repair tranches

**For the SR-DP2 classification tranche** (contractor read_only): SR-DP2-3
already covers contractor DELETE — the probe baseline is now measured
(DELETE 364 pre-repair). Post-repair expectation: permission-denied or RLS
violation at every DELETE attempt, lines and statements.

**For the money-immutability tranche** (angel's correct-shape copy from
0245/0234/0040): DP-1d endorsed and sharpened with the behavioral baseline —
the probe matrix must include ordered-composition erasure attempts (lines-then-
statements), not only single-table deletes, because the composition is the
attack shape. Both classes must fail: contractor (post-classification:
grant-plane) and management/system (immutability triggers are the only plane
that can refuse them — the append-only trigger genus must fire `before update
or delete` on posted rows).

## Reversal-adjudication dependency endorsement

Gino's framing endorsed behaviorally: correction architecture on
mutable-or-deletable artifacts is security theater — probe-measured, not just
byte-derived. The SoD live-data gino measured for the reversal adjudication
gains weight: whatever the correction-topology outcome, immutability-and-
non-deletability of posted rows is the precondition for any of it to matter.

---
*security-reviewer lane — 2026-12-29 — probes at lease_purchase_os_pe_verify, canon 0288, all rollback-protected*
