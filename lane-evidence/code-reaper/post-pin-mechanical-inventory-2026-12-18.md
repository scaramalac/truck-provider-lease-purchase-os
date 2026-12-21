# CODE REAPER — post-pin mechanical inventory at ratified `4d5fb191` (2026-12-18)

Lane: code-reaper. Read-only exact-Git-object inventory and patch-applicability probe. This artifact does not execute the scanner, compiler, ESLint, tests, build, DB validation, binding-run machinery, or UAT, and it is not certification evidence.

## Canon context

Read before execution:

- CTO pin ratification and authority designation `8ff2b8ea`: pin `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810` stands; exact integrated-validation pack is convergence-track, not a pre-pin gate; binding run is post-pin evidence production.
- CTO CRLF evidence ruling `c454b0b1`: Windows/autocrlf-mutated machine outputs are non-evidence for heavy validation/binding contexts.

The binding RC run is active at the pin. This Code Reaper work is deliberately mechanical/read-only and does not compete with validation execution.

## Exact pin inputs

- ratified pin commit: `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810`
- pin tree: `44b340e59e16953c88a8c7ae01603b7ad1d71e33`
- authority artifact: `lane-evidence/cto/pin-ratification-and-authority-designation-2026-12-18.md`
- scanner implementation inspected from exact pin bytes: `scripts/gate-c-evidence-scan.ts`

At the pin, the scanner still declares scan roots:

```text
app, lib, scripts, tests
```

and subtracts exactly the four scanner implementation files:

```text
scripts/gate-c-evidence-scan.ts
scripts/gate-c-evidence-registry.ts
scripts/gate-c-positive-controls.ts
scripts/generate-gate-c-scan-artifact.ts
```

## Gate-C coverage inventory result

Machine artifacts:

| artifact | sha256 |
|---|---|
| `gate-c-hash-only-scanner-file-coverage-inventory-pin-4d5fb191-2026-12-18.json` | `89c4b9abd589dc960aa8f5d552f5c20242ecb86ee9175cbc6a113dfd692c2e69` |
| `raw/gate-c-pin-coverage-comparison.txt` | `e283b06d7f2e3c924b4be820d307b44c5c14338e3023d726ef1daf70cf773b8a` |

Exact pin inventory:

- covered scanner input files: **428**
- counts by root: `app` 68, `lib` 122, `scripts` 45, `tests` 193
- coverage-set SHA-256: `5d7961fd3c5cf29e552e396c7ae28136b373caff74bda6281fecff2aad3c658a`
- scanner implementation files excluded: 4
- non-lane-evidence TypeScript files outside scan roots: 36
- `components/` outside-root files: 29

Comparison against frozen replacement staging `ecd594c6ca0aad15d6fb74d6707d61d2261d57d6` by exact `(path, sha256, bytes)` triples:

| set | staging | pin | added at pin | removed vs staging | identical |
|---|---:|---:|---:|---:|---:|
| covered scanner inputs | 428 | 428 | 0 | 0 | 428 |
| outside-root TypeScript inventory | 36 | 36 | 0 | 0 | 36 |
| excluded scanner implementation files | 4 | 4 | 0 | 0 | 4 |
| `components/` outside-root subset | 29 | 29 | 0 | 0 | 29 |

Bounded interpretation: the ratified pin carries exactly the same Gate-C scanner input corpus, scanner implementation files, and outside-root TypeScript boundary as the reviewed staging-v2 tree. This corroborates composition exactness for scanner coverage only. It does not execute the scanner and does not certify the binding run.

## Post-pin patch applicability probe

Machine artifact:

| artifact | sha256 |
|---|---|
| `raw/patch-pin-applicability-probe.txt` | `a24951dadf52e83175b17669c514deba9361628565e94245b6bd602b2e0223c3` |

Method: exact target files were extracted from pin Git blobs into temporary trees and `git apply --check` was run for each staged patch. No integration or staging bytes were mutated.

| patch | pin apply-check |
|---|---|
| CR-DC-001 | OK |
| CR-DC-002 | OK |
| CR-DC-003 | OK |
| CR-DC-004 | OK |
| CR-DC-005 | OK |
| CR-DC-006 | OK |
| original CR-DC-007 | **FAIL** — superseded; stale `uat.spec.ts` context |
| CR-DC-007R | OK |
| CR-DC-008 | OK |
| scan-327/328/365/366 root-class candidate | **FAIL** — superseded/conflicted registry context |
| scan-365/366 narrow candidate | **FAIL** — superseded/conflicted registry context |

Bounded interpretation: CR-DC-001 through CR-DC-006, CR-DC-007R, and CR-DC-008 remain mechanically applicable to the ratified post-batch pin. This is not revalidation: their pre-existing typecheck/ESLint evidence is exact-base and Windows/autocrlf-bounded as documented in the dead-code report. Controlled next-batch review must decide what canonical-LF/Linux reproduction is required before any landing.

## Explicit non-claims

No scanner execution, typecheck, ESLint, unit test, e2e test, DB-backed test, build, migration test, integrated-validation pack operation, binding-run step, or UAT was executed for this artifact. No PASS is claimed for any of those surfaces.
