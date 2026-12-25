# PR168 second validate-failure diagnosis + repair — 2026-12-25 late cycle 2

**Second failure signature** (validate log at repair head 577efea49): `contractor-signing-isolation.test.ts` — pin "aligns the real contractor role to reviewed evidence-table privileges" failed. Root cause: the suite pins the LIVE trigger-protected table set (tables with prevent_update_delete trigger + contractor-class registry row) against a hardcoded expectation array. The new table correctly appears in the live set but was not enrolled in the pin — a test-registration obligation of the append-only genus that the lane missed.

**Repair at `1d7e896b5`**: `integration_ingestion_receipts` enrolled in triggerProtectedRegistryTables at sorted position. Privilege-shape expectations verified consistent by construction: the pin's else-branch expects select=true/insert=false/update=false/delete=false for non-exempt tables, which is exactly what the read_only contractor registration produces — peer-verified against approval_events carrying the identical registration shape and passing in CI today.

**Doctrine registered — the append-only evidence table genus has THREE enrollment obligations**, not two:
1. migration: trigger + four-actor-class privilege registration (the completeness lattice)
2. RLS actor-aware forced policy
3. **contractor-signing-isolation pin array enrollment** — the hardcoded expectation is a deliberate anti-drift pin, and every new table in the genus must be enrolled in the same PR that creates it

Local replication note: full suite verification against the lane verify DB is obstructed by mixed table ownership (manual superuser migration application) preventing align_runtime_privileges completion — a local artifact only; CI bootstraps under a single migration owner. Verification relies on the peer-shape argument plus CI re-run.

Generated with [Devin](https://devin.ai)
