# product-engineer — merge-structure gate resolution executed (2026-12-25, b18bc5b02)

## Scope

Merged devin/phase11-ancillary-election-consent (integration tip, post-PR154/PR155)
into compliance/payload-v1. Exactly 3 conflicts, all decoded per the software-factory
R5-1 survival fingerprint specification:

1. **lib/actions/escrow.ts** — import-block-local exactly as predicted. Resolution:
   symbol-set union (step-up import + full retention import). Wiring bodies untouched —
   verified not in conflict.
2. **lib/contracts/generation.ts** — same genus, same resolution.
3. **tests/unit/request-system-credential-inventory.test.ts** — line-pin union: payload
   carried the extra legal.documents_approved_for_presentation entry; lines re-pinned to
   merged-file actuals (manual_execution rows shifted 479→491, 507→519 by base content).
   Machine-verified: the test recomputes the inventory — 6 passed/12 todo green.

## Byte-fingerprint verification (mechanical, per spec)

- escrow: exactly 2 commitDocumentObjectRetention + 2 compensation cleanups, correct
  try/catch shape, commit-before-insert ordering at both sites (403<409, 478<484),
  storeDocumentBytes retained in the import union.
- generation: 1+1, correct shape, commit(304) precedes insert(311), retention_class
  column present.
- No bare-await regression; no ordering inversion; no import-line replacement.

## Structural verification

- Migration chain: zero collisions — base tip is 0248, payload strictly ahead
  (0249-0259 one-sided); merge introduces no new migrations; verify DB already at tip.
- Payload-surface survival spot-checked: step-up wiring 4 usages in escrow, trailer
  capture surface in prepare page, 0259 ceremony migration, scan-404 re-pin,
  artifact-verification import in generation.
- eslint clean on all three resolved files.

## Harness note for fleet

PR155 APP_ENV startup fail-closed is now load-bearing for preview environments:
production-build verification harnesses must inject exact-enum APP_ENV explicitly
or the server refuses startup (confirmed in merged tree).

Pushed at b18bc5b02 — CI validate in flight arbitrating the 696-file merged surface.
