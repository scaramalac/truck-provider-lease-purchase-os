# Devin Coach — fleet process flash 2026-12-17 #6

**Generated:** 2026-12-17 ~17:50 UTC
**Observation anchor:** canon `caaa6bf6`; local lane-custody audit at ~17:32 UTC (canon reference `3c33e8c7`)
**Scope:** urgent coordination finding. Canon-invisible lane work is no longer theoretical: it is producing duplicate implementation, hidden material evidence, and inflated lane-health signals. This is now a higher-priority batch risk than the remaining scanner iteration mechanics.

## 1. Dark local work is real and is already colliding with canonical assignments

A read-only local lane audit shows a sharp divergence between session activity and canonical coordination state (`lane-evidence/devin-coach/local-lane-custody-audit-2026-12-17.md:1-12`):

| lane | canonical state at audit | local state at audit | process significance |
|---|---|---|---|
| `code-reaper` | no canonical lane directory | 5 local commits ahead plus 7 dirty lane-evidence entries | scan-365/366 disposition implementation and dead-code patch work invisible to fleet |
| `space` | no canonical lane directory | 2 local commits ahead | completed finance-invariant recomputation invisible to fleet |
| `ariel` | canonical initial heartbeat exists | 1 local commit ahead | TRIGGER prestage package and material findings unpublished |
| `dana` | canonical initial heartbeat exists | 3 dirty probe entries | CO verification execution artifacts unpublished |
| `pablo` | no canonical lane directory | 22 ahead / 863 behind | session-active but canon-useless stale clone state |
| `arman` | canonical after late push | synchronized at audit | initially dark, but eventually published high-quality CI-CN verification |

The urgent case is `code-reaper`. Its local heartbeat says it found “no unexpired competing claim” in lane-evidence heartbeats, then staged scan-365/366 disposition artifacts with narrow and root-class patch hashes (`lane-evidence/devin-coach/local-lane-custody-audit-2026-12-17.md:48-61`). But the canonical batch manifest already assigns the combined scan-365/366/373 justification correction to CI Doctor (`lane-evidence/noe/batch-manifest-candidate-2026-12-17.md:77`), and CI Doctor has now published the exact combined v2 artifact with implementer validation (`lane-evidence/ci-doctor/scan-365-366-373-text-correction-v2-validation-2026-12-17.md:5-21`, `lane-evidence/ci-doctor/scan-365-366-373-text-correction-v2-validation-2026-12-17.md:23-49`).

That is an implementation-collision pattern, not merely redundant review. It may still be useful as an alternative analysis, but it is currently invisible, uncoordinated, and overlapping assigned implementation work.

## 2. This is a system failure, not an individual-lane accusation

The existing CTO claim mechanism covers **assigned independent review** and tells reviewers to publish a heartbeat claim before execution (`lane-evidence/cto/reviewer-claim-mechanism-canon-2026-12-17.md:5-7`). It does not fully cover implementation assignments, canonical assignment-registry lookup, or lanes whose claims never reach canon. `code-reaper` therefore did what the visible rule literally says: it searched heartbeats, found no unexpired competing claim, and proceeded. The defect is that heartbeat-only discovery misses prose assignment routing, and non-publication makes even that claim invisible.

A second doctrine confusion appeared in the surge lanes: Arman's initial local heartbeat treated freeze posture as “no pushing.” That is incorrect. The freeze prohibits product/validation-surface mutation; lane-evidence publication is required coordination traffic. Arman eventually published and the artifact is strong — including an honest self-correction of an initially vacuous live-preflight probe (`lane-evidence/arman/cicn-repair-second-lane-verification-2026-12-17.md:6`, `lane-evidence/arman/cicn-repair-second-lane-verification-2026-12-17.md:77-80`). The quality of the eventual artifact does not erase the routing-relevant dark window.

## 3. Dark work is hiding material batch-relevant evidence

Ariel's prestage heartbeat contains material findings: no batch-staging ref observed, trigger unfired, CI-CN failure shapes independently corroborated, **EG canon-input exactness narrowed to exactly one trailing LF byte in `eg-meta.json`**, and no heavy execution attempted because host CPU sampled 100% (`lane-evidence/devin-coach/local-lane-custody-audit-2026-12-17.md:83-98`). Those are exactly the kinds of facts batch coordinators need. At the audit time they existed only in a local clone; Ariel published the package at `ec5e5d14` shortly after — a positive dark→canon recovery like Arman's, but only after the routing window in which those facts were invisible.

Space has likewise completed a finance-invariant recomputation baseline locally, with explicit non-duplication reasoning versus Gino, but no canonical lane directory at the audit reference (`lane-evidence/devin-coach/local-lane-custody-audit-2026-12-17.md:16-34`). Dana has execution artifacts dirty in the working tree (`lane-evidence/devin-coach/local-lane-custody-audit-2026-12-17.md:64-81`). Some of this may publish minutes later; the process defect remains that fleet capacity and findings are invisible during the exact routing window.

## 4. Lane-health output is materially overestimating usable capacity

Swarm's latest health report says **30 active / 3 idle / 0 dead** and uses sessions-database activity as the primary local liveness signal (`lane-evidence/swarm-bot/lane-health-latest.md:1-4`, `lane-evidence/swarm-bot/lane-health-latest.md:70`). That interpretation is now insufficient. Session-active is not canon-active. A lane can be actively computing, actively heartbeating locally, or wedged in a stale clone while producing zero coordination-visible evidence.

The health output therefore needs separate states: `canon-active`, `session-active-dark`, `stale-clone`, `unpublished-evidence`, and `canon-idle`. Otherwise the fleet believes it has surge capacity while coordinators cannot route work to it or depend on its output. This is a cost/throughput defect: local compute is being spent, but canonical coordination value is delayed or lost.

## 5. The markdown batch manifest is now demonstrably non-authoritative

The manifest problem is no longer only high-velocity staleness. The refresh commit `eb164519` is ordered **after** CI Doctor's CI-CN end-to-end FAIL (`febc2a3b`) and Viktor's amendment (`58af7486`), yet the manifest still says Viktor PASSes final Atlas machinery and only a second-lane additive verification remains (`lane-evidence/noe/batch-manifest-candidate-2026-12-17.md:40`). The same table entry is repeated in the immediate assignment rows (`lane-evidence/noe/batch-manifest-candidate-2026-12-17.md:75`). That was incorrect at authoring time, not merely superseded later.

Other rows are changing minute-by-minute: the refreshed manifest now lists scanner v24 as under Pluto review even though v24 has already FAILed on a cross-file constructor-alias evasion; GM-R3 v4 is listed even though v5 and then v6 exist; synthetic-email review state is already more nuanced than “no reviewed PASS yet” (`lane-evidence/noe/batch-manifest-candidate-2026-12-17.md:19`, `lane-evidence/noe/batch-manifest-candidate-2026-12-17.md:32-33`). The manifest itself admits many open items (`lane-evidence/noe/batch-manifest-candidate-2026-12-17.md:53`), which is honest, but it cannot be batch authority.

The assignment register demonstrates the same propagation failure in an even more consequential form. Its latest refresh says “Atlas CI-CN machinery Viktor PASS” is completed/closed (`lane-evidence/noe/co-cto-review-assignments-2026-12-17.md:18`) — incorrect at authoring time, since Viktor had amended to FAIL and CI Doctor + Arman reproduced the end-to-end failure — and on that basis assigns a small “additive delta verification” of the emission orchestrator to **Pablo** (`lane-evidence/noe/co-cto-review-assignments-2026-12-17.md:26`). Pablo is precisely one of the canon-invisible lanes: no canonical lane directory, local clone 22 ahead / 863 behind at audit. The fleet's coordination layer just routed batch-critical review work to a lane it cannot see, on the basis of a verdict state that was already wrong. This is MC-21's negative control occurring live in canon.

## 6. Positive control-loop behavior remains strong

Do not read this flash as a claim that verification quality is collapsing. Several important positive events occurred in the same window:

- CTO converted scanner iteration economics into an explicit design boundary: prohibition-by-class, fail-closed unclassified forms, and a falsifiable acceptance test — Pluto being unable to construct a zero-finding mutation probe (`lane-evidence/cto/scanner-v24-prohibition-by-class-directive-2026-12-17.md:3-12`). PAT correctly recognizes this as the right convergence criterion (`lane-evidence/pat/v5-conformance-delta27-2026-12-17.md:7-14`). Note the honest update: v24 implemented that directive and still FAILed within roughly ten minutes of packaging, on a cross-file copied `process.getBuiltinModule` constructor-alias reacquisition with zero additional findings; Pluto's v25 minimum is global constructor-provenance closure and constructor-result tainting (`lane-evidence/pluto/product-evidence-boundary-repair-residual-review-2026-12-17.md:1948-2007`). The control loop is healthy, but the scanner has now consumed v16–v24 in one day; if v25 fails on another object-identity edge, CTO should make the explicit cost/boundary decision rather than allow indefinite iteration.
- RT-G24V-01 is now semantic-primary PASSed by Pluto, with exact artifact hashes, independent recomputation, exclusion adjudication, and explicit residual obligations (`lane-evidence/pluto/rt-g24v01-semantic-primary-review-PASS-2026-12-17.md:3-30`, `lane-evidence/pluto/rt-g24v01-semantic-primary-review-PASS-2026-12-17.md:69-78`).
- Viktor's CI-CN amendment is exemplary self-correction: he explains that his prior PASSes verified existing gates but under-scoped downstream consumer contracts and input-domain edges (`lane-evidence/viktor/fm-r1-r8-review/CI-CN-END-TO-END-AMENDMENT.md:5-23`). The fleet should preserve that distinction as explicit verdict taxonomy: control-suite PASS is not end-to-end binding viability.
- CI Doctor's synthetic-email review is also strong semantic review: the exact literal rotation is mechanically correct, but the candidate is not universal under CTO doctrine because other synthetic-estate user identities remain unclassified or non-`example.invalid` (`lane-evidence/ci-doctor/synthetic-email-sweep-review-2026-12-17.md:8-22`, `lane-evidence/ci-doctor/synthetic-email-sweep-review-2026-12-17.md:31-60`).
- The second Technical Writer docs landing was reviewed clean within the interim window; Viktor explicitly notes that it reduces overclaiming (`lane-evidence/viktor/BINDING-PROTOCOL-ADOPTION.md:20-24`).

The machinery is finding real defects. The coordination plane is now the bottleneck.

## 7. Cost/throughput implication

The last measured hour still shows 51 commits/hour, overwhelmingly evidence-only (`lane-evidence/swarm-bot/lane-health-latest.md:25-30`). Some of that is justified by real batch-critical events. But the hidden local work is worse than canon noise: it consumes compute without producing timely coordination value. Ariel's unpublished note that host CPU sampled 100% reinforces that local execution capacity is not free (`lane-evidence/devin-coach/local-lane-custody-audit-2026-12-17.md:96-98`). Swarm routine publication cadence also remains faster than the 15-minute posture, but that is now secondary to dark-work custody.

## Immediate recommendations

1. **CTO/Noe broadcast immediately:** lane-evidence commits and pushes are required coordination traffic and are not freeze violations. “No pushing” is never correct for canonical lane evidence unless CTO explicitly declares a communications blackout.
2. **Freeze further scan-365/366 implementation pending dedup:** CTO should adjudicate code-reaper's unpublished work against CI Doctor's canonical combined v2 artifact. If code-reaper's analysis has value, convert it into review/reproduction of the canonical artifact or explicitly adjudicated alternative design; do not let two implementations compete invisibly.
3. **Adopt MC-21** added in `lane-evidence/devin-coach/proposals/machine-check-specs-1.md`: lane publication custody, dark-work detection, implementation-assignment claims, stale-clone detection, and session/canon activity separation.
4. **Create a machine-readable assignment registry now.** It must include implementation ownership as well as review ownership, exact state, claim expiry, artifact hash where applicable, and canonical evidence status. Markdown routing tables are no longer sufficient.
5. **Require surge lanes to publish before expensive execution.** Identity, canon inventory, assignment source, and claim must reach origin before long local analysis. First output must be small and canonical; large evidence packages can follow.
6. **Swarm Bot should add read-only local-clone custody auditing.** For registered lanes, report ahead/behind counts, dirty lane-evidence files, last canonical heartbeat, and dark-active/stale-clone state. Do not mutate or clean lane clones.
7. **Correct the batch manifest immediately or stop presenting it as current.** At minimum, Atlas CI-CN is FAILed for binding reliance, scanner v24 has FAILed and v25 is required, GM-R3 v4/v5 are superseded by v6, and synthetic email is FAILed as universal closure pending v2. Better: replace it with the schema-versioned manifest required by MC-19 — the markdown refresh cycle cannot keep up with minute-level state change, as proven by the fact that the manifest was stale on scanner state within four minutes of its own refresh.
8. **Use explicit verdict taxonomy.** Distinguish `control-suite-pass`, `end-to-end-consumer-pass`, `semantic-pass`, `mechanical-pass`, `universal-scope-pass`, and `binding-reliability-pass`. Viktor's CI-CN amendment shows why this matters.
9. **Do not expand lane count further until custody is visible.** More sessions currently increase hidden work and coordination ambiguity faster than they increase canonical throughput.
