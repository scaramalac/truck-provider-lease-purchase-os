# Compliance Review — V5 Golden-Fixture Infrastructure and Currentness

**Lane:** Compliance / legal-canon steward  
**Prepared:** 2026-12-17T04:05Z  
**Currentness updated:** after fast-forwarding through the product/evidence dependency-boundary repair and subsequent Gate-C/lane-evidence increments  
**Integration head reviewed:** `29b0792397e0fca6358b0bea9079cf65dec1d89a`  
**Review type:** lightweight static/independent-oracle review only. No product implementation, no legal-source modification, no regeneration, no database mutation.  
**Confidentiality boundary:** the confidential V4/V5 oracle files remain host-local. This review records hashes, byte lengths, case IDs, pass/fail labels, and source-integrity facts only; it does not copy oracle values or confidential planning text.

## 1. Coordinator-canon scan result

Current CTO canon still assigns Compliance exactly the two existing tracks: remediation specification plus Illinois legal revision analysis, with no regeneration until product-engineer's canon-compliance repair lands (`lane-evidence/cto/v5-execution-commencement-2026-12-16.md`). No newer CTO file in the reviewed canon assigns Compliance a different mission.

Relevant newer doctrine:

- Heavy validation belongs on cloud sessions; lane-host lanes produce analysis, code, and lightweight probes only (`lane-evidence/cto/heavy-validation-placement-ruling-2026-12-17.md`).
- Host-saturation timeouts are inconclusive, neither product failures nor passes.
- Main remains product-only at convergence; lane evidence remains integration-branch working canon.
- Confidential V5 host-local documents must not be committed in tree or history.

No controlled contract-generation implementation delta was found in the integration delta reviewed here. Gate-C scanner hardening and other upstream lane increments do not close the C-1/C-2/C-2A/H-0 contract-generation specification because the specified legal/contract-generation control scope remains unchanged.

## 2. Currentness of the completed Compliance deliverables

### 2.1 Contract-generation remediation specification remains current

The remediation specification source state was `6d23280f225b8438ed6e386be75b93fcd85ecf16`. A file-scoped diff from that state through reviewed head `29b0792397e0fca6358b0bea9079cf65dec1d89a` for the specified contract-generation scope was empty:

- `lib/contracts`
- `lib/actions/legal-workflow.ts`
- `app/(authenticated)/lease-agreements`
- `legal-package`
- `lib/legal-workflow`
- `lib/finance/equipment-group.ts`
- `lib/actions/lifecycle.ts`

Therefore the published C-1/C-2/C-2A/H-0 remediation specification remains current at this integration head. Product-engineer implementation is still the missing prerequisite. Mechanical diff output is preserved in `compliance-currentness-diff-2026-12-17.txt`.

### 2.2 Illinois/V5 legal analysis remains current

A controlled legal-scope diff for `legal-package`, `scripts/generate-legal-package-documents.ts`, `scripts/validate-legal-package.ts`, `lib/legal-package.ts`, and `tests/unit/legal-parity.test.ts` remains empty since the Illinois/V5 evidence baseline; the exact command/output is also in `compliance-currentness-diff-2026-12-17.txt`. The Illinois working analysis, 41-slug matrix, proposal-only redlines, and V5 counsel-draft addenda therefore remain current.

The regeneration prohibition remains active.

## 3. Why this review was performed

QA landed V5 golden-fixture infrastructure in `tests/helpers/v5-golden-fixtures.ts`, `scripts/validate-v5-reference-fixtures.ts`, and `tests/unit/v5-golden-fixture-harness.test.ts`. Because these fixtures will become acceptance inputs for V5 financial/outcome behavior, Compliance independently reviewed their canon fit, confidentiality posture, arithmetic consistency, and coverage boundary. This is verification/review only; it does not duplicate QA's implementation ownership.

## 4. Independent mechanical evidence

### 4.1 Official source validation reproduced

Command:

```sh
V5_REFERENCE_FIXTURES_PATH='C:/Users/scara/v5-docs/v5/08_Reference_Test_Fixtures.json' \
V4_GOLDEN_FIXTURE_SPEC_PATH='C:/Users/scara/v5-docs/v4/07_Golden_Fixtures.md' \
npm run validate:v5-reference-fixtures
```

Observed exit: `0` (`v5-reference-fixture-official-validation-exit.txt`). Output confirms:

- reference fixture SHA-256 `706187379dda34ea5db1a153099185916551b2888a07a8ab0a4eb208b5dfec8c`, 3,024 bytes, 12/12 `V5-F01`..`V5-F12` cases;
- golden doctrine SHA-256 `535b9802c959615096d07c0fc628f7bfb6c3808b72bd357c7e7927a9afa4e1d3`, 3,451 bytes, 12/12 ordered `V4-G01`..`V4-G12` items;
- synthetic-only guard true for both.

### 4.2 Independent arithmetic/canonical-relationship probe

Compliance wrote and executed `probe-v5-golden-fixture-canon.py`. It dynamically parses the host-local oracle descriptions/expectations and outputs only pass/fail labels, hashes, byte lengths, and case IDs.

Observed exit: `0` (`v5-golden-fixture-canon-probe-exit.txt`). Result: **36/36 checks passed, 0 failed** (`v5-golden-fixture-canon-probe.txt`). The probe independently corroborated, without copying oracle values:

- exact case coverage and synthetic status;
- ordered recipe-count accumulation and separate marketplace counting;
- monthly/annual pricing arithmetic;
- core/add-on annualized and blended arithmetic;
- marketplace share-before-adjustments arithmetic;
- exactly-one verified business effect billing treatment;
- gross/net/annualized economic-benefit relationships and separate capacity labeling;
- duplicate-discovery deduplication and incremental-cost treatment;
- receivable collection versus new revenue separation;
- W-2 gross wage, employer-burden, loaded-cost, and modeled-profit relationships;
- unknown external result blocking blind retry/billing;
- managed-OO owner gross, carrier retention, service-cost, and actual-rental-margin relationships;
- changed/revoked approval blocking execution and billing;
- twelve-item golden doctrine coverage and key doctrinal controls for LP preservation, W-2 deduction separation, unresolved observed-1099 classification, no backdated edits, employee-pay protection, and epistemic labeling.

### 4.3 Pure harness test attempt is inconclusive on this host

Compliance attempted the focused pure harness test:

```sh
npx vitest run tests/unit/v5-golden-fixture-harness.test.ts
```

The process did not complete within a lightweight-probe window on the saturated lane host and was terminated. This is **inconclusive**, not a failure and not a pass, consistent with the CTO heavy-validation placement ruling. QA's earlier 15/15 focused-test evidence and Gino's independently filed G1 harness verification PASS are treated as cross-lane corroboration, not independently reproduced execution here. Gino's PASS is source-verification evidence for anti-vacuity properties and does not itself execute domain handlers. No database-backed or heavy validation was attempted.

## 5. Positive controls verified in the landed infrastructure

1. **Exact oracle population coverage.** The loader pins exact `V5-F01`..`V5-F12` coverage and rejects missing, duplicate, or extra cases (`tests/helpers/v5-golden-fixtures.ts:140-163`).
2. **Synthetic-only source guard.** Non-synthetic fixture documents are rejected (`tests/helpers/v5-golden-fixtures.ts:149-162`; harness negative coverage at `tests/unit/v5-golden-fixture-harness.test.ts:156`).
3. **Confidentiality-conscious source handling.** Validation reports hashes, sizes, synthetic flags, counts, and IDs rather than oracle values (`scripts/validate-v5-reference-fixtures.ts:19-32`).
4. **Exact comparison.** Golden execution uses deep strict equality without numeric tolerance (`tests/helpers/v5-golden-fixtures.ts:307-339`).
5. **Fail-closed coverage.** Missing handlers and handler errors count as failed/unexecuted coverage rather than skipped passes (`tests/helpers/v5-golden-fixtures.ts:315-335`; harness control at `tests/unit/v5-golden-fixture-harness.test.ts:126`).
6. **Integer-cent primitives exist.** The helper exposes safe-integer exact-cent comparison and rejects fractional/unsafe values (`tests/helpers/v5-golden-fixtures.ts:293-304`; harness control at `tests/unit/v5-golden-fixture-harness.test.ts:185`).
7. **Doctrine-source parsing is ordered and coverage-checked.** The V4 markdown parser requires exactly twelve ordered items (`tests/helpers/v5-golden-fixtures.ts:222-283`).

QA's implementation claim is therefore accurate as a **loader/harness/infrastructure** claim.

## 6. Compliance findings and residuals

### GFI-R1 — Oracle identity is reported but not yet enforcement-pinned

The validator records SHA-256 identities, and QA evidence records the current approved digests. The loader itself, however, accepts whichever file is supplied by environment or repository-candidate path; it does not compare the digest against an approved fingerprint/version registry. This is not a present failure because the current digests match QA's recorded evidence and the source files are host-local. It becomes a validation-integrity risk when the harness is used as binding acceptance evidence: a changed local oracle could silently redefine expected truth.

Required closure before binding acceptance use:

- an approved non-confidential oracle manifest records document ID/version, SHA-256, byte length, approval owner, approval date, and supersession lineage;
- validation fails closed on digest/version mismatch;
- oracle updates are explicit versioned changes, not silent host-file edits;
- repository-candidate sanitized fixtures, if ever introduced, carry the same approval identity.

### GFI-R2 — Exact comparison exists, but money-unit semantics are not yet mandatory

The generic runner compares exact values, and an integer-cent helper exists. Nothing yet requires domain adapters to use integer cents, unit-tagged decimals, or another exact money representation. Several oracle scenarios are financial; float/dollar-unit comparison would be insufficient for canon-grade money evidence even if deep strict equality passes for a particular fixture.

Required closure before domain-handler acceptance:

- every money field carries explicit unit semantics;
- canonical money comparisons use integer cents or exact decimal/rational arithmetic;
- fractional/unitless money outputs fail closed;
- adapters cannot satisfy money expectations merely by returning JavaScript floating-point approximations.

This is a pre-implementation hardening requirement, not a defect in the currently handlerless infrastructure.

### GFI-R3 — These fixtures do not close the contract-generation canon track

The V5/V4 golden fixtures are financial/outcome/reference scenarios. They do not generate or inspect legal contract artifacts and do not cover the Compliance remediation fixtures F-ACC, F-WALK, or F-RP. They do not test:

- consent-bound document applicability;
- accelerated-ownership versus walk-away mutual exclusion;
- exact acquisition-cost plus exact 25% markup rendering;
- zero finance-charge/residual/purchase-option consistency;
- fixed two-week startup deferral;
- unresolved-material-blank signing gates;
- exactly-one financing-election artifacts;
- transaction-scoped TP-LP-048 matrix hashes;
- Illinois 41-slug redline applicability.

Accordingly, even a future 12/12 domain-handler pass must not be represented as closing C-1, C-2, C-2A, or H-0. Those remain governed by `contract-generation-remediation-spec-2026-12-16.md` and the Compliance probe IDs defined there.

### GFI-R4 — V4 doctrine parsing is syntactic, not domain proof

The parser verifies exactly twelve ordered doctrine items, but it does not execute the doctrine. Most doctrine items require independent domain oracles: legacy LP regression preservation, managed-OO/W-2 separation, incomplete payroll handling, classification routing, entity consolidation scope, revenue truth, deadhead causality, missing-cost completeness, effective-dated versions, escrow/reserve restrictions, and metric-service consistency. Text parsing is useful source integrity, not evidence those behaviors are correct.

Required closure: each doctrine item needs an explicit domain adapter or an explicitly reasoned non-executable/legal-review disposition. Undischarged doctrine items must remain open, not skipped.

### GFI-R5 — Repository-candidate fallback needs provenance discipline if ever used

At the updated reviewed head, the product/evidence dependency-boundary repair removed the former `lane-evidence` fixture candidates. The loader now supports only product-owned `tests/fixtures` candidates (`tests/helpers/v5-golden-fixtures.ts:22-27`) plus explicit environment-supplied host-local paths. That removal is a positive hardening control because product tests must not depend on lane evidence.

Residual provenance discipline remains: if sanitized repository fixture/specification files are ever introduced, they must be intentionally sanitized, reviewed, versioned, and hash-pinned. Because the authoritative planning documents are confidential and host-local, an unreviewed repository copy would create both confidentiality and oracle-provenance risk.

No such confidential copy was found in the reviewed repository state. Keep it that way unless counsel/CTO explicitly approve a sanitized public fixture set.

### GFI-R6 — QA confidentiality posture is good and should be preserved

QA did not copy the confidential fixture JSON or golden-spec markdown into the repository. Compliance's independent probe follows the same rule. Future lane evidence should continue recording only hashes, sizes, synthetic flags, case IDs, pass/fail labels, and non-sensitive schema/control facts unless CTO expressly approves an excerpt.

## 7. Required acceptance additions before binding use

| Probe/control | Required pass condition |
|---|---|
| `FIXTURE-ORACLE-PIN` | Approved oracle manifest/version exists; loader or validation fails closed on hash/version mismatch; supersession is explicit. |
| `FIXTURE-MONEY-UNITS` | Every money expectation/result has exact unit semantics and exact integer-cent/decimal comparison; no float-unitless money passes. |
| `FIXTURE-DOMAIN-HANDLER-COVERAGE` | Every `V5-F01`..`V5-F12` case has a registered domain adapter; missing/error outcomes fail coverage. |
| `V4-DOCTRINE-DOMAIN-ORACLES` | Every `V4-G01`..`V4-G12` doctrine item is either executed by a domain oracle or explicitly dispositioned as non-executable with legal/canon reasoning. |
| `CONTRACT-CANON-SEPARATION` | Reports distinctly label finance/outcome golden-fixture results versus C-1/C-2/C-2A/H-0 contract-generation probes; neither substitutes for the other. |
| `CONFIDENTIAL-ORACLE-BOUNDARY` | Repository/evidence scan finds no confidential oracle values, pricing table, recipe catalog contents, or host-local planning document copies. |

## 8. Compliance conclusion

The landed QA infrastructure is a sound, confidentiality-conscious, fail-closed fixture harness for its stated purpose. The current host-local oracle identity matches QA's recorded hashes, and Compliance's independent arithmetic probe passes 36/36 checks. This is positive evidence for fixture-source integrity and arithmetic consistency.

It is **not** yet binding domain correctness evidence because domain handlers are intentionally absent; it is **not** contract-generation canon evidence; and oracle-pinning/money-unit hardening is required before the harness can serve as binding V5 acceptance evidence. No new product implementation action is taken by Compliance. Product-engineer remains owner of C-1/C-2/C-2A/H-0 repair; QA/domain implementers own golden-fixture adapters; Compliance will verify when those land.
