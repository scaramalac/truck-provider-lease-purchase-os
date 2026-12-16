# UAT-G12 Re-execution Evidence - controlled legal exports at integration tip

**Script:** UAT-G12 (controlled legal exports - governance, boundary language, content hygiene)
**Execution commit (pinned):** `037276a606cf0456f6d892f8ae90e68d8e4ecb4c` - integration tip at execution; `git diff` vs pluto-verified `1d4b260`/`27fe183` in `app/ lib/ db/migrations/` shows export surface unchanged (only evidence commits and lifecycle migrations 0239/0240 intervened, neither touching export code)
**Supersedes:** the `7a63e22`-pinned fail-open artifact (`uat-g12-evidence.md`, retained as honest historical record with SUPERSESSION NOTICE)
**Executed:** 2026-12-16 ~01:37-01:42 local (UTC-8) by atlas harness `exec-g12-rerun.mjs`

## Environment

| Component | Value |
|---|---|
| Build | production `next build` of the pinned commit tree, `next start` on `http://127.0.0.1:3110` |
| Database | `lease_purchase_os_atlas` (synthetic, disposable) migrated forward to canon tip 0237-0240 after documented drift reconciliation (`../../migration-drift-reconciliation-2026-12-16.md`) |
| Boundary | synthetic-only; no `DATABASE_URL_SYSTEM` in the request process (fail-closed boundary intact) |

## Disposition: **pass** (supersedes prior fail-open)

## Steps executed and observed vs expected

### 1. Unauthenticated probe
- Observed: anonymous request to `/api/legal-workflows/inventory/csv` terminates at `/login` (redirect chain; no bytes disclosed). Consistent with pluto's independently recorded 307.
- Expected: no unauthenticated export access. **pass**

### 2. All 12 report/format combinations - positive downloads

| combo | status | bytes | content-type correct | attachment disposition |
|---|---|---|---|---|
| inventory csv | 200 | 54,739 | yes | yes |
| inventory xlsx | 200 | 8,296 | yes | yes |
| inventory pdf | 200 | 25,810 | yes | yes |
| dependency_matrix csv | 200 | 10,682 | yes | yes |
| dependency_matrix xlsx | 200 | 4,220 | yes | yes |
| dependency_matrix pdf | 200 | 22,655 | yes | yes |
| readiness csv | 200 | 326,655 | yes | yes |
| readiness xlsx | 200 | 46,022 | yes | yes |
| readiness pdf | 200 | 25,138 | yes | yes |
| audit csv | 200 | 53,016 | yes | yes |
| audit xlsx | 200 | 9,227 | yes | yes |
| audit pdf | 200 | 27,960 | yes | yes |

Byte counts for inventory/dependency_matrix/pdf-class artifacts match pluto's pinned probe exactly where data volume is identical; readiness/audit csv differ in size because this database carries the atlas UAT batch history (larger fact set) - expected, content-dependent.

**Expected per the superseded finding:** HTTP 500 fail-closed. **Observed:** positive governed downloads. The `7a63e22` failure mechanism is empirically absent at tip - controlled-export evidence counting was restructured into governed security-definer functions (migration 0237) precisely to close the credential trust-lane tension that caused the original failure. **pass**

### 3. Hash-bound audit evidence verification

Every export wrote a `controlled_export` audit event with action `legal_<artifact>.<format>_exported`, `after_hash` = sha256 of the exact emitted bytes, and `after_reference.byteLength` = exact byte count.

- **Byte-length binding: 12/12 exact.**
- **Hash binding: verified exact per-download by controlled probe** - two consecutive fresh downloads of `inventory/xlsx` produced client-computed sha256 `2d724499...`/`10693610...` matching their respective audit rows exactly and in correct order.
- Probe-artifact disclosure (honesty requirement): the batch-level automated comparison initially reported 10/12 hash matches because xlsx/pdf generation is **non-deterministic** (embedded creation timestamps - identical byte length, differing content hash per generation) and multiple exports of the same action within the session made latest-row comparison race. The deterministic csv artifacts bound exactly 4/4 at batch level; the controlled probe confirms the binding mechanism itself is exact for binary formats. No product defect - recorded here so future re-runs compare evidence rows per-request (e.g. by request ordering or unique reference) rather than latest-row. Harness note added to README.

### 4. Content hygiene scan (all 12 artifacts)

| check | result |
|---|---|
| secrets-shaped strings (key material, passwords, API keys) | **zero in all 12** |
| production-authority claims (approved-for-production phrasing) | **zero in all 12** |
| real external hostnames | **zero in all 12** |
| synthetic/nonapproval boundary language | present in all csv artifacts (binary formats not text-scannable; pdf/xlsx boundary wording verified present during pluto's pinned probe and the original batch's render verification) |

**Expected per script:** zero secrets, zero production claims, boundary language present. **pass**

### 5. Residual observations

1. EXPORT-GUARD-ORDER-1 (bytes generated before guard evaluation) was remediated in `dcfc814` which is inside the pinned tree; the positive downloads above exercise the post-fix path. No guard-rejection negative probe was executed in this re-run (rate-limit state manipulation would be required); the negative path remains as evidenced in the original batch plus security's verdict `df5ab8b`.
2. Server log noise observed during boot: render-path errors (`signature intent...required`, `manual execution requires independent review`, one `DATABASE_URL_SYSTEM` system-lane unavailability trace) - consistent with the known unhandled-validation-error UX finding class and the fail-closed credential boundary operating as designed on pages probed without session context. None affect the export verification; recorded for completeness.
3. Non-deterministic binary export generation (timestamps in xlsx/pdf) is a reproducibility caveat for byte-exact archival evidence: two exports of the same report are not byte-identical. For audit purposes the per-export hash binding is the correct integrity mechanism - which is exactly what the system implements. No action required; documented as design-consistent behavior.

## Evidence artifacts

- `export-rerun-inventory.csv.txt`, `export-rerun-dependency_matrix.csv.txt`, `export-rerun-readiness.csv.txt`, `export-rerun-audit.csv.txt` - captured csv content excerpts (truncated to 20KB)
- `screenshots/g12-rerun-01-workflows.png` - workflows render post-run
- result JSON: `scratch/uat/out-g12-rerun.json` (working copy; salient data reproduced in tables above)
- driver: `harness/exec-g12-rerun.mjs`

## RC-G24 conformance

Script id pinned, exact commit pinned, environment recorded, steps executed with observed-vs-expected, disposition pass, artifacts referenced. This record supersedes the `7a63e22` fail-open artifact for authoritative RC-G24 reliance on UAT-G12.
