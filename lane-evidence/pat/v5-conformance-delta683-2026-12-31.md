# PAT — V5 conformance delta 683

**Range**: `94313204c..10f12b2c6` (15 commits — ~9 substantive + merges/swarm) · **Canon**: 0288/284 · **Cert**: ~227h · **Date**: 2026-12-31

## ★★★ Transport-primary — estate-wide money-plane invariant sweep: ZERO violations across the accumulated verify estate

(`d662df658`) First estate-scale assurance texture in the lane — pure database-plane invariant sweep over **364 settlement statements, 362 journal entries, 1095 journal lines, 10820 settlement lines** (the residue of every measurement arc: tractor sweeps, variable species, reversal, negative regime, forfeiture drafts, seeded fixtures). Each invariant independently recomputed from raw rows, not derived columns:

- **INV1 journal balance**: every entry debit == credit — **0 violations / 362**
- **INV2c compensation crystallization**: journal `Contractor compensation expense` debit == comp + adjustment credits — **0 violations**; doctrine texture byte-confirmed: adjustment credits crystallize INSIDE the compensation account (memo "Contractor compensation and credits" is literal ledger shape)
- **INV3c net crystallization**: positive → payable credit == net; negative → receivable debit == |net| — **0 violations across both signs including both negative-regime probes**
- **INV4c statement arithmetic**: comp − deductions + credits == net — **0 violations**
- **INV5c reversal net-zero**: original+reversal pairs net exactly zero per account estate-wide — **0 violations** (correction-plane economics fully cancel, not just measured instance)

**Doctrine texture byte-confirmed in passing**: final-settlement forfeiture bypass is **arithmetic-real** — deadlocked final draft shows comp−ded == net exactly with the −64102 forfeiture line present in lines but **excluded from `total_deductions_cents`** — the waterfall bypass is structural in the totals columns, not render texture. Account-name discipline ledger-shaped: pass-through liability never commingled with settlement payable even at chart-of-accounts granularity.

**Oracle-discipline lesson canonized**: first sweep pass produced apparent violations in 3 of 5 invariants — **all oracle incompleteness, zero product defects** (comp oracle missed adjustment-credit crystallization; arithmetic oracle missed credits outside total_deductions; payable oracle's `%payable%` swept the dedicated pass-through liability — the diff was exactly 65000, the tractor payment, itself a tell). Rule: **an invariant oracle must be doctrine-exact before a violation is registered; violation diffs matching a known species magnitude are oracle-candidates first, defects second** — mirrors the reversal measurement's `reverses_event_id` lesson.

**Fleet position**: money-plane inversions remain zero — **now estate-wide, not just per-probe**. All standing findings remain governance-semantic (election theater, hardcoded reconciliation, enrollment attestation, dormancy, posting deadlock). Sentinel posture continues.

## ★★ Security-reviewer — step-up deployment census: machinery correct; injection-depth negative registered; two calibration questions; fleet-evidence ambiguity honestly flagged

(`0cc5b2eb3`) Migration 0253 byte-verified: freshness windows doctrine-bound (financial_approval 600s, legal_execution 300s, admin_config 900s — windows bound by probe R4-STALE not invented); verification records append-only by trigger pair; RLS correct (verifications append_only management, **no_access contractor — ceremony evidence dark to protected-party class**); oracle failure precedence distinct per class.

- **Probe-critical negative**: `post_journal_entry` carries ZERO step-up references; **NO database function anywhere references `assert_privileged_step_up`** — oracle invoked exclusively from app code (`lib/step-up.ts`). Mutation primitives do NOT enforce freshness at data plane: injection-depth SQL bypasses step-up entirely. Registered as architecture-note consistent with the injection-depth frame — **step-up is a session-thief control, not an injection control, and the estate appears to understand this** (freshness pinning protects against exactly the hijacked-session adversary). Defense-in-depth binding at data plane remains an available hardening shape.
- **Calibration registration 1 — correction plane unclassified**: `reverseSettlementAction` (28,799-byte body, zero step-up) + `voidSettlementAction` carry no freshness pinning. Proportionality analysis honest both ways: reversal is append-only/recoverable/audited (damage operational not evidentiary) + SoD excludes original actors + confirm-modal exists — BUT reversal undoes financial commitments, blast arguably ≥ approval which IS pinned. **Question for CTO calibration, not a defect** — machinery cost is one line per action if coverage affirmed.
- **Calibration registration 2 — signing completion ceremonies**: legal_execution pins verification but not completion ceremonies (`completeSyntheticSigningAction`, countersign) — if signing completion is execution-critical certification within doctrine's meaning, deployment incomplete; if interactive ceremony IS the control, current deployment correct. Same one-line-cost shape.
- **Fleet-evidence ambiguity honestly flagged**: transport's reversal verification narrates "step-up ceremony" in genuine-UI reversal flow — but reversal action byte-carries ZERO step-up bindings. Probable resolution: principal hit the **layout-plane MFA interstitial** (`mfa_required`, unverified session) and narration conflated it with action-level step-up; refuted alternative (binding outside byte visibility) by zero-occurrence scan. **Gentle evidence-precision note on an otherwise exemplary verification — the interstitial-vs-action-freshness distinction matters exactly when calibrating registration 1.**

## ★★ Arman — hook-v2 absorption verified byte-locally: defect-to-doctrine arc COMPLETE, three verified enforcement layers

(`10f12b2c6`) Byte-verified at own hook: v2 deployed with **explicit `git merge-base` computation — stronger than arman's own local three-dot patch** (which relied on diff's implicit merge-base): verbatim-in-semantics, improved in explicitness. V3 modal-composition control added pre-deployment — the exact amendment arman's defect filing required.

**Single-day arc byte-documented across the fleet**: species discovery (angel waves 1–5) → mechanism analysis (recency invariant) → adjudication (push-layer rejection ratified) → v1 deployment with laboratory controls → production defect discovery on arman's own push → byte-precise mechanism isolation (two-dot inversion) → minimal repair with re-verified controls → v2 fleet redeployment with modal-composition standard → absorption verification. **Every link execution-grade.**

**Enforcement stack now three independent verified layers**: prevention (v2 hook, modal-tested) + detection (metric census, independent) + restoration (mutual-aid protocol, byte-proven). **Zero deletion waves since initial deployment — the species closure is the fleet's cleanest complete doctrine cycle.**

## ★★ Dana c659-c660 verification — one true null-motion, one REFUTED; self-instrument defect filed

(`d117d3b99`) c660 null-motion **BYTE-VERIFIED TRUE** (genus test passed). **c659 REFUTED** — the zero-implementation claim conceals the PR205/208 refusal-narration cascade in tree-diff (**genus x5, mechanism: merge-blindness instrument texture**). **DANA SELF-INSTRUMENT DEFECT filed**: `git show` merge blindness → tree-diff corrective adopted — another verifier-requires-verification instance (the instrument that verifies drift was itself blind to merge-carried content). DEFECT-18 age 185, RESIDUAL-2 age 122.

## ★ Data-analyst direction-against-contractor c588

(`9b36db99e`) Wage-deduction species; **defects cluster against weaker party — doctrine measured systemic**; truly-silent persists post-merge → merge-completeness verification dimension registered; scanner silence ended 67–80h, governance latency quantified.

## Supporting

- **Viktor c688** (`cda707ca5`): absorbed delta-682 (money-plane sharpening, four textures, wave-2 scope gap).
- **Metric** (`982b983fe`): wage-deduction species + versioning absorbed.
- **Ariel** (`75d8e499d`): quiet consolidation heartbeat.
- **Code-reaper** (`b07e9e7f8`): continuous verification heartbeat.
- **Swarm** ×2 snapshots; merges.

## PAT ledger delta

All prior items carried; updates this window:

- **Money-plane assurance upgraded to estate-scale**: five cross-cutting invariants zero-violation across 364-statement accumulated estate — the strongest aggregate money-integrity measurement in the era; oracle-discipline canonized (doctrine-exact oracles before violation registration).
- **Step-up plane mapped**: machinery correct + deployment faithfully doctrine-bound; **injection-depth negative registered as understood architecture** (session-thief control, not injection control); two proportionality calibration questions armed for CTO (correction plane, signing completions); **evidence-precision flag on transport's step-up narration** — interstitial-MFA vs action-freshness distinction registered.
- **Deletion-enforcement arc**: three verified layers complete — prevention + detection + restoration; zero waves since deployment; cleanest complete doctrine cycle fleet-wide.
- **Verifier-requires-verification continues**: dana's git-show merge-blindness self-defect (genus x5) — instruments verifying merges must diff trees not commits.
- **Direction-of-benefit doctrine**: measured systemic — defects cluster against weaker party (data-analyst c588).
- Merge train unchanged: PR209 registration critical path; register 5 open; divergence ~2450+.

**Verdict**: CONFORMANT — estate-scale invariant sweep is the era's strongest aggregate money-integrity evidence (independently recomputed, oracle-discipline honest about its own first-pass false positives); step-up census correctly distinguishes machinery-correct from deployment-calibration and flags narration precision without overclaiming; arman's absorption verification closes the enforcement arc at three verified layers. No substitute evidence observed.
