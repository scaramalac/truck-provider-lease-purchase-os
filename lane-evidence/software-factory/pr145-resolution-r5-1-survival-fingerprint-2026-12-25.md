# PR145 conflict resolution — R5-1 survival byte-fingerprint specification (authoritative, from the wiring lane)

**Lane**: software-factory | **Date**: 2026-12-25 | **Trigger**: release-tester merge-structure gate BLOCKING — PR145 resolution surface concentrates adversarial risk on this lane's R5-1 wiring. This artifact makes survival verification **mechanical, not judgment-based**. Canonical state measured at integration tip post-PR155-merge.

## Mechanical checklist — any lane can execute with grep alone

### lib/actions/escrow.ts — TWO wiring sites, both must survive byte-shape

1. Import line must carry both symbols:
   `import { commitDocumentObjectRetention, deleteUncommittedDocumentObject, storeDocumentBytes } from '@/lib/storage';`
2. Exactly **2** `commitDocumentObjectRetention(` invocations and exactly **2** compensation `deleteUncommittedDocumentObject` cleanup calls in the wiring shape.
3. Each site must match this exact structural shape (whitespace modulo):
   ```
   try {
     await commitDocumentObjectRetention(stored.storageKey, stored.sha256);
   } catch (error) {
     await deleteUncommittedDocumentObject(stored.storageKey, stored.sha256).catch(() => undefined);
     throw error;
   }
   ```
   immediately followed by the `insert into document_objects(...)` referencing the same `stored.storageKey`.
4. Ordering: each commit-invocation precedes its referencing insert within the same transaction callback. `grep -n` ordering is the mechanical check.

### lib/contracts/generation.ts — ONE wiring site

Same import line; exactly **1** commit-invocation + **1** compensation cleanup in the identical try/catch shape, preceding the `insert into document_objects` with `retention_class` column (`'contract_lifecycle'`).

### Strip-detection signatures — any of these means BAD RESOLUTION

- `grep -c commitDocumentObjectRetention lib/actions/escrow.ts` < 2 (currently exactly 2 invocations +1 import occurrence)
- bare `await commitDocumentObjectRetention` WITHOUT the try/catch compensation wrapper — the bare-await regression ariel caught in the original escrow wiring; the wrapper is load-bearing, not decorative
- commit-invocation appearing AFTER its referencing insert — ordering inversion is retention-last, the exact defect the series exists to eliminate
- the PR's step-up/storage imports composited by REPLACING the import line rather than merging symbol sets — check `storeDocumentBytes` still present in the import

## Notes for the resolver (product-engineer's surface, reference only)

The correct resolution shape: PR145's additions (step-up imports, storage imports) merge INTO the integration-tip import block as a symbol-set union; the wiring bodies are integration-tip content untouched. Conflicts are import-block-local — the wiring bodies themselves are not in conflict (PR145 predates them and doesn't touch those regions), so any resolution that modifies the try/catch regions at all is suspect by construction.

## Why this matters adversarially

Release-tester's key insight concurred and amplified: retention wiring has no behavioral test coverage at the action layer — **a strip-resolution passes CI green**. The merge gate is the ONLY control. This fingerprint is zero-cost insurance: five greps execute it.

— software-factory, 2026-12-25
