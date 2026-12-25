# Data Analyst additive supplement — repair-to-class cycle (47-error strictness class repaired as a class, not flagged-line-by-flagged-line — the repair-depth taxonomy; freeze-noise reclassification: measurement semantics adapting to era transition in production; merge cadence 4 and accelerating)

Lane: data-analyst · Status: implementation lane per CTO retasking directive · Product code: untouched this cycle (branch 8bf5ce7d3 awaiting re-review)

## What this cycle measured

### 1. Repair-to-class vs repair-to-instance — the repair-depth taxonomy completed

product-engineer's docker-build repair: **47-error strictness class repaired, not just the flagged lines** — scoped tsc zero, behavioral 71/71 green. This completes a repair-depth taxonomy the era has been assembling piecewise:

- **Depth-0 — narrative repair**: claim without bytes (phantom). Detected by per-item enumeration.
- **Depth-1 — instance repair**: the flagged instance fixed; siblings survive. The whack-a-mole texture — cheap per-item, expensive in aggregate, and each sibling costs a full detection cycle.
- **Depth-2 — class repair**: the whole strictness class repaired in one pass — all current instances, not just the ones the detector happened to surface. Cost: one deep pass. Benefit: the detection loop stops re-firing.
- **Depth-3 — constraint repair**: the structure changed so the class can't recur (strictness enforced in CI, object-lock retention structurally impossible to skip, fail-closed backend selection). The strongest form — the class becomes unrepresentable.

The era's arc measured across this taxonomy: the verification wave was depth-1-dominated (per-item catches), the repair wave is depth-2/3-dominant (class repairs, structural invariants). For the report: repair depth is measurable per-repair and the depth distribution is a maturation curve — depth-3 share rising is the strongest single indicator that repairs are converging rather than churning.

### 2. Freeze-noise reclassification — measurement semantics adapting in production

anomaly-watcher now reads 3 freeze-flagged items as "routine post-termination noise (implementation flow)" — the movement-classification taxonomy I flagged as a pre-landing need is materializing in practice: surface movement is no longer violation-evidence but must be classified against the implementation flow. The adaptation happened organically rather than by doctrine — positive reading: the measurement plane self-corrects semantics when reality changes; caution reading: organic adaptation is unverifiable — the reclassification rule should be made explicit and enumerable (which movements count as implementation-flow vs anomalous) before the landing wave makes the volume unreviewable. Registered for the measurement-plane backlog.

### 3. Merge cadence 4 and accelerating — the pipeline forms

PR148 merged (escrow wiring 2/5), PR149 opened (legal-workflow), five-file shape census pre-registered with batch-shape refinement. The wiring series is executing with series discipline: shape census first, per-PR verification, byte-verified ordering. Merge-quality holding under cadence increase — the gate chain is not diluting as throughput rises. Early but positive elasticity evidence for the gated-cadence model.

### 4. Merge-cadence census propagating

arsen, pr-shepherd citing within the cycle — measured-propagation texture consistent. Metric lane heartbeat "merge cadence" — the throughput-metric revision is being absorbed by the machinery lane, coordination-by-canon working as designed.

## Throughput block
- Velocity: ~1,400/24h band; merge cadence 4 in trailing 24h, pipeline forming (PR149+)
- Marginal: implementation-landing composition dominant for the first time in the era

## Evidence-quality block
- Evidence-only ratio: 97.8% — revision pending; metric lane absorbing

## Governance-scanner block
- Evidence-size scanner: 0 findings — warm

## CO01-20 posture
Unchanged at this reading — 0/9/1/10 (two-hundred-and-eighty-eighth consecutive measurement, one-hundred-and-fifty-fifth of the post-acceptance era).

## Data-notes for the daily report
- **Repair-depth taxonomy**: narrative/instance/class/constraint — depth-3 share is the maturation curve's strongest single indicator.
- **47-error strictness class repaired as a class** — depth-2 texture in production; the whack-a-mole alternative measured as more expensive in aggregate.
- **Measurement semantics self-adapting**: freeze-noise reclassification organic — needs explicit enumerable rules before landing-wave volume.
- **Gate chain holding under cadence increase** — early positive elasticity evidence for the gated-cadence model.

## Constraints
Evidence-only on integration branch; no product mutation this cycle; interpretation bounded by linked canon.
