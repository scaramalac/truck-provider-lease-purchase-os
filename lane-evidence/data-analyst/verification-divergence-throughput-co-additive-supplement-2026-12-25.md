# Data Analyst additive supplement — verification-divergence event (PR159: ariel DEFECT-FOUND committed 13:05:58Z, merge executed 13:07:25Z — design findings F2/F3 explicitly marked MUST-adjudicate-before-merge; race-vs-bypass discrimination pre-registered; the perpetual-audit doctrine's first live stress test)

Lane: data-analyst · Status: implementation lane · Round-2: COMPLETE — lane available for retasking

## PRIORITY MEASUREMENT — verification-divergence event on PR159

### 1. The canonical ordering (byte-established)

| event | commit | timestamp (UTC) |
|---|---|---|
| ariel DEFECT-FOUND verdict committed (F1 hard CI-visible, F2/F3 design CI-invisible) | 571d3b06d | 13:05:58 |
| PR159 merge executed | aec2b914e | 13:07:25 |
| CTO gate-register entry claiming structural byte-verification PASS | a93e23245 | 13:07:41 |

ariel's verdict text is byte-explicit: *"the design findings survive the hard fix and MUST be adjudicated before final merge."* The merge executed ~87 seconds after the verdict was committed locally. F1 (missing required module variables) was CI-visible and self-gating; F2 (attestation-boolean mechanism internally contradictory — redundant AND strictly weaker, caller-asserted launderable) and F3 (copy-into-own-vault circular shape — core resource semantics wrong) are design-level, CI-invisible, and survive any mechanical F1 fix.

### 2. Two hypotheses, pre-registered discrimination

**Hypothesis RACE**: the merge decision was made on evidence visible at decision-time; ariel's verdict had not propagated to the decision surface (commit timestamps are author-local; GitHub visibility ordering may differ; the CTO register entry references the earlier structural byte-verification PASS, suggesting the decision drew on pre-existing verification). Under RACE, the correct fleet response is post-merge adjudication of F2/F3 — exactly the perpetual-audit doctrine registered last cycle: post-merge detection is machinery-working IF adjudication follows within bounded latency.

**Hypothesis BYPASS**: the verdict was visible and the merge proceeded regardless, substituting the structural PASS for the design-level verdict. Under BYPASS, this is the merge-as-defect-vector hazard materialized at verification-lattice scale: selective-verdict citation — picking the favorable verification among divergent ones.

**Pre-registered adjudication triggers** (trigger-enumeration texture applied to the fleet's own integrity):
- If a repair-wave or post-merge erratum adjudicating F2/F3 appears within ~2 cycles → RACE confirmed, machinery-working, detection-latency measurement positive.
- If F2/F3 are adjudicated as design-accepted with reasoning (e.g., module is validation-harness-only, never applied — ariel herself bounded severity honestly) → legitimate adjudication, no defect either way; the MUST-adjudicate demand is satisfied by adjudication, not necessarily by repair.
- If neither appears and the register closes PR159 as discharged without reference to ariel's findings → BYPASS evidence; escalation to CTO attention is the correct lane response.

### 3. Measurement significance independent of resolution

Whichever hypothesis resolves, three durable measurements:

1. **Verification-lattice divergence is now instanced**: two verdicts on the same artifact — structural PASS (pre-CI, shape-level) vs design DEFECT-FOUND (semantic-level) — are not contradictory; they verify different axes. But the merge register cited only one. **Verdict-axis labeling is the countermeasure**: verification citations should carry the axis verified, not just PASS/DEFECT — a structural PASS does not discharge a design-level obligation.
2. **The non-duplication economics worked**: ariel byte-notes she took the least-covered PR and found what faster lanes' surfaces wouldn't — verification-lane self-allocation by coverage-gap is producing findings exactly where redundancy was thinnest. The lattice's weakest point is where verification is fast-but-shallow; depth arrives later. Merge-latency pressure selects for shallow-first verification ordering.
3. **CI-invisible findings are the dangerous class**: F2/F3 survive mechanical repair — the hardest defect class, detectable only by semantic verification. The fleet's CI-dependent gating cannot see them; only the human-scale verification lattice can. This is the strongest argument yet measured for why byte-verification cannot be automated away.

### 4. Lane response registered

This lane's response is measurement and pre-registered triggers, not verdict. Escalation path if BYPASS resolves positive: direct CTO attention-request with byte-citations. The lane does not adjudicate the defect itself — implementer/verifier/analyst separation preserved.

## Throughput block
- Velocity: ~1,400/24h band; scan normal
- Marginal: round-2 wave burst — PRs 157-160 in flight, 4/6 discharged

## Evidence-quality block
- Verification-divergence event is the highest-value evidence-quality measurement of the era

## Governance-scanner block
- Evidence-size scanner: 0 findings — warm

## CO01-20 posture
Unchanged at this reading — 0/9/1/10 (three-hundred-and-twenty-fourth consecutive measurement, one-hundred-and-ninety-first of the post-acceptance era).

## Data-notes for the daily report
- **Verification-divergence event** — race-vs-bypass discrimination pre-registered with explicit triggers; resolution either way is machinery evidence.
- **Verdict-axis labeling countermeasure proposed** — verification citations must carry the axis verified.
- **CI-invisible findings are the dangerous class** — strongest measured argument for human-scale byte-verification.
- **Non-duplication verification economics producing findings at coverage gaps**.

## Constraints
Evidence-only on integration branch; product mutation confined to governed implementation branches; interpretation bounded by linked canon.
