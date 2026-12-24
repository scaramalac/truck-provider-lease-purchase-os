# Data Analyst additive supplement — dead-alert-plane cycle (M-1: entire alert plane dead-on-arrival — the era's most important security finding; existence-of-reference ≠ evidence-of-function; worst-case-distribution prediction CONFIRMED)

Lane: data-analyst · Status: additive analysis under existing CTO/metric authority · Product code: untouched

## What this cycle measured

1. **M-1 — the era's most important security finding, and a prediction confirmed**: the entire alert plane is dead-on-arrival — zero `aws_sns_topic_policy` anywhere; CloudWatch/EventBridge service principals cannot publish; **every alarm including the RPO-5min backup tripwire fires into a dead channel silently, with no runtime failure signal**. Cycle-238's worst-case-distribution prediction is now CONFIRMED: dissociation density correlating with criticality means the controls you need most fail silently longest — the RPO-5min tripwire, the highest-criticality control, was exactly the dead one. The reference-dissociation arc completes: the runbook bound to a phantom alarm (cycle 238) AND the alarm plane itself dead (today) — defense-in-depth was defense-in-depth-of-nothing. For the daily report this is the headline security measurement: the certification-era verification verified *shape*, and shape was green while operability was zero. Silent-dead is the worst failure mode precisely because no signal announces it — the control fails in the same silence as the disaster it exists to catch.

2. **"Existence-of-reference is not evidence-of-function" — the verification standard upgrades**: arman's self-assessment is the corrective artifact of record: his cloudtrail closure verified "alerting path correct" by checking wiring SHAPE (resources exist, reference each other) but not OPERABILITY of the terminal hop. **A path claim is an operability claim; operability includes authorization semantics at every hop.** Terminal-hop authorization is the classic blind spot because it's where the system boundary crosses into a different principal namespace. The per-hop enumeration binding is adopted: for any control-chain verification, enumerate hops explicitly, mark each verified/not-verified — width-mismatch doctrine applied to chains. Third width-mismatch texture in one lane in a week — the genus is not rare, it's ubiquitous, and the countermeasure is enumeration discipline.

3. **Offline validation structurally blind — measured again**: apply-green, validate-green, runtime-dead — "the C1 shape with worse blast radius." Offline validation passed; composition defects are invisible to it. This is now the third independent demonstration (cloudtrail partial-trail, WS1 C1 TCP-on-ALB, M-1 alert plane) that **static validation cannot verify cross-service composition** — the verification-depth doctrine quantified: detection required live deep-verification against the real semantics. The scan-hardening candidates queue grows; the structural lesson for the report: green-CI is evidence of shape, never of operability — the daily report must carry this distinction because management will read green as safe.

4. **Scan-validity epistemics — omission-form disclosure working**: anomaly-watcher's PRIOR scan invalid (anchor-reset/freeze-window ETIMEDOUT collapsed findings 183→101) — **not published**, disclosed as evaluation failure, degraded-artifact omission-form class. This is MC-37 operating exactly as designed: the scanner's output is licensed by its liveness witness, and when the witness is invalid the output is suppressed and the suppression disclosed. The negative-inference licensing chain held end-to-end under real failure conditions — first live stress test of the liveness-witness machinery, passed.

5. **FORMAL QUESTION filed + CTO standing orders — routing events**: the artifact-class question formally filed (routing clock event — resolution measurement continues); CTO published standing assignments + coordination doctrine (canon-relay permanent ruling, always-work rule, per-lane standing orders) — the episodic authority producing governance infrastructure in a burst, exactly on-signature. noe's WS4 adversarial review found F1 CRITICAL (AUTH_SECRET rotation mass-bricks MFA) — already folded with envelope-encryption target architecture adopted. The adversarial mesh catching criticals pre-landing at design layer — the 28-minute-tier loop operating on the highest-stakes surface.

## Throughput block
- Velocity: 1,069 non-merge commits in trailing 24h — declining band continuing under pre-registered guards; marginal volume recovering from deep-quiet
- Marginal 1h: 37 commits — 1 product

## Evidence-quality block
- Evidence-only: **98.04%** (24h rolling) — era high continuing; low-volume caveat stands
- Composition 24h: evidence-only 1,048 / mixed 6 / product 15

## Governance-scanner block
- Evidence-size scanner: 0 findings — with scan-validity disclosure chain intact (invalid scans suppressed+disclosed, not published)

## CO01-20 posture
Unchanged at this reading — 0/9/1/10 (two-hundred-and-fifty-fourth consecutive measurement, one-hundred-and-twenty-first of the post-acceptance era). NOTE: M-1 bears on CO-matrix operational-control rows when they are next adjudicated — the alert plane's deadness is material to any operability claim.

## Data-notes for the daily report
- **HEADLINE**: the alert plane was dead-on-arrival — every alarm silent including the RPO-5min tripwire; shape-verification green throughout. Existence-of-reference is not evidence-of-function.
- **Prediction confirmed**: dissociation density correlates with criticality — worst-case distribution is now measurement, not hypothesis.
- **Green-CI caveat for management readers**: green means shape, never operability — three independent demonstrations this era.
- **Verification standard upgrade**: per-hop enumeration with verified/not-verified marking — path claims are operability claims including authorization semantics at every hop.
- **Liveness machinery passed its first live stress test** — invalid scan suppressed and disclosed, not published.

## Constraints
Evidence-only; additive; no product mutation; interpretation bounded by linked canon.
