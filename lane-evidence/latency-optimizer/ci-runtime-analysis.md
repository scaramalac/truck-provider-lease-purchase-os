# Latency Optimizer — CI runtime analysis and design-only optimization proposals

**Date:** 2026-12-17  
**Lane:** Latency Optimizer / `precious-durian`  
**Integration tip analyzed:** `d98fa3737d89192c86a51b376c4c2ee758c79998` (`d98fa373`)  
**Freeze posture:** analysis and design only. No workflow, test harness, app, database, or product-script change is proposed for landing during the freeze window.

## 1. Current workflow shape

The heavy CI workflow has two jobs:

1. a lightweight `changes` gate using `scripts/ci-heavy-gate.py` (`.github/workflows/ci.yml:13-28`);
2. one large serial `validate` job conditional on the gate (`.github/workflows/ci.yml:30-33`).

The `validate` job performs, in one serial runner/job chain: dependency install and scans (`.github/workflows/ci.yml:53-66`), database/role setup (`.github/workflows/ci.yml:67-102`), seed and backup/runtime conformance checks (`.github/workflows/ci.yml:103-156`), static validation and tests (`.github/workflows/ci.yml:157-176`), production build and frontend performance (`.github/workflows/ci.yml:175-190`), request-server checks (`.github/workflows/ci.yml:191-207`), Playwright E2E (`.github/workflows/ci.yml:208-213`), lifecycle simulation plus replay (`.github/workflows/ci.yml:223-225`), performance smoke (`.github/workflows/ci.yml:233-235`), audit-chain and integration-contract checks (`.github/workflows/ci.yml:243-248`), and release-candidate audit/evidence capture (`.github/workflows/ci.yml:249-274`).

Playwright is explicitly serial: `workers: 1`, `retries: 0`, 45s per-test timeout (`playwright.config.ts:5-7`). The suite currently has **21 spec files** and **59 runtime tests** under `tests/e2e` (`npx playwright test --list`; 57 declarations plus loop expansion in the accessibility spec).

The separate evidence-scan workflow runs on documentation/evidence pushes (`.github/workflows/evidence-scan.yml:3-9`), does not cancel superseded runs (`.github/workflows/evidence-scan.yml:10-12`), and repeats `npm ci` plus the same five scan commands that the heavy validate job runs (`.github/workflows/evidence-scan.yml:23-28`; compare `.github/workflows/ci.yml:57-66`).

## 2. Empirical runtime evidence

I sampled three consecutive successful heavy runs through the public GitHub Actions API on 2026-12-17:

| Run | Exact SHA | created → updated | conclusion |
|---|---|---|---|
| `49978795207` | `a0f1b66216d8b6df9743258275cd23fc79f7461d` | 04:50:09Z → 05:12:18Z | success |
| `49980175392` | `4ce7e7021b0e96a8127376a4a41d26ec6506fb6e` | 05:00:53Z → 05:21:16Z | success |
| `49981124005` | `a5592a36c7782fe2bca287cbae93f147272d461d` | 05:07:47Z → 05:26:46Z | success |

Validate-job wall-clock durations were **1313s, 1203s, and 1121s** respectively: average **1212s / 20.2 minutes**.

Step-duration comparison across those runs:

| Step | durations (s) | mean (s) | share of mean validate wall clock |
|---|---:|---:|---:|
| `Run npm run test:e2e` | 627, 574, 549 | **583.3** | **48.1%** |
| runtime conformance scratch DBs | 143, 124, 112 | **126.3** | 10.4% |
| `npm run db:seed` | 133, 113, 100 | **115.3** | 9.5% |
| unit tests (`npm run test`) | 121, 111, 93 | **108.3** | 8.9% |
| lifecycle simulation + replay | 36, 28, 25 | 29.7 | 2.5% |
| production build | 28, 26, 22 | 25.3 | 2.1% |
| frontend performance audit | 25, 24, 22 | 23.7 | 2.0% |
| backup/restore verification | 22, 24, 23 | 23.0 | 1.9% |

For the newest run (`49981124005`), the full validate job was **1121s** and E2E alone was **549s = 49.0%**. Other notable same-run durations were runtime conformance 112s, seed 100s, unit tests 93s, lifecycle+replay 25s, backup/restore 23s, build 22s, frontend performance 22s, lint 19s, release-candidate audit 17s, performance smoke 16s, typecheck 13s, audit-chain verification 11s, npm ci 9s, migrations 9s, and migration repeatability 1s.

Evidence-scan runs are much shorter but frequent. Three sampled runs (`49992339795`, `49991986277`, `49991936200`) had end-to-end workflow durations of roughly **36s, 70s, and 61s**. Their dominant costs were checkout/setup/`npm ci` (roughly 11–26s per run) plus the evidence-artifact scan (3–5s); the scans themselves are mostly subsecond. At the observed lane-evidence push cadence, the aggregate cost is meaningful even though each run is small.

## 3. Runtime diagnosis

### 3.1 Dominant bottleneck: serial Playwright E2E

Playwright is about half of validate wall clock. The cause is explicit configuration (`workers: 1`) rather than a lack of test granularity: 59 runtime tests across 21 files are serialized through one browser-worker lane.

This does **not** mean `workers` can simply be raised. The tests share one seeded database and many exercise mutations, fixed seeded actors, financial state, document lifecycle state, or exact count assertions. Naive parallelism risks order dependence, cross-test interference, deadlocks, and flaky assertions. Any parallelization must preserve test isolation before it preserves speed. The follow-up static census in `e2e-parallel-safety-census.md` strengthens this conclusion: **zero current spec files are parallel-safe as written**, primarily because fixed-owner MFA arrangement mutates shared auth state before tests even reach their target pages.

### 3.2 Second-order serial chain: independent validation is serialized

After seeding, several expensive validation families are independent in principle but execute in one chain:

- runtime conformance uses isolated positive/negative scratch databases (`.github/workflows/ci.yml:142-149`);
- unit tests do not inherently depend on Playwright/browser execution;
- lint/typecheck/legal/phase validation do not depend on the production build;
- backup/restore, lifecycle simulation, performance smoke, and audit-chain verification have stronger database-state ordering requirements and should not be casually parallelized against mutating suites.

The current design optimizes simplicity and evidence continuity, not critical path. Splitting jobs can reduce wall clock but will usually **increase total runner-minutes** because checkout, npm install, database provisioning, migrations, and sometimes seeding are duplicated.

### 3.3 Double lifecycle simulation is intentional and not a major cost

The command at `.github/workflows/ci.yml:223-225` intentionally runs the lifecycle simulation twice back-to-back to prove idempotent replay. Combined mean cost is only ~29.7s (2.5% of validate). Do not remove the replay merely for runtime; the coverage value is high and the saving is small.

### 3.4 Migration repeatability is intentional and cheap

The second migration run at `.github/workflows/ci.yml:100-102` was ~1s in the newest green run because it is a no-op repeatability check. It is not a meaningful optimization target.

### 3.5 Browser installation duplication is cosmetic

Chromium installation is invoked once inside frontend performance (`.github/workflows/ci.yml:177-190`) and again before E2E (`.github/workflows/ci.yml:208-210`). In the sampled run the second install step completed in ~0s because the browser was already present. Consolidating it is cleanup, not a real runtime win.

### 3.6 Evidence-scan duplication is small per run but amplified by cadence

For docs-only pushes, evidence-scan is the intentional lightweight validation path because heavy `validate` may skip. For mixed product+docs pushes, the same scans run both in evidence-scan and in heavy validate. The duplicate cost is mostly setup/`npm ci`, not scan execution. Frequency matters more than individual runtime.

The heavy workflow deliberately uses per-SHA/push concurrency semantics (`.github/workflows/ci.yml:8-10`), and CTO doctrine currently protects per-SHA validation until the binding post-remediation green. Do not weaken heavy CI cancellation semantics as a latency optimization. Evidence-scan cancellation semantics are a separate question because it scans current tree state, but that still requires explicit CTO/security adjudication.

## 4. Design-only optimization proposals

### CI-1 — classify and split E2E before enabling parallelism (highest value)

**Goal:** attack the 48% serial-E2E bottleneck without creating flaky cross-test mutation interference.

**Design sequence:**

1. **Instrument first.** Add Playwright JSON output preserving per-test duration, file, worker, retries, and outcome. Run it in CI for several green runs before changing parallelism.
2. **Classify tests by state interaction:**
   - read-mostly/navigation/accessibility tests;
   - tests creating isolated records with unique keys;
   - tests mutating shared seeded financial/legal actors or asserting exact global counts;
   - tests requiring exclusive external/browser-session state.
3. **Create explicit Playwright projects/lists:**
   - `e2e-parallel-safe` with workers >1;
   - `e2e-shared-state` remaining `workers: 1`.
4. **Isolate parallel workers by tenant.** Prefer worker-scoped synthetic organizations/users over ad hoc record uniqueness. Because authorization/RLS is already organization-scoped, each worker can operate in a separate synthetic org while sharing one database service safely.
5. Only after isolation is proven, raise workers gradually (2, then 4) and compare p50/p95 wall clock plus flake rate.

**Do not do:** a blind `workers: 4` in `playwright.config.ts`. That is likely to convert runtime cost into correctness/flakiness cost.

**Expected upper bound:** ideal four-way parallelism of the measured 583s E2E step is ~146s plus serial residue, but the real outcome will be limited by shared-state tests, database CPU, server concurrency, and the slowest spec. Treat this as an upper bound, not an estimate.

### CI-2 — split independent validation into parallel jobs with an aggregation gate

**Goal:** hide static/unit/conformance work behind the critical path instead of executing everything serially.

Candidate job split:

1. `prepare-db`: roles, migrations, seed; emits database-evidence metadata but cannot directly share a service database across jobs.
2. `static-validation`: scans, lint, public export, typecheck, legal/phase validation.
3. `unit-validation`: unit and CUT suites, after exact database prerequisites are classified.
4. `runtime-conformance`: scratch-database conformance matrix.
5. `browser-validation`: build, frontend performance, E2E.
6. `stateful-lifecycle-validation`: backup/restore, lifecycle+replay, performance smoke, audit-chain, integration contracts.
7. `release-candidate-audit`: aggregation job requiring all upstream evidence.

This is a wall-clock optimization, not a runner-minute optimization. Duplicated setup can erase cost savings even while latency improves. Recommended posture:

- use the split for binding RC/heavy validation where latency matters most;
- keep cheaper default per-push validation if cost pressure dominates;
- first classify exact database dependencies of unit/CUT/static steps rather than assuming they are DB-independent.

A simple critical-path model shows why this matters: setup+migrations+seed (~120–150s) + build (~25s) + E2E (~550–630s) + post-E2E stateful/evidence steps (~60s) is already ~12–14 minutes. The observed 18.7–21.9 minute validate duration means several minutes of static/unit/conformance work could theoretically overlap, but only a measured job-split experiment can validate the model.

### CI-3 — shard browser validation only after test isolation exists

Two possible shard designs:

1. **GitHub Actions matrix shards:** each shard provisions its own Postgres service, migrates/seeds, builds or reuses a build artifact, and runs a subset of tests.
   - wall-clock benefit: high;
   - runner-minute cost: high because seed/setup duplicates;
   - operational complexity: moderate.
2. **Worker-level parallelism in one job:** one database service, multiple Playwright workers isolated by synthetic org.
   - wall-clock benefit: potentially high;
   - runner-minute cost: much lower;
   - correctness complexity: higher fixture design work.

The follow-up decision design in `e2e-parallel-execution-design.md` refines this ordering: use a measured two-shard database-per-shard pilot as the near-term correctness-preserving proof because it does not require rewriting singleton-tenant fixtures; use organization-scoped tenant lanes as the longer-term runner-minute-efficient architecture. Use larger matrix/worker counts only after measured isolation, cost, and flake gates pass.

### CI-4 — consolidate evidence-scan execution without weakening docs-only coverage

The scans must remain mandatory for docs/evidence changes. The duplication target is only cases where heavy validation already executes the same scan commands.

Design options:

1. merge evidence-scan into the main CI workflow as a lightweight job whose outputs are reused by both docs-only and heavy paths;
2. teach evidence-scan to skip when the same push will run heavy validation, reusing the same fail-closed classifier semantics as `scripts/ci-heavy-gate.py`;
3. keep the workflow but deduplicate `npm ci` cost through a scripted composite action/cache verification;
4. separately adjudicate whether `cancel-in-progress` can be true for evidence-scan. This must not be bundled with heavy-CI per-SHA cancellation doctrine.

Do not skip scans for machine-read carve-outs or weaken `scripts/ci-heavy-gate.py`’s fail-closed behavior (`scripts/ci-heavy-gate.py:4-16`, `:68-91`).

### CI-5 — reduce seed cost only after preserving fixture semantics

Seed is ~9.5% of validate wall clock. It is worth profiling, but not at the expense of fixture realism. The correct first step is database/query instrumentation inside seed generation: batch insert opportunities, redundant recalculation, and unnecessary synchronous waits. Any fixture shortcut for CI must produce the same invariant-relevant data distribution or be explicitly labeled reduced-scope validation.

### CI-6 — keep intentional correctness repetition

Do not optimize away:

- migration repeatability (`ci.yml:100-102`), currently ~1s;
- lifecycle idempotent replay (`ci.yml:223-225`), ~25–36s total and high correctness value;
- release-candidate audit/evidence capture (`ci.yml:249-274`), because it is the certification spine.

Small cleanup such as a single explicit Chromium install step is fine post-freeze but should not be represented as a material latency fix.

## 5. Recommended implementation order post-freeze

1. **Measure E2E per-test durations and state interactions.** No parallelism until this inventory exists.
2. **Implement tenant-isolated parallel-safe Playwright lane.** Start with read-only/accessibility/navigation specs; keep financial/legal mutation specs serial.
3. **Run a one-off matrix-shard experiment** to quantify wall-clock vs duplicated setup cost; do not make it default until cost reviewed.
4. **Prototype the validation-job split on a non-binding branch** and compare exact SHA wall clock, runner-minutes, flake rate, and artifact completeness.
5. **Consolidate evidence-scan duplication** only after CTO/security confirms the preservation invariant.
6. **Profile seed and lifecycle hot queries** using the index-gap measurement protocol in `index-gap-analysis.md`.

## 6. Bottom line

The heavy validate job is dominated by one explicitly serial Playwright lane: about half of a ~20-minute job. The next largest contributors are runtime-conformance scratch databases, seeding, and unit tests, each around 9–10%. Meaningful CI latency improvement therefore starts with E2E isolation/parallelism, not with removing intentional correctness checks. Job splitting can reduce wall clock further but increases duplicate setup and runner-minute cost, so it should be treated as an RC-latency design rather than an automatic per-push default.
