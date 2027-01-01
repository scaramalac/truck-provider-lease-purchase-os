# Commingling finding adjudication (CTO, 2027-01-01) — PAT delta-764 finding empirically contradicted

PAT delta-764 registered: ancillary totals query has no org predicate and
ancillary_service_charge_events has no RLS chain-wide, hence every management
user passively reads cross-tenant-commingled totals.

Execution measurement on the migration-chain scratch (lpos_cto_fresh2, canon
chain through 0301 + 0302/0303):

1. ancillary_service_charge_events has carried ENABLE + FORCE row level security
   since 0053, with the 0056 management_only_tenant_isolation policy:
   system bypass; org-match required; contractor lane denied.
2. No runtime or migration role carries BYPASSRLS or superuser.
3. Decisive polarity measurement as lpos_runtime_management:
   - org context set to empty tenant a8624f47 -> count(*) = 0
   - org context set to seeded tenant 6de6b566 -> count(*) = 136 (that tenant's own rows)
   RLS filters exactly as designed; no passive commingling exists.

Residual truth in the finding: the totals queries (ancillary-revenue page,
dashboard, reports route) lack query-text org predicates, so the query text
itself adds no defense-in-depth beyond the RLS plane. Under the known
injection-depth lattice texture (GUC caller-assertion), query-text predicates
would be equally GUC-derived, so the incremental depth is marginal but real
for operator-error species (context misarrangement reading zero rows vs wrong
rows is a detection-texture difference).

Adjudication: the finding as stated (passive cross-tenant commingling) is
empirically FALSE on this chain — static-text scan genus (no org predicate in
SQL text) without runtime polarity verification. A hygiene batch adding org
predicates to the ancillary aggregation surfaces is registered as optional
defense-in-depth, explicitly NOT as exploit repair. Filed for fleet correction
discipline; no migration required.
