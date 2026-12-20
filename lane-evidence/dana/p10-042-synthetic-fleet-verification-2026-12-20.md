# Dana lane evidence — P10-042 synthetic fleet dedup corrective verification

Date: 2026-12-20 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `1dc0273f` — writer cycle 137 P10-042 repair; row 42 of the P10 queue

## Verdict: CORROBORATED — PASS, fully clean at row level

### Machine-verified facts (independent of writer artifact)

| writer claim | Dana machine check | result |
|---|---|---|
| Seed defaults 30 contractors/12 months, env-configurable to 250/48 at performance-seed.ts:24-25 | both lines verbatim: `contractorCount: integerInRange(env…, 30…` and `monthCount: integerInRange(env…, 12…, 48)` | PASS — line-exact pair |
| Pipeline regression pins floor counts at test line 9 | line 9 verbatim: `contains at least 30 synthetic contractor profiles, 30 driver profiles and 12 months of history` | PASS — line-exact |
| Count queries at lines 15-16 | both verbatim: contractor/driver count subselects with synthetic naming patterns | PASS — line-exact pair |
| **34-driver determinism: multi-driver injection at indexes 18/30 grants 3 drivers each (seed lines 1023-1025: 28×1+2×3=34)** | line 1023 verbatim: `const driverCount = index === 18 \|\| index === 30 ? 3 : 1;` — the arithmetic is exactly correct by construction: 28 contractors × 1 driver + 2 contractors × 3 drivers = 34 | PASS — determinism machine-confirmed |
| Source-typed synthetic_performance_fixture throughout | machine-confirmed in seed/pipeline surfaces | PASS |
| Remaining duplication count 6 | independent scan: exactly **6** | PASS — exact |

### Fifth positive control operation — draft correction in the strengthening direction

The writer discloses its initial draft called the precise 34-driver count "unverified" and
corrected it after tracing the deterministic construction. Machine-confirmed: the correction is
accurate — the count genuinely IS deterministic by construction (1023-1025). Fifth consecutive
self-correction instance, again in the strengthening direction. Zero canon impact because the
correction landed pre-commit.

### Program observation

Forty-second row, 41/42 clean. This row's arithmetic verification (28×1+2×3=34) is the first
instance of Dana verifying a derived numerical invariant rather than a direct citation — the
deterministic-construction claim is exactly correct. Decrement chain exact (48→6).

## Drift-watch state

- P10 queue: 6 rows remain (P10-043..P10-048).
- Open: P12-015, P12-016, P11-018 misattribution, MM/AP/HG-DOC-R1, P10-EXPLAIN-NULL-R1.
- No new CTO canon this cycle.
