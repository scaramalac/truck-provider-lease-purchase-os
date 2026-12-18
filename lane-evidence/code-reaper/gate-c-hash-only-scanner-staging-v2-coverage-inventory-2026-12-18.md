# CODE REAPER — Gate-C hash-only scanner coverage inventory for replacement staging v2 (2026-12-18)

Lane: code-reaper. Mission item 3 support artifact. This is a read-only exact-Git-blob inventory of the frozen replacement staging commit; no product bytes were written and no validation PASS is claimed.

## Exact input

- staging branch: `staging/batch-assembly-v2-2026-12-18`
- staging commit: `ecd594c6ca0aad15d6fb74d6707d61d2261d57d6`
- staging tree: `66587461ce1502d2660c1cf67a6d984dbfb78dda`
- reference integration inventory base: `ca62e137308f77c625a00182858d94fcb5d0054c`
- scanner implementation inspected from exact staging bytes: `scripts/gate-c-evidence-scan.ts`

The staging scanner still declares:

```ts
const scanRoots = ['app', 'lib', 'scripts', 'tests'];
```

and subtracts exactly these four scanner implementation files from the input set:

- `scripts/gate-c-evidence-scan.ts`
- `scripts/gate-c-evidence-registry.ts`
- `scripts/gate-c-positive-controls.ts`
- `scripts/generate-gate-c-scan-artifact.ts`

## Machine artifacts

| artifact | sha256 |
|---|---|
| `gate-c-hash-only-scanner-file-coverage-inventory-staging-v2-2026-12-18.json` | `0cf6d98dcf7f6cd58307cb67eace5bef5b69a3ee97d265a21fd638b1cb5ac0e5` |
| `raw/gate-c-staging-v2-coverage-comparison.txt` | `67b99648f766de058f367028790e5a3cafef21693c2b0a17e347c5a5bd85102f` |

JSON artifact properties:

- covered files: **428**
- counts by root: `app` 68, `lib` 122, `scripts` 45, `tests` 193
- coverage-set SHA-256: `5d7961fd3c5cf29e552e396c7ae28136b373caff74bda6281fecff2aad3c658a`
- scanner implementation files excluded: 4
- non-lane-evidence TypeScript files outside scan roots: 36
- `components/` outside-root files: 29

## Comparison against the ca62 integration inventory

Mechanical comparison of exact path+sha256 sets:

| comparison | count |
|---|---:|
| ca62 covered files | 426 |
| staging-v2 covered files | 428 |
| added covered files | 2 |
| removed covered files | 0 |
| covered files with changed bytes | 51 |
| covered files byte-identical | 375 |
| outside-root added | 0 |
| outside-root removed | 0 |
| outside-root changed | 0 |

Added covered files:

1. `lib/rc-g24-g14-applicability.ts`
2. `scripts/derive-g14-applicability.ts`

All four scanner implementation files have changed bytes in staging v2, as expected for the batch scanner work. The outside-root boundary is byte-identical to the ca62 inventory: the staging batch does not add, remove, or modify any non-lane-evidence TypeScript file outside `app/`, `lib/`, `scripts/`, or `tests/`.

## Why this matters for hash-only migration

Hash-only occurrence pairing makes exact file identity and complete input coverage load-bearing. A registry row or occurrence outside `scanInputFiles()` cannot pair and cannot fail closed. This artifact gives scanner reviewers the exact post-batch input set at the frozen staging commit rather than requiring them to reuse the pre-batch 426-file inventory.

## Boundary and honesty statement

I did not run the scanner, typecheck, unit tests, database tests, build, or UAT for this artifact. The only claims are exact Git-object enumeration, exact blob-byte SHA-256 calculation, scanner-root inspection, and mechanical set comparison. This does not certify staging v2 and does not alter the separate outside-root adjudication question documented in `gate-c-outside-root-coverage-risk-triage-2026-12-18.md`.
