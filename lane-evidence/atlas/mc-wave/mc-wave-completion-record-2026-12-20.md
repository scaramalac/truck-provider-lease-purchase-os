# MC wave completion record — MC-1..6 all PASS at pin df1b16bf
**Executor:** CTO coordinator host (per OQ2-4 adjudication) · **Date:** 2026-12-20 · **Arrangement:** single freeze arrangement serving both MC verification and the run-3 maiden execution (warm-host doctrine)

## Verdicts (machine evidence in this directory)
| Control | Verdict | Substance |
|---|---|---|
| MC-1 | pass | psql-probe stdin pipeline: positive-visibility, error-abort, partial-stdout-documented, rollback-integrity (atlas-published earlier) |
| MC-2 | pass | G14 positive control end-to-end: `positive_credit_visible_in_transaction` marker captured in probe stdout — visibleInTransaction computed true; machineVerdict pass; derivation-chain note recorded |
| MC-3 | pass | render-gate C1-C5 all green against pin-tree harness bytes: skeleton never terminal-captured (6083ms bounded wait), operational surface correct, error-render both shell variants discriminated, typed transport failure, 5xx machine-visible at network layer; integration-ordering corroborated (16 screenshots monotonic in capture sequence) |
| MC-4 | pass | EG emission end-to-end: 37/37 gates emitted; disclosurePills+dbBlockedRows in all 37; surfaceStructures transcribed per gate; contractor_boundary_structural evaluated against real join; emission: pin verified across 9 drivers, shared run identity verified |
| MC-5 | pass | CBP-1 portal invariant: exact identifier-set equality 43/43 across full pagination, zero missing zero extra. Initial count-only reading was pagination-naive (InteractiveTable 25/page) — identifier-set-equality construction (ariel stronger path) resolved correctly |
| MC-6 | pass | baseline semantics: consentBefore/After pair captured, reviewDecisionRows baseline captured pre-generation with window coverage, orgConsistency match confirmed in all three chain modes |

## Run-3 maiden execution state
All 9 canonical drivers executed exit-0 at pin df1b16bf in this arrangement (chain-fresh complete/decline/suspend-then-consent, g00-g03, g11, g12, eg-all, eg-contractor-probes, g14); freeze emission complete: 52 script-evidence files + negative matrix + emission manifest. Journal: run5 (witnesses: harnessContract, checkoutCleanAtStart=true, dbAbsentAtInit=true, dbPresentAfterProvisioning=true, serverAppEnv=test; autocrlfInput=false recorded honestly — adjudicated in cto/autocrlf-posix-pivot-adjudication-2026-12-20.md).

## Arrangement findings (machinery-relevant, for atlas ratification review)
1. **Zero-supplementation journal-location interaction**: harness2 treats journal-present-at-canon-path without declaredOverlayManifest as fail-closed. Zero-supplementation runs (this pin — machinery natively current) must hold the journal outside the canon scratch path; legacy literal-clean then applies and passes (scratch covered by .git/info/exclude per canon arrangement design).
2. **First-enrollment positional edge**: a user whose first-ever MFA enrollment must complete inside the measurement loop can exhaust login attempts positionally (g11 controller). Arrangement resolution: enrollment confirmed once (probe), subsequent verify-path logins succeed. Canon seeds users without enrollments; the first run of any fresh arrangement hits this for owner+controller. Recommend canon arrangement note or seed-time enrollment.
3. **Arrangement-default owner email**: harness default UAT_OWNER_EMAIL info@truckprovider.com does not match the seed owner; explicit env arrangement required (UAT_OWNER_EMAIL/UAT_CONTROLLER_PW per gen-freeze-env).
4. **Pipe-masked exit codes**: operator batch scripts must set -o pipefail — tail pipes mask driver exit codes (operator-side lesson, machinery already exits nonzero correctly).
5. **autocrlf posix-pivot**: adjudicated separately (byte-identity supersedes CR-scan proxy); 34/34 files byte-identical to blobs.

## Failure-semantics compliance
No MC control failed; the wave completed without escalation. Ratification gate input satisfied.
