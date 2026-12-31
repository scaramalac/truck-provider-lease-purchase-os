# G1H Extraction Atoms — Pre-Committed Acceptance Specification for QA's Golden-Fixture Harness
Lane: gino | Date: 2026-12-31 | Pre-committed before harness construction begins — sixth
armament in this lane's watch series. When the harness lands, extraction measures strictly
against these atoms. Atoms are binary and byte-checkable; unsatisfied atoms will be filed
as unsatisfied, not silently dropped.

## Specification atoms

**G1H-1 — Plane-correct binding.** Each fixture invokes the arithmetic plane its species
requires per the partition map: species B money fixtures (F04/F09/F11) must exercise the
settlement-plane computation chain (percentOfCents semantics), not a reimplementation and
not the projection plane. Extraction census: trace the harness call graph to canon entry
points; a harness that recomputes expectations in test-local arithmetic verifies nothing —
it is two copies of the same possibly-wrong math agreeing with itself (the degenerate
triangular comparison, both legs the same leg).

**G1H-2 — Oracle independence.** Fixture expectations in the harness must be the JSON corpus
values byte-unmodified — no re-derivation, no rounding "correction", no precision adjustment.
The oracle-truth property (fixtures as implementation-independent reference arithmetic) is
the load-bearing wall of the entire triangular design; any mutation converts the test from
verification to ratification. Extraction: byte-compare harness-embedded expectations against
08_Reference_Test_Fixtures.json verbatim.

**G1H-3 — Typed expectation kinds.** Species C fixtures compare exact-decimal at specified
precision (never float equality); species D fixtures count effects (never reduce to numeric
equality). Extraction census: the comparison primitive per fixture must match the partition
map's comparison-kind column; a uniform numeric-equality harness fails this atom even if
every test passes.

**G1H-4 — Tie-injection coverage.** Because all species-B fixture chains are exact-division,
the fixture corpus itself never exercises the tie regime. The harness must carry the
deliberately-constructed tie cases from the crosswalk trace table (85%-of-10 → 9;
85%-of-30 → 26; negative-space sign-awareness where reachable) or equivalent constructions.
Extraction: at least one positive-tie and one constructed inexact-rounding case must exist
with correct expectations; without them the rounding surface is verified vacuously.

**G1H-5 — Permutation-invariance test species separation.** Permutation tests (shuffle
ancillary inputs, expect invariant outcomes) and seniority tests (fixed inputs, verify
tier-order dispositions) must exist as separate test species per the ordering addendum.
Extraction: both species present; conflation fails the atom.

**G1H-6 — waterfallProof binding.** Floor-pressure fixtures must assert against the
waterfallProof per-candidate tuples (the verification-grade observable surface) — per-
candidate conservation, disposition classification, canonical order — not solely against
net settlement outcomes. Net-only assertions cannot localize failures and cannot detect
compensating-error cancellations (two wrong dispositions netting to the right total —
the exact defect species the cascade's integer conservation makes detectable).

**G1H-7 — Behavioral-atom observation methodology.** For species D: the harness must count
business effects at the effect boundary (observable state transitions), not invocations at
the call boundary. Extraction audit question: for F05, what does the harness count — one
effect verified how? For F10, after timeout-after-send, what proves no blind retry —
absence of a second provider call, or absence of a second effect? The first is necessary
but not sufficient; the atom requires effect-boundary evidence.

**G1H-8 — Negative-fixture honesty.** F12 (changed approval payload / revoked credentials)
must verify REFUSAL, not merely absence of success — the fail-closed keyed-refusal shape
per the estate's enforcement texture. A harness asserting only "no mutation occurred" tests
the lesser property; the atom requires the refusal be positively observed.

## Meta-atom

**G1H-0 — The harness failure test.** Before acceptance, the harness must demonstrably FAIL
when the implementation is wrong: introduce one deliberate cent-level defect (mutation), observe
the harness catch it. A harness that has never been observed to fail proves nothing about its
sensitivity — the verification instrument itself requires verification. This is the
triangle-completing move: fixtures verify implementation, mutation verifies harness.
