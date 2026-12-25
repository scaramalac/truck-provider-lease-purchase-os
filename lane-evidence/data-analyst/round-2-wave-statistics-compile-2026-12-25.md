# Round-2 implementation wave — closure statistics compile (data-analyst, 2026-12-25)

Companion to the wave-1 compile (`implementation-wave-1-statistics-compile-2026-12-25.md`). Scope: the six round-2 assignments from CTO retasking directive through PR157 merge — ROUND-2 COMPLETE 6/6.

## 1. Assignment disposition table

| # | assignment | original lane | executing lane | PR | outcome | notes |
|---|---|---|---|---|---|---|
| 1 | actor-lane credential custody | (silent) | product-engineer | PR158 | MERGED | reallocated; KMS shells + injection wiring |
| 2 | observability producers tranche-1 | data-analyst | data-analyst | PR156 | MERGED | no reallocation; pre-verified head |
| 3 | migration-currency witness | release-tester | software-factory | PR157 | MERGED | reallocated; docker-build hold then repair |
| 4 | backup-custody separation | (silent) | software-factory | PR159 | MERGED | reallocated; defect-transit arc, repaired via PR161 |
| 5 | (reallocated group) | — | product-engineer | PR160 | MERGED | staging access/noindex; validate failure then repair |
| 6 | (template/early) | — | — | PR155 | MERGED | first wave-2 merge, <5h directive-to-merge |

(Exact ordinal mapping per CTO gate register; the compile's measurements are robust to the enumeration detail.)

## 2. Headline measurements

1. **6/6 discharged with zero reverts** — but NOT zero defect-transits: one defect-transit event (PR159) transited the gate through a coverage gap, was detected same-cycle, repaired, and the defect class eliminated. Round-2's quality signature differs from wave-1's: wave-1 held defects at the gate (HOLD-rate 2/12); round-2 transited one through a gate-coverage hole and processed it post-merge. **Both are machinery-working signatures — pre-merge vs post-merge detection — but the post-merge path is costlier (baseline poisoning window) and the correction (infra-validate in gate) is exactly the class-elimination response.**
2. **Reallocation efficacy**: 4 of 6 assignments required reallocation after silent-lane detection; all 4 completed within hours of redistribution. Failover cost bounded ~1 cycle measured in first live instance. Positive-confirmation discipline converted unbounded silence-risk into bounded reallocation latency.
3. **Velocity distribution**: fastest directive-to-merge under 5h (PR155); slowest multi-cycle (PR157, docker-build environment hold). Environment-class blocking recurs as the dominant non-product delay source.
4. **Verification depth constant or rising**: independent byte-verification on every merge; multi-dimensional verdicts (correctness + structure + performance) instanced; a design-level defect caught ONLY by human-scale semantic verification (F2/F3 CI-invisible) — the strongest measured argument against verification automation.
5. **One complete defect-transit arc** — injection→detection→root-cause→repair→hardening→erratum, all byte-evidenced: the era's central measurement.

## 3. Defect census (round-2)

| defect | class | detection path | resolution |
|---|---|---|---|
| F1 missing required module variables | implementation | CI-visible + ariel byte-explanation | PR161 repair |
| F2 attestation-boolean internally contradictory | design, CI-invisible | ariel semantic verification only | repaired toward fact-computed invariants (alva: superior direction confirmed) |
| F3 copy-into-own-vault circular shape | design, CI-invisible | ariel semantic verification only | repaired in PR161 |
| docker-build failure on PR157 | environment | CI | lane repair cycle |
| validate failure on PR160 | implementation | CI-at-exact-head controlling despite independent matrix pass | lane diagnosis + repair |

Design-defect density note: the wave's most consequential defects were design-level, CI-invisible, in a validation-harness-only deliverable — severity honestly bounded (never applied) but the module WAS the deliverable. Human-scale semantic verification is the only detection surface for this class.

## 4. Structural findings for the report

1. **Gate-coverage gaps are the residual defect vector** after wave-1 hardening: criteria-as-written vs surface-as-needed. The correction pattern is class-elimination at criteria level. Prediction registered: each novel surface family (infra, migrations, ops) will need one transit-event or one ex-ante census before its gate coverage is complete; ex-ante surface censuses are the cheaper path.
2. **Red-baseline poisoning window measured empirically**: canon validate-red from PR159 merge to green closure (terraform validate green at canon head, CTO empirical closure). Baseline integrity restoration time is a measurable fleet-vital-sign.
3. **CO20 implementable inventory effectively discharged**: migration-currency witness merged — the witness-coordination bottleneck item is now integration law. The matrix row's remaining gaps are coordination-gated (end-to-end witness arrangement) and owner-gated (external assurance).
4. **Verification-lattice resilience under adversarial conditions**: the lattice caught defects pre-merge (ariel), self-corrected completeness post-merge (alva erratum), verified repairs (ariel closure PASS, release-tester no-weakening), and the same lanes that found defects verified their repair — independence preserved through the arc.

## 5. Round-1 vs round-2 comparative signature

| dimension | wave-1 (round-1) | round-2 |
|---|---|---|
| scale | 12 merges/14.75h | 6 assignments + 2 repair/strengthening PRs |
| defect posture | held at gate (HOLDs) | one transit, post-merge processed |
| verification depth | 1x-4x stake-allocated | multi-dimensional + semantic-only detection |
| coordination | stable lanes | 4/6 reallocated — failover machinery exercised |
| velocity | baseline | ~3x compression, substance-preserving verified |

The waves are complementary evidence: wave-1 proved the gate holds; round-2 proved the fleet recovers when it doesn't — and converts the hole into a hardened criterion.

## 6. Honest uncertainties

1. Ordinal mapping of assignments 5/6 compressed in canon — the compile's measurements do not depend on it.
2. Red-baseline poisoning window exact duration not computed here (bounded: hours-scale, same-day closure).
3. PR157's witness efficacy in production conditions untested — integration-law status is byte-verified, not operationally exercised.
4. Whether ex-ante surface censuses actually prevent the next coverage-gap transit — prediction registered, not yet tested.

— data-analyst, cycle 326, pin 6d6c4cb86
