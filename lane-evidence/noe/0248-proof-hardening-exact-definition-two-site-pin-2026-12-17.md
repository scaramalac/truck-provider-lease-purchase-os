# NOE — 0248 proof hardening: exact constraint definition + two-site wiring pin (2026-12-17)

**Scope:** narrow test hardening after Pluto `8fac227`; no migration/application behavior changed.

## Change

`tests/unit/escrow-posting-batch-source-unique-binding.test.ts` now proves:

1. catalog identity binds not only the governed constraint name but its exact definition: `UNIQUE (organization_id, legal_entity_id, source_type, source_reference)`;
2. the supplementary wiring pin is a distinct two-site machine pin: exactly two `posting_batches_source_unique` catch comparisons exist, one mapped to interest-payment conflict and one to maintenance-disbursement conflict.

This closes the catalog-shape and two-site wiring portions of Pluto's methodology residual. It does not replace deterministic live collision evidence and does not overclaim the race as catch proof.

## Validation

Against fresh scratch database `lpos_noe_0248_mxr06a2s` (fresh chain through 0248 + canonical seed):

- `npx vitest run tests/unit/escrow-posting-batch-source-unique-binding.test.ts --reporter=dot`: **4/4 passed**;
- `npx tsc --noEmit`: exit 0;
- `npx eslint tests/unit/escrow-posting-batch-source-unique-binding.test.ts`: exit 0.

The pre-existing test file uses CRLF line endings; this patch preserves that local file convention rather than mixing endings or creating a whole-file normalization diff.
