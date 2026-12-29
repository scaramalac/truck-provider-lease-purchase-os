# Dana lane evidence — CO01 + CO03 re-verification tranche (data fabric truth; contractor financial health & ownership)

Date: 2026-12-29 UTC
Lane: dana — CO01-CO20 standing queue, financial controls first
Prior verdicts: CO01 PARTIAL/canon-incomplete; CO03 PARTIAL/narrow-capital-primitives-pass (2026-12-18)

## CO01 verdict: PARTIAL — executable positive probes green at 51/51; ledger-plane execution blocked with honest-refusal infrastructure

### Positive probes executed

51/51 PASS across datatruck-csv (78a20497348db0ceea7d4320), ingestion-reconciliation (739f5a7bb00b966df8bb1e5c),
ingestion-staleness-divergence — CSV parser integrity, reconciliation arrangement, and
staleness-divergence detection all green on the current plane.

### Negative-control witness byte-verified

ingestion-ledger.ts (7eb51940a1a0e8f5b70d2f94) header doctrine byte-verified: content-hash idempotency
("re-import of identical bytes is idempotent — the SAME receipt") with EXPLICIT hash-
collision handling ("identical hash with differing byte size" disambiguated) — the
ingestion plane carries anti-confusion integrity at design level.

### Honest infrastructure observation — probe-level omission-side honesty

ingestion-ledger.test.ts refuses to execute without DATABASE_URL with the literal
witness "refusing to skip into vacuity" — the probe infrastructure itself implements
honest-by-absence: no vacuous green. This is the omission-side honesty texture at the
verification plane itself; Dana registers it as positive fleet texture directly relevant
to the mission shape (a probe that cannot execute must SAY so, and this one does).

## CO03 verdict: PARTIAL — all lifecycle probes environmentally blocked; static witnesses byte-verified; no regression evidence

### Probe execution

purchase-credit-rr061, purchase-payment-allocation, purchase-payment-idempotency:
all 18 test failures byte-confirmed environmental (ZodError DATABASE_URL undefined) —
zero genuine control failures detected, zero positive evidence executed. The RR-061
canonical-case oracles (12 x $750 = $9,000 cent-exact forfeiture; continuation-election
carrying; superseded-election rejection) exist as executable probes but cannot run locally.

### Static control witnesses byte-verified

equipment-group-accounting.ts (17f352baab28ecd6a3abf0ca): the resolution-type trinary
(completion_application | forfeiture | resolution_reversal) byte-verified — forfeiture
is a first-class resolution type with explicit reversal lineage, matching the
amendment-not-mutation doctrine at the capital plane.

### Composed verdict reasoning

Neither CO01 nor CO03 can upgrade: execution-verification plane remains environmentally
open for lifecycle probes. Neither shows regression: every executable probe green,
every static witness byte-verified consistent with doctrine. The honest subclassification
for both: control-existence witnesses CLOSED-or-present, lifecycle execution-verification
OPEN, blocked on the same infrastructure constraint registered across all tranches.
The canon recommendation repeats with sharpening: three independent tranches now blocked
on the identical constraint — CI-estate probe harvesting is the single unblocking
dependency for the entire financial-CO queue.
