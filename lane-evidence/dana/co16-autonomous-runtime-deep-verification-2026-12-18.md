# Dana CO16 autonomous runtime & scoped adapters deep verification — 2026-12-18

**Lane:** Dana  
**Repository/branch:** `scaramalac/truck-provider-lease-purchase-os`, `devin/phase11-ancillary-election-consent`  
**Verification host:** Windows development host, `C:\Users\scara\lane-work\dana`  
**CO16 source:** confidential coordinator-owned change-order document; not republished verbatim here  
**Canonical verdict:** **FAIL — canon acceptance evidence absent / implementation incomplete**  
**Evidence posture:** development/fast-follow evidence only; **non-certifying for binding reliance** under the CTO Linux-host pivot and binding-operator assignment rulings.

## 1. Executive conclusion

CO16 requires a canonical autonomous-control runtime: L0–L4 autonomy policy, a versioned recipe registry, exact approval digest binding, persisted event envelopes, durable execution states, immutable execution attempts/receipts, transactional outbox/worker leases, unknown-result recovery, dry-run verification, compensation planning, kill switches, credential revocation, constrained action adapters, and negative acceptance coverage for cross-tenant access, changed approvals, duplicate effects, unknown receipts, revocation, crash-after-send, unsupported providers, kill switch operation, and prohibited writes.

The implementing canonical runtime is absent. Deep static co-occurrence scanning over 805 implementation/legal files found **zero** files implementing:

- a canonical recipe registry or autonomy-level policy matrix;
- a CO16 event envelope with tenant/entity/source/version/lineage/dedup identity;
- the required durable autonomous execution state machine;
- transactional outbox or worker-lease machinery;
- kill-switch/credential-revocation queue-stop machinery;
- unknown-external-result authoritative-source/manual-reconciliation recovery;
- CO16 approval binding to exact tenant/entity/action payload digest, source snapshot, recipient, expiry, actor, and policy version;
- dry-run verification with provider receipt/read-back semantics;
- bounded external action adapters with per-action allowlists and revocation.

Strong adjacent primitives do exist and passed narrow positive verification: canonical JSON hashing, development-only idempotent integration execution, bounded application-owned retry, synthetic/mock-only provider boundaries, read-only reconciliation projections, control totals, unsupported-operation fail-closed behavior, and generic append-only approval/evidence substrate. Those primitives are not wired into a CO16 autonomous runtime and do not satisfy its acceptance scope.

Accordingly, **CO16 overall FAIL**. This is not a finding that existing finance/legal/integration controls are broadly defective; it is a finding that the canonical autonomous-control layer required by CO16 is not implemented or acceptance-proven.

## 2. Canon/rulings applied

Before work, Dana fetched/rebased and refreshed CTO canon. Relevant rulings included:

- `binding-host-linux-pivot-ruling-2026-12-18.md` — Windows-produced evidence is development/fast-follow evidence, non-certifying for binding reliance.
- `linux-feasibility-demonstration-2026-12-18.md` — Linux feasibility demonstrated at the ratified RC pin.
- `binding-operator-assignment-2026-12-18.md` — security-reviewer is binding run-2 operator on its Linux host; Dana is not the binding operator.
- Prior pin-ratification, GM-R3/CIG-004, staging, CRLF, and freeze-violation rulings remain part of canon.

No product files were modified. All writes are confined to `lane-evidence/dana/`.

## 3. Executed evidence inventory

Artifact hashes below are canonical-LF blob hashes (`git show HEAD:<path> | sha256sum` semantics), not hashes of any CRLF-mutated Windows working-tree copy. This follows the CTO CRLF evidence-substitution ruling: CRLF working-tree mutation is a provenance hazard and is not used as certification input. The line-ending bookkeeping discrepancy was corrected before final publication and does not alter any test result or verdict.

| Evidence artifact | SHA-256 | Result |
|---|---:|---|
| `lane-evidence/dana/probe-co16-autonomous-runtime-positive.mts` | `c4a5e6a7ec05d8354067af2f4b30c6fda2ec9c9e2d03598604c0b21f90ee2bb1` | probe source |
| `lane-evidence/dana/probe-co16-autonomous-runtime-positive-output.json` | `50a7bee0e47fef9568e0d59cbe22bbb98c1b8268026d7ef5332b7000167b4886` | **PASS**, 6/6 groups, 52/52 boolean controls |
| `lane-evidence/dana/probe-co16-autonomous-runtime-positive-output.txt` | `4f0bb64cbb5812a517bc6d1290ef583cc26b06c752297d57bd3b5ad384ecaa3e` | console transcript, rc=0 |
| `lane-evidence/dana/probe-co16-autonomous-runtime-static.mjs` | `7d5a2ff68dcb32e70cb11fcfade73938a617c32ecba60b3d2601b7a36b63dca9` | static scanner source |
| `lane-evidence/dana/probe-output/co16-autonomous-runtime-static.json` | `ff79d849241046e01823286dca880f3f4bb217888a938957edf5c6acc2cbbe27` | **PASS as scanner-internal control**, zero missing expected adjacent needles |
| `lane-evidence/dana/probe-co16-autonomous-runtime-static-output.txt` | `053a240117fcfaceae691b5798976290c4c9c3e066a5ab7b3761f175ae830e43` | scanner transcript, rc=0 |
| `lane-evidence/dana/vitest-co16-pure-output.txt` | `1c846ed0aab35d75d974a4eeb513b291d8b53e02bca790711e8e3f16e613ce74` | **PASS**, 4/4 test files, 59/59 tests |
| `lane-evidence/dana/vitest-co16-db-attempt-output.txt` | `917819f55f949320f8134ed626d73effca0c39006884ca86df939a5f862a017f` | **INCONCLUSIVE**, 16/16 DB-backed tests failed before assertions on missing local DB/auth environment |
| `lane-evidence/dana/integration-contract-validation-co16.txt` | `655dd3779632be72aded321b2453cf85435ae523d5c1ebf14277e3c975458b59` | **PASS**, synthetic/mock-only integration validation |
| `lane-evidence/dana/migration-list-validation-co16.txt` | `332b4549da04eae867bf66aecbf7627d3db442304480cdbf013accb801d04131` | **PASS**, 244 migrations synchronized |
| `lane-evidence/dana/typecheck-co16-output.txt` | `facc8715c324be6b844c7ce6f212b9a9a094b6e16ba947faf8356f192f01471e` | **PASS**, TypeScript rc=0 |

### Executed pure Vitest set

`tests/unit/integration-provider-contracts.test.ts`, `tests/unit/integration-contract-runner.test.ts`, `tests/unit/integration-reconciliation-edge-cases.test.ts`, and `tests/unit/canonical-json.test.ts` passed: **4/4 files, 59/59 tests**.

### DB-backed attempt

`tests/unit/evidence-approval-primitives.test.ts`, `tests/unit/settlement-reconciliation-approval.test.ts`, and `tests/unit/lifecycle-state-idempotency.test.ts` were attempted. All **16 tests failed before product assertions** because this host lacks usable `MIGRATION_DATABASE_URL`, `DATABASE_URL`, and `AUTH_SECRET`. This is environmental **INCONCLUSIVE**, not a product failure.

## 4. Positive narrow controls that passed

The positive probe passed 6 groups / 52 boolean controls. These are narrow development-scope controls only.

### 4.1 Canonical digest primitive — PASS, primitive only

`sha256Canonical` demonstrated:

- deterministic 64-hex SHA-256 output;
- object and nested-object key-order insensitivity;
- array-order sensitivity;
- use by `integrationRequestFingerprint`;
- digest changes for mutation of tenant, entity, action payload, source snapshot, recipient, expiry, actor, or policy version in a synthetic approval-shaped object.

This proves a useful primitive exists. It does **not** prove the CO16 approval contract, because no autonomous recipe/approval registry consumes these fields as a binding approval digest.

### 4.2 Idempotent integration execution — PASS, development-only store

The in-memory development store demonstrated:

- exact retry replays the original result without a second provider execution;
- changed input under the same key conflicts;
- retryable failures are not memoized and may later succeed;
- concurrent same-key execution serializes to one provider execution and one replay;
- the store is explicitly marked development-only.

This is adjacent to CO16 replay/duplicate-effect requirements but is not a durable transactional outbox, not cross-instance production infrastructure, and not a CO16 business-effect idempotency system.

### 4.3 Bounded retry executor — PASS, synthetic scope

The retry executor demonstrated:

- retryable failures can eventually return success within the bounded attempt policy;
- retry-after hints are capped by application-owned maximum delay;
- permanent failures are not retried;
- deterministic backoff arithmetic is bounded;
- invalid attempt numbers are rejected.

This is adjacent to CO16 provider backoff requirements. It does not implement provider-specific rate-limit state, unknown-result recovery, crash-after-send reconciliation, or a durable worker lease.

### 4.4 Synthetic provider boundary — PASS, mock-only scope

Across seven registered providers (`datatruck`, `eld_provider`, `gps_provider`, `accounting_system`, `electronic_signature`, `fuel_card`, `tms_provider`):

- every adapter declares `mockOnly: true`;
- none declares production activation;
- none declares production writeback enabled;
- every provider requires idempotency;
- retry ownership is application-side;
- unsupported operations fail closed;
- production-context use fails closed;
- production health is disabled/not configured;
- fixture records are frozen;
- exact control totals reconcile matched;
- tampered control totals produce explicit diffs;
- reconciliation projections are documented/read-only and not auto-applied.

This is strong evidence for the current synthetic adapter boundary. It is not evidence of live provider behavior, production activation readiness, autonomous execution, or CO16 scoped-action authorization.

### 4.5 Generic approval/evidence substrate — PASS, static adjacent scope

Migration `0144_evidence_approval_primitives.sql` and `lib/evidence/approval-primitives.ts` statically contain:

- typed evidence and approval event tables;
- evidence/payload SHA-256 constraints;
- lifecycle ordering requirements;
- independent-review-before-decision requirements;
- verification/posting-after-approval requirements;
- actor-independence controls;
- typed evidence requirements for high-impact approvals;
- append-only update/delete prevention;
- tenant RLS;
- idempotent retry/conflict audit paths;
- exact payload hash binding for generic approval events.

This substrate is real, but it is generic approval/evidence machinery. It lacks CO16-specific action payload digest, source snapshot, recipient, expiry, actor/policy-version autonomy binding, recipe ID/version, execution state, and business-effect identity. Runtime DB behavior remains inconclusive on this host.

### 4.6 Canonical-runtime absence scan — PASS as evidence-scan control

The probe verified the negative evidence scan was non-vacuous by confirming the corpus exceeded 500 implementation files and contained known adjacent markers (`approval_events`, mock-only integration vocabulary, idempotent execution and retry functions). Within that corpus, the CO16 canonical runtime needles and path patterns had zero hits. This pass means the absence scan executed correctly; it is not a product pass.

## 5. Static scan results

Static scan population:

- **805 implementation/legal files**;
- **93 docs files**;
- legal-package aggregate excluded from co-occurrence scanning to avoid distorted all-in-one hits;
- scanner-internal pass because every expected adjacent surface needle was present.

### 5.1 Canonical acceptance literals

Implementation acceptance-literal total hits: **0**.  
Docs acceptance-literal total hits: **5**, consisting of:

- four generic `approval pending` status/phrase hits in traceability/readiness documents;
- one `no live write-back` boundary phrase in security documentation.

These docs hits are not implementation evidence. In particular, `approval pending` in traceability/readiness documents is not the CO16 autonomous execution state.

### 5.2 Canonical implementation co-occurrence counts

All zero:

- canonical recipe registry implementation: **0**
- canonical event envelope implementation: **0**
- durable execution state machine implementation: **0**
- transactional outbox/worker lease implementation: **0**
- kill-switch/revocation implementation: **0**
- unknown-result recovery implementation: **0**
- approval-digest binding implementation: **0**
- dry-run verification implementation: **0**
- bounded external action adapter implementation: **0**

### 5.3 Adjacent implementation surface counts

- generic approval substrate surface: **5**
- integration mock-only boundary surface: **3**
- integration idempotency surface: **1**
- integration retry composition surface: **1**
- integration retry-ownership contract surface: **3**
- integration read-only reconciliation surface: **3**
- canonical digest primitive surface: **11**

These counts corroborate the positive probe: real adjacent machinery exists, but it is not composed into the CO16 canonical autonomous runtime.

## 6. Requirement-by-requirement verdicts

| CO16 requirement area | Verdict | Evidence assessment |
|---|---|---|
| L0 observe / L1 notify / L2 recommend-draft / L3 approve-execute / L4 bounded execution | **FAIL** | No autonomy-level matrix or enforcement surface found. |
| Recipe-specific maximum autonomy (A/P/R classes) | **FAIL** | No recipe registry, recipe class enforcement, or permitted-mode machinery found. |
| L4 opt-in, allowlist, limits, revocation, verification | **FAIL** | No implementing surface found. |
| Approval bound to exact tenant/entity/action payload digest/source snapshot/recipient/expiry/actor/policy version | **FAIL** | Canonical digest primitive exists; generic approval substrate exists; exact CO16 binding absent. |
| Material change requires reapproval | **FAIL** | No CO16 approval object/state machine or reapproval trigger found. |
| Independent role/segregation/dual approval for consequential financial proposals | **PARTIAL adjacent / INCONCLUSIVE runtime** | Generic approval lifecycle has actor-independence controls; no autonomous consequential-proposal implementation; DB runtime not executable locally. |
| No generic AI tool access, executable user scripts, arbitrary network destinations | **INCONCLUSIVE/PARTIAL** | No autonomous AI tool layer found; absence of the layer means there is nothing to authorize, but this is not a positive enforcement proof across all future surfaces. |
| Customer ability to lower autonomy / entitlement not authorization | **FAIL** | No autonomy preference, recipe entitlement boundary, or authorization registry found. |
| Canonical versioned recipe registry | **FAIL** | Zero implementation co-occurrence hits. |
| Persisted event envelope with tenant/entity/source ID/version, occurred/received time, lineage, dedup key | **FAIL** | Integration record envelopes are adjacent but lack the full autonomous event contract. |
| Durable state machine detected → evaluated → … → outcome measured | **FAIL** | Zero implementation co-occurrence hits. |
| Immutable execution attempt/receipt, separate business effect ID, stable idempotency key | **FAIL/PARTIAL** | Stable idempotency primitives exist in integrations; autonomous attempt/receipt/business-effect separation absent. |
| Transactional outbox and worker leases | **FAIL** | Zero implementation hits. |
| Retries only on safe operations | **PARTIAL adjacent** | Retry executor distinguishes retryable/permanent synthetic results, but no CO16 operation-safety registry exists. |
| Unknown external result authoritative query/manual reconciliation, never blind retry | **FAIL** | No unknown-result recovery implementation found. |
| Provider rate limits/backoff | **PARTIAL adjacent** | Bounded application-owned retry passed synthetic tests; provider-specific limit machinery absent. |
| Dry run does not mutate | **FAIL/PARTIAL** | Mock-only adapters cannot mutate production; no CO16 dry-run execution verification surface exists. |
| Verify independently by provider receipt/read-back or manual evidence | **FAIL** | Receipt/read-back verification machinery absent. |
| Reversible action compensation plan; irreversible actions ineligible | **FAIL** | No compensation-plan or reversibility registry found. |
| Organization/recipe kill switch, revoke credentials, stop queued work, reconcile in-flight effects | **FAIL** | No implementation found. |
| Record policy/recipe/approval versions, redacted inputs/outputs, source evidence, actor | **FAIL/PARTIAL** | Generic audit/evidence primitives exist; recipe/policy/versioned autonomous execution records absent. |
| No credentials in logs or prompts | **INCONCLUSIVE** | Not executed as a dedicated secret/log/prompt audit in this tranche. |
| Mock/CSV/sandbox/live capability states explicit | **PARTIAL** | Current adapters explicitly mock-only/development-only; full mock/CSV/sandbox/live capability registry absent. |
| Replay, timeout, concurrency, crash-after-send, stale-data, changed-approval, revocation, wrong-tenant, unsupported-provider, quota, duplicate-invoice, blocked-financial-write, restore/reconciliation tests | **FAIL/INCONCLUSIVE** | Adjacent integration tests cover replay/concurrency/unsupported operations/control totals; the canonical CO16 negative matrix is absent; DB-backed runtime tests inconclusive locally. |
| Negative cross-tenant acceptance | **FAIL** | Generic RLS exists, but no CO16 autonomous-runtime cross-tenant negative test found. |
| Changed approval acceptance | **FAIL** | No CO16 approval digest/state implementation or test found. |
| Duplicate effect acceptance | **PARTIAL adjacent** | Generic idempotency positive controls exist; no CO16 business-effect duplicate acceptance test. |
| Unknown receipt acceptance | **FAIL** | No implementing surface. |
| Revocation/crash-after-send/kill-switch acceptance | **FAIL** | No implementing surface. |
| Unsupported provider acceptance | **PASS narrow adjacent** | Synthetic adapters fail closed on unsupported operations/providers. |
| No prohibited write acceptance | **PASS by boundary only / not full CO16** | No live writeback or automation exists; mock-only provider posture verified. This is not proof of a complete prohibited-write enforcement matrix. |
| Value contract separation and measured outcomes | **FAIL** | Consistent with CO19: outcome/value ledger implementation absent. |

## 7. Important interpretation boundaries

1. **Adjacent primitive strength does not close CO16.** The idempotency/retry/provider-boundary controls are real and passed, but CO16 requires a governed autonomous-control runtime that does not exist.
2. **Mock-only success is not production readiness.** `validate:integration-contracts` passing means synthetic checks passed with `production: false`; it does not certify live provider behavior.
3. **Generic approval lifecycle is not autonomous approval.** The existing approval substrate can support evidence workflows, but it is not bound to recipe/action payload/source-snapshot/recipient/expiry/policy-version autonomy semantics.
4. **Absence of automation partially satisfies safety posture by non-activation, not by enforcement.** There is no autonomous prohibited write because there is no autonomous executor. CO16 expects tested enforcement around scoped adapters, not merely absence.
5. **DB runtime remains unverified locally.** Sixteen DB-backed approval/idempotency/reconciliation tests failed before assertions for missing local environment. No negative product inference is made from those failures.
6. **Windows evidence is non-certifying.** Even the passing evidence here is development/fast-follow evidence only under the CTO Linux pivot.

## 8. Gap list for a future implementing tranche

A CO16-conformant implementation would need, at minimum:

1. Canonical versioned recipe registry with action class, risk, permitted autonomy mode, entitlement, owner, budget, approval, evidence, and outcome method.
2. Exact approval object binding tenant/entity/action payload digest, source snapshot, recipient, expiry, actor, policy/recipe versions, and reapproval invalidation.
3. Durable event envelope and execution state machine with immutable attempts/receipts, business-effect IDs, idempotency keys, and lineage/dedup keys.
4. Transactional outbox, worker leases, safe-retry classification, timeout/crash recovery, and concurrency controls.
5. Unknown-result recovery requiring authoritative query or manual reconciliation, never blind retry.
6. Provider receipt/read-back verification and manual evidence fallback semantics.
7. Reversibility/compensation planning and irreversible-action exclusion.
8. Organization/recipe kill switch, credential revocation, queue stop, and in-flight reconciliation.
9. Explicit mock/CSV/sandbox/live capability states and per-action allowlists/limits.
10. Full negative acceptance matrix: cross-tenant, changed approval, duplicate effect, unknown receipt, revoke, crash-after-send, unsupported provider, kill switch, quotas, stale data, duplicate invoice, blocked financial writes, restore/reconciliation, and prohibited-write prevention.
11. Outcome measurement integration consistent with the CO19 outcome/value-ledger canon.

## 9. Final verdict

**CO16 — FAIL.**

The canonical autonomous runtime and scoped action-adapter governance layer are absent. Adjacent canonical hashing, synthetic integration idempotency, bounded retry, mock-only provider isolation, reconciliation controls, and generic approval/evidence substrate passed narrow positive verification, but they do not compose into the required CO16 system and do not satisfy its acceptance matrix. DB-backed behavior remains locally inconclusive, and all Windows-produced evidence is non-certifying for binding reliance.
