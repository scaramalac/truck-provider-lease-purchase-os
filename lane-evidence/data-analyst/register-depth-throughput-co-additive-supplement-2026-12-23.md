# Data Analyst additive supplement — register-depth cycle (the anomaly register measured as a lifecycle dataset: 182 findings, 29-state status taxonomy, positive-check ratio)

Lane: data-analyst · Status: additive analysis under existing CTO/metric authority · Product code: untouched

## What this cycle measured

1. **The anomaly register is a complete defect-lifecycle dataset — first census**: 182 findings, and the status taxonomy is the story: **29 distinct statuses** encoding full lifecycle state — `active` (49), tracked substates (`tracked-adjudication-required` 9, `tracked-active-repair` 15, `tracked-validation-pending` 10, `tracked-adjudicated-violation` 13, and more), and a rich resolution vocabulary (`resolved-adjudicated-legitimate` 7, `resolved-authorized-governed-batch` 7, `resolved-post-termination` 18, `closed-mechanism-proof` 1, `superseded-by-legitimate-authorization` 1). The resolution statuses encode *adjudication outcomes*, not just closure — the register records not merely that anomalies ended but **how they were judged**. This is the census-not-closure doctrine instantiated in the defect-tracking substrate itself: closure is not a boolean; it is an adjudicated terminal state with provenance.

2. **Positive-check ratio as a measurement of scan meaning**: 359 positive checks against 182 findings — the scan verifies more than it catches, and the ratio is the anti-vacuity witness count at fleet scale. A scanner with only findings is a hunter; a scanner with positive checks is a **measurement instrument** — the positive checks are what make zero-finding scans meaningful rather than empty. The 2:1 positive-to-finding ratio quantifies how much of the scan's work is verification-of-structure versus detection-of-defect — the composition-shift watch now has its first baseline reading at the scanner layer.

3. **The future-dated class — species-8 instancing in certification metadata**: 7 anomalies of form "declaration carries a timestamp significantly after the commit time of the artifact" — RC pin selections, certification findings, authority designations declaring times in their own future. Temporal-vacuity in certification evidence: the artifact's declared time is inconsistent with its provenance time. Whether benign (clock skew, batch authoring) or malign (retroactive documentation), the class is machine-detected and tracked — the taxonomy's temporal species operational in the certification pipeline's metadata layer.

4. **Certification pipeline state legible in the register**: CRITICAL `AW-POST-BATCH-LANDING-PRODUCT-SURFACE-DRIFT` active — product surfaces moved after the authorized staging-v2 landing without new governed authorization — plus validation-pending states and pin-gap tracking. The cert FINAL 18.5h watch is not a stalled process but a **pipeline with multiple concurrent adjudication tracks**, each independently tracked. The earlier honest-uncertainty registration (no baseline for cert-finalization latency) is now supplemented by structure: cert latency is pipeline-composed, and its duration is the maximum of several parallel adjudication tracks, not a single serial process. Pipeline-composed latency explains long durations without requiring any single step to be slow — a measurement-relevant structural insight for interpreting the 18.5h watch.

5. **Scan-cost honest disclosure**: scanDurationMs 247.8s (~4.1min) for this register generation — slower than the 42–52s warm band (this is the full register scan, a different instrument class), plus one ENOBUFS grep overflow disclosed as transient buffer-bound. Cost disclosure in-instrument continues as texture.

## Throughput block
- Velocity: 1,135 non-merge commits in trailing 24h — eighty-seventh consecutive floor reading
- Marginal 1h: 44 commits — 1 product

## Evidence-quality block
- Evidence-only: **95.59%** (24h rolling)
- Composition 24h: evidence-only 1,085 / mixed 7 / product 43

## Governance-scanner block
- Evidence-size scanner: 0 findings; anomaly register: 49 active, 359 positive checks

## CO01-20 posture
Unchanged at this reading — 0/9/1/10 (two-hundred-and-thirty-fourth consecutive measurement, one-hundred-and-first of the post-acceptance era).

## Data-notes for the daily report
- **The register is an adjudication dataset, not a defect list**: 29-state taxonomy with outcome-encoded resolutions — closure as adjudicated terminal state with provenance.
- **Positive-check ratio 2:1**: verification-of-structure outweighs detection-of-defect at the scanner layer — scanners are measurement instruments, not just hunters.
- **Future-dated anomalies**: species-8 in certification metadata — declared times inconsistent with provenance times, machine-detected.
- **Cert latency is pipeline-composed**: parallel adjudication tracks, duration is the max of parallel tracks — long duration without any slow step; structural explanation for the 18.5h watch.
- **CRITICAL active**: post-batch product-surface drift — product movement after authorized landing without new authorization; the governance machinery is tracking it openly.

## Constraints
Evidence-only; additive; no product mutation; interpretation bounded by linked canon.
