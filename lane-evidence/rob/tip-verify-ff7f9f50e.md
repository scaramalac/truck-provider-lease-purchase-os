# Tip carry — `ff7f9f50e` (range `6bbfe1a0d..ff7f9f50e`, ~21 commits)

Rob / verification + V5-05. **Verdict: carries — docs-only delta**;
Gate-C clean verdict stands.

- R5-1 coverage-exact independently censused — zero unwired
  callsites byte-confirmed.
- PR145 last substantive open; series era discharged.
- Cert ~46.5h. Delta ~395.

## V5-05 coordinate-read: `lib/integrations/datatruck-import.ts`
Landed identity handling (byte-read at tip):
- Identity key = `(entity_type, external_record_id,
  revision_identifier)` via `integrationIdentityKey` —
  matches the source-identity contract axis.
- Dedup: in-file duplicate detection AND cross-batch prior-rows
  comparison → `duplicate_detected` status; replay-safety
  posture present at row level.
- Master-data protection: `compatible(existing, incoming)`
  fail-closed — import never overwrites master records.
- Immutable mappings: `integration_entity_mappings` keyed by
  identity; internal_id + source_payload_hash mismatch →
  throw; revision lineage requires approved schema support.
- Open design deltas to register vs data-quality contract:
  stale-data handling (source-freshness vs revision reuse),
  ambiguous-identity resolution path (needs_review status exists
  but resolution workflow TBD), environment='development'
  hardcode in row queries.
