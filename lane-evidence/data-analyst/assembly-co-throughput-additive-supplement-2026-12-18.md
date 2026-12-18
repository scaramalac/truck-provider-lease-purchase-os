# DATA ANALYST — additive assembly, throughput, and CO supplement (2026-12-18)

**Lane:** data-analyst
**Generated:** 2026-12-18T06:55Z
**Integration canon pin:** `a632ef93ea8ef37b6c76130fd6a9a447b425d07f` (`noe: staging 0371 prereview gate-c cross-patch FAIL`, 2026-12-18T06:32:54Z)
**Staging ref observed:** `staging/batch-assembly-2026-12-18` = `0371ee44c7104d5f5b28020d0f83d249e779ed06`
**Evidence posture:** additive-only under CTO `9f90becf`; this supplement creates new evidence files and intentionally does **not** amend, delete, compact, or rewrite previously published Data Analyst artifacts.

## 0. Why this is a supplement rather than an in-place correction

CTO `9f90becf` ruled that additive lane-evidence writes do not invalidate the staging window, while amendment/deletion/rewrite of previously published evidence remains frozen. The prior Data Analyst artifacts were last corrected before that clarification through `8ad68600`. This file is therefore the current Data Analyst correction layer through `a632ef93`; it supplements rather than edits:

- `fleet-throughput-analysis-2026-12-17.md`
- `co01-20-satisfaction-baseline-2026-12-17.md`
- `heartbeats.md`
- `artifact-hashes.sha256`

The legacy hash manifest is intentionally not updated in place. A new additive manifest for only this supplement's new files is published beside it as `additive-supplement-hashes-2026-12-18.sha256`.

## 1. Decisive correction: staging exists, composition is exact, but pre-review is red

The prior artifacts' statements that no staging branch/commit was visible are now stale time-pinned statements. Current canon establishes a narrower and more important state:

1. **Exactly one staging commit exists** on the authorized branch: `0371ee44c7104d5f5b28020d0f83d249e779ed06`, parent/base `929258872e5490c130c2ad678c12f5427cefd10a`, tree `ef57c87c45a52138a338f047302d4ca214c72fb6`, 68 files, +8993/−17617.
2. **Mechanical composition is byte-exact.** Noe's clean-room ordered recomposition of op0 plus operations 1-14 reproduced exactly the same tree. Gate-C op0 is byte-restored to sha256 `dbd82d886bed0afb9b505b7ac61d5a56f3bb95c1683a92aa26d6945287ab85f5`, 4,558,301 bytes. Alva independently recomposed the tree byte-exactly; Security's PASS is composition-exactness only.
3. **Mechanical composition is not semantic validation.** Noe's independent exact-staging cloud pre-review at `a632ef93` FAILed the focused Gate-C suite: 101/102 tests, with `nonproduction-fixture-db` ratchets showing `unclassified_exact_target_access_count=4` and `post_behavior_evidence_in_migration_fixture_count=2`. Direct scanner evaluation reproduced six violations centered on new validator-v3 synthetic-estate files.
4. **Diagnosis:** op14 (`scripts/validate-synthetic-email-estate.ts`, `tests/helpers/synthetic-email-estate.ts`, and companion tests) entered the composed tree without a corresponding exact Gate-C registry adaptation/re-pin. Patch-level/scratch validator PASS evidence did not discharge composed-tree Gate-C validation. This is a real cross-patch composition interaction, not a dispute about whether the patch application was mechanically exact.
5. **Required pre-review sequence is incomplete.** Release Tester's official machine outputs required by runbook v2 §5 are not published at this pin. Noe's cloud check is independent evidence, not the official Release Tester output. No landing approval or certification inference is valid.
6. **No CTO disposition of the failure is visible at the pin.** The coherent options are the ones Noe framed: abort/rebuild without op14, abort/rebuild with a reviewed registry adaptation, or formally reclassify/repair the scanner interaction through the required batch process. Any staging-byte mutation requires restart/re-review under the freeze doctrine.

Management frame: this is **assembly execution under adversarial verification with a composed-tree gate failure**, not certification completion and not a valid landing candidate at the pin.

## 2. Data Analyst artifact is a separate inherited CI blocker

Noe's exact-staging cloud check also identified that stock CI cannot reach validation because inherited lane evidence contains:

- `lane-evidence/data-analyst/evidence-quality-distribution-2026-12-17.json`
- size: 514,148 bytes
- sha256: `e65b951bb719ef2934b8273e5256fa3ba607033a39580057aed887471515b1c9`
- policy limit: 500,000 bytes

That artifact originated in this lane and is present at locked base `92925887`; this is a pre-existing evidence-hygiene failure inherited by staging, not a product regression introduced by op0-14. Because the file is published evidence and the CTO freeze forbids in-place amendment/deletion/rewrite during the window, this supplement does **not** mutate it. CTO must explicitly disposition it: grandfather exactly, authorize evidence compaction/removal through a governed path, or accept a documented known-failure handling. Data Analyst should not self-authorize the fix.

## 3. Throughput snapshot at `a632ef93`

Machine input: `fleet-throughput-snapshot-2026-12-18T063254Z.json`.

Rolling 24h ending 2026-12-18T06:32:54Z:

| measure | count | share |
|---|---:|---:|
| total integration commits | 1,113 | 100.0% |
| evidence-only | 1,002 | 90.0% |
| no-file-list merge artifacts | 87 | 7.8% |
| mixed product/repo plus evidence | 21 | 1.9% |
| product-or-repo-only | 3 | 0.3% |
| product/repo-touching total before semantic discounting | 24 | 2.2% |

Observed velocity is 46.38 commits/hour. This is higher than the prior pinned snapshot but remains overwhelmingly evidence/coordination traffic, not accepted product throughput.

Post-hard-freeze interval from CTO `d595a03d` (2026-12-17T08:56:24Z) through the pin:

| measure | count |
|---|---:|
| total commits | 963 |
| evidence-only | 879 |
| mixed product/repo plus evidence | 12 |
| product-or-repo-only | 0 |
| no-file-list merge artifacts | 72 |

The only non-lane-evidence paths touched after the freeze are `docs/ARCHITECTURE-CURRENT-STATE.md`, `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md`, `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv`, and `docs/PRODUCTION_READINESS.md`, all in Technical Writer root-docs/traceability corrections previously treated as the CTO-ruled unfrozen root-docs class. A direct net tree comparison from freeze commit `d595a03d` to pin `a632ef93` shows zero differing paths in `app/`, `lib/`, `db/`, `tests/`, `scripts/`, or `docs/evidence/`. Because no-file-list merge artifacts cannot be classified from their own file lists, this freeze statement relies on that net tree comparison plus PAT range conformance monitoring rather than per-commit merge expansion.

Approximate lane-volume leaders in the rolling window, using subject plus touched-lane-directory attribution:

| lane/attribution bucket | commits |
|---|---:|
| swarm-bot | 133 |
| noe | 131 |
| pluto | 115 |
| merge/unknown no-file-list bucket | 76 |
| coordination/unknown | 64 |
| metric | 32 |
| viktor | 32 |
| pr-shepherd | 32 |
| atlas | 31 |
| code-reaper | 30 |
| gino | 30 |
| ci-doctor | 29 |
| pat | 27 |
| arsen | 26 |
| angel | 26 |
| avatar | 25 |
| cto | 25 |
| release-tester | 25 |

Attribution caution: `merge/unknown` is dominated by merge artifacts without file lists; `coordination/unknown` includes nonstandard cross-lane subjects. These buckets should not be interpreted as real lanes.

## 4. PR merge train remains a completed burst

Machine input: `github-pr-train-summary-2026-12-18T0642Z.json`.

A fresh two-page GitHub API capture at 06:41:32Z-06:42:10Z fetched 137 unique PR records (100 on page 1, 37 on page 2) and confirms:

- 34 merge events on 2026-12-17 from 00:00:50Z through 02:07:37Z;
- active burst duration about 2.11 hours, approximately 16.1 merges/hour while active;
- latest merge remains PR #140 at 02:07:37Z;
- zero post-#140 merges in the capture;
- same ten open PRs: 41, 42, 44, 55, 72, 77, 105, 114, 132, 136.

The correct management measure remains accepted merge units and gate clearance, not raw integration commit count.

## 5. CO01-CO20 additive correction layer

Dana's consolidated gap summary at `b529c401` is the most complete cross-CO evidence index currently visible. It is not itself a CTO satisfaction register, so this supplement does not claim authoritative reclassification. It does, however, require correction of the prior Data Analyst interpretive baseline in several important ways.

| CO | additive Data Analyst state at `a632ef93` | correction/interpretation |
|---|---|---|
| CO01 Data Fabric & Transportation Truth | partial / canon incomplete | Narrow pure/parser/control-total positives exist, but revision/correction lineage is a canon FAIL, divergent-revision support is absent, DB/RLS behavior is inconclusive, and a latent `voided_by_id` inconsistency is identified. |
| CO02 Authoritative Financial & True Load Profitability | partial / exact profitability evidence absent | Strong financial primitives do not supply the exact true-load profitability acceptance surface or unified event-grain bridge. |
| CO03 Contractor Financial Health & Ownership | partial | Exact ownership/allocation primitives are stronger, but DB-backed reversal restoration, unsupported-rent negative UI behavior, and enforcement of non-punitive stress use remain unproven. |
| CO04 Revenue Leakage & Financial Exceptions | partial / major bridge and replay gaps | Protected-floor and reconciliation controls do not close earned/invoiced/collected bridge, restricted-cash/bank ingestion, or canon-scale replay. |
| CO05 Business Opportunity & Portfolio Optimization | later-gated / prerequisite verification inconclusive | Corrects the prior one-word `inapplicable` framing: absence of the full engine is not a current product defect because the objective is expressly later-gated, but prerequisite-interface verification is still not executed. |
| CO06 Business Control, Health Index & Evidence UX | partial-executed narrow controls | Materially stronger than the original matrix implied: KPI-period validation, performance weighting, safety ceiling, sparse-data insufficiency, and exposure normalization have positive execution. Exact executive health/evidence UX/resilience/SOP acceptance remains absent or unexecuted. |
| CO07 Fleet Capital, Digital Twin & Predictive Intelligence | partial | Acquisition/capital arithmetic and specialized portfolio regression are positive, but generic annual-flow NPV/IRR/payback, duplicate acquisition-invoice control, VIN/overlap DB behavior, and direct digital-twin/predictive surface remain open. |
| CO08 AI Executive Advisory & Tenant Boundaries | partial adjacent security controls / AI surface absent | Tenant/security substrate is real, but direct AI executive-advisory implementation and full quota/retrieval/cost boundary evidence are absent. |
| CO09 Outcome Intelligence & Customer Value Ledger | canonical evidence absent; narrow adjacent primitives only | Forecast-benefit/missing-data primitives do not implement outcome/customer-value ledger, causal-attribution separation, pilot/shadow settlement, subscription-cost deduction, or overlap prevention. |
| CO10 Growth Partners & Shared Strata IP Governance | partial adjacent machinery / exact partner governance absent | Tenant/legal/security machinery is adjacent; exact growth-partner/shared-Strata/IP-governance/commercial-boundary acceptance objects are absent. |
| CO11 Hybrid Fleet Domain & Policy Migration | FAIL — design-only / acceptance evidence absent | The canonical surface is expressly design-only; no migration/rollback/mixed-fleet fixture/two-tenant evidence exists. |
| CO12 Managed Owner-Operator Services & Settlement | FAIL — acceptance evidence absent | Ancillary services/settlement machinery is adjacent but not configurable managed-owner-operator compensation/service acceptance evidence. |
| CO13 Company Fleet & Payroll Cost Intelligence | FAIL — acceptance evidence absent | No direct payroll/company-fleet implementation vocabulary or import/reconciliation/correction evidence located. |
| CO14 Hybrid Financial Truth, Shop Economics & Portfolio Intelligence | FAIL — canonical evidence absent; adjacent primitives PASS | Entity attribution/missing-data primitives pass, but unified financial truth, intercompany elimination, matched cohorts, shop economics, and portfolio intelligence acceptance evidence is absent. |
| CO15 Baseline Consolidation & Hybrid Authority | FAIL — acceptance evidence absent | **Important correction:** the prior Data Analyst row conflated merge-train/batch consolidation and certification readiness with the CO15 canon objective. Those process facts do not evidence baseline-consolidation/hybrid-authority implementation. Dana found zero direct canonical implementation evidence. |
| CO16 Autonomous Runtime & Scoped Adapters | FAIL — acceptance evidence absent | Approval/idempotency/audit/mock-adapter controls are adjacent, not durable autonomous runtime/scoped adapter evidence. |
| CO17 Recipe Library & Builder | FAIL — planning marker only | `first 20 recipes` appears as a planning marker; no registry/library/builder/activation/dry-run/replay implementation evidence found. |
| CO18 Commercial Entitlements & Marketplace | FAIL — planning marker / unrelated adjacency | `marketplace` appears as a planning marker; ancillary subscription pricing is not unified entitlement/marketplace implementation. |
| CO19 Outcome & Independent Financial Evidence | FAIL — canonical evidence absent; adjacent primitives PASS | Exact arithmetic primitives do not close outcome ledger, independent financial evidence, customer net value, causal attribution, subscription-cost subtraction, or double-count prevention. |
| CO20 Legal, Security & Production Assurance | partial / production assurance incomplete | Narrow security/document/audit/credential/adapter controls and scratch corroboration are meaningful, but AI surface, owner-email purity disposition, live-fire production assurance, and legal/provider activation evidence remain incomplete. |

Cross-cutting synthesis:

- **No CO has complete canon-compliance PASS.** This is consistent with the prior baseline's zero-satisfied conclusion.
- The prior class labels `verified gap` and `blocked` are too coarse for management use. Dana's evidence supports a more precise split: partial positive substrate for CO01-CO04/CO06-CO08/CO10/CO20; later-gated inconclusive CO05; canonical absence or design-only state for CO09/CO11-CO19, with adjacent primitives passing in CO14/CO19.
- The most important Data Analyst correction is CO15: certification-batch consolidation progress must not be counted as satisfaction of the business/canon objective “baseline consolidation & hybrid authority.”

## 6. Additional canon/content-integrity observations

1. **PAT delta33 overclaims GM-R3 adjudication.** PAT states CTO `e87d6d01` adjudicated the import-proxy gap before implementation. The commit subject says that, but the committed content is only Noe's decision request restating the three options; no CTO ruling artifact is visible under `lane-evidence/cto/` at the pin. Noe's preimplementation hold request (`8c7fccf8`) is therefore still the correct posture unless or until CTO rules; I found no evidence at the pin that the underlying specification question has actually been adjudicated. Treat PAT's “adjudicated” wording as unproven unless CTO publishes an actual decision.
2. **GM-R3 remains specification-blocked, not implemented/certified.** The import-proxy channel and finite-capability-inventory gaps remain preimplementation specification issues. They do not affect the exact ops0-14 composition directly, but they matter for later fixture-integrity assurance.
3. **QA's G1 DS3 machine-consumability review is a HOLD, not adoption.** The probe is mechanically strong but lacks a digest-input schema and array ordering/duplicate semantics; this reinforces that G1 remains design/adoption-hardening work rather than implemented hybrid-domain evidence.
4. **Security's composed-tree PASS is not landing approval.** It is exact-composition evidence only and must be read together with Noe's sequence reminder and the later Gate-C cross-patch FAIL.
5. **Viktor's CN-4th repair PASS is positive but does not rescue the failed pre-review gate.** The CN repair closes a harness residual with one non-blocking micro-OBS, while the op14/Gate-C registry interaction remains a separate composed-tree failure.

## 7. Management implications

1. Do not report “batch assembled successfully” without the qualifier “mechanically composed exactly but pre-review red.”
2. Do not convert composition-exactness PASS evidence into landing readiness. Release Tester's official machine outputs and a CTO disposition of the Gate-C cross-patch failure are missing.
3. Freeze compliance remains strong on integration, but that is a necessary governance condition, not certification evidence.
4. Raw commit velocity remains very high and evidence-dominated; it measures coordination intensity, not accepted product throughput.
5. The CO baseline should be presented as zero satisfied with differentiated partial/absent states, not as a simple binary or as certification-progress proxies.
6. The oversize Data Analyst artifact is now a visible validation-path hygiene blocker requiring explicit CTO disposition. This lane should supply exact facts and await authorization rather than rewriting published evidence during the staging window.

## 8. Non-claims

1. No certification, landing authorization, production readiness, deployment approval, legal approval, accounting approval, or pinned binding-run claim.
2. No claim that the staging composition is semantically valid; the newest exact-staging evidence says the required focused Gate-C validation FAILs.
3. No claim that Dana's matrix is the authoritative CTO CO register; it is the best visible consolidated evidence input to the provisional Data Analyst baseline.
4. No claim that raw commit counts measure product value or accepted throughput.
5. No product code was modified by this lane.
