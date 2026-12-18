# CR-DC-016 / CR-DC-017 / CR-DC-018 validation — zero-reference type-export removals

Lane: code-reaper. Lane-level next-batch evidence only — not certification or binding-run evidence. Windows-host provenance: non-certifying by construction per CTO ruling `f464c08c`; line-ending integrity controlled by canonical-LF exact-hash comparison throughout.

Exact validation base: `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810` (ratified pin). All three target blobs verified byte-identical between pin and current origin at preparation time.

## Candidates

| id | patch sha256 | removal | file blob at pin |
|---|---|---|---|
| CR-DC-016 | `ce5e6eeb1ddc92a287e4dc70b93a31071e51dbca810e1e2c1eb3edd6367d7b87` | `LegalReportFormat` (1 line) | `lib/legal-workflow/reports.ts` `93ec66d26378eb444fb3116f16b58dd655f8d06d` |
| CR-DC-017 | `e4a0a3b727117d0bda41796276456d2724e979212e8dfd2e089e1920a8741643` | `IntegratedValidationWaiver` interface (11 lines incl. preceding blank) | `lib/integrated-validation-manifest.ts` `ff1252568e346acff278d2277479c0871eddd9e6` |
| CR-DC-018 | `abd01539442339211eed6af2eefbbfcc5dbc59cfd6d3b583adc25fa660ef93eb` | `RollupWaiver` interface (16 lines incl. trailing blank) | `lib/rc-g24-uat-rollup.ts` `3bef4feab9e7bb1d279cba2ad88a063dd827bb80` |

Deadness evidence: exactly one repository-wide word-boundary occurrence for each symbol at pin — the export declaration itself (mechanically reproduced; `export *` barrel caveat empirically closed — zero such barrels exist at pin). Type-only symbols: zero runtime semantics by construction.

## Validation actually executed

Per-patch mechanical validation in a temp git repository (`core.autocrlf=false`) populated with exact pin blobs:

| id | fwd check | fwd apply | rev check | rev apply | symbol count post-patch | reverse-restore exact | post-patch target sha256 |
|---|---|---|---|---|---|---|---|
| CR-DC-016 | 0 | 0 | 0 | 0 | 0 | YES | `9c9f183faf7421614dfe4799d81b49bace033f271dedcb58a878a7d430353700` |
| CR-DC-017 | 0 | 0 | 0 | 0 | 0 | YES | `66afafa4161dedff797858409ae8903a070626121cd065025a32fcf7638aa61e` |
| CR-DC-018 | 0 | 0 | 0 | 0 | 0 | YES | `fe00d6a45bef7e46085b71bd7a2f1115ff5f46794b1242af421685e492155f1c` |

Whole-repo validation in the detached exact-pin canonical-LF worktree with **all three patches applied simultaneously** (independent non-overlapping files; stated exactly as executed):

- `git diff --check` over the three patched files: exit 0
- `tsc --noEmit`: exit 0, empty output — compilation of the entire post-patch repo with all three types removed is strong mechanical corroboration of zero typed consumers
- focused ESLint over exactly the three patched files: exit 0, empty output
- all three patches then reverse-applied; reverse-restored file sha256s exactly match pin bytes for all three files

## Honest boundary — not executed, not claimed

No unit, e2e, DB-backed test, build, scanner execution, integrated-validation/binding-run step, or UAT. Per-patch tsc was validated in combined state only (files independent and non-overlapping); the reverse-restore exactness was verified per patch.

## Sensitivity and routing

- CR-DC-016: legal-workflow surface — legal/contracts-owner review.
- CR-DC-017/018: certification-machinery surfaces (`integrated-validation-manifest`, `rc-g24-uat-rollup`) — controlled batch channel with certification-owner review. Note adjudication caveat: waiver interfaces may be intentional schema runway for future waiver machinery; staging is not landing.
- Six zero-reference integration projection types in `lib/integrations/contracts.ts` were **not** patched — deferred under the integration-runway precedent.

## Disposition

Patches staged as `.patch` artifacts only. Nothing landed outside `lane-evidence/code-reaper/`.
