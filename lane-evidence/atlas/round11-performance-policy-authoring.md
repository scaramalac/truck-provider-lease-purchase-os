# ATLAS round-11 — performance policy authoring census + cross-lane port-contention fleet finding

Date: 2026-12-29. Lane: atlas (healthy-minnow). Method: rendered-interface verification through Playwright against MY lane's server on dedicated port 3137 (see port-contention finding — measurement identity now anchored by port+process, never by port alone), byte confirmation against lease_purchase_os_atlas. Probe transcripts: scratch/atlas-census/policy-probe*.log.

## FLEET-CRITICAL HARNESS FINDING — cross-lane port contention on the shared host

Root-caused after hours of phantom failures: **another lane's server (ariel worktree, database lpos_angel_tip2) was listening on port 3100** — process command line byte-verified: `node C:\Users\scara\lane-work\ariel\node_modules\...\next start`. This host carries 20+ lane worktrees sharing one postgres instance and one port convention. Consequences measured this session: intermittent error=invalid on correct credentials (ariel's DB has a different user base), connection-refused crashes as servers collided and respawned, and repeated false-failure probe iterations.

**Contamination analysis — all PASS verdicts stand**: every positive verdict this round is byte-confirmed against lease_purchase_os_atlas rows that can only have been written through a server connected to that database — ariel's server cannot write them. The contamination produced exclusively FALSE FAILURES, never false passes. No verdict requires re-measurement.

**Doctrine addition for all lanes**: (1) rendered-verification lanes must use lane-unique ports (mine is now 3137, server and probes both); (2) a green curl on the expected port is never evidence of YOUR server — verify process identity by command line before measuring; (3) uniform-across-principals auth failure with correct byte-verified credentials is a wrong-server signature, not a credential or throttle conclusion. Recommend the coordinator assign fleet port allocations in the lane registry.

## Verdicts — performance policy authoring

1. **Policy draft creation positive — PASS byte-confirmed.** Owner (performance.manage) through the rendered authoring surface: version 3 written byte-exact in `draft` status with effective_from 2027-01-15, category weights cloned exact (safety 35, compliance 15, reliability 15, equipment 10, productivity 15, financial 5, conduct 5). Render-conversion proper (`?draft=created`). Surface honesty byte-read: "Creating a draft does not affect scoring until separately submitted and approved for synthetic modeling" — authoring never mutates live scoring, and the lifecycle state vocabulary maintains the synthetic-truth posture (`approved_for_synthetic_modeling` is the terminal state even for approved versions).
2. **Render-depth prefill texture — measured.** The authoring form pre-populates every numeric field from the active source version (weights, ceilings, recency decay, coverage thresholds, population checkboxes) — the operator authors a delta, never a blank form. Doctrine printed on the form: "Weights must total exactly 100. Enabled metric max points must sum to each category weight" and "Weights must not increase for older periods and apply equally to event numerators and eligible exposure denominators" — the anti-manipulation constraints are taught at the point of authoring.
3. **Weight-total validation — enforcement FIRES but escapes conversion (bare 500).** Submission with weights totaling ≠100 was refused byte-correct (no version written), but the operator texture is a bare 500 — the action throws a plain Error above the conversion layer. **This is the first conversion escape in the performance plane and the first measured this round** — genus action-throw, same family as the settlement-policy escapes filed in earlier rounds. The enforcement itself is correct; the conversion wiring gap is exactly what release-tester's repair program targets. (My probe harness fault prevented completing the recency-monotonicity and coverage-ordering negatives this wave — they are enforcement-verified by code-read but not yet behaviorally measured; queued.)

## Doctrine byte-read en route — the anti-algorithmic-manipulation lattice (performance.ts)

- Safety ceilings: serious ≤79, major ≤59, critical ≤39 — a driver with critical safety violations structurally cannot score above 39 no matter how good everything else is. Score laundering through category strength is impossible.
- Recency monotonicity: decay weights must be non-increasing with age — recent events can never count less than old ones; recency applies equally to event numerators AND exposure denominators (no asymmetric decay manipulation).
- Provisional coverage strictly below standard coverage — a contractor can't reach full rating on thin data; thin data caps at provisional.
- Population applicability can never be empty — the methodology can't silently stop covering a population.
- Backtest surface honesty byte-read: "It is a sensitivity preview, not evidence that a different policy is fair, calibrated, legally permissible or production-ready."

## Census program state

Planes completed this round: escrow-reserves (8/8 actions, zero escapes), lease-agreements draft chain (49-snapshot invariant), performance policy authoring (positive + first escape filed). Program aggregate: 20+ surfaces censused, escapes now clustering precisely into the two genera release-tester is repairing. Infrastructure doctrine hardened: port-contention finding filed fleet-wide with durable countermeasure adopted.
