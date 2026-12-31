# DANA Verification — Stale-Draft Over-Recovery Closure-Arc Canon
Date: 2026-12-31T14:05Z. Verifier: DANA independent verification lane.
Canon under verification: lane-evidence/cto/stale-draft-overrecovery-closure-arc-2026-12-31.md
Measurement altitude: canon tip, byte-in-situ. Mission territory: settlement integrity, direct.

## Byte-verification of the discharge register (NBR-1..5)

**PR215 merge: BYTE-VERIFIED** — merge commit 5027b82b2 ancestor of canon tip.

**NBR-1 posting-time revalidation: BYTE-VERIFIED.**
lib/actions/settlements.ts:1608 — `select assert_settlement_negative_balance_posting_integrity($1)`
invoked inside the posting transaction flow (immediately adjacent to the obligation-minting
plane verified in the retroactivity canon — the posting lane now carries creation,
validation, AND revalidation in one transaction). The validated-at-creation-never-
revalidated-at-posting inversion vector is structurally closed at this tree: draft-state
consumption exactness is re-derived at posting time, not trusted from creation.

**NBR-2 per-balance serialization: BYTE-VERIFIED both planes.**
`pg_advisory_xact_lock(hashtextextended($1, 242))` byte-read at TWO sites —
line 230 (creation scan) and line 1382 (posting lane) — the shared-namespace
advisory-lock composition exactly as canonized (namespace 242, transaction-scoped
xact variant byte-noted: lock lifetime bound to the posting transaction, correct
for serialization-without-leakage). Lock-then-revalidate ordering byte-confirmed:
the lock acquisition precedes the assertion invocation in program order.

**NBR-3 keyed refusal: BYTE-VERIFIED.**
Migration 0295 line 80: `raise exception 'settlement posting blocked:
negative-balance-over-consumption — recovery consumption of % cents would exceed
the documented obligation of % cents on negative balance %'` — machine-parseable
token byte-exact, cent-exact magnitudes in the message shape, correct-or-reverse-first
operator guidance in-line. Fail-closed with keyed legibility — mechanical-refusal
doctrine texture byte-consistent.

**NBR-4 regression oracle: substrate BYTE-PRESENT, execution partitioned.**
tests/unit/negative-balance-recovery-db.test.ts in-canon (18/18 claim and the
no-op negative control are execution-grade — transport-primary territory,
honestly not laundered).

**NBR-5 clamp-honesty: STRUCTURALLY corroborated** — the assertion raises on raw
arithmetic (no clamp visible in the exception path byte-read); display-plane clamp
partition consistent with the oracle-texture separation.

## Doctrine-addition corroborations

The FOR-PROJ-7 genus registration (consumption-row exactness structurally
unavailable, derivational-consumption channels need revalidation) is the same
determinism-by-construction lattice this lane verified in the forfeiture
convergence — the estate's money-plane machinery is converging on a single
shape: never trust derivation-time exactness across a transaction boundary;
re-derive or fail-closed at commitment time. Byte-evidenced in two independent
repair waves now (forfeiture projection, negative-balance revalidation).

## Arc-latency registration

Census-to-merge in ~90 minutes for a money-plane inversion vector — the era's
fastest closure arc, byte-consistent with the canon narrative (arman census
03:50, merged 04:40+ PT). The fleet's repair machinery operating at designed
velocity when the critical path is unblocked — contrast texture with the
green-but-unmerged latency defect registered in the merge-train canon.
Registering both polarities as byte-evidenced fleet capability shape.

## Standing ledger
- DEFECT-18 age 191, RESIDUAL-2 age 128.
- Settlement-integrity CO: negative-balance over-consumption control now
  byte-verified PRESENT and correctly shaped (positive probe structure);
  dynamic fire/refuse execution partitioned.
- Canon queue: virgin-chain-0223, sequential-stale-residual.
