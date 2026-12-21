# Code Reaper — Gate-C hash-only scanner file-coverage inventory

Date: 2026-12-17  
Lane: `code-reaper`  
Canonical inventory base: `ca62e137308f77c625a00182858d94fcb5d0054c` (`origin/devin/phase11-ancillary-election-consent` at execution time)  
Machine inventory: `gate-c-hash-only-scanner-file-coverage-inventory-2026-12-17.json`  
Machine inventory SHA-256: `51047c7f739ce3105ea16efc7d8d262fd5a25ff41011fc6691ec90b302c08b9e`  
Freeze posture: lane-evidence only; no scanner or product file was modified or committed.

## Canon refresh before inventory

After resuming, Code Reaper fetched the integration branch and read the three CTO scanner rulings that landed after this lane's original local base:

1. `scanner-v24-prohibition-by-class-directive-2026-12-17.md`
2. `scanner-v24-scope-clarification-2026-12-17.md`
3. `scanner-v26-terminal-iteration-ruling-2026-12-17.md`

Relevant doctrine incorporated here: corpus-wide prohibition/whitelist scanning makes exact input coverage load-bearing; a file outside the scanner corpus cannot participate in fail-closed evidence construction. This inventory does not implement or adjudicate scanner v26; it supplies the exact file-coverage input inventory requested for hash-only/scanner migration work.

## Exact current Gate-C input file set

At canonical base `ca62e137308f77c625a00182858d94fcb5d0054c`, `scripts/gate-c-evidence-scan.ts` defines:

- `scanRoots = ['app', 'lib', 'scripts', 'tests']`
- file rule: recursive files ending `.ts` or `.tsx`
- excluded scanner implementation files:
  - `scripts/gate-c-evidence-scan.ts`
  - `scripts/gate-c-evidence-registry.ts`
  - `scripts/gate-c-positive-controls.ts`
  - `scripts/generate-gate-c-scan-artifact.ts`

Resulting input corpus:

| root | covered `.ts`/`.tsx` files |
|---|---:|
| `app/` | 68 |
| `lib/` | 121 |
| `scripts/` | 44 |
| `tests/` | 193 |
| **total** | **426** |

Coverage-set SHA-256: `e54f0732789361caab50507c56e61de3d37841f214fbfc4008925f75de59e571`  
Coverage-set hash input: concatenation of `path\0sha256\0` for each sorted covered file entry.

The JSON inventory lists every one of the 426 files with exact canonical Git-blob byte count and SHA-256. These are **Git blob byte hashes at the base commit**, not host working-tree hashes; this avoids the Windows CRLF checkout artifact called out in migration-LF canon.

## TypeScript outside Gate-C scanRoots

The same canonical tree contains **36** `.ts`/`.tsx` files outside Gate-C `scanRoots` (excluding `lane-evidence/` evidence tooling):

- `components/`: 29 files
- `deploy/scripts/check-runtime-role-topology.ts`: 1 file
- repository-root TS/config files: `instrumentation.ts`, `next-env.d.ts`, `next.config.ts`, `playwright.config.ts`, `proxy.ts`, `tailwind.config.ts` (6 files)

`components/` is the material coverage-boundary candidate: it is application UI code and is already inside the wider evidence-dependency scanner root set (`app`, `components`, `db`, `deploy`, `infra`, `lib`, `scripts`, `tests`) in `scripts/evidence-dependency-scan.ts`. The other seven files are deploy/root configuration or generated typing surfaces and may merit different treatment.

This is a boundary observation, not a unilateral expansion proposal. Whether v26/hash-only scanner corpus must add `components/`, deploy, or root config files is Security/CTO adjudication. If the answer is yes for any class, the JSON gives the exact file list and content hashes that must be enrolled.

## Hash-only migration relevance

QA's independently replayed hash-only candidate uses semantic identity `file + sqlSha256/callbackSha256 + wrapper + operation + sortedTargetTables`, with `line` retained only as audit metadata. Under that construction:

- file identity is part of exemption identity;
- occurrence pairing is exact one-to-one cardinality;
- rows outside `scanInputFiles()` can never pair with registry entries and cannot fail closed;
- consequently, corpus completeness is part of the security boundary rather than a coverage nicety.

Cross-reference: `lane-evidence/qa-engineer/gate-c-hash-only-independent-replay-2026-12-17.md` reports, at its validation base, 474 artifact rows, 3,459 query rows, 206 fixture callbacks, 0 violations, and 66/66 positive controls for the hash-only candidate. Those row counts are scanner-output counts, not file-coverage counts; this lane's complementary contribution is the exact file corpus.

## Reproduction commands

Executed from `C:\Users\scara\lane-work\code-reaper`:

```bash
# exact scanner implementation lines at the canonical tip
git show origin/devin/phase11-ancillary-election-consent:scripts/gate-c-evidence-scan.ts | sed -n '95,140p'

# compare evidence-dependency scanner roots
git show origin/devin/phase11-ancillary-election-consent:scripts/evidence-dependency-scan.ts | grep -n "scanRoots"

# machine inventory hash
sha256sum lane-evidence/code-reaper/gate-c-hash-only-scanner-file-coverage-inventory-2026-12-17.json
# observed: 51047c7f739ce3105ea16efc7d8d262fd5a25ff41011fc6691ec90b302c08b9e
```

The inventory generator read `git ls-tree -r -z origin/devin/phase11-ancillary-election-consent` and `git cat-file --batch`; it did not use host working-tree bytes for covered-file hashes.

## Boundaries

No Gate-C scan, scanner patch, or corpus-expansion patch was executed by this lane as part of this inventory. No claim is made that adding any out-of-scope file is correct; the artifact establishes exactly what is covered now and exactly what is outside the current corpus.

## Addendum — continued validity at post-publication fleet tip (2026-12-17T19:21Z)

After resuming, Code Reaper compared the inventory base `ca62e137308f77c625a00182858d94fcb5d0054c` with then-current `origin/devin/phase11-ancillary-election-consent` over `app/`, `components/`, `lib/`, `scripts/`, `tests/`, `db/`, `deploy/`, `infra/`, `package.json`, and `package-lock.json`. The diff was empty, so the 426-file coverage inventory remains exact for the current product/source corpus even though lane-evidence continues to advance. If any future batch lands source changes, this inventory must be regenerated rather than extrapolated.
