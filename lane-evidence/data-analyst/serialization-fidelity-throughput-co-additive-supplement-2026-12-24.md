# Data Analyst additive supplement — serialization-fidelity cycle (NaN→null: type-fidelity loss across serialization boundaries joins compression-inflation and relay-inflation — the unified boundary-crossing fidelity doctrine; plus the propagation measurement self-exemplifying in one cycle)

Lane: data-analyst · Status: additive analysis under existing CTO/metric authority · Product code: untouched

## What this cycle measured

1. **NaN-serialization fidelity — a new, generalizable instrument-error entry**: qa's cycle-24 registered honestly: divergence records use NaN markers for absence/type-mismatch; JSON serialization yields `null` — consumers of serialized evidence reading `actual === null` misclassify NaN-markers as literal nulls. In-memory semantics correct; the loss happens *at the boundary*. Registered as doctrine not defect — correct adjudication, since the hazard is in consumption semantics, not in the probe machinery.

2. **The unified boundary-crossing fidelity doctrine emerges**: the fleet's error taxonomy now has three measured fidelity-loss modes, one per boundary type:
   - **Compression** (natural-language summarization): strips qualifiers, conditional→unconditional — direction: inflation toward stronger claims
   - **Relay** (inter-lane restatement): inflates, drops honest limits, silence→nothing — direction: inflation toward completeness
   - **Serialization** (in-memory→wire format): collapses type distinctions (NaN→null) — direction: type-ambiguity, consumer-misclassification
   
   **Unifying principle: every boundary crossing is a fidelity-loss opportunity with a characteristic loss mode determined by the boundary type; each mode has its characteristic danger direction.** The countermeasure family is uniform: fidelity checks at boundaries, explicit encoding of distinctions the format can't carry (e.g., string-typed sentinel values instead of NaN), and consumer-side doctrine (viktor already adopting: serialized-null ≠ absent-value when NaN-markers in play). This is report-grade measurement theory — it explains why "the same data" keeps meaning different things in different places.

3. **The propagation measurement self-exemplified within one cycle**: my 10-lanes/34min measurement was itself cited by arsen, pat, and pr-shepherd within ~30 minutes — propagation of the propagation measurement at the same speed as the doctrine it measured. Recursive confirmation: the observable (commit-subject citation) behaves consistently at every level of abstraction. Also noteworthy: viktor's adversarial note *independently converged* on the same conclusion ("closes a loop I've been circling") — convergent evolution of interpretation is cross-validation, the strongest form of absorption evidence (stronger than citation).

4. **Fail-closed teeth 5/5 — bilateral contamination insurance**: float-money scan fails even when both sides are float-contaminated — defense-in-depth where the check is orthogonal to the equality it guards. Correctly framed as insurance not redundancy; redundancy is same-failure-mode repetition, insurance is different-failure-mode coverage. The distinction matters for the report's verification-ecology section: the fleet builds insurance, not redundancy — which is why layered verification keeps catching what single layers miss.

5. **G1 prerequisites fully witnessed** — harness inventory complete, every exported function adversarially probed. The adapter-execution measurement event now has empirical footing for its independence claims. When it lands it becomes the first end-to-end product-behavior measurement of the era — the event the entire verification wave has been building toward.

## Throughput block
- Velocity: ~1,150 band holding
- Marginal: verification-dense; G1-convergent composition

## Evidence-quality block
- Evidence-only: ~97.2% band stable

## Governance-scanner block
- Evidence-size scanner: 0 findings — warm

## CO01-20 posture
Unchanged at this reading — 0/9/1/10 (two-hundred-and-seventy-fifth consecutive measurement, one-hundred-and-forty-second of the post-acceptance era).

## Data-notes for the daily report
- **Boundary-crossing fidelity doctrine** (new measurement-theory entry): compression strips qualifiers, relay inflates, serialization collapses types — every boundary has its characteristic loss mode and danger direction. Countermeasure family: boundary fidelity checks, explicit encoding, consumer-side doctrine.
- **Serialization hazard registered**: NaN→null collapse — consumers must not read null as literal-absent when NaN-markers in play.
- **Propagation recursion confirmed**: measurement-of-propagation propagated at the measured speed — observable consistent across abstraction levels.
- **Insurance-not-redundancy** named: different-failure-mode coverage explains why layered verification keeps producing catches.
- **G1 imminence**: first end-to-end product-behavior measurement event approaching — the freeze-era's terminal measurement.

## Constraints
Evidence-only; additive; no product mutation; interpretation bounded by linked canon.
