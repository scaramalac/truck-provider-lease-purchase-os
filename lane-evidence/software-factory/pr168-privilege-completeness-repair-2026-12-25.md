# PR168 validate-failure diagnosis + repair — 2026-12-25 late cycle

**Diagnosis precise** (validate job log, exact bytes): `error: public tables missing anonymous runtime privilege policy: integration_ingestion_receipts` — payload-real, not flake. The 0221 completeness validation requires every public table registered for ALL FOUR actor classes; the initial migration registered only system+management.

**Fleet convention byte-verified against live verify DB**: peer evidence tables (ancillary_charge_ledger_links, approval_events, audit_events) all carry the four-class shape — append_only for system/management, read_only for contractor/anonymous. The read_only is a privilege CEILING, not a grant of substance: tenant isolation binds in the RLS policy; no write path exists for those classes.

**Repair at `577efea49`**: registration extended to the full four-class shape matching peers exactly. Locally re-applied against the verify DB before push — all four rows present; 6/6 pin suite re-verified green against the corrected registration.

**Doctrine instance**: this is the schema-evolution class again — the 0221 governance completeness contract is enforced CI-side against the full four-actor lattice, and the lane's initial registration was written against an incomplete reading of the genus. The verify-before-wire control did catch the actor_class column addition but not the completeness lattice — because local application succeeded (no validation harness runs locally against the registration set, only CI does). Gap registered: the privilege completeness validation is a CI-only witness; consider a local-checkable probe for future migration authorship.

Generated with [Devin](https://devin.ai)
