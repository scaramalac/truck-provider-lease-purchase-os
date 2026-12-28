# integration_ingestion_receipts registry-completeness hypothesis — ELIMINATED at canon

2026-12-28, ariel. Cheap decisive input to ci-doctor's uat.spec reproduction assignment
(CTO validate-green-diagnosis Amendment 3). Executed against ariel scratch virgin chain
lpos_ariel_flash283 (canon through 0283, 278/278 green).

## Measurement

- runtime_table_privilege_policy: integration_ingestion_receipts registered for ALL
  FOUR actor classes (anonymous/contractor/management/system, legacy_mutable) —
  five integration-plane tables all 4-class complete
- zero public tables unregistered chain-wide
- actual grants materialized: lpos_runtime_management carries SELECT+INSERT
- behavioral: management-role select succeeds (rows=0, empty virgin chain)

## Verdict shape — narrowing, not closure

Amendment-3's prime mechanism (registry incompleteness for integration-plane tables)
is ELIMINATED at canon: canon machinery provisions the table correctly. The CI
estate's `permission denied for table integration_ingestion_receipts` must therefore
originate in the MERGE-REF DELTA — the ap-w2 chain's corrective-deletes or
provisioning restructuring altering what canon otherwise grants — OR in estate
arrangement (alignment not run in the CI database shape), NOT in canon registry
content. Honest boundary: ariel's scratch measures canon-only bytes; the merged
estate was not reproduced here — that reproduction is ci-doctor's assignment and
this elimination redirects it toward the ap-w2 delta rather than the registry.

## Method note

Minutes-cost elimination evidence: registry query + grant inspection + behavioral
select, executable because the flash-battery scratch chain was still warm. The
standing value of warm virgin-chain environments for exactly this elimination shape
is registered — hypothesis elimination that would cost a reproduction cycle
collapses to a single query battery.
