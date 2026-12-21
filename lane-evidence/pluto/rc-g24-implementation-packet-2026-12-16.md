# Pluto implementation packet — RC-G24 machine rollup/validator

**Author:** pluto | **Date:** 2026-12-16 | **Base:** `7236bca`
**Purpose:** minimum assignment packet for CTO routing to Arsen/Product without re-reading the full blueprint. This is not implementation and does not replace the blueprint's exact schema.
**Scope control:** read-only coordination aid. No code edits, no driver execution, no database access, no Atlas re-review.

## Assignment boundary

**Implementation owner:** Arsen for validator/assembler core. Product Engineer may own fixture/provisioning adapters only if CTO wants parallel implementation.

**Independent verifiers:** Pluto/Viktor/Angel/Release Tester must not implement the code they later verify.

**Atlas boundary:** Atlas owns harness-v2 driver conformance and output generation only. Atlas does not own the rollup validator. The rollup consumes Atlas machine outputs but must fail closed when those outputs are absent or nonconforming; it must not scrape markdown or infer missing facts.

## File ownership boundaries

| Path | Owner | Boundary |
|---|---|---|
| `lib/rc-g24-uat-rollup.ts` | Arsen | pure schema/types plus pure validation helpers; no shell, network, database, or server mutation |
| `scripts/assemble-rc-g24-uat-rollup.ts` | Arsen | reads freeze-package inputs, recomputes artifact hashes, emits `rollup.json`; no UAT execution |
| `scripts/validate-rc-g24-uat-rollup.ts` | Arsen | fail-closed validator CLI and machine verdict artifact |
| `tests/unit/rc-g24-uat-rollup.test.ts` | Arsen | positive/negative non-vacuity suite |
| `tests/fixtures/rc-g24/**` | Arsen | minimal synthetic machine fixtures; no real secrets or production-shaped identity data |
| `scripts/provision-rc-uat-db.ts` or equivalent | Product only if assigned | optional provisioning adapter; must not weaken validator requirements |
| `lane-evidence/atlas/uat-execution/harness/**` | Atlas | driver/emitter/provenance outputs only; Arsen must not edit as part of validator implementation |
| application/runtime/migration code | out of scope | any product defect discovered stops the lane and routes back to CTO |

## Milestone decomposition

### M0 — test-first contract skeleton

Before implementation logic, commit the fixture layout and test names for the 22 blueprint non-vacuity controls. The initial positive fixture should be minimal but structurally complete. Acceptance: tests exist and fail for missing implementation; no vacuous snapshot-only assertions.

### M1 — schema, artifact refs, inventory, and verdict spine

Implement `schema: 'rc-g24-uat-rollup/v1'`, artifact references, exactly 52 unique script records (`UAT-G00..G14`, `EG-01..EG-37`), enum/disposition validation, timestamp ordering, UUID/hex validation, artifact existence/hash/byte-length recomputation, exit codes, and `pass`/`conditional_disposition`/`fail` semantics.

Pre-freeze acceptance controls:
- positive fixture passes;
- missing EG-37 fails with exact missing-ID detail;
- duplicate EG-01 plus omitted EG-02 fails despite count 52;
- extra record fails;
- malformed input exits `2`, fail exits `1`, conditional exits `3`, pass exits `0`.

### M2 — freeze, database, harness, server, and subject binding

Implement exact-commit equality, clean/non-shallow full checkout proof, disposable database name/lifecycle validation, canonical migration-manifest equality, seed count validation, synthetic canaries, harness file/canon hash binding, production-shaped server/loopback readiness, request-server controlled-credential absence, dynamic subject/object IDs, and retired Atlas UUID denial.

Pre-freeze acceptance controls:
- one hex character changed in any script commit fails;
- `lease_purchase_os_atlas` fails even in an otherwise perfect fixture;
- latest-only migration evidence fails;
- zero contractors or missing seed count fails;
- missing driver/canon hash or v1 scan failure fails;
- reused retired Atlas UUID fails;
- controlled request credential presence fails.

### M3 — assertions, negatives, waivers, G12, and boundary scans

Implement machine-evaluated assertions, non-vacuous observed values, complete negative matrix, exact G12 Cartesian matrix, purpose-token exactly-one-row audit correlation, byte/hash/length equality, unauthenticated probe, controlled rate-limit negative probe, G14 rollback/no-persistence proof, waiver validation, synthetic-only wording, secret/host/production-claim scan linkage.

Pre-freeze acceptance controls:
- one missing G12 report/format combination fails;
- correct bytes/hash without purpose token fails;
- latest-row-only correlation or absent exactly-one-row proof fails;
- hash or byte-length mismatch fails;
- unauthenticated HTTP 200 or created evidence row fails;
- omitted controlled negative probe fails;
- failed G14 probe or missing rollback proof fails;
- waiver missing authority/expiry or applied to G12/G14 fails;
- production-approval language or secret scan failure fails.

### M4 — CI-gate v2.1 linkage and branch doctrine

Implement hash-bound CI-gate artifact linkage, same-commit validation, lawful mechanism, complete/terminal chain evidence, harness provenance, qualifying exact-head run/attempt validation, and preferably pure-evaluator recalculation.

Required BRANCH-AUTH-2 rule: the rollup validator must compare the CI-gate artifact's declared branch against the canonical integration branch supplied by freeze doctrine/configuration, not merely check internal self-consistency. A valid artifact for the wrong branch fails.

Required BRANCH-SCOPE-1 documentation: the current evaluator treats any same-SHA foreign/null row as artifact-poisoning before event filtering. The rollup must preserve and surface that strict semantics exactly; it must not reinterpret or relax them locally. If CTO later adopts partitioned authoritative/foreign-row semantics, that requires an explicit evaluator/schema revision and revalidation.

Acceptance controls:
- valid-but-wrong-commit CI artifact fails;
- valid-looking artifact for the wrong integration branch fails;
- copied pass verdict whose embedded evidence re-evaluates to fail fails;
- missing chain termination/provenance fails;
- missing exact-head branch provenance fails.

### M5 — Atlas output adapter and assembler integration

Implement the assembler that consumes the completed Atlas v2 output package. It must:

1. read only machine JSON plus hash-addressed artifacts;
2. recompute hashes/byte lengths from bytes on disk;
3. ingest harness provenance, serving environment, dynamic subjects/chains, per-script records, G12 combinations, negative probes, and scan reports by explicit field names;
4. reject scratch paths, markdown-only evidence, stale constants, absent artifact files, overwritten mode outputs, and missing object cross-references;
5. never execute drivers or remediate missing evidence by inference; and
6. emit `rollup.json` plus a manifest of every included artifact.

This milestone integrates with Atlas only after Atlas makes an explicit completion claim. Until then, use synthetic fixtures that mimic the required contract rather than reviewing or relying on intermediate Atlas phase commits.

### M6 — freeze rehearsal handoff

After validator green and Atlas completion acceptance, Release Tester/CTO may execute the freeze sequence in the full blueprint. This packet does not authorize that execution. Required handoff evidence: positive validation artifact, negative test matrix result, assembler provenance, scanner outputs, and exact input/output package hashes.

## Pre-freeze minimum versus deferrable hardening

### Pre-freeze minimum — cannot be waived silently

- exact 52-record inventory and machine verdict rollup;
- exact freeze commit binding across every evidence domain;
- fresh disposable DB identity plus full migration manifest equality and seed counts;
- harness/driver/canon/emitter self-provenance;
- production-shaped loopback server and controlled credential absence;
- dynamic subjects/chains, no retired hardcoded Atlas IDs;
- machine-evaluated assertions and required negatives;
- all 12 G12 combinations with exact bytes/hash/length/purpose-token correlation;
- G14 negative mutation/rollback evidence;
- secret/host/production-claim scan linkage;
- lawful waiver objects and forbidden-class rejection;
- same-commit CI-gate artifact linkage with branch comparison under BRANCH-AUTH-2;
- exit-code truthful validator and positive plus negative non-vacuity fixtures;
- artifact existence/hash recomputation and no missing references.

### Deferrable hardening — after pre-freeze minimum if CTO explicitly accepts risk

- automated provisioning convenience beyond a minimal transcript-producing adapter;
- artifact compression/storage optimization beyond existing size policy compliance;
- broader adversarial Unicode/path traversal/magic-byte corpus beyond the initial required fixture set;
- performance optimization for very large evidence packages;
- human-readable HTML rendering of the rollup;
- integrated release-artifact-manifest linkage if CTO stages RC-G24 before total RC signoff, provided it is completed before final integrated signoff;
- UX refinements to diagnostics that do not weaken exact failure detail.

## CTO acceptance gate for Arsen/Product

Do not accept implementation on green tests alone. Require:

1. patch-level confirmation that no Atlas harness files, application files, migrations, or production/shared-state configuration were edited;
2. focused validator suite green with positive and negative controls;
3. a mutation test showing one deliberate fixture corruption flips pass to fail;
4. scanner scan proving no secrets/host paths/credential literals in fixtures or implementation;
5. Viktor adversarial fixture review;
6. Angel independent artifact/hash audit;
7. Pluto static fidelity review against this packet and the original blueprint;
8. explicit CTO disposition of any deviation from the original schema or waiver rules.

## Bottom line

The critical path is not more UAT prose. It is a test-first machine validator plus assembler that binds exact freeze commit, fresh DB, harness provenance, Atlas machine outputs, G12 byte/hash/purpose evidence, negatives, waivers, and same-branch CI-gate evidence into one fail-closed artifact. Branch doctrine is part of correctness: wrong branch fails, and strict foreign-row poisoning is documented rather than silently reinterpreted.
