# Devin Coach fleet analysis 1

Observed integration tip: `b704162` (`lane-evidence(data-analyst): initial dataset audit heartbeat`).
Primary analysis window: `bd7bb49..b704162`, 2026-12-15T23:32:01Z through 2026-12-16T06:11:52Z.
Author lane: `devin-coach`. No application code was modified by this lane.

## 0. Evidence method and limits

- **Verified fact** below means one of: exact file:line inspected in the worktree at `b704162`, exact commit metadata/diff inspected with git, or a value recomputed by a command whose output is copied in section 10.
- **Inference** is explicitly labeled. Reviewer-hour figures are planning estimates only because the fleet has no timekeeping telemetry; they are not measured facts.
- File:line references are line numbers in the `b704162` worktree unless another commit is named. Because the branch advanced before publication, inspect source-file refs with `git show b704162:<path>` where needed; post-window current-state refs are explicitly marked as `6fd299a` in section 1A. Mutable out-of-repo mission files are timestamped observations, not durable canon.
- Lane-evidence text probes were run against the clean pre-Devin-Coach `b704162` worktree. Re-running them after this report lands can self-match the report/proposals; reproduce them from `b704162` or exclude `lane-evidence/devin-coach/`.
- Text grep counts are frequency probes, not semantic defect counts. Where a count could overstate the pattern, the report says so and uses named instances instead.
- This is a first pass, not a complete audit of all 18 lanes.

## 1. Executive summary

1. **The fleet's control plane is fragmented and failure-prone.** Coordinator-stream writes were reported as HTTP 403 in 15 evidence files across 7 lanes; mission-file writes for the newest CTO routing were interrupted/unconfirmed; fixed mission-file tip references no longer matched the observed integration tip in 9 of 18 active mission files scanned. Git lane-evidence is currently the most durable relay, but depending on it increases commit velocity and CI cost.
2. **Evidence density is high enough to strain the CI/evidence economics.** In the window there were 187 commits in 399.9 minutes (28.1 commits/hour); 105 (56.1%) were `lane-evidence(...)` commits. The heavy-CI gate changed 8 times in 99.9 minutes, with the first four changes landing within 11.7 minutes. This rapid iteration closed real holes but also shows that cost pressure caused security-critical validation policy to be changed under fire.
3. **Validation machinery is now itself a high-risk review surface.** Release Tester found the RC CI-gate evidence harness not authoritative despite canonical gate probes passing: 7/18 adversarial evaluator probes mismatched doctrine, including vacuous chain evidence and missing exact-SHA provenance. Angel independently corroborated the fail-open collection mechanism at source.
4. **Scanner progress is fast but repeatedly hits self-reference, provenance, and environment edges.** At least 29 commit subjects in the window contain case-insensitive `scan` (a lower-bound text probe). A five-commit self-reference/redaction chain occurred within 42.0 minutes. Separately, scan registry line pins drifted after a legitimate SQL move, and a scan-300 hash adjudication initially misunderstood which text representation was hashed.
5. **Portability and fresh-runtime assumptions recur.** Concrete instances include a Windows entrypoint guard that produced a vacuous green, CRLF fixture hash corruption, POSIX-only `npx` invocation assumptions, path-normalization fixes, and migration 0027 lacking an aggregate exclusion at the pinned analysis tip (`db/migrations/0027_backup_search_path_hardening.sql:40-46` at `b704162`; fixed post-window in `e4cce1f`).
6. **The most important positive pattern is adversarial reproduction plus independent corroboration.** Measured find-to-fix/independent-verification loops were 13.3 to 52.7 minutes in the scanner examples recomputed here. Runtime fail-closed controls also worked when a forbidden credential was accidentally introduced. These practices should be preserved explicitly.

## 1A. Post-window update observed before publication

While this report was being prepared, the integration branch advanced from `b704162` to `6fd299a` (49 commits). The analysis above remains pinned to `b704162`; this addendum prevents time-sensitive recommendations from being read as current state.

Verified post-window facts at `6fd299a`:

1. **Migration 0027 is fixed now.** `e4cce1f` added the exact aggregate exclusion; current `db/migrations/0027_backup_search_path_hardening.sql:40-47` now includes `and p.prokind = 'f'` at line 46. Angel records closure at `lane-evidence/angel/heartbeats.md:181-184`. The defect discussion in section 6 is therefore historical evidence about the recurrence class, not an open defect at `6fd299a`.
2. **The export-governance SECURITY DEFINER remediation landed and passed protected heavy CI.** `411e31b` plus wiring restoration in `7230d55` were included in successful run `49734392939`; Noe records the first post-remediation green and its scope at `lane-evidence/noe/ci-green-baseline-2026-12-16.md:5-11`. Angel independently functionally verified positive/negative actor controls at `lane-evidence/angel/heartbeats.md:162-170` and search-path/direct-read probe details at `lane-evidence/angel/heartbeats.md:171-180`.
3. **CI cost policy changed again after the first green.** `42fe9e0` added an evidence-only own-diff fast path, now visible at `scripts/ci-heavy-gate.py:68-91`. Security's relay at `lane-evidence/noe/security-relay-2026-12-16.md:17-21` judges it sound only because push grouping is per-SHA and push cancellation is disabled, and explicitly warns that this coupling is load-bearing. `0263383` added a unit-level invariant pin, and `de7c725` then implemented a CI-enforced `scan:ci-concurrency` scanner. Pluto's evidence states the invariant at `lane-evidence/pluto/ci-concurrency-scan.md:18-30`, exact enforced behavior at `lane-evidence/pluto/ci-concurrency-scan.md:36-41`, and positive controls at `lane-evidence/pluto/ci-concurrency-scan.md:43-58`. This is a strong positive example of the mechanization doctrine being applied quickly.
4. **MC-04 is no longer greenfield.** `9661410` implemented `scan:evidence-artifacts`, and `08f02b9` hardened its content classification before this report was pushed. Pluto's evidence at `lane-evidence/pluto/evidence-artifact-size-scan.md:18-31` describes exact behavior, `lane-evidence/pluto/evidence-artifact-size-scan.md:48-55` records a real non-vacuity failure and gzip remediation, and `lane-evidence/pluto/evidence-artifact-size-scan.md:77-97` records validation. Treat the MC-04 spec below as a conformance/review checklist and possible extension spec, not as a request to duplicate the scanner.
5. **Scanner reanchoring is already being exercised.** `6eff9c6` reanchored escrow exemptions after validation-helper extraction. This supports the MC-05 direction: exact pins can be maintained mechanically when the reanchor path is used.
6. **The escrow interest concurrency shape still appears present after the post-window refactor.** At `6fd299a`, `lib/actions/escrow.ts:235-270` still performs balance/period reads and `max(sequence_number)+1` allocation without a prior account lock or idempotency key in `payEscrowInterestAction`; the diff from `b704162..4a43119` only extracted the positive-cents validator and the shape was unchanged through `6fd299a`. This is a quick source inspection, not a new full audit, but it means MC-02 remains relevant.
7. **Lane-clone custody was confirmed as a genuine post-window issue.** Noe's relay at `lane-evidence/noe/coordination-relay-2026-12-16.md:26-32` flagged Data Analyst possibly reusing Metric's clone; CTO host verification at `lane-evidence/cto/lane-liveness-verification-2026-12-16.md:16-17` then confirmed a collision variant in which Data Analyst's newest write was inside `lane-evidence/gino/`, and routed preservation/reconciliation without deletion or rewrite. This is direct post-window confirmation of the MC-08/mission-state class.
8. **Branch silence is not a reliable liveness signal.** CTO host verification at `lane-evidence/cto/lane-liveness-verification-2026-12-16.md:3-14` found no stalls among flagged lanes and attributes part of the liveness alarm to evidence-batching policy. This is further evidence that coordination state must be explicit and machine-parseable rather than inferred from commit recency alone.

Inference: the fleet is already moving in the direction of this report's recommendations. The highest-value Coach contribution is therefore not to restate already-landed work as new, but to convert the recurring doctrine into precise conformance checks and close the remaining financial/security/runtime gaps.

## 2. Class A — control-plane fragmentation and delivery uncertainty

### Verified facts

- Coordinator-stream/write-permission friction appears in many independent evidence streams. My refined text probe found **15 files, 16 matching lines, 7 lanes** (`alva, angel, arsen, atlas, gino, noe, pluto`); verbatim output is in section 10.2. Examples:
  - `lane-evidence/angel/heartbeats.md:3-5` records fallback to file-based heartbeats after stream write failure.
  - `lane-evidence/noe/security-relay-2026-12-15.md:3` records direct cloud writes returning HTTP 403.
  - `lane-evidence/pluto/gate-c-scanner-evasion-remediation.md:144` records stream transport remaining 403.
- The newest CTO routing itself had delivery uncertainty:
  - `lane-evidence/cto/routing-directives-2026-12-16.md:1-3` says mission-file writes hit repeated host permission interruptions and uses the evidence stream as a binding broadcast.
  - `lane-evidence/noe/coordination-relay-2026-12-16.md:7` says the Alva mission append completed with `aborted: true`, `exit_code: null`, and no success marker.
  - `lane-evidence/noe/coordination-relay-2026-12-16.md:24` says Devin Coach/Pluto mission writes were not independently confirmed.
  - At my local poll after fetching `b704162`, `C:\Users\scara\lane-missions\devin-coach.txt` still did not contain the literal `MECHANIZATION PRIORITY THREAD`; command output is in section 10.7. This is time-bound and may change when the interrupted host write is retried.
- The fleet compensates by pushing evidence to git. That is auditable, but in this window it contributed to 105 lane-evidence commits out of 187 total commits.

### Inference — root cause

The fleet has at least three control-plane channels — cloud session messages, host mission files, and git evidence — but no single delivery invariant or acknowledgement protocol. When one channel fails, lanes correctly fall back to another, yet there is no machine-checkable state machine for `sent -> received -> acknowledged -> started -> evidence landed`. The result is both duplicated coordination traffic and uncertainty about whether high-priority routing exists.

### Recommendation

Adopt the mission-state amendment in `proposals/mission-amendment-state-and-ownership.md`: unique routing IDs, exactly-one implementation owner, acknowledgement evidence, explicit supersession, and a machine-parseable current-state block. Treat git evidence as the durable fallback record, but do not require a new commit for every heartbeat when no state changed.

## 3. Class B — mission-state, clone-ownership, and heartbeat staleness

### Verified facts

- A scan of 18 active mission files under `C:\Users\scara\lane-missions` at 2026-12-16T07:06:09Z found:
  - **9** contained fixed `tip=` values behind `b704162` at scan time;
  - **14** had explicit clone assignments and **4** had generic `clone or reuse` language;
  - therefore **4 of 18** lacked an exact lane-clone assignment at scan time.
  Verbatim output is in section 10.4. Some of those fixed values may have been intended as issue-time pins rather than live state; the defect is the missing label/state semantics, not necessarily the existence of a pin.
- Concrete examples inspected directly:
  - `C:\Users\scara\lane-missions\cyan-check.txt:1` gives Arsen an exact writable clone at `C:\Users\scara\lane-work\arsen` — a good explicit assignment, though the filename is a host codename rather than the lane name.
  - `C:\Users\scara\lane-missions\devin-coach.txt:4` only says `Clone or reuse a lane clone`, leaving ownership ambiguous.
  - `C:\Users\scara\lane-missions\cumbersome-fluorine.txt:1` still carried fixed `tip a48b6cf` when the scanned tip was `b704162`.
- The ambiguity is not theoretical. `lane-evidence/code-health/heartbeats.md:1-2` records that Code Health initially worked in the shared/metric clone, killed a perf-seed process that may have belonged to Metric, and accidentally appended to Metric's heartbeat file before understanding lane ownership.
- Gino's heartbeat stream repeated the Q6/open-obligation echo on lines 6-30 of `lane-evidence/gino/heartbeats.md`; the first occurrence in that contiguous range was 2026-12-15T16:05Z and the last was 2026-12-15T22:25Z, a 380-minute span. Verbatim count output is in section 10.5. This does **not** prove Q6 was stagnant; it proves the heartbeat format repeated an open obligation without a machine-checkable state transition or fresh owner/evidence field.
- Rob explicitly recorded queue-text staleness at `lane-evidence/rob/tip-20c54cb-verification.md:34-37`: the queue still cited tip `a48b6cf` while the live tip was `20c54cb`. That is a small example, but it is exactly the class of fixed-pointer drift that becomes expensive when multiplied across 18 lanes.

### Inference — root cause

Mission files and heartbeats are prose ledgers, not state machines. Fixed tips and repeated obligations are copy-forward conveniences, but readers cannot distinguish `still true`, `copied forward`, `superseded`, or `completed elsewhere` without expensive manual reconstruction. Clone ownership has the same problem: the mission template did not consistently require an exact writable home directory, so a lane can inherit a workspace that looks convenient but belongs to another lane.

### Recommendation

Adopt the mission-state amendment and add the low-cost mission/evidence lint specs MC-07/MC-08 in `proposals/machine-check-specs-1.md`. Require heartbeat obligation lines to carry owner, state, last-verified commit, evidence path, and next action; repeated echoes without a state update should lint as stale.

## 4. Class C — CI amplification, cost control, and evidence-provenance risk

### Verified facts

- Window velocity: **187 commits / 399.9 minutes = 28.1 commits/hour**. Lane evidence accounts for **105/187 = 56.1%** of commits. Verbatim output is in section 10.1.
- Heavy-CI policy changed rapidly:
  - `3f23f48` 2026-12-15T23:41:31Z — gate heavy battery behind docs-only detection;
  - `9020c19` 23:43:07Z — stop push runs cancelling in-flight heavy validation;
  - `f2e8512` 23:50:42Z — close superseded-push coverage hole;
  - `d7e27f1` 23:53:11Z — repair workflow syntax;
  - `67d22bb` 2026-12-16T00:43:33Z — nearest-green-ancestor cumulative baseline;
  - `5912bd4` 00:49:28Z — document weakest-link caveat;
  - `3e65ba2` 00:56:28Z — restrict baseline anchoring to push-event runs;
  - `3ee0de8` 01:21:25Z — add workflow-dispatch forcing.
  The first four landed in **11.7 minutes**; all eight span **99.9 minutes**. Verbatim output is in section 10.3.
- Release Tester's branch inventory at collection time counted 290 branch-filtered runs: 61 successful pushes, 86 failed pushes, 138 cancelled pushes, 4 in-progress pushes, and 1 failed pull-request run (`lane-evidence/release-tester/rc-harness-verification.md:31`). This is a historical snapshot, not a current inventory.
- Noe documented the original starvation/cancellation pattern and cost-control context at `lane-evidence/noe/ci-starvation-observation.md:7-10` and the cancellation/coverage/compute-efficiency sequence at lines 24-63.
- The current gate has explicit fail-closed intent in `scripts/ci-heavy-gate.py:4-15`, API failure fallback at lines 68-83, no-green-ancestor fallback at lines 102-108, empty-diff fallback at lines 118-120, and machine-read carve-outs at lines 32-39. It also carries an accepted weakest-link caveat at lines 11-15: one misclassification can propagate forward inductively until the RC spine re-runs all gates.
- Release Tester's verdict is explicit at `lane-evidence/release-tester/rc-harness-verification.md:10-18`: **FAIL** despite 17/17 unit tests and 15/15 canonical-gate probes passing. Defects include empty `chainEvidence` pass, skipped validate jobs misrepresented as executed, absent exact-commit SHA binding, malformed provenance acceptance, and collector fabrication/fallback behavior; see lines 35-51 and 114-163.
- Angel independently corroborated the root mechanism at source in `lane-evidence/angel/heartbeats.md:143-150`: one unpaginated `/actions/runs?per_page=100` read plus swallowed fetch failure can produce `chainEvidence=[]`, yielding a vacuous CIG-004 pass; Angel also notes the canonical `ci-heavy-gate.py` itself held in 15/15 probes.
- Large evidence artifacts are materially inflating canon history. At `b704162`, `lane-evidence/release-tester` totals 5,133,397 bytes and `lane-evidence/avatar` totals 12,305,644 bytes; largest-file output is in section 10.6. CTO's new artifact policy is at `lane-evidence/cto/routing-directives-2026-12-16.md:14-15`.

### Inference — root cause

The fleet optimized CI cost while the correctness/provenance model was still being discovered. Each individual fix responded to a real hole, but the iteration sequence shows that the invariant, threat model, and adversarial test matrix were not fully specified before the first cost-control landing. Meanwhile, evidence-producing lanes are rewarded for durable artifacts but until now had no size/storage-shape contract, so raw API captures naturally entered permanent git history.

### Recommendation

Treat CI/evidence machinery as security-critical production code. Adopt `proposals/playbook-ci-provenance-change.md` and machine-check spec MC-01. Require exact-SHA binding, schema validation, fail-closed unknowns, adversarial fixtures for retracted reruns/manual dispatch/cancelled/superseded runs, and a cost-impact statement before landing changes. Use MC-04 as the conformance/review checklist for the artifact scanner that landed post-window in `9661410`, rather than duplicating that implementation.

## 5. Class D — scanner self-reference, provenance, and registry fragility

### Verified facts

- Scanner activity was dense: **29 commit subjects** in the window contain case-insensitive `scan`. This is a lower-bound text probe because related commits such as `9b2255c fix(scrub-inventory)` do not contain the word `scan`; it is not a semantic implementation count. Output is in section 10.1.
- A concrete self-reference/redaction chain occurred within 42.0 minutes:
  - `a13fdd2` 2026-12-16T03:09:46Z — keep scrub scanner controls secret-scan clean;
  - `a9c563c` 03:11:37Z — avoid scrub escape-control host-path false positive;
  - `6e4e069` 03:27:43Z — redact scanner evasion fixture literal;
  - `19da1a4` 03:46:46Z — redact Angel scanner fixture literal;
  - `401b43e` 03:51:48Z — UNC-shape false positive in reanchor regex literals.
  `401b43e` explicitly classifies itself as the same self-reference cleanup class as `a13fdd2`/`a9c563c` in its commit message.
- Viktor's scan-009..012 refresh documents exact line drift after `a56a0ac`: stale exemptions went 4 to 0 after re-pinning, and the note recommends deterministic re-anchor tooling rather than weakening exact matching (`lane-evidence/viktor/scan-009-012-line-ref-refresh-7a63e22.md:5-12`, `21-24`, `77-107`).
- The scan-300 episode shows hash-provenance confusion even among careful lanes. `lane-evidence/noe/scan-300-hash-correction-2026-12-16.md:5-10` records that Security initially rejected registration based on an inner-SQL hash, while Noe proved fixture-callback registrations hash the normalized full callback text and the existing hash was correct. No incorrect re-pin was pushed.
- The positive closure loop was fast and independently verified:
  - NUL finding `000d2f0` to fix `9b2255c`: **28.1 minutes**;
  - Windows host-path vacuity flag `cff26b9` to fix `c67b627`: **13.3 minutes**;
  - Gate-C fix `80dc58c` to independent PASS evidence `736069b`: **24.5 minutes**;
  - Gate-C fix to heavy-CI closure evidence `d42a086`: **52.7 minutes**.
  Verbatim output is in section 10.8.

### Inference — root cause

The scanner corpus contains offensive-looking fixtures by design. Without a self-reference protocol, positive controls, evidence literals, and scanner implementation strings are indistinguishable from the defects they are meant to detect. Registry provenance is similarly under-specified: line pins, SQL-text hashes, full-callback hashes, and artifact hashes are different evidence types but are easy to conflate in prose adjudication.

### Recommendation

Adopt `proposals/playbook-scanner-registry-change.md` and implement MC-05. Every scanner/registry change should declare the hash domain, use deterministic reanchor tooling for line drift, encode positive controls so they do not self-trip, and include a non-vacuity control in the same commit.

## 6. Class E — portability, fixture-byte fragility, and fresh-runtime gaps

### Verified facts

- Windows entrypoint guard: `scripts/host-absolute-path-scan.ts` originally compared `process.argv[1]` using a POSIX-style idiom; on Windows `C:` parses as a URL scheme, so the command exited 0 without scanning. Angel's evidence is at `lane-evidence/angel/heartbeats.md:30-38`, with independent detail in `lane-evidence/rob/tip-b7bd982-verification.md:18-27`; the correction idiom is `pathToFileURL(path.resolve(process.argv[1])).href`, fixed in `c67b627`.
- CRLF fixture fragility: `lane-evidence/angel/queue2-simulation-verification.md:44-51` records that `synthetic-datatruck-lifecycle.csv` was committed LF but a Windows worktree materialized CRLF, changing the hash; LF-normalized bytes matched the pin. Arsen independently documented the same noise class at `lane-evidence/arsen/q1-tms-framework-evidence.md:56-60`.
- POSIX shell assumptions: Rob records that canonical scanner invocation through `spawnSync npx` is POSIX-oriented on Windows because Node cannot directly spawn `.cmd` shims in the same way, requiring a node/`tsx` replication harness (`lane-evidence/rob/q1-q3-scan-integrity-and-export-governance.md:11-14`, `98-102`).
- Path normalization/self-scanning required multiple small corrections: `a9c563c`, `f381169`, and `3bf2d27` are explicit test/scanner portability commits; `3aeb6f5` and `d4a7105` hardened host-path scanning.
- Migration 0027 remains a fresh-runtime hazard at the pinned analysis tip `b704162`: `db/migrations/0027_backup_search_path_hardening.sql:40-46` iterates `pg_proc` rows owned by `current_user` in `public` but has no `p.prokind = 'f'` filter. Post-window commit `e4cce1f` fixed this exact line; see section 1A. Rob's reproduction at `lane-evidence/rob/tip-7971e57-verification.md:27-31` shows citext `min/max` aggregates cause `"public.min" is an aggregate function` on fresh databases; Atlas independently reproduced the defect and recommended the same one-line filter at `lane-evidence/atlas/uat-execution/environment-baseline.md:21-25`. Angel later counted three independent corroborations at `lane-evidence/angel/heartbeats.md:86-91`.

### Inference — root cause

Most fleet verification happens in POSIX-like CI or in already-migrated databases, while several lane hosts are Windows worktrees with CRLF and `.cmd` shim behavior. The feedback loop catches these issues, but only after a lane manually hits them. Hash-pinned byte artifacts are especially sensitive because semantically identical text can have different bytes.

### Recommendation

Adopt the portability preflight in `proposals/playbook-scanner-registry-change.md` and implement MC-06. Scanner entrypoints must have a Windows smoke control; hash-pinned text fixtures need explicit EOL normalization or binary-safe extraction; fresh-database migration verification must include aggregate/extension cases.

## 7. Class F — static-registration vs runtime compatibility, and financial concurrency invariants

### Verified facts

- Export governance initially introduced unapproved request-path `systemDb` (`a028082`), then moved the count into `lib/audit.ts` (`864741d`). The static registration check passed, but the request runtime intentionally lacks `DATABASE_URL_SYSTEM`; run `49708252453` had 17 Playwright E2E failures. This sequence is documented in `lane-evidence/angel/heartbeats.md:61-64` and `76-81`, with the runtime failure analysis at `109-114`.
- Angel explicitly generalized the lesson at `lane-evidence/angel/heartbeats.md:109-116`: scanner-layer static verification was insufficient and future remediations need request-path runtime probes.
- The runtime trust boundary is real and fail-closed: `docs/PHASE13_RUNTIME_ACTOR_IDENTITY.md:68-71` excludes controlled credentials from the request-server contract and says startup fails closed if they are present; `docs/PHASE13_STAGING_DEPLOYMENT.md:29-35` repeats that they must not be added to runtime and validation hard-fails even when empty. Atlas accidentally confirmed this behavior in practice (`lane-evidence/atlas/continuous-verification-2026-12-16.md:57-63`).
- Rob's I-1 escrow interest race is visible in current source: `payEscrowInterestAction` at `lib/actions/escrow.ts:240-275` checks balance/period at lines 253-262 and allocates `max(sequence_number)+1` at line 263 without a prior `for update` account lock or idempotency key. In contrast, sibling flows lock accounts (`lib/actions/escrow.ts:389`, `:517`) and maintenance disbursement requires an idempotency key/source reference (`lib/actions/escrow.ts:445-448`). Angel independently corroborated this asymmetry in `lane-evidence/angel/heartbeats.md:128-135`.

### Inference — root cause

Static governance answers an important but narrower question than runtime correctness. A symbol can be registered, approved, typechecked, and still be unavailable or unsafe in the actual request process. Separately, financial invariants are cross-cutting: each action may look locally correct while lacking the lock/idempotency shape used by its siblings. Manual review does not scale reliably across the growing action inventory.

### Recommendation

Adopt `proposals/mission-amendment-nonvacuous-validation.md` and the financial concurrency review skill in `proposals/skill-financial-concurrency-review.md`. Implement MC-02 as a high-priority scanner/ratchet and MC-03 for security-boundary runtime conformance. Static registration passes must never be represented as request-path runtime compatibility without a runtime witness.

## 8. Positive practices that are working unusually well

1. **Fast adversarial find -> fix -> independent reproduce loops.** The measured scanner loops in section 5 were 13.3-52.7 minutes end to end. This is unusually strong fleet behavior and should be preserved.
2. **Independent corroboration is real, not rubber-stamping.** Angel independently verified Rob's I-1 race at source (`lane-evidence/angel/heartbeats.md:128-135`), seconded the RC-harness FAIL with source-level mechanism confirmation (`:143-150`), and reproduced scanner fixes. Atlas and Rob independently reproduced migration 0027.
3. **Bidirectional non-vacuity controls are already valued.** Pat's audit at `lane-evidence/pat/vacuous-pass-audit-2026-12-15.md:6-8` explicitly checked not just denials but positive/granted witnesses, so denial tests cannot pass merely because the system is broken.
4. **Runtime fail-closed controls work.** The request server refusing to boot with controlled credentials present is exactly the desired security posture; it turned a configuration mistake into immediate evidence instead of silent privilege expansion.
5. **Execution-blocking legal posture is uniform.** Gino verified 49/49 legal documents carried execution-blocking banner/document-ID/version controls (`lane-evidence/gino/execution-blocking-discipline-note.md:3-10`).
6. **Evidence culture is strong.** The same evidence density that stresses CI also made it possible to reconstruct precise timelines, correct hash adjudications before harm, and expose fail-open validation machinery before RC reliance. The goal should be better evidence shape and batching, not less evidence.
7. **Mechanization is already converging when the invariant is made explicit.** Post-window, Security identified the evidence-only fast path's load-bearing concurrency dependency; `0263383` pinned it in a unit test and `de7c725` added a CI-enforced scanner with positive controls. Pluto's artifact-size scanner likewise had a real non-vacuity failure and gzip remediation before green. Preserve this pattern: small machine ratchets landing beside the policy they protect.

## 9. CTO mechanization priority thread

CTO routing at `lane-evidence/cto/routing-directives-2026-12-16.md:8-10` makes review mechanization an explicit fleet priority and asks this lane to rank recurring manual review classes by reviewer-hours/week, mechanizability, and regression risk. Pluto implements scanner-class items; the RC evaluator fix itself is routed to Alva.

Reviewer-hour values below are **inference/planning estimates**, not measured telemetry. I estimated them from the number of lanes repeatedly touching the class, the need for source-level manual reconstruction, and observed recurrence during this 6.7-hour window. They should be replaced by real cycle-time telemetry once heartbeats become machine-parseable.

| Priority | Machine-check candidate | Manual review class / evidence | Est. reviewer-hours/week (inference) | Mechanizability | Regression risk if unreviewed | Recommended path |
|---:|---|---|---:|---|---|---|
| P0 | MC-01 RC/CI provenance conformance | Release Tester, Pat, Viktor, Angel manually reviewing evaluator semantics; 7/18 adversarial mismatches | 6-10 | High: deterministic fixtures + schema/invariant assertions | Release-critical: vacuous RC evidence can look authoritative | Alva fixes evaluator; Pluto can add evidence-format scanner after spec adoption |
| 1 | MC-02 financial mutation concurrency/idempotency ratchet | Rob manually classified ~120 actions; Angel manually corroborated escrow asymmetry | 5-8 | Medium-high: static SQL/action-shape scan plus targeted runtime probes | Financial-integrity critical: overdraft/double-posting class | Pluto scanner-class first per CTO priority order |
| 2 | MC-03 security-boundary runtime/env conformance | Manual reconstruction of static registration vs runtime credential topology | 4-6 | High for env/topology; medium for semantic privilege use | Security-critical: silent privilege or unavailable runtime path | Pluto/security lane joint |
| 3 | MC-04 evidence format and artifact-size conformance | Noe/CTO manually measuring large artifacts and adjudicating storage shape | 1-2 | Very high: deterministic file-size/hash/schema lint | Medium: canon bloat, slow clones, evidence omission pressure | Core scanner landed post-window in `9661410`; use spec for conformance/gap review |
| 4 | MC-05 scanner registry provenance/reanchor conformance | Viktor/Noe/Security manually adjudicating line pins and hash domains | 3-5 | High: deterministic parse/re-anchor/hash-domain lint | High: false exemptions or false rejections | Pluto |
| 5 | MC-06 portability/non-vacuity smoke | Rob/Angel manually discovering Windows/CRLF/spawn differences | 2-3 | Medium-high: fixed smoke matrix and byte normalization checks | Medium-high: vacuous greens and host-specific failures | Pluto plus CI maintainers |
| 6 | MC-07 mission/heartbeat staleness lint | Manual reconstruction of stale tips/open obligations/routing delivery | 1-2 | High once heartbeat schema exists | Medium: coordination drift and duplicate work | Devin Coach spec; CTO adopts format first |
| 7 | MC-08 lane-clone ownership/scratch hygiene lint | Code Health incident, Rob lane-hygiene audit, and post-window Data Analyst/Metric custody risk required manual reconstruction | 0.5-1 | High: path/process/evidence ownership lint | Medium-low operationally, high if credentials/scratch enter canon or lanes overwrite each other | Devin Coach spec; CTO adopts ownership rule first |

Precise input/invariant/fail-closed/positive-control specifications are in `proposals/machine-check-specs-1.md`.

## 10. Mechanical reproduction outputs

### 10.1 Commit distribution in primary window

Command:

```bash
python - <<'PY'
import subprocess,collections
base='bd7bb49'; head='b704162'
lines=subprocess.check_output(['git','log','--format=%H%x00%s',f'{base}..{head}'],text=True).splitlines()
subs=[x.split('\x00',1)[1] for x in lines if x]
le=[s for s in subs if s.startswith('lane-evidence(')]
nonle=len(subs)-len(le)
lanes=collections.Counter()
for s in le:
    lane=s.split('lane-evidence(',1)[1].split(')',1)[0]
    lanes[lane]+=1
scanner=[s for s in subs if 'scan' in s.lower()]
print('window',base+'..'+head)
print('total_commits',len(subs))
print('lane_evidence_commits',len(le))
print('non_lane_evidence_commits',nonle)
print('lane_evidence_share_pct',round(len(le)*100/len(subs),1))
print('lane_evidence_by_lane',','.join(f'{k}:{v}' for k,v in sorted(lanes.items())))
print('scanner_subject_commits_lower_bound',len(scanner))
PY
```

Verbatim output:

```text
window bd7bb49..b704162
total_commits 187
lane_evidence_commits 105
non_lane_evidence_commits 82
lane_evidence_share_pct 56.1
lane_evidence_by_lane alva:5,angel:21,arsen:4,atlas:1,avatar:1,code-health:2,cto:3,data-analyst:1,gino:26,noe:29,pluto:5,qa-engineer:1,release-tester:4,rob:1,viktor:1
scanner_subject_commits_lower_bound 29
```

Window duration command:

```bash
python - <<'PY'
import subprocess,datetime
def ts(c):
    s=subprocess.check_output(['git','show','-s','--format=%cI',c],text=True).strip()
    return datetime.datetime.fromisoformat(s).astimezone(datetime.timezone.utc)
a,b=ts('bd7bb49'),ts('b704162')
print('window_utc',a.isoformat(),b.isoformat())
print('span_minutes',round((b-a).total_seconds()/60,1))
print('commits_per_hour',round(187/((b-a).total_seconds()/3600),1))
PY
```

Window duration command output:

```text
window_utc 2026-12-15T23:32:01+00:00 2026-12-16T06:11:52+00:00
span_minutes 399.9
commits_per_hour 28.1
```

### 10.2 Coordinator transport friction probe

Command (the `devin-coach` exclusion prevents this report from self-matching; the original probe ran before this lane had files):

```bash
python - <<'PY'
from pathlib import Path
import re
pat=re.compile(r'coordinator-stream POSTs|coordinator stream POST|stream POST remains|stream transport remains 403|devin_session_interact.*HTTP 403|HTTP 403 Forbidden/Unauthorized|Direct cloud writes.*HTTP 403',re.I)
rows=[]
for p in Path('lane-evidence').rglob('*.md'):
    if 'devin-coach' in p.parts:
        continue
    txt=p.read_text(encoding='utf-8',errors='replace')
    ms=[(i+1,l.strip()) for i,l in enumerate(txt.splitlines()) if pat.search(l)]
    if ms: rows.append((p,ms))
lanes=sorted({p.parts[1] if len(p.parts)>2 else '?' for p,_ in rows})
print('transport_403_evidence_files',len(rows))
print('transport_403_matching_lines',sum(len(ms) for _,ms in rows))
print('transport_403_lanes',len(lanes),','.join(lanes))
print('files')
for p,ms in rows: print(str(p), 'lines='+','.join(str(i) for i,_ in ms[:8]))
PY
```

Verbatim output:

```text
transport_403_evidence_files 15
transport_403_matching_lines 16
transport_403_lanes 7 alva,angel,arsen,atlas,gino,noe,pluto
files
lane-evidence\alva\heartbeats.md lines=3
lane-evidence\alva\tms-adapter-framework-review.md lines=4
lane-evidence\angel\heartbeats.md lines=3,72
lane-evidence\arsen\heartbeat.md lines=3
lane-evidence\arsen\q1-tms-framework-evidence.md lines=6
lane-evidence\atlas\q1-evidence.md lines=7
lane-evidence\gino\esign-adapter-verification-note.md lines=23
lane-evidence\gino\execution-blocking-discipline-note.md lines=16
lane-evidence\gino\fuel-card-election-verification-note.md lines=22
lane-evidence\gino\reserve-escrow-verification-note.md lines=18
lane-evidence\gino\settlement-waterfall-verification-note.md lines=32
lane-evidence\noe\liveness-request-2026-12-16.md lines=3
lane-evidence\noe\security-relay-2026-12-15.md lines=3
lane-evidence\pluto\gate-c-scanner-evasion-remediation.md lines=144
lane-evidence\pluto\rr061-implementation-evidence.md lines=7
```

### 10.3 CI-policy commit timeline

Command:

```bash
python - <<'PY'
import subprocess,datetime
commits=['3f23f48','9020c19','f2e8512','d7e27f1','67d22bb','5912bd4','3e65ba2','3ee0de8']
rows=[]
for c in commits:
    s=subprocess.check_output(['git','show','-s','--format=%cI%x00%s',c],text=True,stderr=subprocess.DEVNULL).strip()
    t,sub=s.split('\x00',1)
    rows.append((datetime.datetime.fromisoformat(t),c,sub))
rows.sort()
for t,c,s in rows: print(c,t.astimezone(datetime.timezone.utc).isoformat(),s)
print('first_to_last_minutes',round((rows[-1][0]-rows[0][0]).total_seconds()/60,1))
print('first_four_minutes',round((rows[3][0]-rows[0][0]).total_seconds()/60,1))
PY
```

Verbatim output:

```text
3f23f48 2026-12-15T23:41:31+00:00 ci: gate heavy battery behind docs-only detection — documentation pushes skip DB/E2E, machine-read docs carve-outs still fully gated
9020c19 2026-12-15T23:43:07+00:00 ci: stop push runs cancelling in-flight heavy validation — cancellation retained for PR runs only
f2e8512 2026-12-15T23:50:42+00:00 ci: close superseded-push coverage hole — docs-only skip now requires parent's completed successful ci run (inductive coverage chain, fail-closed)
d7e27f1 2026-12-15T23:53:11+00:00 ci: repair coverage gate workflow syntax
67d22bb 2026-12-16T00:43:33+00:00 ci: nearest-green-ancestor coverage baseline — cumulative docs-only diffs skip heavy, supersession no longer negates compute savings
5912bd4 2026-12-16T00:49:28+00:00 ci: document inductive-chain weakest-link caveat in gate script (Pat/Noe review nit)
3e65ba2 2026-12-16T00:56:28+00:00 ci: restrict baseline anchoring to push-event runs — PR greens attest merge-tree not head-tree (Viktor sweep-9 refinement)
3ee0de8 2026-12-16T01:21:25+00:00 ci: add workflow_dispatch trigger — manual heavy-validation forcing path (gate treats non-push as heavy by design)
first_to_last_minutes 99.9
first_four_minutes 11.7
```

### 10.4 Mission-file scan

Command:

```bash
python - <<'PY'
from pathlib import Path
import re,datetime
print('scan_time_utc',datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ'))
base=Path('C:/Users/scara/lane-missions')
files=sorted(base.glob('*.txt'))
explicit=[]; generic=[]; neither=[]; fixed=[]
for p in files:
    s=p.read_text(encoding='utf-8',errors='replace')
    low=s.lower()
    clonepaths=re.findall(r'lane-work[\x5c]([A-Za-z0-9_.-]+)',s,re.I)
    clean=[x.rstrip('.') for x in clonepaths if x.rstrip('.')]
    has_explicit=bool(clean)
    has_generic='clone or reuse' in low
    if has_explicit: explicit.append((p.name,clean[0]))
    elif has_generic: generic.append(p.name)
    else: neither.append(p.name)
    if re.search(r'(?:current\s+)?tip\s+(?:of\s+)?[`]?[0-9a-f]{7,40}\b',s,re.I):
        m=re.search(r'(?:current\s+)?tip\s+(?:of\s+)?[`]?([0-9a-f]{7,40})\b',s,re.I)
        fixed.append((p.name,m.group(1)))
print('mission_files_present',len(files))
print('files_with_explicit_clone',len(explicit))
print('files_with_generic_clone_or_reuse',len(generic))
print('files_with_neither_explicit_nor_generic_clone',len(neither))
print('files_with_fixed_tip_reference',len(fixed))
print('fixed_tip_files',','.join(f'{n}:{t}' for n,t in fixed))
print('generic_clone_files',','.join(generic))
print('neither_clone_files',','.join(neither) if neither else 'none')
print('explicit_clone_map',','.join(f'{n}->{c}' for n,c in explicit))
PY
```

Verbatim output:

```text
scan_time_utc 2026-12-16T07:06:09Z
mission_files_present 18
files_with_explicit_clone 14
files_with_generic_clone_or_reuse 4
files_with_neither_explicit_nor_generic_clone 0
files_with_fixed_tip_reference 9
fixed_tip_files cumbersome-fluorine.txt:a48b6cf,cyan-check.txt:a48b6cf,deeply-mantis.txt:a48b6cf,foremost-balance.txt:a48b6cf,healthy-minnow.txt:a48b6cf,mildly-darkness.txt:a48b6cf,repeated-petalite.txt:a48b6cf,spot-expansion.txt:a48b6cf,young-peace.txt:a48b6cf
generic_clone_files code-health.txt,compliance.txt,data-analyst.txt,devin-coach.txt
neither_clone_files none
explicit_clone_map cumbersome-fluorine.txt->rob,cyan-check.txt->arsen,deeply-mantis.txt->viktor,foremost-balance.txt->pat,healthy-minnow.txt->atlas,metric.txt->metric,mildly-darkness.txt->angel,product-engineer.txt->product-engineer,qa-engineer.txt->qa-engineer,release-tester.txt->release-tester,repeated-petalite.txt->pablo,showy-viola.txt->gino,spot-expansion.txt->alva,young-peace.txt->avatar
```

### 10.5 Q6 heartbeat echo probe

Command:

```bash
python - <<'PY'
from pathlib import Path
import re,datetime
lines=Path('lane-evidence/gino/heartbeats.md').read_text(encoding='utf-8').splitlines()
pat=re.compile(r'Q6 (?:\(Alva waterfall\) )?still armed')
rows=[(i+1,l) for i,l in enumerate(lines) if pat.search(l)]
print('q6_open_obligation_echo_lines',len(rows))
for label,row in [('first',rows[0]),('last',rows[-1])]:
    i,l=row; ts=l.split()[0]
    print(label,i,ts,l[:100])
fmt='%Y-%m-%dT%H:%MZ'
a=datetime.datetime.strptime(rows[0][1].split()[0],fmt).replace(tzinfo=datetime.timezone.utc)
b=datetime.datetime.strptime(rows[-1][1].split()[0],fmt).replace(tzinfo=datetime.timezone.utc)
print('span_minutes',(b-a).total_seconds()/60)
print('line_numbers',','.join(str(i) for i,_ in rows))
PY
```

Verbatim output:

```text
q6_open_obligation_echo_lines 24
first 6 2026-12-15T16:05Z 2026-12-15T16:05Z Q5 COMPLETE: gate-c scanner remediation verdict PASS @verification - independent p
last 30 2026-12-15T22:25Z 2026-12-15T22:25Z continuous-role: dff4ce7 UAT-G00..G03 records corroborate execution-blocking unifo
span_minutes 380.0
line_numbers 6,7,8,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30
```

Interpretation limit: this proves repetition of an open-obligation echo, not whether the underlying obligation was actively being worked.

### 10.6 Evidence artifact sizes at `b704162`

Command:

```bash
python - <<'PY'
from pathlib import Path
for base in ['lane-evidence/release-tester','lane-evidence/avatar']:
    p=Path(base)
    if p.exists():
        total=sum(f.stat().st_size for f in p.rglob('*') if f.is_file())
        largest=sorted(((f.stat().st_size,str(f)) for f in p.rglob('*') if f.is_file()),reverse=True)[:5]
        print(base,'total_bytes',total)
        for n,f in largest: print(' ',n,f)
PY
```

Verbatim output:

```text
lane-evidence/release-tester total_bytes 5133397
  1554176 lane-evidence\release-tester\api-evidence\runs-branch-page2.json
  1552290 lane-evidence\release-tester\api-evidence\runs-branch-page1.json
  1548391 lane-evidence\release-tester\api-evidence\runs-global-page1-chain-input.json
  112491 lane-evidence\release-tester\api-evidence\branch-ci-inventory-summary.json
  31379 lane-evidence\release-tester\api-evidence\runs-head-sha-b7bd9823.json
lane-evidence/avatar total_bytes 12305644
  11389034 lane-evidence\avatar\scrub-scan-smoke\scrub-inventory-report.json
  903057 lane-evidence\avatar\scrub-scan-smoke\scrub-inventory-report.md
  3136 lane-evidence\avatar\2026-12-15-q1-esign-vendor-genericization.md
  3085 lane-evidence\avatar\nul-byte-evasion-fix.md
  3047 lane-evidence\avatar\q4-scrub-inventory-scanner.md
```

### 10.7 Local mission-file routing check after `b704162` fetch

Command:

```bash
python - <<'PY'
from pathlib import Path
import re
p=Path('C:/Users/scara/lane-missions/devin-coach.txt')
s=p.read_text(encoding='utf-8',errors='replace')
print('mechanization_priority_thread_present','MECHANIZATION PRIORITY THREAD' in s)
print('routing_section_line_present',bool(re.search(r'(?m)^== CTO ROUTING ==',s)))
print('bytes_after_universal_newline_decode',len(s.encode()))
PY
```

Verbatim output:

```text
mechanization_priority_thread_present False
routing_section_line_present False
bytes_after_universal_newline_decode 2505
```

This is a timestamped mutable-file observation, not durable canon; the mission file may be corrected later. The regex checks for a routing header at line start so the generic doctrine sentence containing the inline phrase `== CTO ROUTING ==` does not count as an actual routing section.

### 10.8 Fast feedback-loop timings

Command:

```bash
python - <<'PY'
import subprocess,datetime
pairs=[('NUL finding->fix','000d2f0','9b2255c'),('host-path vacuity flag->fix','cff26b9','c67b627'),('gate-c fix->independent PASS evidence','80dc58c','736069b'),('gate-c fix->heavy-CI closure evidence','80dc58c','d42a086')]
def ts(c):
    s=subprocess.check_output(['git','show','-s','--format=%cI',c],text=True).strip()
    return datetime.datetime.fromisoformat(s)
for name,a,b in pairs:
    d=(ts(b)-ts(a)).total_seconds()/60
    print(name,round(d,1),'minutes')
PY
```

Verbatim output:

```text
NUL finding->fix 28.1 minutes
host-path vacuity flag->fix 13.3 minutes
gate-c fix->independent PASS evidence 24.5 minutes
gate-c fix->heavy-CI closure evidence 52.7 minutes
```

## 11. Immediate adoption package

The following exact-text proposals accompany this report:

1. `proposals/mission-amendment-state-and-ownership.md` — mission/routing state, unique ownership, heartbeat schema, stale-tip/obligation controls.
2. `proposals/mission-amendment-nonvacuous-validation.md` — non-vacuous validation evidence standard.
3. `proposals/machine-check-specs-1.md` — precise MC-01 through MC-08 machine-check specs.
4. `proposals/playbook-ci-provenance-change.md` — change protocol for CI/evidence machinery.
5. `proposals/playbook-scanner-registry-change.md` — scanner/registry/self-reference/portability protocol.
6. `proposals/skill-financial-concurrency-review.md` — reusable review skill for financial mutation concurrency/idempotency.

Highest-value first adoption in my judgment: mission-state ownership amendment plus MC-02 financial concurrency ratchet. The RC evaluator fix is already routed separately and should remain P0, but it is not a substitute for the financial/security scanner backlog.
