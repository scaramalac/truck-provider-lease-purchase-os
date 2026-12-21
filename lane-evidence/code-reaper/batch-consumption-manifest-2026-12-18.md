# CODE REAPER — consolidated batch-consumption manifest (2026-12-18)

Lane: code-reaper. Single-table consumption artifact for the future controlled-batch owner. This consolidates all tranches/addenda in `dead-code-removal-candidates-2026-12-17.md` (including the inventory-reconciliation correction) into one authoritative manifest. Where any older document conflicts with this manifest, **this manifest governs** — it incorporates the reconciliation correction.

## Status snapshot

- All 15 canonical candidates verified applicable: **zero target drift** across all 24 unique target files, pin `4d5fb191` vs origin `e92082d1` (verified 2026-12-18T17:46Z, reconfirmed code surface unchanged since pin — the only post-pin non-lane-evidence changes are 3 docs files).
- Every patch is staged only. Nothing is landing authorization. Everything routes through the CTO-controlled batch channel.

## Canonical candidate table

| id | patch sha256 (prefix) | removes | target file(s) | validation executed (lane-level) | sensitivity / routing |
|---|---|---|---|---|---|
| CR-DC-004 | `160d2b1f…` | 8 TS6133-proven unused import specifiers (no exported API) | 3 app pages + `components/shell/app-shell.tsx` | apply/reverse exact, tsc 0, ESLint 0, composition-validated with 005/012/013/014 pre-batch; pin apply-check OK | low — UI/app owner |
| CR-DC-005 | `4fc65b36…` | dead private `canonicalJson` (scenario-validation), unused type import `MetricObservation`, dead private `cents` helper | `lib/finance/scenario-validation.ts`, `lib/performance/policy-backtest.ts`, `lib/settlements.ts` | same as CR-DC-004 | low-medium — finance/performance owner |
| CR-DC-007R | `3ddc0df4…` | dead type-only `Browser` import, dead module-local `signInOwner`, 2 dead `systemDb` specifiers | 4 test files (`uat.spec`, `settlement-escrow.spec`, 2 unit tests) | apply/reverse exact, tsc 0, ESLint 0, noUnusedLocals 32→28 exactly the 4 targets | low — test infra; provenance: Windows CRLF worktree (pre-clarification) — canonical-LF reproduction desirable |
| CR-DC-008 | `3841256e…` | 2 unused runtime-test import bindings, module-graph edges preserved | `tests/unit/integration-provider-contracts.test.ts`, `tests/unit/legal-package.test.ts` | apply/reverse exact, tsc 0, ESLint 0 | low — test infra; same provenance note |
| CR-DC-009 | `5df72244…` | dead scanner wrapper duplicates `scanQueryText`, `scanRepository` | `scripts/gate-c-evidence-scan.ts` | apply/reverse exact, tsc 0, ESLint 0, **Gate-C positive-control harness 66/66** | HIGH — certification scanner; scanner-owner/security review; v7-interaction hazard resolved false positive (Code Health `e68dfa46` — disjoint scanner, null ordering constraint) |
| CR-DC-010 | `13bf88df…` | dead `planMigrationDirectory` wrapper | `scripts/migrate.ts` | apply/reverse exact, tsc 0, ESLint 0, focused vitest migration-planning 5pass/11skip + cli 2pass/14skip | medium — migration/tooling owner |
| CR-DC-011 | `3c2f2ac1…` | dead `createClassificationConfirmationApprovalFixture` | `tests/unit/pass-through-correction-test-helper.ts` | apply/reverse exact, tsc 0, ESLint 0, tsx import smoke | low — test infra |
| CR-DC-012 | `a978ff96…` | dead exported `isoDatesOrdered` | `lib/validation-guards.ts` | apply/reverse exact, tsc 0, ESLint 0, tsx smoke incl. 6 pure-guard boolean checks | low-medium — validation owner. Canonical over byte-identical alias CR-DC-001 |
| CR-DC-013 | `c6774247…` | dead `EmptyModule`/`NavLink` + consequent dead `next/link` import | `components/ui/primitives.tsx` | apply/reverse exact, tsc 0, ESLint 0, tsx smoke | medium — **design-system adjudication required**: generic reusable primitives, zero-use is weaker deadness evidence. Canonical over byte-identical alias CR-DC-002 |
| CR-DC-014 | `e45dc24a…` | dead `loadPayloadForValidation` (misleading name — no validation performed) | `lib/contracts/generation.ts` | apply/reverse exact, tsc 0, ESLint 0, tsx smoke | HIGH — legal/contract surface. Canonical over superseded CR-DC-003 |
| CR-DC-015 | `66e70bdd…` | dead deps `class-variance-authority`, `tailwind-merge` (zero textual + zero transitive consumers — lockfile-disappearance proof) | `package.json`, `package-lock.json` | apply/reverse exact, diff-check 0, tsc 0 with patched manifests; npm-generated lockfile mutation, zero unrelated churn | low — dependency/build owner; **batch-time obligation: `npm ci` verification + build smoke**. Canonical over superseded CR-DC-006 |
| CR-DC-016 | `ce5e6eeb…` | dead type `LegalReportFormat` | `lib/legal-workflow/reports.ts` | per-patch apply/reverse exact, combined tsc 0, ESLint 0 | medium — legal owner |
| CR-DC-017 | `e4a0a3b7…` | dead interface `IntegratedValidationWaiver` (unused schema shape — possible waiver-machinery runway caveat) | `lib/integrated-validation-manifest.ts` | same | HIGH — certification machinery, controlled batch; runway adjudication needed |
| CR-DC-018 | `abd01539…` | dead interface `RollupWaiver` (same caveat) | `lib/rc-g24-uat-rollup.ts` | same + composition-verified with CR-DC-019 | HIGH — certification machinery; same-file composition with CR-DC-019 |
| CR-DC-019 | `492f2b13…` | dead `G14_CROSS_REFERENCE_EFFECTS` constant — superseded predecessor of schema-pinned canon JSON (Code Health resolution) | `lib/rc-g24-uat-rollup.ts` | apply/reverse exact, composition with CR-DC-018 both directions, tsc 0, ESLint 0 | HIGH — certification machinery; semantic clearance: Code Health `g14-cross-reference-effects-signal-resolution-2026-12-18.md` |

## Explicitly NOT candidates (do not re-raise without new evidence)

- `createContractorAction` — CTO/product wiring decision.
- `eldGpsProjectionSurfaceFor` + 6 zero-ref integration projection types — active integration runway.
- `INTEGRATED_VALIDATION_PROBE_SCHEMA` — born-dead but two-direction wiring defect (delete vs adopt); owner decision per `integrated-validation-probe-schema-wiring-analysis-2026-12-18.md`.
- redundant-export pruning (98 rows) — owner-adjudicated API-surface class, per-domain sign-off required first.
- `createSessionUser` consolidation + e2e fixture arrangement duplication — controlled test-refactor batch only; matrix certification-granularity tradeoff is a doctrine decision (Code Health analysis).
- canonicalJson cross-module consolidation — semantically divergent variants; requires canonicalization spec.
- shallow sha256 wrappers — consolidation value-negative.
- scan-365/366 registry candidates + original CR-DC-007 — superseded/conflicted.

## Batch-time obligations and ordering notes

1. CR-DC-015 requires `npm ci` + build smoke on the batch branch.
2. CR-DC-018 and CR-DC-019 touch the same file in non-overlapping regions — composition verified one direction plus reverse; apply both before validating either if batched together.
3. CR-DC-009 / scanner-v7 interaction: RESOLVED FALSE POSITIVE by Code Health (`e68dfa46`). v7 hardening touches the disjoint `scripts/gate-c-parameter-matrix-scan.ts` scanner, not `gate-c-evidence-scan.ts`; zero file/import/patch-region overlap; **landing-order constraint is null** — either order, or either without the other, no regeneration required. UPDATE 2026-12-19T06:20Z: the scanner chain is now the ordered triple v7 → v7.1 → v8 (ci-doctor `143d8976`); v8 (`gate-c-parameter-matrix-scan-v8-corrective-v1.patch`) targets only `scripts/gate-c-parameter-matrix-scan.ts` + `tests/unit/gate-c-parameter-matrix.test.ts` — mechanically verified zero overlap with all 24 CR-DC target files and zero `gate-c-evidence-scan` occurrences in v8 patch bytes. The null-ordering conclusion extends to v8.
4. All candidates: provenance is Windows-host lane-level evidence, non-certifying per `f464c08c`. If certification-grade provenance is required, reproduce validations on the canonical-LF/Linux host — the patches are byte-exact against canonical blobs, so reproduction is mechanical. UPDATE 2026-12-18T19:05Z: CR-DC-004/005/007R/008 have been revalidated under canonical-LF exact-pin provenance (`provenance-upgrade-crdc004-005-007r-008-canonical-lf-revalidation-2026-12-18.md`), closing the CRLF-provenance gap noted in their original artifacts — same results under stricter provenance (tsc 0 empty, ESLint 0 empty both batches, apply/reverse clean, zero residual diff).
5. Landing order independence: candidates are independent by design (one-safe-pull-at-a-time); no ordering constraint except notes 2–3.

## Independent cross-family corroboration (2026-12-18T20:35Z update)

Code Health's full-family batch composition dry-run (`372965bf`) sequentially applied the entire validated patch queue — all 15 canonical CR-DC candidates plus validation-infrastructure, qa-corrective, and v7 families — at canon tip: **28/28 exit 0, zero textual conflicts**, including clean recomposition of the CR-DC-018/019 same-file pair, and no additional ordering dependencies involving the reaper tranche. This is independent corroboration of the applicability claims in this manifest at composition scale, not just per-candidate. The batch's one semantic blocker (control-ID namespacing) is outside the reaper tranche.

## Honest boundary

This manifest asserts applicability and lane-level validation status only. No unit/e2e/DB suite, build, scanner run, migration execution, integrated-validation/binding-run step, or UAT is claimed for any candidate beyond what each row's validation line states exactly.

## RE-PIN CONTINGENCY (2026-12-20T03:30Z update — supersedes batch-timing assumptions above)

Canon events `1cfdfedb`/`9b78d00e`/`ea47f9af`/`fb563998` changed the batch landscape: run-2 attribution final (one genuine product defect cluster G08/G10 ceremony input-validation), recommended+commissioned path is **repair + re-pin + run-3**, and critically `fb563998` rules **"the batch IS the re-pin path"** — the batch now forming is the certification-critical *repair* batch (product repair + machinery repairs + probes), landed as one commit, validated green at exact commit = re-pin candidate. Consequences for this manifest, honestly stated:

1. **The reaper tranche is NOT part of the re-pin batch.** That batch's scope is certification-blocking repairs; dead-code removal is inert-to-measurement but still a mutation of the certified surface and has no certification-blocking justification. The reaper tranche's consumption window is a post-certification batch against the NEW pin.
2. **All validation provenance in this manifest is pin-relative** to `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810`. After re-pin, every candidate's applicability must be re-established against new-pin blobs. Two cases: (a) target file blob unchanged in new pin → patch validity carries forward, revalidation is mechanical re-verification (blob equality + re-apply + tsc/ESLint); (b) target file mutated by repair wave → patch regeneration required, and the dead-symbol analysis itself must be re-run (the repair may have consumed, removed, or relocated the symbol).
3. **Overlap watch (active)**: the product repair touches e-sign ceremony write-path validation. CR-DC targets in adjacent surfaces: `lib/validation-guards.ts` (CR-DC-012), `lib/contracts/generation.ts` (CR-DC-014). Machinery repairs touch harness/instrument/validator surfaces — near but not inside CR-DC targets per current census (`scripts/gate-c-evidence-scan.ts`, `scripts/migrate.ts` are machinery-adjacent; watch them). This lane re-verifies target-blob identity at each canon state and will explicitly re-baseline at the new pin.
4. **Timeline**: reaper batch realistically post-dates run-3 certification (days-scale). The patches remain valid evidence at the current pin until then; nothing in this contingency invalidates the analysis, only its blob-relative applicability frame.
5. **Opportunity noted for the batch owner**: consuming the reaper tranche in the first post-certification batch reduces the dead surface future pins certify — but sequencing is the batch owner's call, not this lane's.

## RE-PIN CONTINGENCY — UPDATE 2026-12-20T13:05Z (overlap event realized)

1. **Batch landed conformant** (`fe27a455..c306d727`, CTO verification `8bdfefb1`): 6 product files + 1 scanner file, zero CR-DC intersect. Machine-verified this lane: **all 24 target blobs byte-identical pin vs post-landing origin** — carry-forward case (a) holds for every candidate whose target set excludes `lib/rc-g24-uat-rollup.ts`.
2. **Overlap event realized**: CTO validator-v4 pin-gate ruling (`527ce7f2`) gates the pin cut on validator-v4 per-class repair of **`lib/rc-g24-uat-rollup.ts`** — the target file of **CR-DC-018** (dead `RollupWaiver`) and **CR-DC-019** (dead `G14_CROSS_REFERENCE_EFFECTS`). When v4 lands, this file's blob mutates → contingency case (b) engages for exactly these two candidates: patch regeneration + dead-symbol re-analysis (the v4 repair may consume, remove, or relocate the dead symbols — in particular `G14_CROSS_REFERENCE_EFFECTS` is g14-cross-reference machinery and the validator repair is precisely in that semantic neighborhood).
3. All other 13 candidates: unaffected; carry-forward re-verification only.
4. This lane will execute the CR-DC-018/019 re-analysis against the exact post-v4 bytes at the re-pin event, and re-validate the remaining 13 mechanically.

## CR-DC-018/019 RE-ANALYSIS EXECUTED — 2026-12-20T14:35Z (post-v4)

Machine-executed per the contingency; full record in `dead-code-crdc019r-validation-2026-12-20.md`:

- **CR-DC-018** (`RollupWaiver`): carry-forward CONFIRMED — deadness re-verified (zero consumers), original patch applies cleanly to post-v4 bytes (hunk disjoint from v4 mutation regions).
- **CR-DC-019** (`G14_CROSS_REFERENCE_EFFECTS`): deadness re-verified (zero consumers — v4 did not consume the constant), but original patch FAILS against post-v4 bytes (context overlap with mutation). **Regenerated as CR-DC-019R** (`cr-dc-019r-remove-dead-g14-cross-reference-effects-constant-postv4.patch`, sha256 `834d514fd7e88ab7…`): apply-forward PASS, tsc exit 0 empty, ESLint exit 0 empty in canonical worktree. CR-DC-019R SUPERSEDES CR-DC-019 for post-pin consumption; the original is retained as pin-era provenance only.
- Caveat: validation base is post-v4 origin `ef9aab56`; v4 review chain open — if bytes amend before pin cut, mechanical re-verification required.
- Candidate count back to 15 active: 13 carry-forward + CR-DC-018 carried + CR-DC-019R regenerated.

## RE-PIN RE-BASELINE COMPLETE — pin `df1b16bf` — 2026-12-20T17:35Z

Full record: `dead-code-repin-rebaseline-2026-12-20.md`. Machine-verified: gate-1 blob equality 23/24 unchanged; the one mutation (`lib/rc-g24-uat-rollup.ts`) already covered by CR-DC-019R whose validation base is byte-identical to the pin blob. Composition validation at exact pin bytes: tsc 0 empty, ESLint 0 empty, apply/reverse roundtrip LF-exact. **All 15 candidates re-established pin-exact; tranche consumption-ready.** Provenance note: this manifest's filename dates from the old-pin era; content is re-baselined against `df1b16bf` as of this entry.

## RE-PIN-2 RE-BASELINE COMPLETE — successor pin `cc2577f8` — 2026-12-20T22:50Z

Full record: `dead-code-repin2-rebaseline-2026-12-20.md`. Gate-1: 23/24 target blobs unchanged pin1→pin2; sole mutation again `lib/rc-g24-uat-rollup.ts` (decorative-4 removal). Composition validation freshly executed at exact pin2 bytes: apply-checks PASS both patches, tsc 0 empty, ESLint 0 empty. Index-line cosmetic staleness disclosed (v4-era blob hashes in CR-DC-019R; hunk region untouched, zero semantic impact). **All 15 candidates re-established pin-exact at `cc2577f8`; tranche consumption-ready.**
