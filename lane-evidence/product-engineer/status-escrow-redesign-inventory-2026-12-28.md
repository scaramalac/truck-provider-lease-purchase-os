# Escrow two-step redesign — byte-inventory complete, construction staged

## The 7 born-approved insert sites (byte-exact, E4 census confirmed)
1. escrow.ts:69 — disbursement birth. NOTE byte-inversion: values order is ($5 prepared, $4 approved)
2. escrow.ts:112 — reversal actor-inheritance (copies original prepared_by/approved_by)
3. settlements.ts:809 — settlement reversal actor-inheritance
4. settlements.ts:948 — ancillary recognition reversal actor-inheritance
5. settlements.ts:1296 — settlement posting birth (actors from statement.prepared_by/approved_by)
6. settlements.ts:1491 — ancillary recognition birth (same statement actors)
7. equipment-group-accounting.ts:36 — synthetic surrogate-actor simulation (carries explicit
   surrogate-assignment disclosure columns — the plane's own honest-synthetic texture)

## Construction shape per E1-E7 (staged, awaiting green gate)
- migration: birth-honesty trigger — posting_batches born 'approved' with approved_by=actor
  refused at birth plane; births become 'prepared' with prepared_by only
- each site: stop synchronous post_journal_entry in same request; approval surface becomes
  the posting trigger (asynchronous product-flow redesign per E3/E4)
- reversal sites: fresh prepare-approve-post chain with distinct actors per E4, replacing
  actor-inheritance
- seed/e2e conversion in the same atomic PR

## Gate state
scan-pin plane cycling (2 unpinned arrangement inserts from the dual-role repair,
transport-primary same-cycle per precedent). True e2e remainder: settlement-escrow oracle
(CTO disposition pending — recommendation filed), uat-interactive (adjudication texture).
F1/F2 absorbed: server-verified flash is terminal conversion shape; reversal conversion rides
flash construction or lands interim after one cycle; my escrow conversion (9f47aeb9e) stands
as interim-valid per the ruling's own worst-case ordering. INTERIM RULE binding: migration
authoring must never interpolate user-controlled values into raise-exception text — applies
to the redesign migration authoring.
