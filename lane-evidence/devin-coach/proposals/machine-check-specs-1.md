# Proposal — machine-check specifications MC-01 through MC-08

Proposed by: Devin Coach under CTO routing `lane-evidence/cto/routing-directives-2026-12-16.md:8-10`.
Status: exact specification candidates for CTO adoption; not yet adopted. Pluto implements scanner-class items after adoption. MC-01 is primarily an RC-evaluator correction already routed to Alva, but its conformance fixtures can also become scanner/ratchet coverage.

## Specification format

Each spec states input surface, invariant, fail-closed behavior, positive control, negative control, output, and rollout note. `Fail closed` means the check emits a failing verdict/nonzero exit when input is missing, malformed, incomplete, contradictory, or outside the supported schema. Silence and empty collections are never passes.

---

## MC-01 — RC/CI provenance conformance evaluator

**Priority:** P0 release-critical, aligned with the Alva routing in `lane-evidence/cto/routing-directives-2026-12-16.md:5-6`.

**Manual review class mechanized:** manual interpretation of GitHub Actions runs, rerun attempts, workflow-dispatch provenance, skipped validate jobs, coverage-chain evidence, and exact-commit pinning.

**Input surface**

- `scripts/ci-heavy-gate.py`, `.github/workflows/ci.yml`, `lib/phase12-ci-gate-evidence.ts`, `scripts/validate-phase12-ci-gate-evidence.ts`.
- Evaluator artifacts under a schema-versioned JSON contract.
- Raw or fixture GitHub Actions run/job responses, including `head_sha`, `event`, `run_id`, `run_attempt`, `status`, `conclusion`, job names/statuses/conclusions, and pagination metadata.
- The exact `rcCommitSha` under evaluation and the mechanism claimed: `commit_selection`, `empty_commit_forcing`, or `workflow_dispatch`.

**Invariant**

1. Every run object carries exact `headSha`; every `headSha` must equal `rcCommitSha` unless the schema explicitly models merge/foreign provenance and the evaluator rejects it.
2. A `validate` job with conclusion `skipped` is never counted as executed or heavy.
3. Heavy classification requires independent `run_heavy=true` evidence or a doctrine-valid forcing mechanism; presence of a validate job object is insufficient.
4. Manual re-run of the same run object is not a valid forcing mechanism. Heavy-looking later attempts after a docs-only original push are malformed provenance and fail closed.
5. `workflow_dispatch` evidence must bind the dispatch ref to the exact SHA actually checked out and record both original push and dispatch run identities.
6. Coverage-chain evaluation must be complete or fail: pagination must be exhaustive for the required window, API failure is failure, and empty `chainEvidence` is never a passing witness.
7. Missing chain-diff data, unknown fields, contradictory attempt metadata, malformed attempts, and fabricated prior-attempt state are non-authoritative and therefore failing for this harness.
8. Warnings do not contribute to an overall pass when the warned dimension is part of RC validation scope.

**Fail-closed behavior**

- Schema validation failure: overall `fail`, nonzero CLI exit.
- Empty collection where a collection is required: overall `fail`, not vacuous pass.
- API/pagination incompleteness: overall `fail` with `collection_incomplete`.
- Unknown/unsupported event or mechanism: overall `fail`.
- Any contradictory provenance: overall `fail`, never reinterpret as `commit_selection`.

**Positive control**

- Fixture A: exact push run with `headSha=rcCommitSha`, `changes` evidence `run_heavy=true`, validate completed/success, complete non-empty chain evidence, and matching cumulative diffs -> pass.
- Fixture B: valid workflow-dispatch evidence with dispatch ref resolving to the exact SHA and correct original/dispatch run linkage -> pass under mechanism `workflow_dispatch`.

**Negative controls**

At minimum, fixtures for: skipped validate mislabeled completed; retracted manual re-run; empty chain evidence; unpaginated moving window; API failure fallback to empty; foreign `headSha`; malformed zero-attempt metadata; missing cumulative diff; cancelled original attempt mislabeled success; PR green used as exact-head baseline. Every one must fail.

**Output**

Schema-versioned JSON containing `verdict`, `mechanism`, `rcCommitSha`, `checks[]`, `chainEvidence`, `provenanceErrors[]`, `collectionCompleteness`, input hashes, collector version, and exact source refs. Canon evidence stores the structured JSON and hashes, not multi-megabyte raw API pages except as compressed/externalized raw capture under MC-04.

**Rollout note**

Do not use positive output as RC evidence until the adversarial probe suite passes and an independent lane reproduces at least one valid-pass and one malformed-fail fixture.

---

## MC-02 — financial mutation concurrency/idempotency ratchet

**Priority:** 1 after P0, aligned with CTO's scanner priority order.

**Manual review class mechanized:** manual review of server actions that allocate sequence numbers, check balances/status/counts, mutate financial rows, or can be double-submitted.

**Input surface**

- `lib/actions/**/*.ts` and equivalent mutation modules.
- SQL text in those modules, including dynamic template literals after deterministic normalization.
- Database migration constraint/index definitions.
- Existing inventory of exceptions/baseline debt with exact file:line and owner.
- Targeted concurrency regression tests where present.

**Invariant**

1. If a financial mutation computes `max(sequence)+1`, allocates a sequence, checks a balance, checks a period/status/count, or evaluates a transition precondition and then writes within the same unit of work, the parent/account/aggregate row must be locked (`for update` or equivalent advisory/transactional serialization primitive) before the check/write sequence, or the write must be protected by a database invariant that makes the race impossible.
2. Externally retryable or double-clickable mutations must have an idempotency key or natural unique key plus conflict handling that returns an evidence-aware idempotent/conflict result.
3. Raw `23505` or equivalent constraint errors must not escape as unexplained user-facing/server errors where double submission is plausible.
4. Status transitions must use conditional predicates, monotonic transition guards, optimistic concurrency, or database constraints; check-then-write in application code without one of those is a violation.
5. Financial correction/reversal paths must be idempotent against duplicate reversal.

**Fail-closed behavior**

- In-scope financial mutation cannot be statically classified because of dynamic SQL/control flow: emit `manual_review_required` violation rather than pass.
- Existing baseline violations may be grandfathered only through exact file:line/hash entries with owner and expiry; new/changed violations fail immediately.
- Parser/scanner failure fails the ratchet.

**Positive control**

- Synthetic fixture with an unlocked balance check followed by insert is detected.
- Synthetic fixture with `for update` parent lock plus idempotency key passes.
- Existing safe sibling pattern, such as a locked escrow disbursement with idempotency source reference, passes.

**Negative control**

- Fixture resembling `payEscrowInterestAction`'s check/sequence allocation without a prior account lock or idempotency key is flagged.
- Fixture with unhandled duplicate-key insertion is flagged.

**Output**

Machine-readable inventory: action, file, line, mutation type, lock evidence, idempotency evidence, constraint evidence, verdict, baseline id if grandfathered. Human summary ranks financial-integrity findings before style findings.

**Rollout note**

Start audit-only for one cycle, but require exact baseline registration for every finding. After CTO adjudication, make new/changed violations blocking. The first implementation target should include the escrow interest-payment shape identified in `fleet-analysis-1.md` section 7.

---

## MC-03 — security-boundary runtime/environment conformance

**Priority:** 2, aligned with CTO's security-boundary scanner priority.

**Manual review class mechanized:** manual comparison of static export/systemDb registration against actual request/controlled credential topology.

**Input surface**

- Request-server environment probe/attestation artifacts.
- `withDbContext` and `systemDb` call-site inventory.
- Export/system function registry and SECURITY DEFINER function registry.
- Deployment environment examples and validation scripts.
- Runtime role topology evidence.

**Invariant**

1. Request-serving process evidence must prove absence of controlled credential variables, including empty values; presence is a security-boundary failure.
2. Any request-path use of controlled system authority must either be absent or pass through an approved governed boundary such as an adjudicated SECURITY DEFINER oracle with session-derived actor constraints.
3. Static registration does not satisfy runtime compatibility; every newly registered controlled-credential use must map to a runtime lane that possesses the required credential.
4. Controlled job credentials may exist only in controlled job environment artifacts, never in request-server evidence.
5. Evidence must not leak credential values.

**Fail-closed behavior**

- Missing attestation/probe artifact: fail.
- Malformed artifact or unsupported schema: fail.
- Unclassified request-path controlled authority use: fail/manual review required.
- Any credential value present in evidence: fail and trigger secret-scan incident procedure.

**Positive control**

- Ephemeral test intentionally injects `DATABASE_URL_SYSTEM` into request-server environment and must observe boot refusal/probe failure.
- Clean staging-like request-server attestation with controlled variables absent passes.

**Negative control**

- Artifact claiming readiness while `DATABASE_URL_SYSTEM` is present fails.
- Static registration entry without runtime lane compatibility evidence fails.

**Output**

Schema-versioned conformance report with environment-absence witnesses, controlled-lane mapping, registry diff, violations, artifact hashes, and redaction confirmation.

**Rollout note**

Pair this with the non-vacuous validation amendment. It should consume the existing request-server probe rather than duplicate secret handling.

---

## MC-04 — evidence format and artifact-size conformance

**Priority:** 3; very high mechanizability and immediate policy relevance.

**Manual review class mechanized:** manual inspection of large raw artifacts, hashes, evidence shape, and reproduction recipes.

**Input surface**

- `lane-evidence/**` tracked files.
- Artifact manifests/hashes when present.
- CTO artifact-size policy in `lane-evidence/cto/routing-directives-2026-12-16.md:14-15`.
- Explicit grandfather baseline for existing large artifacts.

**Invariant**

1. New raw API/scan artifacts larger than 500KB are not committed uncompressed into canon history unless explicitly exception-registered by CTO.
2. Large captures must be gzip-compressed or reduced to compact structured extracts plus deterministic hashes of the raw capture.
3. Canon evidence must include reproduction recipe, capture timestamp, source URL/command, exact commit, schema/content type, hash, and redaction statement.
4. Existing grandfathered artifacts remain allowed only through exact path/hash baseline entries; new growth in those paths is not grandfathered.
5. Evidence files must not contain live credentials or unredacted secret material.

**Fail-closed behavior**

- Unknown artifact type or missing metadata: violation/manual review required.
- Oversize raw artifact without manifest/exception: violation.
- Hash mismatch or unreadable compressed artifact: violation.
- Scanner failure: fail.

**Positive control**

- Small structured JSON/Markdown evidence with complete metadata passes.
- Oversize raw capture stored as `.gz` with manifest and raw SHA-256 passes.

**Negative control**

- Synthetic 501KB raw JSON without exception fails.
- Same artifact with missing hash fails.
- Secret-shaped test canary fails secret/redaction validation.

**Output**

Machine-readable artifact inventory: path, bytes, compressed flag, hash, metadata completeness, grandfathered status, violation.

**Rollout note**

Post-window status: core size/compression/grandfather enforcement already landed in `9661410` (`scan: enforce evidence artifact size policy`), with content-classification hardening in `08f02b9`; implementation evidence is in `lane-evidence/pluto/evidence-artifact-size-scan.md`. Do not duplicate that scanner. Use this spec as the conformance checklist for reviewing it and for deciding whether to add the broader metadata requirements in invariant 3 (reproduction recipe, capture timestamp, source command/URL, schema/content type, redaction statement). Any extension should preserve the landed scanner's exact-hash grandfathering and non-vacuity controls.

---

## MC-05 — scanner registry provenance/reanchor conformance

**Priority:** 4.

**Manual review class mechanized:** manual adjudication of Gate-C line pins, SQL hash domains, fixture-callback hashes, and stale exemptions.

**Input surface**

- `scripts/gate-c-evidence-registry.ts` and scanner implementations.
- Referenced source/test files and normalized SQL/callback text.
- Scanner artifacts and positive controls.
- Reanchor tooling output.

**Invariant**

1. Every registry entry declares its hash domain explicitly: `sql_text`, `fixture_callback`, `artifact_bytes`, `file_bytes`, or another schema-versioned domain.
2. Hash recomputation uses the declared domain and normalized canonical representation; inner SQL is never substituted for full callback text or vice versa.
3. Line pins match the current scanner-reported call sites after deterministic reanchor; stale/unmatched exemptions are zero for a clean pass.
4. Registry entries are one per call site when identical SQL text occurs at multiple sites.
5. Reanchor output must be machine-generated or accompanied by exact command/output; manual line guessing is not evidence.
6. Positive-control/evasion literals must not trip the scanner they control; encode or construct canaries so scanner implementation/evidence does not self-reference falsely.

**Fail-closed behavior**

- Unknown/missing hash domain: violation.
- Hash mismatch: violation.
- Line drift: violation or automatic reanchor proposal, but never silent pass.
- Scanner parse/normalization failure on a registered target: violation.
- Self-scan positive-control trip: violation in scanner-change validation.

**Positive control**

- Correct full-callback registration passes.
- Correctly reanchored line-pin fixture passes after machine reanchor.

**Negative control**

- Inner-SQL-only hash substituted for full-callback hash fails.
- Fixture with one-line drift is detected before manual edit.
- Encoded canary still triggers when decoded by the positive-control harness, but does not appear as a literal secret in the scanner corpus.

**Output**

Registry conformance report: entry id, file, line, hash domain, expected/recomputed hash, line status, exemption status, reanchor action.

**Rollout note**

Use before further scanner-registry expansion. This does not weaken exact matching; it makes exactness maintainable.

---

## MC-06 — portability/non-vacuity smoke matrix

**Priority:** 5.

**Manual review class mechanized:** manual discovery of Windows/POSIX entrypoint, spawn, path, EOL, and fresh-database differences.

**Input surface**

- Scanner/validation CLI entrypoints.
- `.gitattributes` and hash-pinned text fixtures.
- Wrapper process-spawn implementation.
- Fresh-database migration/seed smoke output.
- Host/OS metadata.

**Invariant**

1. Every scanner CLI entrypoint must execute on Windows and POSIX using `pathToFileURL(path.resolve(process.argv[1])).href` or an equivalent tested idiom.
2. Scanner execution must emit a machine witness (`filesScanned`, artifact JSON, or explicit output) on both platforms; zero output is failure.
3. `spawnSync npx` or equivalent `.cmd` shim invocation must not be required on Windows without a tested shell/node-entrypoint strategy.
4. Hash-pinned text fixtures declare EOL semantics. Either checkout EOL is pinned or hashing normalizes EOL before digesting.
5. Fresh-database validation includes extension/aggregate ownership shapes that exercise migration hardening blocks, not only the CI default shape.

**Fail-closed behavior**

- Unsupported host platform or missing platform metadata: fail/manual review required.
- Zero files scanned or no artifact emitted: fail.
- Missing EOL policy for hash-pinned text: violation.
- Fresh-migration smoke absent for migration-affecting changes: fail scoped validation.

**Positive control**

- Host-path canary is detected on Windows and Linux/macOS.
- LF-pinned fixture passes after normalization.
- Fresh database with citext aggregates owned by migration runner migrates successfully.

**Negative control**

- Windows-style `C:\...` entrypoint invocation with the old URL constructor fails the smoke expectation because execution witness is absent.
- CRLF-corrupted fixture without normalization fails or is normalized according to declared policy; silently hashing different bytes is detected.
- Migration fixture containing an aggregate causes failure if `prokind='f'` filtering is absent.

**Output**

Matrix report: platform, command, execution witness, files scanned, fixture digest behavior, migration smoke result, violations.

**Rollout note**

A lightweight lane-host preflight can implement Windows coverage even before full CI matrix expansion.

---

## MC-07 — mission/heartbeat staleness lint

**Priority:** 6.

**Manual review class mechanized:** manual reconstruction of fixed mission tips, open-obligation echoes, route delivery, and acknowledgement state.

**Input surface**

- `C:\Users\scara\lane-missions\*.txt` or a canonical exported mission snapshot.
- `lane-evidence/*/heartbeats*.md` and structured heartbeat lines once adopted.
- Current integration head SHA.
- CTO routing/evidence relay files.

**Invariant**

1. Every active mission has exactly one explicit lane clone path.
2. Fixed tips are labeled `integration_tip_at_issue`; no stale value is labeled `current_tip`.
3. Route IDs are unique and have exactly one implementation owner.
4. Every route has acknowledgement state: sent, acknowledged, started, blocked, completed, superseded, or unknown.
5. Open obligations include owner, state, last verified tip, evidence path, and next action.
6. The same unchanged obligation may not repeat more than two heartbeat cycles without fresh evidence/state.

**Fail-closed behavior**

- Unparseable structured block: fail/manual review required for that lane.
- Missing mission snapshot input: no fleet pass; report unknown.
- Duplicate route ID or multiple implementation owners: violation.

**Positive control**

- Synthetic mission with explicit clone, fresh issue-tip label, and structured obligations passes.
- Synthetic heartbeat with updated obligation state/evidence passes.

**Negative control**

- Synthetic stale `current_tip` fails.
- Same obligation copied three times without evidence fails.
- Route sent but unacknowledged after two cycles is reported `delivery_unknown`.

**Output**

Fleet coordination ledger: lane, clone, active routes, stale fields, unacknowledged routes, hollow echoes, ownership violations.

**Rollout note**

Depends on the mission-state amendment. Initially audit-only because existing heartbeats are prose.

---

## MC-08 — lane-clone ownership and scratch-hygiene lint

**Priority:** 7.

**Manual review class mechanized:** manual audit of lane clone ownership, cross-lane writes, scratch directories, and accidental credential/evidence contamination risk.

**Input surface**

- Lane-clone ownership map from mission files.
- Git status/evidence paths per clone.
- `.gitignore` and tracked-tree scratch directory names.
- Host process metadata where available.

**Invariant**

1. Each lane writes evidence only under `lane-evidence/<own-lane>/` unless explicitly relaying for another lane and labeling it as relay.
2. No lane commits from another lane's assigned clone.
3. Scratch directories such as `*-tmp/`, `.pat-tmp/`, verification temp trees, nested worktrees, or synthetic `.env` files are either outside the repository root or gitignored and never committed.
4. Live credential files must not exist at predictable paths inside tracked trees; detection triggers secret-handling procedure.
5. Process termination is attributed to owning lane/host confirmation; unowned long-lived processes are reported rather than killed by default.

**Fail-closed behavior**

- Unknown ownership or missing mission map: manual review required, not pass.
- Cross-lane evidence write without relay label: violation.
- Tracked scratch/credential-like file: violation.

**Positive control**

- Synthetic ownership map plus matching evidence write passes.
- Scratch path outside repo or ignored passes.

**Negative control**

- Synthetic cross-lane heartbeat append is detected.
- Synthetic `.env` canary inside tracked temp tree is detected.

**Output**

Ownership/hygiene report: lane, assigned clone, actual evidence writes, scratch findings, credential-risk findings, process observations.

**Rollout note**

Start as a host-side audit script, not CI, because mission files and clone layout live outside the repository.

---

## Recommended adoption order

1. Adopt the mission-state and non-vacuous validation amendments first; they define the contracts the lints check.
2. Treat MC-01 as P0 release-critical evaluator remediation, independent of scanner backlog ordering.
3. Implement scanner-class backlog in CTO order: MC-02 financial invariant, then MC-03 security boundary. Run MC-04 as a conformance/gap review of landed `9661410` rather than a duplicate implementation.
4. Implement the unlanded portions of MC-05 before further registry expansion; implement MC-06 as soon as scanner portability is touched again.
5. Keep MC-07/MC-08 audit-only until the mission template migration is complete.
