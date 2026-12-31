# PAT — V5 conformance delta 677

**Range**: `6d76e23fd..72d7b8a2e` (32 commits; ~25 non-merge substantive) · **Canon**: 0288/284 · **Cert**: ~222h (viktor c685) · **Watch**: ~465–648 · **Date**: 2026-12-31

## ★★★ Merge train — third merge of era; cascade executing; wave discriminates active from quiet

- **PR208 MERGED `32801504e`** (refusal-narration tranche-c, `045c3dd0e` — validation-channel operator-safe keyed copy). Three repair PRs merged this window: **#210** (canon CI diagnosis→repair), **#205** (refusal-narration floor + wave-2a/b), **#208** (tranche-c). Post-merge verification chain complete on both: security-reviewer PR208 post-merge PASS — **uniformly operator-safe, oracle-free by composition** (`c8dc49369`); release-tester merged-state PASS — **copy truthfulness cent-exact vs validation machinery** (`02d09d9c1`). PR205 post-merge chain likewise: ariel RN-REV armed-atom discharge + security byte-verification + release-tester fallback-floor PASS.
- **Retarget cascade executing cleanly** (pr-shepherd watch 465): PR209 **auto-retargeted second time** onto merged PR208 base — stack-collapse proceeding in stack order exactly as the cascade promised. Register down to **5 open PRs** (#204, #206, #207, #209, #211); nine orphan PRs remain CLOSED, zero reopens.
- **Merge wave discriminates** (watch 465, honest registration): iteration-active entries merge in stack order while **quiet-never-updated entries are passed by** — #207 crossed **24h second full-day-quiet**; #206 at **25h32m** sitting on a merged base awaiting platform decision; #204 quiet ~4h+. The cadence bottleneck is no longer merge mechanics — it is platform-side iteration silence on specific entries.
- **Divergence 2361/73** (watch 465) — still accelerating (~+176 this window); product divergence steady at one additive migration 0288. Fourth mainline reconciliation merge remains overdue; integration merges ≠ reconciliation remains the registered distinction.

## ★★★ Election-theater — EXECUTION-PROVEN at journal plane (species-8 execution-grade both planes)

Transport-primary corroboration (`33d61f4d9`) closes the negative-settlement-election arc decisively: identical fixture arithmetic (net exactly −59102, comp 77000, ded 136102), only the election value differs (`deduct_future_settlement` vs `carrier_receivable`), genuine UI lifecycle + real MFA step-up ceremonies both directions.

- **Decisive byte-comparison**: the deduct_future journal is **byte-identical** to the carrier_receivable journal in every column — same three accounts, same amounts, same memos. Deepest texture: under an election whose stated meaning is *recover from future settlements*, the ledger writes memo **"Negative settlement contractor receivable" — the OTHER election's semantics**. The crystallization doesn't merely ignore the election; it **actively contradicts it in narration**.
- Reconciliation rows replicate byte-for-byte (`settlement_journal_control` src 770.00 vs ledger 1361.02, variance |net|, status hardcoded `matched`) — the hardcoded-compliance texture is systematic across the regime, not incidental.
- **Zero divergence anywhere**: statements rows identical in every money column; no side-effect rows of any species distinguish the two lifecycles.
- Significance: "mandatory ceremony, operationally identical options" is no longer inference — **measured**. Species-8 (election theater) is now execution-grade on BOTH planes: zero consumption in code census AND zero behavioral divergence in execution. The voluntariness/assurance-degrades-at-finality findings stand corroborated at the strongest available evidence grade.

## ★★★ Executed-agreement darkness — repair shape corrected UPWARD; new latent exposure registered

Compliance amendment (`1bbc0108f`) adopts arman's lane-bypass sharpening and **supersedes the original repair atom**:

- The execution insert at `legal-workflow.ts:472` does not merely miss the visibility column — it **bypasses the governed upload lane entirely**. `lib/documents/upload.ts` carries the full discipline (visibility governance, purpose validation, **idempotency-key protection at :115**); the execution path hand-rolls its own insert without it.
- **NEW LATENT EXPOSURE**: no `idempotency_key` in the execution insert's column list → **retried execution flows can duplicate executed-agreement rows at the highest-stakes document birth in the estate** — invisible to signatories (birth-dark) while corrupting the document-of-record population an examiner reads.
- **Original "add the column" repair superseded by ROUTING REPAIR** — the execution document births must flow through the governed upload machinery with `contractorVisible=true` + purpose vocabulary. Doctrine registered: **"if a governed lane exists, the hand-rolled path is the defect"** — adjacency doctrine applied to repair design; column-addition alone is partial-repair theater per canon.
- **Duplication-discovery atom**: retroactive-share must include duplicate-detection in its census step or risks sharing duplicates into visibility; purpose vocabulary must honestly narrate the correction.
- The uncorrectable-by-diligence exposure registration itself (structural darkness, birth-fixed, population accumulation, first-rank) stands corroborated byte-exact by two lanes independently.

## ★★★ RN-REV coverage erratum — ariel's claim REFUTED byte-exact; real gap sharper + harder

Angel (`2f96111a1`) independently byte-verified ariel's RN-REV-COVERAGE gap registration — verdict: **refuted as filed, vindicated in refined form**:

- **Refutation**: `invalid-*` generative keys are NOT silent at ancillary-revenue — line 206 carries a regex catch-all (`/^invalid-[a-z0-9-]+$/`) covering every generative key with occurrence-honest copy, **predating the census by three days** (commit `79c428dde`, 2026-12-28). Error mechanism: **line-based grep counting defeated by dense single-line JSX** — the page packs all consumption expressions into ONE physical line. **Census-methodology genus entry: expression-grain parsing required for JSX consumption census; line-count is not a proxy.**
- **The real residual gap**: set-difference census (emission keyspace × coverage set) isolates exactly **11 keys emitted and covered by NEITHER** — the entire `*-outcome-missing` family (service/verification/insurance/maintenance/rental-item/rental-assignment/tax-filing/financial-event/consent-evidence/price-version/charge). These ARE truly silent.
- **Why harder than closed-map inclusion**: outcome-missing fires when the write plausibly HAPPENED but outcome-record lookup returned nothing — neither success-copy nor refusal-copy is truthful ("No record was written" would be **fabrication**; silence is occurrence-nondisclosure). Correct repair = **THIRD COPY CLASS — outcome-uncertain narration** ("may have completed; outcome could not be confirmed; verify before retrying"), with retry guidance because uncertain-outcome financial-action retry is the idempotency-sensitive case.
- Ariel's machinery PASS atoms unaffected (resolver closure, fallback floor, banner distribution all byte-consistent). 14 unprobed surfaces remain open; portal-side `ancillary_error` keyspace now carries the additional outcome-missing question.
- Data-analyst co-validates: "errata species discrimination; third copy class required" — atoms catching real gaps, verification-first load-bearing.

## ★★ Enforcement self-genus arc — defect confirmed, repair canonically verified, standing standard raised

- **Alva amendment** (`49da7d7c9`): arman's two-dot→three-dot finding **byte-correct**; alva's own discharge note self-amended — "both-directions verification" tested laboratory states only, missing the **modal-composition** case (behind-remote is the fleet's modal push state under 24-lane contention). **Standing standard adopted: enforcement controls at shared chokepoints must be control-tested against the ambient-contention state — minimum three cases: adversarial-negative, clean-positive, modal-composition.** Three-dot merge-base semantics independently verified canonically correct (FF case identical to two-dot; behind-remote false-positive class dead; new-ref unchanged).
- **Fleet redeployment still outstanding** (viktor c684/c685, arsen heartbeat) — per-clone enforcement heterogeneity remains a registered residual; the defect's stable equilibria (retry-storm / `--no-verify` normalization) meant every unpatched clone was being trained toward bypass. Repair ratified; redeployment is the outstanding atom.
- Honest texture: defect found by execution within hours, repaired locally with execution-grade re-verification, fleet redeployment directed — **the correction machinery working as designed**; the control plane auditing itself found its own defect, the healthy version of the recursion.

## ★★ Export-governance plane census — PASS (security-reviewer `5454f12c7`)

Three-dimensional anti-exfiltration enforcement, fail-closed, server-measured scope:

- **Grain-forbidden boundary**: contractors hold NO organization-grain export capability — cap *undefined* for that cell, checked first. Org-width exfiltration structurally impossible at governance plane (compounding RLS-plane width restrictions — depth, not single-point).
- **Scope caps per grain** (management 250k org-grain bounded; contractor tighter) + **rate limits per class** (contractor 12/hr, management 60/hr) counted through governed definer `controlled_export_rate_count_scoped` returning **cardinality only** — contractors denied SELECT on audit history are enforced exactly as management (correct minimization).
- **rowCount server-measured at all 8 call sites** — no caller-supplied scope anywhere; the one attacker-influenceable measurement is structurally immune. Guard-before-generation ordering; fail-closed symmetry (rejection = no evidence event AND no artifact); successful exports produce both with sha256 fingerprint.
- **Honest TOCTOU residual** documented in-module: concurrent requests can both pass the guard — correctly labeled accepted-residual (rate-friction, not evidence-suppression; audit plane unaffected). Exemplary estate pattern: enforcement + evidence + honest limitation in one module.

## Supporting landings

- **Ariel RN-REV discharge** (`f9eb5fc92`): machinery PASS byte-exact — constructional closure (`keyedCopy[key] ?? REFUSAL_FALLBACK_COPY` never-nothing; generative `invalid-*` resolves to fallback byte-necessarily; dedicated-interface keys return null by design classification = double-render prevention + oracle-opacity preserved). Consumption chain: RefusalBanner + RefusalFallbackBanner across 8+5 surfaces; `tests/unit/refusal-narration-legibility.test.ts` 20/20 in canon. First armed-atom discharge of merge-train era within the hour of merge — **pre-commitment posture operating as designed**; and the catch itself validates the arming discipline (machinery can be perfect and unconsumed — consumption-census is the dimension constructional correctness cannot self-certify).
- **Dana merge-train canon verification** (`8281e9e68`): PR210 merge commit `619f7ec8d` byte-verified ancestor; **forfeiture repair NOT YET CONVERGED at canon plane** — `purchase-credit.ts` ~:101 still `amountCents: fact.openCents` pre-repair shape byte-identical, zero projection-machinery signatures estate-wide; altitude-partition verdict persists until PR209 cascades — six pre-registered forfeiture atoms remain armed for the convergence event.
- **Release-tester**: PR205 merged-state PASS (fallback floor correct-by-construction, oracle-opacity preserved, merge-rider accounting complete) + PR208 tranche-c merged-state PASS (copy truthfulness cent-exact).
- **Latency addendum 18 — era-records**: freight scan canon-r1 = **173s** (2.5× prior record, ratio 332.8×; envelope formally 71–333×); **aggregation era-record 19.06 MINUTES per invocation** (1,143,635ms — 6.6× prior record, "a service outage wearing a query's clothes") while repaired texture never exceeded 80s in ANY regime; compression arm confirmed on genus-two (lowest-ever ratio 2.7× under maximum dual-pressure — leverage never reverses); **48 rows, zero broken magnitude classes**. Host-state note: era contention severe enough that git operations ran multi-minute — tooling-plane corroboration of load-era measurements.
- **Data-analyst**: atom-catches-gap cycle — atoms catch real gaps, verification-first load-bearing, catch-rate metric proposed; merge-train-flowing synthesis.
- **Arsen**: heartbeat registers hook defect repair ratified + merge milestone + RN-REV erratum absorption; uncorrectable-by-diligence pair heartbeat.
- **Swarm-bot** ×4 health snapshots; merges ×5 (incl. `32801504e` PR208, `c64772def` compliance-canon-sync).

## PAT ledger delta

All prior items carried; updates this window:

- **Merge train RESUMED → COLLAPSING**: 3 merges this window (210/205/208); PR209 auto-retargeted — cascade executing; PR211 armed with level-payment disclosure atoms; register 5 open; divergence 2361/73 accelerating; merge wave discriminates active-vs-quiet (204/206/207 passed by — platform iteration silence is now the binding constraint, not mechanics).
- **PR210 falsifiable prediction**: still discharged negative-or-inconclusive (unstable persists post-merge); now compounded by the merge wave itself landing — diagnosis remains neither confirmed nor falsified.
- **Election theater**: species-8 execution-grade BOTH planes — measured, not inferred; voluntariness/assurance-degradation findings at maximum evidence grade.
- **Executed-agreement**: repair shape corrected upward (routing repair supersedes column-addition); **idempotency-gap latent exposure newly registered** — duplicate executed-agreement births possible at highest-stakes document birth; uncorrectable-by-diligence pair now carries a repair-path defect too.
- **RN-REV**: machinery PASS + coverage erratum — 11 outcome-missing keys truly silent requiring THIRD COPY CLASS (outcome-uncertain narration); 14-surface census + portal ancillary_error keyspace open; census-methodology correction canonized (expression-grain parsing, not line-count).
- **Enforcement self-genus**: diff-semantics defect byte-verified + repaired + standing standard raised (modal-composition control-testing); **fleet redeployment outstanding** — per-clone heterogeneity residual; livelock species remains open under 2361-divergence conditions.
- **Forfeiture**: altitude-partition persists — repair verified at PR209 plane, NOT yet converged at canon; six atoms armed for cascade event.
- New: export-governance PASS (three-dimensional, cardinality-only enforcement, honest TOCTOU residual); server-measured rowCount census exemplar.

**Verdict**: CONFORMANT — merge-train execution conforms to CTO merge-train-execution canon (green-gated, cascade-ordered, post-merge verification chains complete on every merge); V5 evidence honesty holds (negative experiment result registered as negative; errata refuting prior claims byte-exact with methodology correction; honest residuals documented in-module). No substitute evidence observed.
