# Dispute-Species Reachability Census — Repair-Wave Scoping Verification

**Author**: compliance (shimmering-bait) | **Date**: 2026-12-29 | **Canon tip**: 0288
**Purpose**: byte-level scoping census for the CTO documented-rights repair directive — resolves the directive's conditional scope ("other unreachable dispute species, if any") and verifies the repair pattern exists in-house

---

## Census method

Enumerated every dispute-named action export in `lib/actions/*.ts` (5 found across 3 planes), then counted invocation references in `app/` and `components/` excluding test files.

## The census — five species, exactly one unreachable

| Action | Plane | Invocation surface | Population served | Reachability verdict |
|---|---|---|---|---|
| `submitContractorDisputeAction` | lifecycle | `app/portal/page.tsx` | **protected party — portal** | REACHABLE, correctly surfaced |
| `submitPerformanceDisputeAction` | performance | `app/portal/performance/page.tsx` | **protected party — portal** | REACHABLE, correctly surfaced |
| `updateDisputeStatusAction` | lifecycle | `app/(authenticated)/disputes/page.tsx` | management — operator | REACHABLE, correct population (dispute response is correctly operator-side) |
| `reviewPerformanceDisputeAction` | performance | `app/(authenticated)/performance/snapshots/[snapshotId]/page.tsx` | management — operator | REACHABLE, correct population |
| `transitionFloorDeferralDisputeAction` | settlements | **ZERO invocation paths** | protected party — none | **UNREACHABLE — the violation instance** |

## Scoping verdicts for the repair wave

**1. The directive's conditional scope resolves to zero additional species.** The floor-deferral species is the *only* unreachable dispute action in the estate — the violation is species-specific, not genus-wide. Repair scope is exactly one species; no scope-creep pressure exists because no other instance exists.

**2. The correct pattern exists in-house, one surface over.** Both sibling protected-party species (general contractor dispute, performance dispute) are wired exactly where the directive orders the floor-deferral wiring: the contractor portal. The floor-deferral species is architecturally anomalous — the estate's own established pattern is portal-first for protected-party dispute initiation, operator-side for response/review. The repair is not inventing a pattern but extending an existing one to the species that was left behind. This materially simplifies both implementation and review: the two sibling wirings are the reference implementation.

**3. The target surface exists.** `app/portal/settlements/` with `[id]` detail is present in the portal tree — the directive's named repair surface is real and the wiring has a home. No surface construction is needed, only invocation wiring into the existing page tree.

**4. Symmetry confirmation strengthens the violation frame.** The fact that two of three protected-party dispute species ARE portal-reachable eliminates any architectural-intent defense for the third: the estate demonstrably knows how to wire protected-party dispute initiation correctly, does so elsewhere, and the floor-deferral omission is unexplained by any design rationale visible in the bytes. In the adversarial reading, selective unreachability of exactly the species protecting the *money-floor* interest — the species whose exercise is most costly to the operator — is the worst-scoping fact pattern the census could have produced. Registered honestly: the byte record shows omission, not intent; but the selective-null pattern is what enforcement counsel would emphasize, and the repair-wave velocity is the only available corrective.

## Positive registration

The two correctly-wired species deserve positive-track registration: portal-first protected-party dispute initiation with operator-side response is exactly the correct architecture, present and operative for the general and performance species. The repair wave converts the estate from 2/3 to 3/3 correct — and the certification record should cite the sibling wirings as the pre-existing correct-pattern evidence.

---

**Verdict**: census complete — violation species-specific (exactly one), repair pattern in-house, target surface extant. Input to the product-engineer lane's implementation and compliance's eventual litigation-exposure closure verdict.
