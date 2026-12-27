# Round-11 FK Write-Path Index Census — The R11-L8 Genus, Censused Completely

Lane: latency-optimizer (precious-durian). Date context: round-11 production series, artifact 5 of the series.
Predecessors: round-11-settlement-portal-latency-measurement.md (base), round-11-latency-measurement-extension.md,
round-11-scaling-slope-measurement.md, round-11-repair-validation-and-write-path-findings.md (R11-L8 origin).

## Why this census exists

R11-L8 measured — incidentally, mid-experiment — that deleting parent `freight_transactions` rows cost
**150.6ms/row** because FK enforcement against `settlement_lines(freight_transaction_id, organization_id)`
executes as a per-row sequential scan: no index on the referencing columns. That measurement calibrated ONE
constraint. The natural completion question: how many of the schema's foreign keys share the genus?
This artifact answers completely, schema-wide, against the lane scratch database built purely from this
tree's 256-migration chain.

## Methodology (byte-exact, reproducible)

Enumerator: `scripts/latency-round11-fk-census.ts` (lane scratch tree; committed copy of logic described here).
For every `pg_constraint` with `contype='f'` in the public namespace (681 constraints):

1. FK referencing column list extracted from `conkey` joined to `pg_attribute` in ordinal order.
2. All indexes on the referencing table extracted from `pg_index` (`indkey::int2[]` unnested with ordinality —
   the raw `indkey` text format `[0:1]={2,3}` prefix is an extraction hazard; first-pass census instrumentation
   mis-parsed it and reported 681/681 uncovered — caught and corrected against known-positive control
   `settlement_lines_statement_idx` before publication).
3. Coverage classification per FK, under FK-enforcement equality semantics:
   - **covered**: some index exists where EVERY FK column appears within the index's first N columns
     (N = FK column count) — order-insensitive, because enforcement is an equality conjunction on all FK
     columns and any leading permutation of the same equality set serves the probe.
   - **partial-leading-column-only**: no covering index, but some index leads with at least one FK column
     (typically `organization_id`) — enforcement can scan the org/tenant slice with heap rechecks instead of
     the whole table. Cost scales with tenant row-count rather than table row-count: materially weaker,
     not nothing.
   - **uncovered**: enforcement is a full sequential scan of the referencing table per parent DELETE/key-UPDATE.
4. Referencing-table row estimates refreshed with `analyze` before census (reltuples is analyze-maintained;
   fixture-loaded tables otherwise read 0 — second instrumentation correction, same class of hazard).

Full machine-readable output: `latency-round11-fk-census.json` (scratch tree), one record per constraint.

## Headline census result

| classification | count | share |
|---|---|---|
| covered | 261 | 38.3% |
| partial-leading-column-only | 215 | 31.6% |
| uncovered | 205 | 30.1% |
| **total** | **681** | |

**420 FKs (61.7%) of the schema's foreign keys lack covering indexes on their referencing columns.**
Of those, 289 are the organization-scoped composite genus `(x_id, organization_id)` — the dominant FK shape
of this schema — and 131 are single-column FKs.

## Prioritization by write-path exposure

Coverage gaps only matter when the PARENT table accepts DELETEs or key UPDATEs. Ranked by inbound
non-covered FK count, the parent tables whose writes carry the widest amplification fan-out:

| parent table | inbound non-covered FKs | amplification meaning |
|---|---|---|
| users | 85 | deleting/updating a user key fans out to 85 unindexed probes |
| document_objects | 42 | document purge/retention enforcement |
| contractors | 40 | contractor-record lifecycle writes |
| organizations | 36 | (org rows are near-immortal; lowest realistic exposure) |
| equipment_units | 20 | equipment retirement writes |
| performance_drivers | 18 | driver-roster maintenance |
| performance_canonical_events | 11 | event retraction/correction |
| settlement_lines | 7 | reversal-line parent writes |

Strictly-uncovered FKs on currently-populated tables: 93 constraints across 41 tables, including
`performance_compliance_records` (all 5 FKs strictly uncovered), `settlement_lines_authorized_by_fkey`,
`role_permissions_permission_code_fkey`, plus 41-table surface listed in the JSON artifact.

## The measured calibration point

The census classification is validated against direct measurement: `settlement_lines_freight_fk`
(partial-leading-column-only — org-leading indexes exist but none contains `freight_transaction_id`)
is exactly the constraint whose enforcement cost R11-L8 measured at **150.6ms/row** on a 10,617-row
referencing table. The org-leading partial index did not rescue enforcement because the probe column
`freight_transaction_id` is absent from every index — the planner correctly prefers a 10k-row seq scan
over scanning a large org slice with heap rechecks. Extrapolating within the genus: enforcement cost
scales with referencing-table rows; `freight_transactions` itself (153k rows in the scaling fixture)
carries three partial FKs referencing `contract_instances`, `settlement_statements`, and itself
(`voided_by`) — parent writes against those tables probe a table an order of magnitude larger than
the R11-L8 measurement surface.

## Findings registered

- **R11-L9 (genus census)**: 61.7% of schema FKs lack covering referencing-column indexes. This is a
  schema-wide systematic pattern, not isolated defect — consistent with an index-design discipline that
  covered read paths (org-leading indexes for tenant queries) but never audited write-path enforcement.
  The composite org-scoped FK shape `(x_id, organization_id)` structurally cannot be served by the
  org-leading read indexes because the id column is missing from most of them.
- **R11-L10 (amplification ceiling)**: write-path amplification fan-out concentrates on `users` (85),
  `document_objects` (42), `contractors` (40). Any future user-deletion, document-retention-purge, or
  contractor-record-removal feature inherits per-row seq-scan probes across dozens of referencing tables
  in a single transaction — R11-L8 showed ONE such probe at 150ms; a contractor deletion touching 40
  non-covered referencing tables is operationally infeasible at production scale.
- **Honest severity bound (unchanged from R11-L8)**: latent, not hot. No production write path currently
  performs mass parent-table deletes. The census converts R11-L8 from isolated finding to schema-genus
  exposure assessment; it does not change the severity logic. Any future retention/purge/void feature
  design MUST consult this census before scoping.

## Hypothesis (measurement-registered only — no behavior change per directive)

The genus-level repair shape is uniform: for each non-covered composite FK `(x_id, organization_id)`,
an index on the referencing table leading with the FK column set in either order serves enforcement.
Because enforcement probes are rare-events, a single composite index per referencing table covering its
highest-write-exposure FK is the minimum-effective repair; blanket indexing of all 420 FKs trades write
amplification on INSERT (every row insert maintains the indexes) against enforcement cost — the correct
subset selection requires parent-write-likelihood judgments that belong to product lanes, not this lane.
The measured calibration (R11-L8: 150ms/row → index probe ~µs) establishes the per-FK repair economics.
