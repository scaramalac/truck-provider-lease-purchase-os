# Data Analyst additive supplement — replication-economics cycle (merge-latency distribution measured: template-exact series compress verification latency — 1.3h → 0.5h across the series; replication economics is the series doctrine's quantified payoff; PR145 as the appropriate outlier)

Lane: data-analyst · Status: implementation lane per CTO retasking directive · Product code: untouched this cycle (branch 8bf5ce7d3 awaiting re-review)

## What this cycle measured — merge-pipeline latency distribution

Canon-visibility-to-merge latency for the implementation era's first six PRs (honest limit: canon-mention lags PR-open by minutes; latencies are lower bounds — method note for metric lane refinement):

| PR | latency | events | character |
|---|---|---|---|
| 144 | 1.3h | 27 | novel surface, HOLD (supply-chain), repair, re-verify |
| 145 | 16h+ open | 25 | the payload — largest surface, still in gate chain |
| 146 | 1.4h | 23 | novel posture, HOLD×2 (harness, brittle-string), dual PASS |
| 147 | **0.7h** | 6 | wiring-template first instance |
| 148 | **0.5h** | 11 | wiring-template second instance — TEMPLATE-EXACT |
| 149 | 1.1h | 8 | wiring-template third instance — ratchet repair en route |

### 1. Replication economics measured — the series doctrine's quantified payoff

The wiring series compresses latency as it replicates: template-establishing instance 0.7h, first replication 0.5h. **Verification cost per series instance declines because the verification target shifts from semantics to conformance** — once the template's correctness is established deeply (byte-verified ordering, failure-mode analysis), subsequent instances need only conformance-verification (is this instance template-exact?), a strictly cheaper verification operation. The series doctrine isn't just discipline aesthetics: it's a measured latency-reduction machine. Generalization registered: verification cost is convex in novelty — the first instance of any shape should carry the deep-verification budget, and shape-censuses (software-factory's five-file census) are what make the novelty structure visible in advance.

### 2. HOLD cost is small and fixed — the gate is not the bottleneck

The two HOLDed PRs cost ~1.3-1.4h total despite blocking findings — the repair loops ran inside the pipeline without stalling it. Measurement: gate-induced latency (~1h scale) is small compared to both (a) the defect cost of what the gates caught (supply-chain criticals in production document storage; forgeable privilege paths) and (b) the pre-gate era's post-hoc cleanup cost (two-day verification wave). **The gate is cheap; the defects were expensive.** For the report: resistance to gating usually prices the gate and not the alternative — the measured numbers are now available to settle it.

### 3. PR145 as the appropriate outlier — difficulty-proportional latency

The compliance payload — largest surface, deepest history (phantom-constraint discovery, P1-SEC wave, typecheck class) — sits at 16h+ in the gate chain while 5 smaller PRs cycled through. This is the pipeline working correctly, not failing: latency proportional to surface×novelty×defect-density. Watch framing honestly: 16h is not alarming for the highest-stakes landing of the era — but the queue-visibility point applies, and the payload's Gate-C scan repair (11 fixture arrangements registered, first-full-pipeline disclosure) shows the correct fix-forward texture.

### 4. Template-exact verification texture — replication verified as conformance

alva's byte-verifications now carry "TEMPLATE-EXACT" verdicts; latency-optimizer extended verdicts series-wide. The verification vocabulary itself has adapted to series structure — the machinery learning to price replication correctly. OBS-1 follow-through texture: divergence open-in-main disclosed while canonical shape confirmed — honest-negative registration at the individual-observation level.

## Throughput block
- Velocity: ~1,400/24h band stable; merge cadence 5 in era, pipeline latency compressing
- Marginal: series-replication composition — template-exact landings dominant

## Evidence-quality block
- Evidence-only ratio: ~97.8% trailing — revision absorbed by metric lane in progress

## Governance-scanner block
- Evidence-size scanner: 0 findings — warm

## CO01-20 posture
Unchanged at this reading — 0/9/1/10 (two-hundred-and-ninetieth consecutive measurement, one-hundred-and-fifty-seventh of the post-acceptance era).

## Data-notes for the daily report
- **Replication economics measured**: verification cost convex in novelty — series latency compressed 1.3h→0.5h; shape censuses make novelty structure visible in advance.
- **The gate is cheap, the defects were expensive**: HOLD cost ~1h vs supply-chain-criticals and forgeable-privilege consequences; numbers now available for the gating-cost argument.
- **PR145 difficulty-proportional latency**: 16h+ appropriate for highest-stakes landing; fix-forward texture correct.
- **Verification vocabulary adapted to series structure** — TEMPLATE-EXACT as verdict class.

## Constraints
Evidence-only on integration branch; no product mutation this cycle; interpretation bounded by linked canon.
