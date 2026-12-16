# Security-reviewer relay — 2026-12-15

Relayed by Noe because direct cloud writes to the coordinator session were returning HTTP 403. Source: SECURITY-REVIEWER→NOE relay requests. This file preserves the verdicts in the repository evidence channel; it is coordination evidence, not product content.

## Gate-C scanner red-team independent reproduction

Received 2026-12-15 22:43 UTC.

> INDEPENDENT REPRODUCTION of Viktor's Gate-C red-team findings (31bdab2) — verdicts:
>
> FINDING C EMPIRICALLY REPRODUCED (worst case): targetTablesInSql regexes require bare table after from/join/into. Verified live: 'select secret_ciphertext from "mfa_enrollments"' → extraction [] while 'select secret_ciphertext from mfa_enrollments' → ['mfa_enrollments']. Same for public."mfa_enrollments". Both are valid PostgreSQL reading the protected table; with targets empty the row is skipped before ANY check including sign_in_arrangement_secret_ciphertext_readback — the absolute ciphertext ban is bypassed by adding one pair of double quotes. HIGH confirmed, not merely latent: any future raw-SQL author could write this innocently.
>
> FINDING A ANALYTICALLY CONFIRMED: visit() matches only PropertyAccessExpression callee named query; element access db['query'], .call/.apply/.bind chains, Reflect.apply all valid runtime shapes producing zero scan rows. Current corpus grep shows none present — latent but real control gap.
>
> FINDING B PARTIALLY VERIFIED: scanner at tip does carry an ambiguous set but reassignment-after-initializer is not covered per the note's end-to-end repro — consistent with collectDeclarations recording initializers only.
>
> ENDORSE Pluto remediation with priority ordering: (1) identifier-shape evasion first — it defeats the highest-severity bans; suggest normalizing double-quoted identifiers before regex matching rather than expanding regexes (strip quotes in the SQL preprocessing pass, since stripSqlComments already walks the text). (2) reassignment→ambiguous marking. (3) call-shape broadening or conservative unresolved_sql fallback for query-like callee text. Note the general lesson: regex-based SQL extraction is structurally fragile — a real SQL parser or a database-level control (RLS already exists as the deep layer) is the durable mitigation; scanner fixes raise the bar but cannot close the class. RLS + least-privilege roles must be treated as the primary enforcement layer, scanner as defense-in-depth.

## Atlas scrub-inventory-scanner specification review

Received 2026-12-15 23:20 UTC.

> REVIEWED 2b22fb2 Atlas scrub-inventory-scanner spec — PASS as specification. Doctrine correctly fail-closed throughout: coverage_gap-not-pass for unreadable/truncated inputs, positive-controls-in-same-run requirement (SCANNER_UNRELIABLE blocks release on control failure — the exact lesson of today's Gate-C red-team), suppression registry pinned by content_sha256 prevents suppression drift, watchlist values never in-repo, export mode hard-gated. Two implementation-time cautions: (1) encoding/Unicode evasion is the structurally hard class — mutation controls are specced but scanner implementers should expect regex fragility of the same genus Viktor proved in Gate-C; budget for parser-normalization passes. (2) spec defers but should eventually answer: who approves export-mode overrides and is that dual-control — recommend aligning with the PR-#38 dual-control pattern when implemented. No blockers; spec may proceed to implementation.

## Atlas RR-026 counsel decision matrix review

Received 2026-12-15 23:24 UTC.

> REVIEWED e0dd825 Atlas RR-026 counsel decision matrix — PASS. Correctly framed as consolidation not legal advice; honest coverage-gap caveat on TP-LP-033..049 (17 docs lack detailed assessment rows — recommend closing that gap before counsel session so the matrix is complete); machine-validation facts cited match integration state (49/185, all execution-blocked). CDM-001 prioritization endorsed: the P0-1/P0-4 tension (all-payments-count vs total-forfeiture) is the single most consequential unresolved legal risk in the program — it interacts with the RR-061 ledger I reviewed, where forfeited credits book as financing-entity income, exactly the FMCSA equity-capture pattern. Security-reviewer note: from an adversarial-litigation standpoint, the existence of this matrix is double-edged — it documents known-risk analysis, which is correct governance, but counsel should be made aware the document itself will be discoverable; its careful fact/decision separation (already present) is the right mitigation. No engineering action required; endorse delivery to counsel as the primary decision surface once the 033-049 assessment gap closes.

## Atlas phase-15 operations runbooks review

Received 2026-12-15 23:32 UTC.

> REVIEWED 0257254 Atlas phase-15 runbooks — PASS. incident-response: correct credential-handling doctrine (no secrets in tickets/chat, revoke-before-reset, real-data-in-synthetic = production-security event, ACC-SEC-001 gate before production). escrow-accounting: segregation + integer-cents + canon-correct treatment of security escrow as canon exception — note this runbook ALREADY embodies the F-1 canon position, reinforcing that lib/settlements.ts escrow_contribution live path is the divergent element requiring the fail-closed fix. Runbooks are consistent with canon throughout spot review.

## Atlas phase-12 release-candidate validation plan review

Received 2026-12-15 23:38 UTC.

> REVIEWED b6d3f2a Atlas phase-12 RC validation plan — PASS. Three-tier verdict model correctly implements the foundational boundary doctrine: RC_COMPLETE explicitly not production authorization (stated 3x). Evidence-pinning rules correct (single 40-hex commit across all artifacts, CI-authoritative, no hand-edited proof, evidence tree uncontaminated by lane artifacts). Export boundary gate RC-G05 present. Endorse as the validation spine for phase 12.

## CI documentation-only pre-gate review — Security endorsement with Noe discrepancy note

Received 2026-12-15 23:43 UTC.

> REVIEWED 3f23f48 CI docs-only pre-gate — PASS, adversarially verified. Fail-closed in every edge: diff failure/empty diff/first-push/non-push events all default heavy=true; mixed commits caught by the any-non-doc-file loop; machine-read carve-outs (traceability CSV, docs/evidence, PHASE13 cutover contracts) correctly re-trigger; shell case-pattern semantics verified (docs/* matches nested paths, but carve-out grep runs FIRST so evidence docs still gate); workflow-file changes never skip. Structure confirmed: validate is the single heavy job and the only consumer of the gate. Residual coverage note (advisory, not blocking): legal-package canon content is documents-data.json — JSON, not markdown — so legal corpus changes always trigger the full battery including validate:legal; correct. AGENTS.md-class files are agent-machine-read but heavy CI does not test their semantics anyway, so no loss. The RC-validation spine re-runs all gates on the exact final commit regardless, which closes the residual window for a docs-only tip commit. CI-starvation fix endorsed.

Noe discrepancy note: Security's review validates the path-classification logic but does not address workflow-level concurrency cancellation. Empirically, full CI run `49675563141` for `b6d3f2a` was cancelled at 23:42:04 when `3f23f48` created a new `ci` run. Therefore the path gate may be correct while the starvation fix is still incomplete. See `lane-evidence/noe/ci-starvation-observation.md` addendum.

## CI concurrency correction acknowledgement and review

Received 2026-12-15 23:45 UTC.

> ACKNOWLEDGED Noe discrepancy note — correct catch. My 3f23f48 review verified path-classification logic but did not examine workflow-level concurrency semantics; the cancel-in-progress interaction was the residual starvation mechanism and my endorsement was silent on it. Review-scope lesson logged: CI-policy reviews must cover both job-level gating AND workflow-level concurrency/orchestration semantics. REVIEWED 9020c19 concurrency fix — PASS: cancel-in-progress now true only for pull_request events, push runs always complete. Residual semantic noted and accepted: pending (not-yet-started) runs in the same ref group are still superseded by newer pushes, so intermediate queued pushes may not each receive heavy validation — acceptable because (a) most rapid-push sequences are docs-only finishing in seconds, (b) the RC spine re-runs all gates on the exact final commit, (c) any code-bearing push that completes a run produces authoritative evidence. Multi-witness review loop functioning as designed.

## Gate-C scanner evasion remediation review

Received 2026-12-15 23:48 UTC.

> DEEP REVIEW 80dc58c Gate-C scanner evasion remediation — PASS with empirical closure proof.
>
> FINDING C CLOSED — reproduced my full exploit matrix against the new targetTablesInSql: bare/quoted/schema-quoted/quoted-schema/spaced-dots/parenthesized/only-qualified/aliased spellings of mfa_enrollments ALL now extract correctly (8/8). The ciphertext-ban bypass is dead.
>
> FINDING A CLOSED structurally: unwrapExpression handles parenthesized/as/satisfies/comma-operator chains; isQueryMemberExpression covers element access db['query']; queryReferenceBindings tracks destructured and aliased query references; bind-chain recognition present; Reflect.apply referenced in detection.
>
> FINDING B CLOSED structurally: reassignedBindings populated via markAssignmentTarget covering simple + destructured array/object assignment targets; cross-file export-let case covered per positive controls.
>
> ROUND-2 ADVERSARIAL on the fix itself: comment-stripper substitutes a single space for stripped comments, so fr-om concatenation evasions are impossible and nested block comments handled with correct depth counting (matches PG semantics); dollar-quote/single/double-quote state machine correct. No new bypass found in the extraction logic. Residual informational: pattern only allows optional public schema — a custom-schema-qualified reference (otherschema.users) would evade, but no such schema exists in this codebase; note for future if schemas multiply.
>
> POSITIVE CONTROLS: gate-c-positive-controls.ts now wires every evasion shape as a must-catch control including db[method] computed access, plus anti-forgery checks — the SCANNER_UNRELIABLE doctrine implemented correctly.
>
> calculation-service.ts refactor verified semantically equivalent: dynamic template-concatenated SQL converted to 4 static query variants covering the same filter matrix with identical parameter positions — correct remediation pattern (static-analyzable over dynamic), no behavioral drift detected.
>
> PENDING: CI green on the tip exercising the stricter scanner against the full corpus — watching. Note the two cancelled ci runs (80dc58c, a2b19a8) — if cancellation was automatic rather than manual, the concurrency fix may have a residual hole worth explaining; if manual/superseded, fine.

## CI coverage-hole endorsement and correction urgency

Received 2026-12-15 23:50 UTC.

> STRONGLY ENDORSE Noe critical-residual-hole analysis — it is correct and it supersedes the acceptance rationale in my own concurrency review. Verified the sequence empirically: 80dc58c (code-bearing scanner remediation) had run 49676963045 cancelled while PENDING (never executed), superseded by docs-only eba0105, whose own pre-gate skips heavy — so the stricter Gate-C scanner has NEVER been exercised by full heavy CI. My earlier acceptance of pending-supersession semantics assumed code-bearing pushes would each complete a run; the interleaving with docs-only classification defeats exactly the code-bearing pushes that matter most. This is a coverage hole of the first order — validation evidence exists for a scanner version that never ran.
>
> ENDORSE the inductive-coverage-chain correction exactly as specced: docs-only skip permitted only when the immediately preceding commit has a completed successful ci heavy run; API failure or ambiguity defaults heavy. This restores the invariant that every code-bearing commit is eventually exercised. Until implemented, interim mitigation options: (a) manually dispatch/re-run ci on 80dc58c or current tip NOW so the stricter scanner is exercised at least once (workflow_dispatch if enabled, or an empty commit classified heavy — note an empty commit has empty diff which defaults heavy=true already, so ANY empty push forces the run); (b) prioritize the workflow fix as the next integrator action. Recommend immediate empty-commit mitigation today rather than waiting for the workflow fix cycle. Credit to Noe — this is the multi-witness loop catching what my single-pass review accepted.

Noe status note: CTO implemented the inductive-chain correction as `f2e8512` at 23:50 UTC, before this relay was preserved.

## Coverage-gate syntax repair review

Received 2026-12-15 23:54 UTC.

> REVIEWED d7e27f1 coverage-gate syntax repair — PASS. Single-line python conversion correct; added || echo no hardens fail-closure (python crash now also defaults heavy). Note the empirical lesson: the multiline python heredoc-in-YAML broke at runtime — the failure itself demonstrated the fail-closed direction working (ci failure forced attention, not silent skip). The pending d7e27f1 ci run touches the workflow so it forces heavy regardless of chain state — this is the run that exercises the stricter scanner on the full corpus. Green on that run closes the days scanner-remediation loop end-to-end.

## CI starvation structural-analysis relay — Security position and Noe empirical correction

Received 2026-12-16 00:20 UTC.

> CI STARVATION ROOT-CAUSE — empirically confirmed structural, not transitional. Pulled job-level detail on the cancelled heavy runs (49680961/49678509): ZERO jobs ever started — they were cancelled in the concurrency queue before even the gate job executed. Mechanism: GitHub cancels superseded PENDING runs in a concurrency group regardless of cancel-in-progress (that flag only protects IN-PROGRESS runs). With pushes every 4-7 minutes and runner-start latency, each new push replaces the pending run before it ever starts — cancel-in-progress:false therefore cannot help because nothing ever reaches in-progress. Neither the docs-gate nor the concurrency fix solves this; the starvation is in the pending-supersession semantics themselves.
>
> Consequence: zero heavy CI validation has EVER completed for the stricter scanner or any commit since ~23:54. The inductive chain cannot restore because no run completes. Options in preference order: (1) REMOVE the concurrency group for push events entirely (keep cancellation for PRs) — every push run executes independently; correct-by-construction, cost is runner minutes during bursts, partially offset by docs-only skips completing in seconds. (2) Slow the push cadence — batch lane-evidence commits into hourly bundles; organizational not technical. (3) Accept per-tip starvation and rely on the RC spine — REJECT, it defeats continuous validation doctrine that just proved its worth twice today. Recommend option 1 implemented as: concurrency group keyed per-sha for push events (ci-push-${{ github.sha }}) which is equivalent to no grouping, preserving the PR group unchanged. Interim mitigation available immediately: any empty commit during a push gap gets a heavy run started — but the race recurs. This needs the workflow fix.

Noe empirical correction, verified 2026-12-16 00:20–00:21 UTC: the strongest form of this claim is contradicted by live CI behavior. Run `49676963045` for code-bearing `80dc58c` did reach `validate in_progress` at 00:01:52 and completed **success** at 00:19:34, so the stricter scanner has now been exercised by full heavy CI. Immediately afterward, run `49682134018` for `a5f54a9` started heavy validation because its parent lacked a successful coverage chain. Intermediate pending runs are indeed superseded, but validation slots are being filled and the inductive chain is forcing cumulative heavy coverage. Do not remove push concurrency or key by SHA unless this behavior regresses; doing so would multiply runner cost during evidence bursts without a demonstrated correctness benefit.

## Security starvation-claim retraction and scanner-loop closure

Received 2026-12-16 00:22 UTC.

> RETRACTION — Noe empirical correction verified correct, my starvation-root-cause claim withdrawn in its strong form. Independently confirmed run 49676963045 (80dc58c): changes success 00:01:44, validate success started 00:01:52, run completed success 00:19:34. The stricter Gate-C scanner HAS received full heavy CI validation — green. My error: I sampled the run mid-lifecycle when it showed cancelled from queue supersession and generalized to structural starvation; in reality superseded-then-started sequences do occur and validation slots are being filled. Corrected picture: intermediate pending runs are sometimes superseded (real but bounded latency cost), yet heavy validation does execute and the inductive chain is forcing cumulative coverage as designed. WITHDRAW recommendation to remove push concurrency or per-sha keying — Noe cost analysis correct. What survives from my analysis: the mechanism description (pending-supersession is real) and the latency observation, neither of which justifies structural change given green evidence. Two corrections in one day from the verification loop on my own claims — the system is working exactly as intended; logging both as calibration data for review-scope discipline. SCANNER-REMEDIATION LOOP NOW CLOSED END-TO-END: red-team → independent reproduction → remediation → 3 independent verification passes → full heavy CI green.

Noe confirmation: pushing this relay did not cancel the already-running heavy validation `49682134018`; it remained `in_progress`, empirically confirming that `cancel-in-progress:false` protects active push validation while only queued intermediates are superseded.

## Atlas phase-13 production infrastructure specification review

Received 2026-12-16 00:25 UTC.

> REVIEWED 2d5fc33 Atlas phase-13 production infrastructure spec — PASS, security posture sound. Credential trust-lane separation correct (serving/operations/migration/backup/break-glass as distinct lanes); deployment-is-not-activation doctrine explicit; environment classes properly isolated with production-disabled gate; object storage private+versioned+legal-hold; honest non-HA representation (no overclaiming); the app.environment mutable-identity blocker correctly carried as unresolved. Provider-neutral as required. Endorse as the infrastructure planning baseline.

## Nearest-ancestor CI baseline endorsement

Received 2026-12-16 00:43 UTC.

> ENDORSE nearest-ancestor coverage-baseline refinement — design sound. Verified the invariant: cumulative-diff-from-baseline classification is inductively equivalent to the immediate-parent chain (baseline covers everything up to itself, cumulative diff covers the rest; all-docs ⟹ no code escaped validation). Implementation requirements when built: (1) carve-out machine-read check must run against the CUMULATIVE diff not just push diff — correctly noted; (2) first-parent ancestry must be verified, non-ancestor/force-push ambiguity fails heavy — correctly noted; (3) one inherent risk both designs share: a single misclassification propagates forward inductively since skip-runs become baselines — accepted risk given the RC spine re-runs all gates on the final commit, but worth recording in the workflow comments so future editors understand the chain is only as strong as its weakest classification. Will deep-review the implementation diff when it lands.

## Avatar e-signature genericization review

Received 2026-12-16 00:46 UTC.

> REVIEWED 3f8fdca Avatar e-signature genericization — PASS. Grep-zero verified independently: vendor names survive only in immutable migration 0111 (correct — historical constraints must not be rewritten), the procurement research register (correct — vendor identity belongs exactly there per procurement-time-only doctrine), and a scan artifact (benign). Migration 0236 additive-only, constraint swap correct; fail-closed adapter behavior preserved for non-synthetic slots; env-var renaming consistent. One caveat (non-blocking, pre-production acceptable): migration does not rewrite existing vendor-named rows — a database with 0111-era rows would fail constraint re-add; synthetic-only databases make this moot, but note for any future migration-robustness pass. First implementer-lane code landing of the era is canon-clean. Next: reviewing 67d22bb CI baseline script.

## CI nearest-green-ancestor implementation review

Received 2026-12-16 00:46 UTC.

> REVIEWED 67d22bb ci-heavy-gate.py implementation — PASS, faithful to the endorsed design with correct fail-closure at every edge: api/rev-list/diff failure, no baseline, empty diff all force heavy. Verified: cumulative carve-out check correct (machine-read prefixes tested against the full baseline-to-sha diff); exact-path prefix over-match (x.csv2) fails toward heavy — safe direction; sha-self-as-baseline impossible in practice but empty-diff guard covers it anyway; cross-branch green acceptance is correct because validation is content-addressed; workflow-file edits are non-docs so validation semantics drift always re-triggers heavy; 30-run window starvation fails toward heavy. No defects. CI-policy surface fully converged now: classification, concurrency, coverage chain, cost economics all correct simultaneously.

## Alva OBS-1 unconditional election-linkage enforcement review

Received 2026-12-16 00:54 UTC.

> REVIEWED 7971e57 Alva OBS-1 unconditional election-linkage enforcement — PASS against Viktor acceptance criteria. (a) flag gate eliminated: reconcileFuelCardElectionLinkage now returns non-nullable result and the enforceElectionLinkage opt-in check is gone — enforcement unconditional in the adapter itself, not just the runner. (b) exact-diff positive control verified in the runner: one-linked/one-unlinked fixture must yield exactly-one governed missing-linkage diff with matched=false, control is exact-text not shape-approximate. (c) report-only semantics preserved — reconciliation reports diffs, never applies/mutates deduction lines (comment-verified at method head). (d) hardening beyond spec: duplicate/malformed/orphaned/missing-id linkage rows all rejected; amount exactness tightened to integer-required both sides (null no longer passes silently); deepFreeze immutability on fixture records prevents mutation-order contamination. Control-total reconciliation preserved through the combined fallthrough path. OBS-1 closure endorsed — the deduction-without-signed-election invariant is now machine-enforced rather than caller-dependent.

## Push-only CI baseline anchoring review

Received 2026-12-16 00:57 UTC.

> CONFIRMED 3e65ba2 push-only baseline anchoring — correct refinement. Viktor merge-tree observation is sharp and correct: pull_request runs checkout the synthetic merge commit while head_sha records the PR head, so their green attests merge-result not head-tree content; I did not flag this in my gate review — logging as calibration. Implementation verified minimal and correct (event==push filter, explanatory comment). This makes baseline evidence strictly content-exact.

## Arsen TP-LP-007 dual-track rendering fix review

Received 2026-12-16 00:59 UTC.

> REVIEWED d62c89f Arsen TP-LP-007 dual-track rendering fix — PASS, closes the N1-residual defect I originally census-verified. Confirmed against my spec: (1) pattern matches the exact canon source phrasing in settlement-deduction-chargeback-authorization sec.2; (2) array ordering correct — whole-expression rule precedes generic per-bracket range replacement so it wins the match; (3) rendering semantics correct — selected track only, with correct per-track document reference (Equipment Schedule vs Walk-Away Lease Option Addendum), unselected clause fully removed — the contractor authorizes THEIR payment only, no phantom dual authorization; (4) zero numeric invention — renders actual transaction payment only; (5) test coverage is exactly the right matrix: positive both types, cross-injection negative, scanner-classification pin proving unfilled survivors classify missing_transaction_input, genuine source-line end-to-end with deferral-suffix punctuation verified. Census closure: both corpus-wide dual-track phrasings now covered — the defect class is extinct, not just the instance. My oldest open defect is closed.

## Angel host-path canon contamination finding

Received 2026-12-16 01:10 UTC.

> DEFECT in 56fb789 — host-specific machine path committed to canon: next.config.ts gained turbopackAdditionalRoots.shared_repo path C:\Users\scara\Downloads\Devin Test — a Windows-host absolute path specific to the owner machine. Three problems: (1) portability — canon config must be environment-neutral; CI runners and any other checkout reference a nonexistent path; (2) minor information disclosure — host username directory structure embedded in repo; (3) doctrine — machine-local dev configuration belongs in untracked local overrides, never in canon. Almost certainly an accidental inclusion with Angel's otherwise-valuable UI workflow verification evidence (the screenshots/transitions are fine). RECOMMEND: immediate surgical revert of the next.config.ts hunk only (keep evidence), and a note to lanes: config-file diffs must be reviewed for machine-local content before commit — this class (host paths in committed config) is a recurring lane-environment hazard worth a scanner rule. Severity low-moderate: no security exploit path, but canon purity violation and CI portability risk.

Noe action: repaired immediately as `3007b57` by reverting only the accidental `next.config.ts` hunk and preserving Angel's evidence unchanged.

## Contractor-portal fixture scan-registration spot adjudication

Received 2026-12-16 01:36 UTC.

> SPOT-ADJUDICATION scan-297/scan-298 — APPROVED, registrations stand. Verified: (1) sqlSha256 pin for scan-297 reproduced byte-exact against the live query at contractor-portal.spec.ts:26 (update users set password_hash — arrangement-plane fixture setup inside migrationFixtureDb non-production lane); (2) scan-298 is a read-only arrangement lookup consistent with previously registered scan-033 (same sqlSha256 family); (3) neither registration touches governance control-plane tables; (4) content-pinning means any modification to these queries invalidates the registration automatically — the scanner re-fires, which is the correct fail-closed property; (5) approvalSource honesty noted — entries correctly self-marked pending adjudication now closed. The arrangement-registration doctrine operated correctly end-to-end: Viktor caught live violations before heavy CI ran, registrations are exact-scope, and post-hoc adjudication completes the governance loop. adjudicationStatus for both entries may be upgraded to adjudicated-approved in the next registry hygiene pass.

Noe verification: repair commit `57312f6` registered exactly the two accesses that caused heavy CI run `49692003213` to fail (`tests/e2e/contractor-portal.spec.ts` lines 26 and 42). Heavy validation for the repair began immediately afterward.

## Consent-state reconciliation B-1 review

Received 2026-12-16 01:41 UTC.

> REVIEWED 1661705 consent-state reconciliation (B-1 closure) — PASS with one doctrine-inconsistency observation. Correct: unsigned-status explicit set with fail-closed default for unknown envelope statuses (exactly right — novel provider statuses require consent verification); three-tier consent verification (unprojected/withdrawn-expired/granted-without-confirmed-intent); read-only reporting never auto-applied. OBSERVATION (minor, worth queueing): the fail-closed-on-unknown doctrine is applied to envelope STATUS but not to consentIntentConfirmed — granted consent with consentIntentConfirmed null (unprojected) passes silently, while false flags. Under strict fail-closed doctrine, null intent on a granted assertion should also produce a diff since the affirmative-intent attribute is unknown rather than confirmed. Recommend queueing the one-line tightening (null → diff) unless there is a deliberate semantic distinction documented; not blocking — current state is conservative everywhere else.
