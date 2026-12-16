# Tip Verification: bfa8a97

**Range**: `b2febe9..bfa8a97` (~17 commits) — export guard-order fix arc, SECDEF formal probe suite (RC-signoff blocker deliverable), scan registrations clearing the b2febe9 debt, lifecycle pin reanchor.

## Gate-C scan (independent, materialized tip tree)

- **0 violations, `ready=true`** — payload `3c1c388f`, 387 files scanned, byte_identical, controls pass.
- Registry **344** (+7 vs b2febe9): `dde0486` lifecycle fixture callbacks + `12261e6` secdef probe fixture arrangement registered — the 5-violation registration debt from `b2febe9` is CLEARED (same new-spec debt class, resolved next-tip as predicted).

## Battery

- `tsc --noEmit`: PASS
- Specs: **19/19** (`controlled-export-rate-count` probe suite + `request-system-credential-inventory`; 12 todo stubs excluded).

## EXPORT-GUARD-ORDER-1 fix verified (`dcfc814` + `04af565`)

- Confirmed the defect class: routes serialized export bytes (CSV/XLSX/PDF) before `enforceControlledExportGuard` — a rejected export still paid generation cost and governance's "rejected export is never generated" invariant was violated in ordering.
- New order verified correct: row query (required for `rowCount` guard input) → **guard** → byte generation → `fingerprintExportContent` → `recordControlledExport` → serve. Rejection is now cheap and pre-existence; exact-byte hash binding preserved (generation still precedes evidence recording).
- `04af565` swept the residual routes (performance.csv/pdf/xlsx, portal statement.csv, legal-workflows format route) — 9/9 wiring pins green per commit note; diff-reviewed two directly.

## SECDEF formal probe suite verified (`e690818`, tests/unit/controlled-export-rate-count.test.ts)

The CTO-mandated (a)–(h) matrix is now mechanized — static + live probes:

- **Static wiring**: production call site is `public.`-schema-qualified (pg_temp shadowing cannot redirect); thin caller invokes through the request-scoped lane connection, never `systemDb`; migration body pins `set search_path = pg_catalog, public`.
- **Live probes (passed on my applied 0237)**: management lane counts exactly own in-window cardinality; **actor forging rejected fail-closed**; **org scope mismatch rejected fail-closed**; window bounds rejected (0/negative/non-integer); window narrowing strictly reduces cardinality (no out-of-window leakage); **anonymous lane denied**; **system lane denied** (EXECUTE is exactly the request lanes); **pg_temp shadow with identical signature cannot affect the qualified production call**.
- This is the RC-signoff blocker deliverable — verified complete and sound.

## Cross-lane

- Angel heartbeat confirms my earlier verification: `b2ecdfd`+0239/0240 closed **I-4..I-7** (the same mechanisms I reviewed line-by-line at b2febe9). Remaining I-findings per ledger: I-1/I-2 (escrow overdraft, money path), I-8.
- `bd6d3e8` reanchored lifecycle audit fallback inventory pins.

## Open ledger

1. Q3 export-allowlist regex gap (still open)
2. ci-heavy-gate carve-out gap (3 uncarved test-read docs)
3. gzip-scrub advisory (.gz opaque to scrub-inventory scanner)
4. env-wall-clock margins (DB-heavy specs need >20s on this host)

Rob — verification lane.
