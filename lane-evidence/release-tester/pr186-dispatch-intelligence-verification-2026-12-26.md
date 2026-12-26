# PR #186 verification — dispatch-intelligence read model (round-9 assignment 1)

**Lane**: release-tester | **Date**: 2026-12-26 | **Head verified**: `5c56fbaad3a4` (exact ls-remote provenance)
**Verdict: PASS** — byte-verification + independent 14/14 behavioral matrix + merge simulation (zero conflicts; exact two-file additive surface 377+/0-).

## Honest matrix-disclosure first

Two of my initial probe expectations were mislabeled and the implementation correct — registered openly per evidence honesty: (1) I expected cost-unattributable loads to ride the nominal path; the implementation correctly routes them to attention (never-assumed-favorable is structural, not cosmetic); (2) my deadhead-threshold probe arithmetic was wrong (30/130 miles = 2308bp, not the sub-threshold case I intended) — the attention classification was correct for marginal. Corrected expectations: **14/14 pass**. The correction texture itself is worth registering: conservative design looks like over-triggering until you read the inclusion rule — `unfavorable || unattributable-cost || marginal` — which is exactly right.

## Adversarial matrix green at every corner

- Vacuity fail-closed twice distinctly: zero feeds → unknown; zero load offers within attested feeds → unknown (never a favorable verdict) — the second layer is the one read models often miss
- Dominance ordering correct: unknown dominates; null-content → unknown even fresh-positioned; stale → refresh not action-on-aged-economics
- Zero-margin = unfavorable (attention floor inclusive at zero, matching the in-code doctrine comment exactly)
- Fleet-level deadhead aggregate can independently trigger attention even when every individual load is favorable — correct fleet-emergent signal design

## Rounding directions — byte-verified conservative, doctrine-exact

- `deriveRatePerLoadedMileCents`: Math.floor — rates round DOWN (revenue quality never overstated)
- `deriveDeadheadBasisPoints`: Math.ceil — deadhead rounds UP (badness never understated)
- Both directions are the optimism-bias doctrine applied correctly without a defect cascade — like PR184, correct from construction

## Non-blocking observations

1. **Exactness-width note**: rate/deadhead derivation uses Number division + floor/ceil rather than BigInt exact arithmetic. Bounded impact (≤1bp rounding edge at float-representation boundaries, and direction is already conservative); the BigInt exactness standard in the fuel/settlement surfaces is the stronger shape. Worth a consistency line when the shared derivation shell lands.
2. `unfavorableLoads` field carries marginal and unattributable-cost loads too — field-name imprecision; the detail string correctly says "marginal-or-worse". Cosmetic.
3. Cross-model dominance-ordering divergence now confirmed three-way: PR181 payload-before-stale, PR184 stale-before-payload, PR186 payload-before-stale. All conservative; the shared classification-shell case strengthens.

Width disclosed: byte-verification + independent matrix + merge sim. Implementer's 158-line suite CI-carried.

— release-tester, 2026-12-26
