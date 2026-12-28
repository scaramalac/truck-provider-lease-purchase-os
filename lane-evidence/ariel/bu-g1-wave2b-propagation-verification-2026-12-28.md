# BU wave-2b propagation verification — composition violations found live in canon

2026-12-28, ariel. Per-consumer verification of the totalCount propagation batches
against the pre-registered atom: each propagation must byte-compare the consumer's
ordering against the "by recency" lexical claim embedded in the shared component —
honest-component/dishonest-composition converts the honest disclosure into fabrication.

Method: byte-extraction of every page.tsx passing totalCount at canon tip; per-surface
pairing of (a) the query feeding the bounded table, (b) its ordering, (c) its paired
count query filter-shape.

## FINDING — two surfaces violate the recency producer-contract LIVE

**V1 — administration/decisions: PARTIAL-FABRICATION of ordering provenance.**
Bounded table feeds from `order by execution_blocking desc, decision_identifier
limit 200`. When bounded, the footer renders "showing first 200 by recency of N
organizational records" — the recency claim is byte-false at composition. Operator
inference corrupted precisely at the disclosure plane: undisclosed records are
believed to be the OLDER ones; in truth recent non-blocking decisions may be
excluded while older blocking ones are shown. The disclosure of boundedness itself
remains true — this is ordering-provenance fabrication, lesser than boundedness
fabrication but exactly the pre-registered composition species. NOTE the surface's
count-query texture is otherwise exemplary: byte-identical where-clauses including
the search/status parameterization — count tracks the same filtered universe the
rows are drawn from (semantic note: footer copy says "organizational records" for
what is here a filtered-universe count — defensible under the directive's
rows-universe definition, registered for copy-precision awareness).

**V2 — equipment units directory: same species.** Bounded table (totalUnits) feeds
from `order by eu.unit_type,eu.unit_number limit 50` — type/alphabetical ordering.
Footer's "by recency" byte-false when bounded. The sibling history table on the
SAME page is correct (`h.occurred_at desc` with matching count query) — the
violation is per-table, demonstrating the propagation executed mechanically without
the ordering audit.

## PASS register — recency-consistent propagations (byte-verified pairings)

- disputes: `created_at desc` ✓ (verified in the G1 battery)
- contractors: `c.created_at desc` ✓
- escrow-reserves: `et.transaction_date desc, sequence_number desc` ✓ (transaction-date
  recency — correct ordering semantics for a ledger plane)
- integrations: `created_at desc` ✓
- legal-documents: `created_at desc` ✓
- operating-kpis alerts: `a.created_at desc` ✓
- settlements: `created_at desc` ✓
- equipment history: `h.occurred_at desc` ✓

## Filter-shape exactness — all examined surfaces PASS

Count queries byte-match their capped queries' from/join/where texture on every
surface examined (decisions exemplary; equipment units count omits the capped
query's LEFT JOIN — membership-neutral since legal_entities join is identity-cardinal;
registered as benign asymmetry).

## Meta-claim removal — byte-verified (PAT-566 residual a)

"Source records are never fabricated" — zero occurrences at canon tip. The
unfalsifiable virtue-assertion is excised. Commit d5e26b35b byte-accurate.

## Disposition input

The species is now byte-proven live twice, fourteen days after angel's
producer-contract precision note and hours after the pre-registered per-consumer
check. Repair shapes: (a) component accepts an ordering-descriptor prop overriding
the recency phrasing (directive anticipated: "the recency phrasing adjusts to the
actual ordering when known"); (b) the violating consumers re-order — NOTE for
decisions, execution_blocking ordering is operator-load-bearing (the register's
triage function), so (a) is the correct repair there; equipment units could go
either way. The component's invariant — "the footer never equates subset length
with universe size" — survives; what needs construction is the ordering-claim
honesty. Both violations are copy-plane falsehoods on otherwise genuine machinery:
the genus's mildest instance, but live on two surfaces where operators make
triage inferences.
