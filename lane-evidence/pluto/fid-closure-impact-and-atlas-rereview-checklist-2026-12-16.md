# Pluto closure-impact adjudication — FID-1..FID-6 and Atlas completion checklist

**Author:** pluto | **Date:** 2026-12-16 | **Observed integration tip:** `20d52b7`
**Scope control:** read-only adjudication and preparation only. No collector execution, no GitHub API use, no database access, no driver execution, and no re-review of Atlas's mid-phase implementation.
**Closure boundary:** Security has formally endorsed RT-CIG-01..07 closure based on Viktor+Angel live evidence. This note does **not** reopen that closure. It classifies the downstream impact of my static FID findings only.

## Executive verdict

None of FID-1..FID-6 is a release-blocking pre-freeze defect under the formal RT-CIG closure. The core reason is exact-commit/exact-tree semantics plus the final RC spine: a same-SHA foreign-ref run cannot validate a different tree, and final heavy validation on the freeze commit independently revalidates the release candidate even if historical skip-chain provenance is imperfect.

The correct disposition is narrower:

- **FID-1:** provenance reporting gap, post-freeze hardening unless CTO elevates branch identity to a formal validation invariant;
- **FID-2:** partially covered empirically, but not fully; residual collector state-machine tests are post-freeze hardening;
- **FID-3:** requires CTO doctrine decision because no explicit append-only/no-force-push fleet invariant is committed, even though ordinary fleet practice is direct-push linear;
- **FID-4/FID-5/FID-6:** post-freeze hardening or already covered in part by Viktor's probe corpus.

## FID impact table

| Finding | Closure-impact adjudication | Rationale and required action |
|---|---|---|
| **FID-1 — exact-head run branch identity dropped** | **Post-freeze hardening / provenance reporting gap; not a release-blocking validation hole. CTO doctrine decision only if branch identity itself is intended as a hard invariant.** | Exact-head schema binding means every accepted run attests the same immutable commit/tree. A same-SHA push on another branch does not validate different content. For push events the workflow definition is also commit-bound. Therefore the gap is auditability of intended-ref provenance, not evidence of the wrong tree. It is not empirically closed: Viktor/Angel did not probe foreign-branch rows. Smallest later repair remains per-row `headBranch` emission plus one foreign-branch control. CTO should state whether integration-branch membership is merely reviewer context or a required invariant; only the latter would elevate it. |
| **FID-2 — collector terminal state machine not directly unit-tested** | **Partially empirically covered by Viktor/Angel; residual post-freeze hardening, not release-blocking.** | Viktor round 3 supplies a real end-to-end pass with `heavy_baseline_reached`, complete termination, 12 links, exact terminal SHA/depth metadata, and valid own-diff chain evidence. Viktor's probe corpus also tests evaluator rejection of missing/non-terminal/incomplete termination objects. Angel's heartbeat says a depth-300 termination run was in-flight; at observed tip `20d52b7` I did not find a final canon artifact proving completion. Even if completed, a real-data happy path cannot cover root exhaustion, depth exhaustion, API failure, or branch-filter behavior. Those untested paths fail closed by design, so this does not reopen closure. Post-freeze: extract/inject the collector reducer and add the seven state-machine fixtures I listed. |
| **FID-3 — linear-history assumption behind own-diff reconstruction** | **Requires CTO doctrine decision; not release-blocking under final-heavy-validation spine.** | Ordinary fleet practice is direct-push linear, and the blueprint explicitly scoped `nearestPushBoundary` to linear direct-push history. For normal multi-commit pushes Viktor's real-data pass empirically confirms the model. However I did not find a committed fleet rule declaring the integration branch append-only/no-force-push. Security's earlier baseline endorsement explicitly treated non-ancestor/force-push ambiguity as a fail-heavy hazard, so linearity is not yet a formal accepted invariant. Viktor's round-3 statement that divergence is over-inclusive/null is true for ordinary linear history but not universally true after a nonlinear rewrite: tree-to-tree diffs can omit code that existed only in the discarded `before` state. Because final RC heavy validation revalidates the exact final tree, this is not a pre-freeze release blocker. CTO should either declare `no force-push/nonlinear rewrite on the integration branch` a binding invariant or require exact `before`-SHA capture in future hardening. |
| **FID-4 — stale collector usage comment** | **Post-freeze documentation hygiene.** | Parser behavior is correct and fail-closed; only the comment omits required `--branch`. No validation impact. |
| **FID-5 — missing schema/non-vacuity edge controls** | **Already empirically covered in part; remaining items post-freeze hardening.** | Viktor's r2 corpus independently covers several gaps I flagged, including terminal `depthRequested=0`, malformed status, checkout SHA differing from RC SHA with ancestor=true, wrong paths, uppercase hashes, dirty/shallow/non-ancestor provenance, empty/self-only chains, null own-diff fields, empty own diff, and cumulative-null positive behavior. Remaining unclosed micro-controls are mixed-capitalization same-value log lines, malformed non-hex `ownDiffBaseSha`, empty branch label, malformed checkout SHA, and negative `ancestorsInspected`. These are small regression additions, not release blockers. |
| **FID-6 — duplicate `(runId,runAttempt)` uniqueness unchecked** | **Post-freeze hardening.** | Viktor already classified this as minor residual hardening. Real collector rows come from GitHub rather than fabricated input, and the final evaluator schema remains fail-closed in material respects. Add uniqueness validation later; it does not reopen RT-CIG closure. |

## Net pre-freeze impact

1. **No FID item should delay RT-CIG closure or freeze sequencing by itself.**
2. The only decision needed is doctrinal: whether the integration branch is formally append-only/no-force-push. That decision can be a one-line CTO ruling referencing Security's existing force-push ambiguity concern.
3. FID-1/FID-2/FID-5/FID-6 should enter the post-freeze hardening backlog as a single small harness-hygiene batch rather than piecemeal churn.
4. Any future change to exact-tree semantics, workflow definition binding, or branch-protection requirements would require re-adjudication; none is implied by this note.

## Atlas harness-v2 completion re-review checklist — prepared only, not executed

Do not start this review until Atlas explicitly claims harness-v2 completion and names the final implementation commit. Atlas is currently mid-phase; the presence of phase-1/phase-2 commits is not a completion claim.

### A. Intake and scope pinning

- [ ] Record Atlas's exact completion claim, final commit SHA, integration parent, and whether the tree is clean.
- [ ] Inventory every commit/file changed since the reviewed baseline without executing drivers or touching a database.
- [ ] Identify which prior blueprint items Atlas claims closed, deferred, or rejected; require explicit disposition rather than inferring from commit text.
- [ ] Reconcile all concurrent evidence claims against committed files, especially any “validated end-to-end” claim that lacks hash-bound raw artifacts.

### B. v1 elimination and executable inventory

- [ ] Enumerate every `exec-*.mjs` and emitter in the harness directory.
- [ ] Prove each executable either imports/invokes harness2 safety/config or is non-executable tombstone documentation.
- [ ] Verify v1 cannot be used as a bypass: module import or any exported operational function fails closed before host/password/database work.
- [ ] Scan for hardcoded host paths, fixed ports, `lease_purchase_os_atlas` defaults, fixed migration metadata, fixed UUID subjects, credential literals, and scratch-file dependencies.

### C. harness2 configuration and mutation preflight

- [ ] Verify `beginUatRun({ name, mutating })` or equivalent is the single entry point for all mutating drivers.
- [ ] Verify config validation requires explicit disposable DB name, loopback app/db hosts, injected password files/env, and no module-import-time side effects.
- [ ] Verify psql execution uses argument-array `execFileSync`-style invocation with `PGPASSWORD` in child environment only, never command line or committed literal.
- [ ] Verify preflight proves exact `UAT_RC_SHA`, clean/full checkout, production-shaped server/build identity, request-server credential-boundary attestation, disposable DB naming, synthetic canaries, and full migration filename+SHA-256 manifest equality — not latest migration only.
- [ ] Review negative controls proving wrong DB name, dirty tree, missing attestation, migration mismatch, non-synthetic canary, and controlled credential presence all fail before mutation.

### D. Deterministic canon inputs and driver coverage

- [ ] Recompute or inspect hashes for `eg-meta.json`, `eg-sections.json`, synthetic PDF, generators, and `.gitattributes` encoding pins.
- [ ] Verify drivers consume canon inputs rather than copied literals.
- [ ] Map executable coverage to all required G00-G14 and EG-01..EG-37 evidence surfaces; identify manual-only gaps explicitly.
- [ ] Verify chain modes generate dynamic contract/workflow/envelope/recipient/session IDs and record them in structured output.
- [ ] Verify no dynamic-chain mode reuses fixed output filenames or silently overwrites another mode's evidence.

### E. Chain-fresh correctness

- [ ] Check G04/G05 assertions exist and are non-vacuous, not merely chain completion narration.
- [ ] Check contractor consent baseline is explicit in a fresh database and no persistent prior consent invalidates G06.
- [ ] Check envelope/recipient row selection is deterministic and recipient-scoped.
- [ ] Check G13 suspend/restore uses `try/finally` or equivalent restoration safety.
- [ ] Check decline validation evidence distinguishes controlled validation feedback from crash and valid terminal decline.
- [ ] Check execution blockers and document/envelope counts are asserted against run-discovered expectations, not hardcoded 23/49 assumptions unless independently derived.

### F. G12 exact byte/hash/purpose correlation

- [ ] Verify all 12 report/format combinations are covered.
- [ ] Verify binary response bytes are preserved as hash-addressed artifacts with byte length and content type.
- [ ] Verify audit action names include the current `legal_` prefix.
- [ ] Verify every request uses a unique purpose token and audit correlation requires exactly one row matching that purpose, with hash and byte-length equality.
- [ ] Verify latest-row-only correlation is absent.
- [ ] Verify unauthenticated export probe fails closed without artifact bytes or evidence rows.
- [ ] Verify controlled rate-limit negative probe is arranged after positive exports and proves rejection, zero artifact bytes, zero success rows for the negative purpose, and durable preexisting rate count.
- [ ] Verify no raw export bytes are committed contrary to artifact-size policy; hash/evidence references must be sufficient for independent review.

### G. EG and emitter semantic binding

- [ ] Verify EG results bind mapped document IDs, checklist states, blocking effects, UI probe evidence, and applicable G14 cross-references to canon metadata.
- [ ] Verify emitter inputs consume the measured v2 environment/result schema rather than scratch paths or top-level stale commit fields.
- [ ] Verify no hardcoded Atlas/0236/3110 metadata remains in emitted evidence.
- [ ] Verify emitted markdown is generated from machine JSON and is not itself the authority.
- [ ] Verify artifact truncation cannot remove required proof; large artifacts are hash-bound or compressed according to policy.

### H. Output schema, scanner checks, and non-vacuity

- [ ] Verify run output schema includes run ID, driver, mode, exact commit, environment, preflight, timestamps, object IDs, and artifact refs with SHA-256/byte length/content type.
- [ ] Verify harness self-provenance includes hashes of harness2, every contributing driver, emitters, canon inputs, scanner implementation, and UAT contract document.
- [ ] Check scanner/ratchet coverage for v1 imports, hardcoded metadata, missing beginUatRun, wrong audit action, latest-row correlation, scratch dependency, missing artifact refs, and unpinned drivers.
- [ ] Require positive controls that pass a correct fixture and negative controls that fail on each evasion class; scanner absence or zero matches must itself fail where matches are required.
- [ ] Run only static scans/tests unless separately authorized; no driver execution and no database access during this re-review phase.

### I. Re-review verdict format

The completion review should end with exactly one of:

- **STATIC PASS — ready for controlled fresh-DB rehearsal**: all wiring/static controls conform; execution authorization still separate;
- **STATIC FAIL — bounded defects**: severity-ranked file/line findings and smallest repairs;
- **INCOMPLETE CLAIM — do not review yet**: Atlas has not actually completed the claimed scope or evidence is internally contradictory.

Even a static pass does not authorize RC-G24 execution. The separate freeze gate remains fresh disposable DB provisioning, exact freeze commit, production-shaped server attestation, controlled driver execution, machine rollup generation, and independent Viktor/Angel/Release Tester verification.

## Bottom line

FID findings should become a small post-freeze hardening batch plus one CTO doctrine decision on append-only integration history. They do not disturb Security's RT-CIG closure. Atlas should not be re-reviewed until it explicitly claims completion; the checklist above is the exact static gate to apply at that point.
