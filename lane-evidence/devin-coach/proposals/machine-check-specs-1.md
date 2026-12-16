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

Start audit-only for one cycle, but require exact baseline registration for every finding. After CTO adjudication, make new/changed violations blocking. The first implementation target should include the escrow interest-payment shape identified in `lane-evidence/devin-coach/fleet-analysis-1.md` section 7.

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
7. Adjudication state must be internally consistent and machine-readable. If `approvalSource` contains pending spot-adjudication language, `adjudicationStatus` is required and must carry the same pending state; if `adjudicationStatus` is pending, the approval source must identify the pending authority. Emergency registrations must have owner, removal condition, and a review-due timestamp or explicit no-expiry adjudication.
8. The checker emits a registry burn-down report by disposition, owner, age, and adjudication state so the size of the deferred-review queue is visible rather than reconstructed manually.

**Fail-closed behavior**

- Unknown/missing hash domain: violation.
- Hash mismatch: violation.
- Line drift: violation or automatic reanchor proposal, but never silent pass.
- Scanner parse/normalization failure on a registered target: violation.
- Self-scan positive-control trip: violation in scanner-change validation.
- Pending language in `approvalSource` without corresponding machine-readable `adjudicationStatus` (or vice versa): violation.
- Missing owner/removal condition/review-due state on a deferred adjudication: violation.

**Positive control**

- Correct full-callback registration passes.
- Correctly reanchored line-pin fixture passes after machine reanchor.
- Fully specified pending adjudication with consistent approval/status fields and due state passes while remaining visibly counted as pending.

**Negative control**

- Inner-SQL-only hash substituted for full-callback hash fails.
- Fixture with one-line drift is detected before manual edit.
- Encoded canary still triggers when decoded by the positive-control harness, but does not appear as a literal secret in the scanner corpus.
- `scan-300`-shaped synthetic fixture (pending in `approvalSource`, missing `adjudicationStatus`) fails the consistency check.
- Pending emergency registration with no owner/removal condition/review-due state fails.

**Output**

Registry conformance report: entry id, file, line, hash domain, expected/recomputed hash, line status, exemption status, reanchor action, adjudication state, review-due state. Summary includes burn-down counts by disposition, owner, age, and adjudication state.

**Rollout note**

Use before further scanner-registry expansion. This does not weaken exact matching; it makes exactness maintainable. Cycle-2 evidence showed why the consistency clause is necessary: at `023dbca`, 302 registry ids were present, 166 had pending spot-adjudication language in `approvalSource`, but `scan-300` carried that pending language without a corresponding `adjudicationStatus` field.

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

## MC-09 — commit-subject/path coherence lint

**Priority:** 6 (tie with MC-07; cheap and fully deterministic).

**Manual review class mechanized:** manual reconstruction of whether a commit is evidence transport, implementation, scanner maintenance, or mixed work. Cycle-2 evidence found six commits in the `bd7bb49..023dbca` window whose subjects began `lane-evidence(` but which touched zero files under `lane-evidence/`; all six changed application/test files.

**Input surface**

- Git commit subjects and changed-path lists for the integration branch.
- Repository-owned definitions of evidence roots and implementation-affecting paths.
- Explicit mixed-commit waiver registry, if the CTO chooses to permit any exceptions.

**Invariant**

1. A subject beginning `lane-evidence(<lane>)` is evidence transport. Such a commit must touch at least one path under `lane-evidence/` and must not touch implementation-affecting paths outside evidence/documentation roots.
2. Implementation-affecting paths include application source, library source, tests, migrations, CI/workflow files, package/lock files, scanner implementation files, and runtime configuration. Their presence requires a non-evidence conventional subject such as `fix`, `feat`, `perf`, `refactor`, `test`, `scan`, or `ci`, even if the same commit also contains evidence.
3. Evidence tooling or raw artifacts inside `lane-evidence/` do not count as implementation-affecting merely because of extension; path ownership governs classification.
4. Any deliberate mixed implementation+evidence commit must use a mixed implementation subject, not the evidence-transport prefix. If the CTO permits exceptions, the waiver must name commit, reason, owner, and expiry.
5. The lint is about observability taxonomy only; it must not weaken the heavier file-diff-based CI validation gate.

**Fail-closed behavior**

- `lane-evidence(...)` subject with zero `lane-evidence/` paths: violation.
- `lane-evidence(...)` subject with implementation-affecting paths and no exact unexpired waiver: violation.
- Unknown commit type/prefix in a machine-generated report: report as unclassified, never infer evidence-only.
- Git metadata read failure: fail/manual review required.

**Positive control**

- Evidence-only commit touching only `lane-evidence/<lane>/...` passes.
- Implementation commit with `fix(...)` subject touching source plus evidence passes as mixed implementation.
- Scanner maintenance commit with `scan:` subject touching scanner/registry passes.

**Negative control**

- Synthetic commit shaped like `d8b9866` (`lane-evidence(...)` subject; source/test files only) is rejected.
- Synthetic commit shaped like `dc0a85a` (`lane-evidence(...)` subject; evidence plus source/test files) is rejected or requires exact waiver.

**Output**

Machine-readable commit classification report: commit, subject type, lane, evidence paths, implementation-affecting paths, classification, waiver id/expiry if any, violation. Summary includes counts by lane and type so future evidence-density metrics are not distorted.

**Rollout note**

Start audit-only and grandfather existing history. Enforce only new commits after CTO adoption. This check does not imply that mixed commits are always wrong; it requires their subjects to tell the truth about implementation risk.

---

## MC-10 — RC-G24/UAT evidence-state conformance rollup

**Priority:** 2 (release-critical once UAT evidence production begins; lower than MC-02 only because the financial invariant is continuously exploitable independent of RC state).

**Manual review class mechanized:** manual reconciliation of execution evidence against the 52 required UAT scripts, exact-commit pinning rules, operator/timestamp/role fields, rollup requirements, waiver state, and heartbeat claims of completion.

**Input surface**

- `docs/phase11-execution-gate-uat-scripts.md` machine-derived required-script inventory.
- `docs/phase12-rc-validation-plan.md` RC-G24 rules.
- `lane-evidence/<evidence-lane>/uat-execution/` or the designated UAT evidence root.
- Exact RC-commit freeze/designation record.
- Verdict rollup, waiver records, and re-execution records.
- Environment baseline and evidence-artifact inventory under the UAT evidence root.
- Database provisioning/migration lineage and mutation-preflight/canary evidence sufficient to distinguish a fresh migration+seed database from a long-lived or manually reconciled database.
- Raw structured automation outputs, or immutable hash references to externalized raw outputs, sufficient to reproduce table-level claims in the markdown evidence.
- Evidence-file introduction commit metadata (`git log --diff-filter=A`) for chronology linting.
- Optional heartbeat/claim text for consistency linting.

**Invariant**

1. Required-script inventory is machine-derived, not copied into prose. Current inventory is 15 global scripts (`UAT-G00..G14`) plus 37 execution-gate scripts (`EG-01..EG-37`), but the checker must fail if the docs inventory changes.
2. Every required script has exactly one current machine-readable state: `PASS`, `FAIL`, `BLOCKED`, `NOT_RUN`, or `WAIVED`; lowercase or prose-only dispositions are nonconforming.
3. Every counted execution record pins the exact frozen RC commit and records script id, operator role, start/end timestamp, environment, object ids, exact screenshot/export filenames where applicable, and synthetic/nonproduction boundary wording. Environment evidence must include database provisioning lineage: fresh migration+seed at the pinned commit, or an explicit non-authoritative/waived classification for long-lived, upgraded, or manually reconciled databases. Operator roles may be defined once in a referenced baseline, but each mutating or role-sensitive step must still identify the acting role in a machine-readable way.
4. Every cross-referenced consolidation/negative-probe file exists and itself conforms; references to missing files are violations. Every artifact file under the evidence root is either referenced by a script record/index or explicitly labeled as an unreferenced raw capture; silent orphan artifacts are violations. Raw structured automation output must be committed or immutable-hash referenced; prose tables summarizing uncommitted scratch output are not independently reproducible machine evidence.
5. A verdict rollup exists, matches per-script counts and dispositions exactly, and carries the required synthetic-only non-authorization wording. An index of evidence links is useful but is not a verdict rollup unless it carries those machine-checked dispositions and required wording.
6. `FAIL` states are closed only by same-commit re-execution to `PASS` or named-authority waiver with scope, rationale, and expiry. Positive-path reruns do not implicitly inherit negative-path verification from a different commit or environment; inherited negative evidence must be labeled historical/non-authoritative or covered by the same explicit waiver rule.
7. Pre-freeze or moving-branch UAT evidence may exist as rehearsal/development evidence, but must be labeled non-authoritative for RC-G24. A heartbeat or rollup may claim RC-G24 complete only when this machine rollup says complete.
8. Batch execution is allowed only when batch identity is explicit and per-script object/step evidence is still independently present; shared timestamps alone do not prove per-script execution.
9. Time evidence uses one schema: timezone-aware ISO-8601 `started_at` and `finished_at` plus capture time source. Legacy aliases may be normalized by the checker, but new evidence must not mix `Executed`, `Execution window`, and separate `Started`/`Finished` prose shapes. Evidence whose recorded finish time postdates its introduction commit by more than a small declared clock-skew tolerance is chronology-anomalous and non-authoritative unless the record carries a machine-generated clock/provenance explanation.
10. Immutable evidence must not use unqualified moving references such as `current tip`, `latest`, or `afterward` for branch state. Every time-relative claim must include an explicit observed-through commit and observation timestamp.
11. Captured command output must normalize transport line endings before values are embedded as evidence. Escaped `\\r` fragments inside structured row values are permitted only when the underlying data intentionally contains a carriage return and the record explicitly says so; otherwise they are harness-contamination findings.
12. The validator itself is versioned, committed, and reproducible. A point-in-time output without the validator source/hash and input inventory hash is historical report evidence, not current machine conformance.

**Fail-closed behavior**

- Missing required-script inventory or malformed evidence front matter: violation.
- Missing script record, missing verdict rollup, missing cross-referenced file, wrong-commit pin, lowercase/prose disposition, missing operator role, missing start/end time, missing database provisioning lineage, missing raw-output artifact/hash, unwaived cross-commit negative-control inheritance, heterogeneous unnormalized time schema, unexplained future-dated evidence, unqualified moving-tip claim, orphan artifact, harness-contaminated structured capture, or unexplained shared batch interval: violation or explicit non-authoritative rehearsal classification, never counted as RC pass.
- Any waiver missing named authority/scope/rationale/expiry: violation.
- Claimed completion inconsistent with machine rollup: evidence-format violation.
- In enforce mode the checker exits nonzero on violations. In report mode process success means only that the report was written; the machine-readable verdict field is authoritative.

**Positive control**

- A synthetic miniature inventory with two conforming same-commit records plus conforming rollup passes.
- A batch-captured record passes when it explicitly identifies the batch and carries independent per-script object/step evidence.

**Negative control**

- Fixture shaped like the `023dbca` state fails RC-G24: 47 records present but `UAT-G10..G14` missing, zero rollup files, 37 records referencing missing `lane-evidence/atlas/uat-execution/uat-g14-evidence.md`, lowercase `pass` dispositions, and no explicit operator-role tokens.
- Fixture shaped like the `4153ef6` state also fails RC-G24 authority even though 52/52 records and an index exist: 51 lowercase/prose `pass` dispositions including an explicitly partial G03 record, one `fail-open`, zero explicit operator-role fields, three different time-field shapes, zero files named as a verdict rollup, and multiple chronology anomalies. This must not be miscounted as a pass merely because substantive rehearsal evidence is detailed.
- Fixture shaped like Atlas's `71d9154` G12 rerun also fails RC-G24 authority even though its positive export evidence is substantively strong: execution pin `037276a` was not a declared RC freeze commit, the database was a long-lived manually reconciled instance rather than fresh migration+seed, the record used lowercase `pass` and approximate local time, explicit operator-role/start-end fields and committed raw result JSON were absent, and no same-commit guard-rejection negative probe was executed. This must be classified as targeted rehearsal/tip verification unless re-executed or explicitly waived under the freeze rule.
- A record pinned to a non-RC commit fails even if substantively detailed.
- A missing negative-probe consolidation reference fails rather than being treated as satisfied.
- A synthetic record whose finish time postdates its evidence commit without clock provenance fails chronology conformance.
- A fixture with an unreferenced screenshot artifact fails artifact-index conformance.

**Output**

Schema-versioned RC-G24 state JSON: inventory hash, input commit, validator version/hash, generation timestamp, exact RC commit, per-script state, evidence path, commit pin, operator role, normalized start/end timestamps, database provisioning lineage, raw-output artifact/hash coverage, positive/negative control coverage by commit, chronology anomalies, referenced/orphan artifacts, waiver/re-execution links, nonconformities, authoritative-vs-rehearsal classification, rollup hash. Human summary distinguishes substantive pass evidence from RC-authoritative evidence.

**Rollout note**

Use Release Tester's existing `lane-evidence/release-tester/rc-g24-uat-format-validation.*` output as the semantic seed rather than duplicating its review logic. First commit the missing validator implementation or a clean-room equivalent with positive/negative controls; the current output artifacts alone are not reproducible machine validation. Then rerun it against the completed 52-record batch and wire enforce mode into the RC evidence harness after Alva's MC-01 evaluator repair. Do not block Atlas's rehearsal evidence; block only claims that rehearsal evidence satisfies RC-G24.

---

## MC-11 — evidence-artifact aggregate volume and orphan governance

**Priority:** 3 (audit-first; not a claim that current visual evidence is invalid. The landed per-file scanner intentionally exempts proven binary visual evidence, so aggregate visual volume is currently a policy gap rather than a violation).

**Manual review class mechanized:** manual reconstruction of how much permanent canon evidence a lane adds per commit/day, whether binary visual exemptions are becoming repository-growth bypasses, and whether screenshot/raw artifacts are actually referenced by the evidence they support.

**Input surface**

- Committed `HEAD` blobs under `lane-evidence/` and `docs/evidence/`; never incidental working-tree files.
- Commit/path metadata for evidence introduction commits.
- Existing artifact-scanner content classifications and exact-hash grandfather registry.
- Evidence indexes/records that reference screenshots, exports, raw captures, or external object storage.
- Optional CTO artifact-volume policy registry once adjudicated.

**Invariant**

1. Every committed evidence artifact is either referenced exactly by a script record, evidence index, or machine report, or explicitly labeled `unreferenced-raw-capture` with a reason. Silent orphan artifacts are nonconforming.
2. The checker always emits deterministic aggregate metrics even in audit-only mode: counts and bytes by content class, extension, lane, introducing commit, and UTC day; largest artifacts; per-script visual-evidence totals where a script id is derivable.
3. Binary visual evidence remains governed by the adjudicated per-file exemption, but the checker must not treat that exemption as proof that aggregate volume is acceptable. Aggregate acceptability requires an explicit CTO policy decision.
4. Until the CTO adopts numeric aggregate thresholds, the checker is audit-only for volume and enforce-only for orphaned/unreferenced artifacts, spoofed content classes, malformed references, and missing index metadata.
5. Once numeric thresholds are adopted, they must be machine-readable explicit values (for example per-file visual bytes, per-script visual bytes, per-lane UTC-day bytes) with waiver id/scope/expiry. The checker fails closed if enforcement is enabled without a policy registry; it must not invent implicit thresholds.
6. Externalized artifacts must carry immutable object hash, byte count, storage location class, retention expectation, redaction statement, and reproduction/access recipe. A bare link is not evidence.
7. Compression or downscaling is a storage-shape decision, not permission to discard evidentiary content. The original capture hash and transformation chain must be preserved when lossy compression is used.

**Fail-closed behavior**

- Unreadable blob, malformed image magic, spoofed extension, or ambiguous content class: violation under the existing artifact scanner; this checker aggregates but does not weaken that result.
- Artifact present with no exact inbound reference and no explicit orphan label: violation.
- Evidence references an artifact path that does not exist or whose hash does not match a recorded artifact manifest: violation.
- Enforcement mode enabled without a machine-readable CTO volume policy: violation.
- External object reference missing hash/byte count/redaction/retention fields: violation.

**Positive control**

- A miniature evidence tree with two referenced screenshots and one indexed raw capture passes orphan/reference checks and emits exact aggregate counts/bytes.
- A miniature policy registry with explicit thresholds is enforced exactly, including boundary equality (bytes equal to the cap pass if the policy says `>` is the violation).

**Negative control**

- A commit shaped like `2a7007b`, which introduced `lane-evidence/atlas/uat-execution/screenshots/g12-01-exports.png` while no Atlas UAT script record, evidence index, or machine report references that exact filename, fails orphan-artifact conformance unless the file is explicitly labeled as an unreferenced raw capture. References in unrelated scanner proposals must not count merely because they mention the path as an example.
- Two independently valid screenshots with similar numeric names are not treated as chunks or duplicates merely because of naming; they are evaluated only for references and aggregate volume.
- An external artifact URL with no immutable hash fails even if the linked object currently exists.

**Output**

Schema-versioned artifact-governance JSON: input commit, checker version, policy mode, per-lane/per-commit/per-day counts and bytes, content-class breakdown, largest artifacts, orphan artifacts, dangling references, external artifact completeness, threshold waivers, violations. Human output separates “current policy violation” from “unadjudicated aggregate-volume risk.”

**Rollout note**

Implement audit-only aggregation first and publish one baseline report before choosing numeric thresholds. Do not retroactively rewrite or delete existing visual evidence. Coordinate with Pluto's chunk-correlation proposal rather than duplicating it: MC-11 measures volume/reference hygiene across all evidence artifacts; Pluto's spec detects explicit logical chunk families that evade the per-file size policy.

---

## Recommended adoption order

1. Adopt the mission-state and non-vacuous validation amendments first; they define the contracts the lints check. Cycle-3 additions make validator freshness, committed reproducibility, and report-vs-enforce exit semantics explicit.
2. Treat MC-01 as P0 release-critical evaluator remediation, independent of scanner backlog ordering. `33208c4` is a promising structural remediation, but RC reliance remains blocked until the binding adversarial re-probe closes.
3. Implement scanner-class backlog in CTO order: MC-02 financial invariant, then MC-03 security boundary. Run MC-04 as a conformance/gap review of landed `9661410` rather than a duplicate implementation.
4. Make MC-10 the immediate evidence-state item now that Atlas has 52/52 substantive rehearsal records: commit or clean-room the validator, rerun it against the completed batch, and use it to distinguish rehearsal evidence from RC-authoritative evidence before RC freeze. Do not duplicate it in Pluto.
5. Implement the unlanded portions of MC-05 before further registry expansion; implement MC-06 as soon as scanner portability is touched again. The RBAC flip-flop shows why conformance edits need current-tip freshness checks before implementation, not merely post-hoc correction.
6. Run MC-11 audit-only now to establish artifact-volume/reference baselines and decide whether visual-evidence aggregate caps are needed; do not retroactively invalidate current screenshots.
7. Run MC-09 audit-only immediately because it is cheap and deterministic; enforce only after CTO chooses the commit taxonomy rule.
8. Keep MC-07/MC-08 audit-only until the mission template migration is complete.
