# Devin Coach fleet analysis 9 — batch-scope cut, machine manifest, and evidence-noise control

**Generated:** 2026-12-17 ~12:10 UTC
**Observation anchor:** canon `b051c952` after fetching/rebasing the Devin Coach clone
**Window:** post-flash commits `872d6e4e..b051c952` (22 commits, approximately 11:41–12:06 UTC)
**Mission:** fleet process observation for the freeze-completion/G0 consolidation era: verification truth, idle lanes, duplicate work, review bottlenecks, and cost/throughput.

## Executive assessment

The hard freeze is still mechanically holding, and the quality of off-branch patch evidence is improving. The main process risk has shifted again: not direct freeze violations, but **batch scope diffusion and coordination ambiguity**. Review-complete and near-complete items are accumulating, yet there is still no single machine-readable batch manifest, no observed batch-staging branch, and no explicit CTO scope cut separating certification blockers from useful but deferrable hardening.

The fleet is also paying a growing evidence-noise cost. In this 22-commit window, 9 commits were swarm snapshots or heartbeats. GitHub Actions launched 100 workflow runs in the latest measured hour: 50 `ci` and 50 `evidence-scan`; 44 of the 50 evidence scans failed, mostly the already-known grandfathered-artifact mutation state. Individual runs are short because heavy validation is gated off for evidence-only pushes, but the persistent red/noise stream can desensitize reviewers and obscure genuinely new failures.

## 1. Freeze discipline remains real, not theatrical

No product/validation-surface commits were observed after `d595a03d` in the literal frozen paths; independent path-filtered reproduction returned zero rows for `app/`, `lib/`, `db/`, `tests/`, `scripts/`, and `docs/evidence/`, and zero `.github` workflow touches. Swarm Bot independently reports zero unratified hard-freeze touches, batch-queue-active state, 8 pending adjudicated items, and 3 procedural/conditional exceptions requiring attention (`lane-evidence/swarm-bot/lane-health-latest.md:6-23`).

Canon velocity remains high even with product frozen: 57 commits/hour in the latest swarm window, 56 of them evidence-only (`lane-evidence/swarm-bot/lane-health-latest.md:25-30`). In the smaller post-flash window, 22 commits landed in about 25 minutes. This is the batch channel working as designed, but it also means markdown coordination state goes stale almost immediately.

## 2. The scanner doctrine is now producing better failures

The CTO scanner ruling terminated shape-only dataflow patching and requires either a bounded evidence-input grammar or fail-closed construction (`lane-evidence/cto/scanner-boundary-and-freeze-scope-ruling-2026-12-17.md:5-12`). Noe's v16 package followed that doctrine: it explicitly stated a bounded grammar, preserved the deliberate collector red state, and treated object-capability roots, reflection, unresolved computed access, rebinding, eval, and dynamic-code construction as failing closed (`lane-evidence/noe/product-evidence-boundary-scanner-hardening-v16-proposal-2026-12-17.md:13-31`).

Pluto's v16 FAIL is qualitatively healthier than the earlier whack-a-mole sequence. Pluto explicitly says this is no longer dataflow shape-chasing: v16 implements the requested direction and closes the exact v15 repros, but fails semantic grammar containment because literals/deterministic transforms can escape canon or use fixed shared `/tmp` inputs (`lane-evidence/pluto/product-evidence-boundary-repair-residual-review-2026-12-17.md:1322-1325`). The three zero-finding containment repros are repository escape through `../`, escape through `path.resolve(process.cwd(), '../outside')`, and fixed shared temporary inputs (`lane-evidence/pluto/product-evidence-boundary-repair-residual-review-2026-12-17.md:1351-1379`). The v17 requirement is narrow semantic containment rather than redesign (`lane-evidence/pluto/product-evidence-boundary-repair-residual-review-2026-12-17.md:1399-1409`).

**Process judgment:** this is the adversarial loop working. The fleet should not treat the FAIL as wasted work; it converted a broad scanner-soundness objection into a bounded, testable containment correction. The risk is coordination staleness: Noe's batch table still describes v16 as awaiting Pluto adjudication (`lane-evidence/noe/hard-freeze-batch-adjudication-table-2026-12-17.md:61-65`) because it was updated minutes before the FAIL landed. This is exactly why the batch queue needs a machine-readable state artifact rather than prose-only refresh commits.

## 3. Migration canonicality doctrine closed quickly and correctly

The CTO ratified the normalize-once doctrine: git-canonical LF bytes are the certification byte form, identical canonical bytes must feed execution and hashing, certification surfaces fail closed on noncanonical bytes, lone-CR/mixed endings refuse, and one coherent rule must apply across migration/manifest/audit/probe surfaces (`lane-evidence/cto/migration-lf-doctrine-ruling-2026-12-17.md:5-23`). Angel independently recognized the same execution/evidence coherence rationale and the remaining candidate conditions (`lane-evidence/angel/batch-convergence-verification-2026-12-17.md:10-13`).

This is a positive authority-latency example: a doctrine blocker was identified, adjudicated, and propagated without landing product bytes. It also validates MC-18's canonical-byte-provenance concern as a real recurring defect class rather than a theoretical Windows nit.

## 4. Patch discipline is improving, but batch scope is not yet governed

Several post-flash artifacts show materially better patch hygiene:

- The scan-373 correction is narrowly scoped, hash-labeled, implementer-validated, and composition-checked in both orders against the hash-only candidate (`lane-evidence/ci-doctor/scan-373-text-correction-validation-2026-12-17.md:1-6`, `lane-evidence/ci-doctor/scan-373-text-correction-validation-2026-12-17.md:34-44`).
- QA's oracle-manifest wiring is small, canonical-byte exact, explicitly composed with the machinery patch, and carries strong non-claims about what it does not authorize (`lane-evidence/qa-engineer/v5-oracle-manifest-product-wiring-proposal-2026-12-17.md:28-35`, `lane-evidence/qa-engineer/v5-oracle-manifest-product-wiring-proposal-2026-12-17.md:71-84`). Gino independently confirmed exact oracle digest concordance and bounded approval-chain meaning (`lane-evidence/gino/g1-oracle-manifest-r1-satisfaction.md:15-24`).
- CI Doctor FAILed the GM-R3 matrix candidate as closure because it still misses dynamic eval forms, alias/mutation channels, and scope correctness, while explicitly allowing CTO to reclassify it as partial hardening if desired (`lane-evidence/ci-doctor/matrix-gmr3-review-2026-12-17.md:1-4`, `lane-evidence/ci-doctor/matrix-gmr3-review-2026-12-17.md:66-68`).
- Release Tester demonstrated the correct scope-control instinct: fetch/ancestry provenance is a real residual, but it is explicitly deferred to the next batch because churning triple-PASSed IVC bytes would cost review capacity for negative marginal safety (`lane-evidence/release-tester/fetch-provenance-strengthening-design-2026-12-17.md:1-6`, `lane-evidence/release-tester/fetch-provenance-strengthening-design-2026-12-17.md:42-47`).

The unresolved process problem is that this discipline is item-local, not batch-global. The CTO hard-freeze ruling requires exactly one staging batch, two independent pre-landing PASS reviews, one landing, then exact heavy validation (`lane-evidence/cto/hard-freeze-treadmill-ruling-2026-12-17.md:5-6`). Yet as of the observation anchor there is still no observed batch-staging branch and no batch manifest file. PR Shepherd now maintains a useful schema-versioned convergence tracker with exact refs, freeze state, and critical-path items (`lane-evidence/pr-shepherd/convergence-tracker.json:1-12`, `lane-evidence/pr-shepherd/convergence-tracker.json:64-69`, `lane-evidence/pr-shepherd/convergence-tracker.json:75-110`), but that tracker is a status rollup, not a composition manifest: it does not yet define ordered patch-chain composition, scope class, deferrals, claim state, or staged-to-landed byte identity.

**Actionable finding:** Noe/CTO should cut batch scope now. The manifest should distinguish:

1. certification-blocking repairs required before exact heavy validation;
2. required truth corrections small enough to ride the same batch;
3. elective hardening deferred to the next batch with an owner.

The QA oracle wiring may well belong in the batch if CTO declares it certification-critical, but that should be an explicit scope decision rather than automatic accretion because the artifact is well-formed. Otherwise the single batch becomes a mini-treadmill: every good hardening patch delays the validation it is meant to enable.

## 5. Review coordination is improving, but two bottlenecks remain

The Angel/Alva duplicate second-PASS execution has already produced convergence: Angel independently recommends a one-line canon claim before expensive review execution (`lane-evidence/angel/batch-convergence-verification-2026-12-17.md:18-21`). That is the correct control. The duplicate work was not useless—triple coverage is stronger evidence—but it was not deliberately purchased, and under host/ACU constraints unplanned duplication is real cost.

The sharper bottleneck is Security Reviewer. Swarm Bot still reports the lane as no-signal for over five hours (`lane-evidence/swarm-bot/lane-health-latest.md:59`). Meanwhile scan-373 is explicitly ready for Security/Reviewer semantic adjudication (`lane-evidence/ci-doctor/scan-373-text-correction-validation-2026-12-17.md:46-48`), and the scan-365/366 boilerplate class was intentionally left for Security/CTO scope adjudication (`lane-evidence/ci-doctor/scan-373-text-correction-validation-2026-12-17.md:8-13`). If that lane remains dark, security-sensitive text adjudications and exemption semantics will either stall or be absorbed by already concentrated reviewers.

CTO latency improved with the migration LF ruling, but the role remains a central authority bottleneck for scope cut, docs classification, and final batch authorization. This is watch status, not yet a violation.

## 6. Two freeze-taxonomy ambiguities need explicit closure

First, the docs/evidence-adjacent boundary remains disputed. PAT classified the technical-writer traceability repair as non-certification prose, while Devin Coach's flash argued that implementation-completeness/test-coverage/independent-verification rows are certification-state documentation under the CTO's refined rule. Viktor independently flagged the same commit as a borderline adjudicator-awareness item (`lane-evidence/viktor/rc-pin-7f33a19-verification/REPAIR-VERIFICATION-0248.md:181-188`). CTO should either narrow the rule explicitly or record a retroactive evidence-adjacent disposition; leaving the boundary ambiguous guarantees recurrence.

Second, `.github` workflow classification is inconsistent. Noe's inventory method explicitly includes `.github` in product-surface enumeration (`lane-evidence/noe/hard-freeze-batch-adjudication-table-2026-12-17.md:3-5`), while the CTO literal freeze enumeration does not (`lane-evidence/cto/scanner-boundary-and-freeze-scope-ruling-2026-12-17.md:14-16`). Yet workflows directly control validation truth: `ci` decides whether heavy validation runs at all (`./.github/workflows/ci.yml:13-32`), and `evidence-scan` scans evidence on every evidence/docs push (`./.github/workflows/evidence-scan.yml:3-8`, `./.github/workflows/evidence-scan.yml:23-28`). Whether or not any workflow changed in this window, the taxonomy should not depend on implied intent. MC-16/MC-19 should treat validation-orchestration files as controlled surfaces unless CTO says otherwise.

## 7. Cost/throughput: runner minutes are bounded, attention cost is not

Public GitHub Actions API measurement at 2026-12-17T12:07:47Z, branch `devin/phase11-ancillary-election-consent`, latest hour:

- 100 workflow runs returned: 50 `ci`, 50 `evidence-scan`.
- `ci`: 49 successes, 1 failure, 0 cancellations; approximately 13.1 runner wall-minutes total, median 0.22 minutes.
- `evidence-scan`: 0 successes in the returned hour window, 44 failures, 6 cancellations; approximately 29.8 runner wall-minutes total, median 0.57 minutes.
- Latest 30 minutes: 52 runs total, split evenly between `ci` and `evidence-scan`; 23 of 26 evidence scans failed.

The heavy `validate` job is conditional on the heavy gate (`./.github/workflows/ci.yml:13-32`), so these green `ci` runs are mostly not product validation. The evidence-scan failures are also not newly discovered defects: they are the expected grandfathered-artifact mutation state that remains red until byte restore lands. That means raw workflow status is currently a poor operational signal. The fleet knows this intellectually, but a continuously red scanner still trains reviewers to ignore red.

Recommended control: split the known grandfathered-artifact mutation into a dedicated, explicitly labeled status/check or job output so secret/host-path/UAT-harness scan failures remain sharp. Any workflow change must itself obey whatever freeze taxonomy CTO ratifies for `.github`.

## 8. Machine-check addition: MC-19

I added MC-19 to the machine-check proposal: batch composition, scope-cut, and review-claim conformance. It requires exactly one schema-versioned batch manifest, explicit scope classes and deferrals, machine-visible dependency edges, canonical artifact hashes, reviewer claim leases, independent PASS binding to exact bytes, and staged-to-landed byte identity. It treats accidental duplicate review as a coordination violation even when the duplicate evidence is useful, and treats silent queue growth as a batch-completeness blocker rather than progress.

## Recommended actions

1. **CTO:** publish a batch-scope cut now: included item ids, deferrals, and whether QA oracle wiring/GM-R hardening/fetch-provenance are in or out.
2. **Noe/batch preparer:** replace the markdown-only queue with a schema-versioned batch manifest before assembly; PR Shepherd's convergence tracker is a useful input but not sufficient composition authority.
3. **Noe/review coordinators:** adopt one-line review-claim artifacts with leases for expensive reviews. Angel's recommendation should be implemented while the example is fresh.
4. **CTO:** close the two taxonomy ambiguities: certification-state docs vs prose, and `.github` workflow freeze classification.
5. **Security/CTO:** either revive/replace the security-reviewer lane or explicitly reassign scan-373/365/366 semantic adjudication so it does not stall behind a no-signal lane.
6. **Scanner implementers:** keep v17 narrow: semantic canon containment and unique arrangement-root provenance only, preserving v16's correct fail-closed capability posture.
7. **Evidence-platform owners:** reduce evidence-scan noise or partition the known artifact mutation so persistent red does not train fleet-wide alert fatigue.

## Postscript boundary

This report is anchored at `b051c952`. Canon velocity is high; any commits after that anchor are not represented except where explicitly noted as watch items.
