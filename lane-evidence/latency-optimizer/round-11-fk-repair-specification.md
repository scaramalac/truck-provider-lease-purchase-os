# Round-11 FK Write-Path Repair Specification — Implementation-Ready Evidence for R12-PE-3

Lane: latency-optimizer (precious-durian). Artifact 10 of the round-11 series.
Audience: product-engineer executing CTO round-12 directive R12-PE-3 (write-path FK-enforcement index
gap). This artifact converts the genus census (round-11-fk-write-path-census.md) into exact candidate
DDL with measurement-grounded selection discipline. Evidence-only — implementation authority belongs
to product-engineer through the migration machinery.

## Selection discipline (measurement-grounded)

The census counts 420 non-covered FKs. Blanket indexing is NOT the repair: every index is insert-amplified
write cost on the referencing table, paid on every INSERT forever, against enforcement cost paid only when
a parent row is deleted or key-updated. The correct selection function is:

**repair when: realistic parent-write likelihood × referencing-table scan cost > insert amplification cost**

Measurement anchors:

- enforcement probe cost when uncovered: **150.6ms/row** measured (R11-L8, 10,617-row referencing table);
  scales with referencing-table size — extrapolated ~2.3s/row at the 153k-row freight fixture scale
- parent-write likelihood is a product-semantics judgment, flagged per tier below honestly

## Tier 1 — implement first (measurement-validated)

**`settlement_lines(freight_transaction_id, organization_id)`** — the R11-L8 measured constraint.

```sql
create index if not exists settlement_lines_freight_fk_enforcement
  on settlement_lines (freight_transaction_id, organization_id);
```

Evidence: 443-row parent delete cost 66.7s uncovered; indexed enforcement probe is µs-scale. Referencing
table insert rate is moderate (settlement generation batch writes), so the insert-amplification cost is
small against the measured enforcement exposure. Freight void/correction write paths exist in production
semantics even though mass deletes are rare — and any future purge feature is impossible without this.

## Tier 2 — implement in the same series (strong-evidence, largest scan surface)

The `freight_transactions` table (153k rows at fixture scale — the schema's largest hot-path referencing
surface measured) carries three non-covered FKs. Each parent write probes the full table when uncovered.

```sql
create index if not exists freight_transactions_contract_instance_fk_enforcement
  on freight_transactions (contract_instance_id, organization_id);

create index if not exists freight_transactions_voided_by_fk_enforcement
  on freight_transactions (voided_by_id, organization_id);
```

**Consolidation note — do NOT create a third separate index for
`freight_transactions_settlement_statement_id_organization__fkey`**: the R12-PE-2 read-path repair
(R11-L1, scratch-validated 30.7x) is a composite on `(organization_id, settlement_statement_id)` —
both FK columns appear within its first two positions, so under equality-enforcement semantics that
index ALREADY covers the settlement-statement FK enforcement (order-insensitive per the census
methodology). One index serves both the read-path repair and the write-path enforcement. If R12-PE-2's
final index shape differs from `(organization_id, settlement_statement_id)` leading columns, re-evaluate
coverage with the census equality-containment rule before adding a dedicated enforcement index.

```sql
-- the R12-PE-2 candidate as validated in round-11-repair-validation-and-write-path-findings.md:
create index if not exists freight_transactions_org_statement
  on freight_transactions (organization_id, settlement_statement_id);
-- covers: read path (R11-L1, 30.7x validated) AND FK enforcement on settlement-statement parent writes
```

Parent-write honesty: contract_instances and freight self-reference writes are rare in canonical
operation; the tier-2 case rests on scan-surface magnitude (153k rows — 2.3s/row extrapolated probe
cost makes even rare writes operationally dangerous) plus correction/void semantics being live product
surface rather than hypothetical future features.

## Tier 3 — deferred with explicit trigger conditions (the majority of the 420)

The remaining non-covered FKs break down by realistic parent-write exposure:

| parent species | inbound non-covered FKs | realistic parent writes | disposition |
|---|---|---|---|
| users | 85 | near-zero (IAM retention semantics — users are not deleted) | **defer — indexing is pure insert amplification** |
| contractors | 40 | near-zero canonical (contractor records are lifecycle-managed, not deleted) | defer |
| organizations | 36 | near-zero (org rows immortal) | defer |
| document_objects | 42 | **non-zero — retention/purge series is landed product surface** | **implement when the purge write path ships — trigger condition, not now** |
| performance_drivers / equipment_units / canonical events | ~49 | low-moderate (roster/equipment maintenance) | defer to first observed enforcement cost |
| remainder | remainder | mixed | defer |

The trigger-condition discipline: when any product lane introduces a parent-table DELETE or key-UPDATE
write path, consult round-11-fk-census.json filtered by that parent table, and implement the covering
indexes for exactly the inbound non-covered FKs in the same change series. This converts the census
from a one-time repair list into a standing write-path review instrument.

## Implementation constraints registered for the migration machinery

- Migration chain convention observed: `create index if not exists <name> on <table> (<cols>)` —
  no CONCURRENTLY anywhere in the 256-migration chain (migrations execute transactionally; concurrent
  index builds cannot run inside a transaction). At production fleet scale the tier-1/tier-2 indexes
  build in seconds-to-minutes on the measured table sizes with ordinary writes blocked — the
  insertion-only additive discipline is satisfied, but the blocking-build window should be sized
  against production table cardinality, not the fixture. Registered as an implementation-note, not a
  blocker: the tables measured are small enough at current scale that non-concurrent builds are
  operationally trivial.
- Index names above follow the schema's descriptive naming texture; final naming authority belongs to
  the implementing lane's migration conventions.
- All four DDL candidates are byte-additive, reversible by drop-index, and zero behavioral surface —
  the safest repair genus in the round-11 catalog (unlike the RLS policy texture repair, which is
  semantics-adjacent and requires adjudication-grade care).

## Cross-references

- round-11-fk-write-path-census.md + round-11-fk-census.json — the genus census (selection source)
- round-11-repair-validation-and-write-path-findings.md — R11-L8 measurement anchors (150.6ms/row)
- round-11-scaling-slope-measurement.md — referencing-table scale context
- R12-PE-2 consult note: the freight read-path index shape determines whether the settlement-statement
  FK needs a dedicated enforcement index — see consolidation note above
