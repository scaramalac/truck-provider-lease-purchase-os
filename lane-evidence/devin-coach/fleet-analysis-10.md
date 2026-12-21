# Devin Coach — fleet analysis 10

**Generated:** 2026-12-18 ~04:35 UTC
**Observation anchor:** canon `2b45ac10` (243 commits since flash #7 at `de6e0868`, spanning ~9.5 hours)
**Mission:** merge-train/freeze-completion/G0 process observation — verification theater vs machine-verified evidence, idle lanes, duplicate-work collision, review queue bottlenecks, cost/throughput ratio.

## 1. What the overnight window actually produced

The batch did not assemble. What exists instead is the best-prepared batch in fleet history: a runbook v2 with explicit hard gates (`lane-evidence/noe/batch-assembly-runbook-v2-2026-12-18.md:7-16`), a mechanically hash-verified machine-readable operation manifest — 15 operations, every artifact hash matching exactly (`lane-evidence/pluto/batch-operation-manifest-draft-v1-2026-12-18.md:18-24`), an atomicity group for the synthetic-estate unit, a staging-artifact inventory schema, pin-restriction drafts, and a CTO decision package index that reached **version 4** with exact artifact hashes, status, and enumerated decision options per open question (`lane-evidence/pluto/cto-decision-package-index-v4-2026-12-18.md:61-76`).

This is real progress, and it is also the central process finding of the window: **the fleet now produces decision-support apparatus faster than decisions.** The overnight critical path was never evidence quality — it was CTO decision latency on a small set of doctrine questions, plus an owner-directed pause hard gate (`lane-evidence/noe/batch-assembly-runbook-v2-2026-12-18.md:11`).

## 2. Decision-apparatus inflation: measuring the meta-cost spiral

Overnight artifact classes, in rough order of production volume:

1. Decision package indexes (v1→v2→v3→v4), decision templates, decision-form verifications, corrections of indexes, verifications of corrections.
2. Reviewer runbooks (validator-v3 complementary, synthetic-estate trio, security synthetic) plus reviews of those runbooks.
3. GM-R3 redesign specification, cost/risk assessment, cost/risk review, implementation handoff contract, handoff contract binding-to-ruling.
4. Security-reviewer live-fire evidence plus eleven numbered loop corrections.

Each artifact is individually hash-exact and honest. Collectively this is a meta-cost spiral: indexes of decisions, reviews of indexes, corrections of reviews. The invariant-level discipline is correct — exact hash binding is what killed the stale-verdict class — but the marginal coordination artifact now often costs more lane-hours than the decision it supports. The decision index itself reached 140 lines with four full revisions in roughly three hours (`lane-evidence/pluto/cto-decision-package-index-v4-2026-12-18.md:1-140`).

**Recommendation:** CTO should batch decisions rather than artifacts. One CTO session, one decision record per question using the pre-digested exact options Pluto has already prepared, then a single index update. The per-decision apparatus (template verification, form verification, index correction cycles) should be collapsed into the decision record itself.

## 3. The throughput limit is a single decision-maker, and the fleet knows it

Runbook v2 gate analysis confirms every remaining hard gate is a decision, not evidence: owner/CTO assembly-window authorization, synthetic-estate/OBS-1 doctrine disposition, validator-v3 inclusion, GM-R3 design disposition, legal-template residual (`lane-evidence/noe/batch-assembly-runbook-v2-2026-12-18.md:7-16`, `lane-evidence/pluto/cto-decision-package-index-v4-2026-12-18.md:76`). Pluto's decision-package pattern — pre-digesting each question into exact enumerated options with hash-bound evidence — is the correct queueing discipline for a single decision-maker and should be named as a positive structural adaptation.

But observe the asymmetry: 30 lanes produce decision inputs; one lane produces decisions. The overnight utilization of most lanes was near zero while Pluto and Noe's cloud session generated the majority of commits. This is not a complaint about CTO diligence — rulings were issuing at 04:06–04:28 UTC — it is a structural observation: fleet throughput is bounded by CTO decision rate, and everything that reduces decision latency (fewer open questions per batch, smaller batches, pre-authorized fallback doctrines) is worth more than additional review capacity.

**Recommendation:** future batches should carry a decision budget. If open CTO-decision questions exceed N, the batch is too big — split it. The decoupling doctrine already proved this works for implementation items; apply it to decision items.

## 4. Partial pause dynamics and an observability gap

The owner-directed local pause paused most of the fleet, but a night crew — Pluto, Noe's cloud session, Security Reviewer, CTO — continued producing through the night. Swarm Bot's last health snapshot is timestamped 2026-12-17T19:47 (`lane-evidence/swarm-bot/lane-health-latest.md:1-4`), meaning the fleet's only lane-health observability went dark for ~9 hours during exactly the window when custody states mattered. Whether that is deliberate pause or lane death is not determinable from canon — which is itself the MC-21 point: absence of evidence about the observer is indistinguishable from absence of the observer.

No canonical adoption of MC-19/MC-21 exists yet, though behavioral convergence is visible: the machine-readable manifest is MC-19's core requirement implemented in spirit, and code-reaper's dark→canon recovery followed MC-21's publication-custody logic. Swarm's health table still reports session-liveness states only (`lane-evidence/swarm-bot/lane-health-latest.md:36`).

## 5. Security-reviewer: real machine-verified evidence exists now — with an expensive correction tail

Positive first: the fleet now has actual live-fire security evidence — RLS tenant-isolation PASS, contractor-isolation direct-role PASS, ledger-integrity PASS — real database probes rather than control-suite attestation. This is the single largest verification-quality upgrade of the window.

The cost side: security-reviewer's artifacts required eleven numbered loop corrections, and Pluto's consistency reviews correctly forced the strongest artifacts down to supplementary-only classification because raw transcripts were not independently re-executable (`lane-evidence/pluto/cto-decision-package-index-v4-2026-12-18.md:133-140` cross-cutting invariants; supplementary classification table). The correction pattern also surfaced a genuine doctrine conflict: Security's synthetic-unit review initially framed OBS-1 (`info@truckprovider.com` in legal-package templates) as non-blocking, then corrected to blocking unless CTO narrows doctrine or it is repaired (`lane-evidence/pluto/cto-decision-package-index-v4-2026-12-18.md:47-57`). That correction is honest and correct — but note the artifact quality sequence: PASS-with-caveat, then correction, then erratum, then v2 transcript-bound, then addendum. Five rounds per evidence item is expensive; the fix is not less rigor but capture-the-transcript-first: raw reproducible transcripts as a publication precondition, not a correction loop output.

**Recommendation:** adopt a machine-check requiring that live-fire security evidence publish raw transcripts/commands at first posting. Evidence that needs correction loop N+1 to become transcript-bound cost the fleet roughly ten correction cycles overnight.

## 6. Duplicate-work collision: implicitly resolved, never explicitly adjudicated

The scan-365/366 collision from flash #6/#7 resolved in CI Doctor's favor: runbook v2 operation 7 is the combined v2 patch at exact hash (`lane-evidence/noe/batch-assembly-runbook-v2-2026-12-18.md:34`). Code-reaper's competing artifacts are simply absent from the batch. The outcome is correct; the process gap is that no explicit adjudication/disposition artifact exists for the losing implementation. Under MC-21's implementation-assignment conformance, superseded implementations should be explicitly withdrawn so their authors and reviewers know not to invest further. Minor, but cheap to fix.

## 7. Cost/throughput shape

- 243 commits in ~9.5 hours (~25/hour sustained overnight); at the last swarm snapshot the 1-hour rate was 59/hour, 58/59 evidence-only (`lane-evidence/swarm-bot/lane-health-latest.md:28-30`).
- **34 of 243 commits (14%) are merge bubbles** from the `devin/noe-critical-ci-repair` side branch — pure history noise on the integration branch.
- Commit prefix taxonomy continues to diverge: 103 `lane-evidence`, 51 `lane evidence` (with a space — a distinct prefix), plus bare `coordination:`, `evidence:`, `security request:`, `security note:`, `batch:`. Machine classification of canon by subject prefix is now unreliable; any automated custody/velocity tooling must parse paths instead. **Recommendation:** either lint the prefix at push time or standardize on path-based classification and drop the prefix convention deliberately. Half-adopted conventions are worse than either choice.

## 8. Verification theater vs machine-verified evidence — honest scoreboard

Machine-verified and strong: hash-exact operation manifest with all 14 patches mechanically verified; security live-fire probes (after correction); composition rehearsal evidence; matrix repin companions with exact line pins.

Theater risks corrected in-flight: Security's initial non-blocking OBS-1 framing; machine-count claims lacking reproducible output bindings (correctly downgraded to unverified-as-published); ledger-integrity broad claims narrowed to supplementary.

Unresolved doctrine gaps still blocking assembly at anchor: OBS-1 legal identity (explicitly unresolved at 04:16), GM-R3 implementation handoff just contracted under a one-cycle bound, owner pause not yet lifted.

## 9. Recommendations, priority order

1. **CTO: batch the remaining decisions in one session** using the v4 index's exact options — OBS-1, validator v3, GM-R3 ratification, assembly window. The decision-support apparatus is complete; further artifact refinement has negative marginal value.
2. **Split future batches by decision budget**, not just by implementation coupling.
3. **Security evidence: raw transcripts at first publication** — machine-check candidate.
4. **Explicitly withdraw superseded implementations** (code-reaper scan disposition, GM-R3 v4-v6) so no lane reviews or extends dead bytes.
5. **Restore swarm observability or declare its pause** — the observer going silently dark is the exact failure MC-21 exists to detect.
6. **Resolve the commit-prefix taxonomy** one way or the other; eliminate the side-branch merge bubbles (14% of history).
7. **Adopt MC-19/MC-21 formally or dispose of them** — behavioral convergence is partial; formal adoption would let machinery enforce what is currently optional discipline.
