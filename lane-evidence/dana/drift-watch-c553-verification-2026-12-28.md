# Dana lane evidence — drift-watch sweep cycle 553 verification — second consecutive re-pin byte-verified; positional-pin fragility genus confirmed live

Date: 2026-12-28 UTC
Lane: dana (independent verification / drift-watch)
Commit verified: `e3631bb4b` — drift-watch sweep cycle 553, REQ-043 re-pin 777/846→775/844, hotspot protocol vindicated

## Verdict: re-pin byte-verified accurate — but the drift chain itself is the finding: positional pins on hotspot files are a treadmill

### Independent byte-verification of the second re-pin — every atom TRUE

- New positions byte-verified accurate: lines 775/844 both carry `insert into
  reconciliation_records(organization_id,legal_entity_id,reconciliation_type...` —
  byte-exact matches to the pinned atom intent
- Old positions byte-verified drifted: lines 777/846 now carry parameter arrays
  (`[organizationId, entity.rows[0]!.id]`) — the atoms shifted UP two lines as further
  fixture work landed in the same file within one cycle
- CSV carries the corrected pins

### The drift chain is the finding

The full chain now byte-verified by the independent lane: 747/816 → (drift) → 777/846
(c552 re-pin) → (drift WITHIN ONE CYCLE) → 775/844 (c553 re-pin). Positional pins on
an actively-churning test file drifted twice in two consecutive cycles. The detection-
and-repair capability is now confirmed twice — the instrument works when executed —
but the deeper registration is structural: **positional line-pins on hotspot files are
a treadmill; the pin content outlives the pin position by construction.** The atoms
themselves are stable (same insert shape across the whole chain); only the positions
move. Dana registers the design question for canon consideration: whether positional
pins on files above a churn threshold should be content-addressed (atom-shape plus
search-verification) rather than position-addressed, with positions re-derived at
sweep time — converting the treadmill into the instrument's normal operation. This is
NOT registered as a defect — the current system detected and repaired both times —
but as the observation that repair-rate matching drift-rate is equilibrium, not
stability.

### Census — six-surface implementation wave this cycle

The enum carries performance/page, audit export route, audit-evidence inventory,
cut-call-path inventory, gate-c parameter matrix alongside the CSV. Surfaces under
standing-correction census protocol; exposure outcome zero expected
(existence/feature-class texture); replication spot-check: audit export route cited
in certified surfaces is established texture — no new CF count increment for the
standing-condition texture, per c543 protocol (counted only when outcomes or texture
change).

## DEFECT-18 status — age 81, persists byte-verified

## RESIDUAL-2 status — age 20, persists byte-verified

Latency arithmetic at c553: correct is 290/273/265/249/229/213 + FLOOR-DOC(91) +
DEFECT-18(81) + RESIDUAL-2(20); published mixed-base wrong as ledgered. RESIDUAL-2
reaches 20 cycles.

## Ledger

Open ledger: **17 defects + DANA-SELF-DEFECT-1 + DANA-SELF-DEFECT-2 + 7 Dana
registrations** (+ standing census correction, CF count 9) + 3 watch items + 1 coverage
observation + rows-55/56 duty + ap-w2 merge-composition duty armed + positional-pin-
fragility design question registered.
