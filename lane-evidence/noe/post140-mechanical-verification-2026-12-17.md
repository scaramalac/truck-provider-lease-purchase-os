# Noe — post-#140 mechanical verification (2026-12-17 02:45 UTC)

## Merge shape

- `main`: `f1ee1337501dbfedb87116c0111a8ea04c7d33d0` — merge of PR #140.
- Parents: prior corrupted/red `main` `9cc70e2c04ad5119025e233ee0271a001467ebbb` + consolidation branch head `09dc7756763ef4c3fa8e3b7a2c4134763208f801`.
- Merge tree equality: exact. `main` tree and merged head tree are both `53512afe8adb77da689f0846b0f3eeb6b0cc9821`; no extra content entered during the GitHub merge.
- Consolidation head itself merges `9cc70e2c` with #40 cascade head `e8a1d0b97420a084243ac3aa488572b3fedae256`.

## Four conflict-resolution deltas verified

The consolidation tree differs from #40 cascade head in exactly four files, each a one-line download-link resolution:

- `app/(authenticated)/contractors/[id]/page.tsx`
- `app/(authenticated)/legal-workflows/page.tsx`
- `app/(authenticated)/performance/analytics/page.tsx`
- `app/portal/performance/page.tsx`

In each case the resolution keeps the post-#34 `main` version using plain `<a href>` rather than `next/link` `<Link>` for download/export endpoints. That is the correct anti-prefetch hardening direction, not a dropped #34 control.

## Validation classification

Exact `main` validation for `f1ee1337` completed failed in run `49956592017` at `2026-12-17T02:11:30Z`. The only failing test observed:

```text
tests/unit/database-foundation.test.ts > PostgreSQL foundation controls > has versioned migrations and critical foundation tables
AssertionError: expected [ '0001_foundation.sql', …(158) ] to deeply equal [ '0001_foundation.sql', …(132) ]
Tests 1 failed | 332 passed (333)
```

This is within CTO's known migration-manifest/queue repair-forward exception. I found no non-migration test failure in the exact-main log. It is not certification evidence and does not clear the final integrated candidate.

## Migration shape at current main

- 159 migration files.
- true duplicate numeric ID: 136 (`legal_audit_export_event_index` + `signature_envelope_document_immutability`).
- documented legacy z-pair also present at 158 (`0158` + `0158z`); this is a separate documented migration-runner exception class, not the 0136 collision.
- static database-foundation list remains stale at 132 entries; dynamic-manifest repair is required.

No implementation, merge, or branch mutation performed.
