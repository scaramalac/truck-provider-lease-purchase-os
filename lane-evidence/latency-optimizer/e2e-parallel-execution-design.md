# Latency Optimizer — E2E parallel execution decision design

**Date:** 2026-12-17  
**Lane:** Latency Optimizer / `precious-durian`  
**Analysis tip:** integration `e04e3394` at writing; branch remains fast-moving  
**Freeze posture:** design-only lane evidence. The 09:00Z CTO hard freeze prohibits landings to `app/`, `lib/`, `db/`, `tests/`, `scripts/`, and docs/evidence product surfaces, validation infrastructure included; lane-evidence remains unrestricted (`lane-evidence/cto/hard-freeze-treadmill-ruling-2026-12-17.md:5`). Nothing here is a request to land during the freeze.

## 1. Decision being framed

`ci-runtime-analysis.md` measured Playwright E2E at mean **583.3s**, **48.1%** of validate wall clock, with exact census **59 runtime tests / 21 spec files** (`ci-runtime-analysis.md:31-46`). `e2e-parallel-safety-census.md` then found **zero spec files parallel-safe as written**. The remaining latency question is therefore not "what worker count?" but:

> Which isolation architecture gives the largest wall-clock reduction per unit of correctness risk and runner-minute cost?

This note compares the candidate isolation architectures and defines the measurement gate that must precede any implementation batch.

## 2. Binding constraints and architectural facts

1. **No implementation during hard freeze.** Product/test/script/workflow changes are queued for post-freeze batch adjudication, not landed (`lane-evidence/cto/hard-freeze-treadmill-ruling-2026-12-17.md:5`).
2. **Synthetic identities must move toward `@example.invalid`.** The CTO explicitly disallows production-shaped synthetic addresses and requires the owner sweep to `@example.invalid` (`lane-evidence/cto/binding-rc-blocker-adjudication-2026-12-17.md:7`). Any future parallel fixture must create lane-unique `@example.invalid` principals, not clone `info@truckprovider.com`.
3. **The product is already organization-grained.** `organizations`, `organization_memberships`, and org-scoped `user_roles` are foundational schema (`db/migrations/0001_foundation.sql:44-122`). Sessions carry `selected_organization_id` (`db/migrations/0028_explicit_organization_selection.sql:1-6`; `lib/auth/session.ts:13-18`), permissions are checked at organization grain (`db/migrations/0225_auth_control_plane_foundation.sql:295-311`), and login chooses the first active membership as the default organization (`db/migrations/0225_auth_control_plane_foundation.sql:519-527`). A lane user with exactly one membership therefore lands in exactly one lane organization without extra UI selection.
4. **User email identity is global, not org-scoped.** `users.email` is globally unique (`db/migrations/0001_foundation.sql:68-79`). Tenant isolation does not permit reusing the same email in different orgs; every lane actor still needs a unique email.
5. **Current E2E arrangement assumes a singleton tenant.** Thirteen direct `select id from organizations order by created_at limit 1` arrangement sites occur in six specs: `auth-shell.spec.ts:193,310`, `contractor-portal.spec.ts:32,119`, `legal-signing.spec.ts:57,143,254,303`, `mfa-setup.spec.ts:21`, `settlement-escrow.spec.ts:56,72,116`, and `uat.spec.ts:77`. Even specs without that exact query depend on the singleton seeded estate.
6. **The seed estate is large and domain-rich.** `scripts/seed.ts` is a 1,088-line fixture constructor. It creates the singleton org and fixed owner at `scripts/seed.ts:77-114`, baseline management/contractor users at `scripts/seed.ts:116-145`, and then deep equipment, contract, purchase, legal, ancillary, performance, settlement, and lifecycle state. Treating "just clone the seed per worker" as free is not credible.
7. **Authentication itself is shared-state today.** The replay-control update consumes monotonically increasing TOTP steps and fails if a step cannot be consumed (`db/migrations/0225_auth_control_plane_foundation.sql:503-511`), while most fixed-owner tests reset `last_otp_step`; the census is the authoritative file-level inventory.
8. **Scratch database derivation already exists as validation prior art.** Runtime conformance rewrites all lane URLs to a scratch database (`scripts/run-runtime-conformance-scratch.ts:20-53`), runs migration+seed with isolated generated owner/contractor passwords (`scripts/run-runtime-conformance-scratch.ts:85-110`), and clones a seeded database with `create database ... template ...` (`scripts/run-runtime-conformance-scratch.ts:231-234`). That pattern is relevant prior art, not a ready-made E2E shard runner.

## 3. Option analysis

### Option A — blind in-process parallelism: rejected

Raising `workers` in `playwright.config.ts` without isolation is rejected. It would run files concurrently against the same fixed users, the same singleton organization, and the same mutable financial/legal rows. The census shows this is a deterministic correctness race, especially TOTP replay-state mutation, not merely a flake-risk increase.

### Option B — organization-per-worker tenant lanes in one database

**Shape:** each Playwright worker (or test, for high-risk identity tests) receives a lane key such as `w0`, `w1`; a fixture factory creates:

- one synthetic organization per lane;
- lane-unique actors such as `e2e-<run>-<lane>-owner@example.invalid`, `...-controller@example.invalid`, and `...-contractor@example.invalid`;
- exactly one active organization membership per actor, so login defaulting selects the lane org;
- per-actor generated TOTP secrets, with no cross-lane reset or reuse;
- lane-owned contractors, contracts, equipment, settlement/legal/performance fixture rows selected by stable ids or source references rather than first/latest rows.

**Why it is architecturally attractive:** it uses the product's existing organization boundary, keeps one CI job/database service, avoids duplicating checkout/npm/build, and eventually permits ordinary Playwright workers with low incremental runner-minute cost.

**Why it is not the cheapest first repair:** the singleton-tenant assumption is pervasive, and the seeded estate is deep. A full tenant clone means either duplicating the 1,088-line seed per lane or extracting a maintainable tenant-fixture factory. Both are large validation-fixture changes requiring independent review. A partial clone risks silent semantic drift from the real seed. Shared non-org reference data such as roles/permissions can remain global (`db/migrations/0001_foundation.sql:91-108`), but org-scoped configuration, legal entities, contract packages, ledgers, workflows, and performance data cannot be assumed away.

**Best long-term use:** domain-specific minimal tenant profiles rather than one monolithic seed clone:

- `auth` — lane org + owner/management users only;
- `read` — stable baseline contractor/contract/equipment/settlement/legal rows;
- `settlement` — minimal accounting periods, ledger accounts, freight/settlement/escrow graph;
- `legal` — minimal manifest/workflow/signing graph;
- `contractorPortal` — contractor user + scoped posted settlement/documents;
- `performance` — policy/metric/observation graph.

That is a substantial fixture-engineering program, not a quick config change.

### Option C — database-per-shard execution

**Shape:** partition spec files across two or more shards. Each shard gets a physically separate database and application-server lane; `workers` remains `1` inside a shard. Because concurrently executing files never share users, organizations, ledgers, legal workflows, or TOTP state, the current intra-database shared-state races cannot occur across shards.

Two implementation variants exist:

1. **Matrix-job shards:** each CI matrix job provisions its own Postgres service, migrates/seeds, builds or downloads a build artifact, starts a server, and runs one shard. This is operationally simple and strongly isolated, but duplicates checkout/setup/npm/migrations/seed/build per shard.
2. **Single-job multi-database shards:** one checkout/npm/build; migrate+seed one template database; clone one database per shard; start shard-specific Next servers on distinct ports with shard-specific lane URLs; run one serial Playwright shard process per server. This is more orchestration complexity but follows the existing scratch-URL and template-clone prior art (`scripts/run-runtime-conformance-scratch.ts:20-53`, `:231-234`) and avoids most checkout/npm/build duplication.

**Important caveat:** database-per-shard removes *concurrent* interference; it does not prove files are independently arranged. If a spec accidentally depends on side effects left by a different spec in today's serial order, sharding will expose that latent defect. That is a correctness benefit, but the pilot must classify such failures as test-isolation defects rather than product regressions unless proven otherwise.

### Option D — entity-lane isolation inside the singleton organization

**Shape:** keep one organization, but create lane-specific contractors/contracts/equipment/users and scope assertions to those stable rows.

This is cheaper than organization-per-worker and may be useful for settlement/legal workflow tests, but it is not sufficient as the primary design: management users still see all rows in the org, list ordering and exact-count assertions remain coupled, audit/global control-plane tables remain shared, and singleton organization assumptions stay in place. Treat this as a fallback for specific mutating workflows, not the target architecture.

## 4. Cost model and decision tradeoff

Using the measured serial E2E step `T = 583s` and ideal duration-balanced `n` shards, test execution critical path has upper bound `T/n` before server/database contention and serial residue:

| shards | ideal test execution | ideal test-time saving |
|---:|---:|---:|
| 2 | ~292s | ~291s |
| 4 | ~146s | ~437s |

Those are upper bounds, not forecasts. The cost side depends on implementation:

- **Matrix shards** duplicate provisioning. Relevant measured serial components include seed mean 115.3s, build mean 25.3s, migrations about 9s in the newest run, plus checkout/Node/npm setup (`ci-runtime-analysis.md:37-46`). With four shards this can consume much of the wall-clock saving in extra runner-minutes.
- **Single-job template clones** pay migration+seed once, then pay database-copy and extra server/process memory/CPU per shard. They preserve more of the wall-clock win but require careful process/env lifecycle design and cleanup proof.
- **Tenant lanes** pay fixture-arrangement time inside tests but do not duplicate checkout/build/database provisioning. They are likely the best steady-state runner-minute design if the fixture factory can be kept small and honest.

## 5. Required measurement gate before any implementation

No sharding or tenant implementation should be approved until duration evidence exists. Required design for the post-freeze batch:

1. **Per-test JSONL reporter.** Emit one event per test result with exact spec file, title, project, worker index, retry, status, start/end timestamp, duration, and error digest. This should supplement, not replace, existing failure traces/screenshots; current diagnostics upload only on failure (`.github/workflows/ci.yml:214-221`).
2. **Always-uploaded measurement artifact.** Upload the JSONL as a non-sensitive CI artifact on success and failure. Do not include passwords, TOTP secrets, cookies, database URLs, or session tokens.
3. **At least five green serial runs** at the same or adjacent SHAs before any parallel trial. Compute per-file p50/p95 duration, sum of test time, sign-in/arrangement share where inferable, and variance.
4. **Machine-checked census coverage.** The artifact must account for exactly 59 runtime tests/21 files at current census, or explicitly record the new count if tests change. No shard plan may drop or duplicate tests silently.
5. **Isolation-failure taxonomy.** Classify failures as `auth-collision`, `tenant-collision`, `fixture-underarranged`, `ordering-dependency`, `server-resource`, `database-resource`, or `product-regression`. Do not call a run green by retrying collisions away; retries remain zero.

## 6. Recommended sequence after the freeze/batch gate opens

### Step 1 — measurement-only batch item

Implement the JSONL reporter and artifact upload first, with independent review. This is low behavioral risk and creates the missing objective input.

### Step 2 — run a two-shard database-per-shard pilot off-branch

Start with **two shards**, not four. Partition files by measured p95 duration descending into two balanced groups. Keep `workers: 1` inside each shard.

Use matrix jobs if operational simplicity and evidence isolation are the dominant concern; use single-job template clones if runner-minute cost dominates. Do not choose that variant in the abstract: measure setup cost and runner-minute delta in the pilot.

Pass criteria:

- all 59 tests exactly once across shards;
- zero unresolved auth/tenant collisions;
- no hidden ordering-dependency failures left unclassified;
- p50 shard critical path materially lower than serial E2E;
- runner-minute delta and wall-clock delta both reported; no "green but more expensive" ambiguity;
- three consecutive clean pilot runs at the same SHA or a stated range with no test changes.

### Step 3 — invest in tenant lanes only after the pilot identifies durable hot files

If the pilot shows sharding is bounded by setup duplication or a few long mutating files, implement the minimal tenant fixture profiles in this order:

1. `auth` actor isolation for every spec — prerequisite for all in-process parallelism;
2. `read` profile for the census **R** files;
3. `settlement`/`legal` profiles for the long mutating hot files;
4. contractor portal and performance profiles only where measured duration justifies them.

Every fixture actor must be `@example.invalid`, per the CTO rule. Do not encode or preserve the production-shaped owner address in new isolation helpers.

### Step 4 — scale cautiously

Only after isolated lanes pass do workers increase from 1 → 2 → 4 or shards increase from 2 → 4. Each step must compare wall clock, runner-minutes, flake/collision rate, and database/server resource use. Scaling is reversible; correctness controls are not.

## 7. Bottom line

The best near-term correctness-preserving design is **measured, duration-balanced database-per-shard execution**, because it parallelizes files without first rewriting the suite's singleton-tenant fixture assumptions. The best long-term cost-efficient design is **organization-scoped tenant lanes with lane-unique `@example.invalid` actors**, because it enables ordinary in-process parallelism without duplicating CI provisioning. The incorrect optimization is a blind worker increase. The immediate implementable evidence need is per-test duration measurement, which is currently absent.
