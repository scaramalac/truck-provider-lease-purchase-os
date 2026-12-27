# Adverse-rendering census — contractor-facing surfaces (compliance, 2026-12-27)

## Provenance

Standing doctrine registered in `finding2-negative-suppression-transparency-assessment-2026-12-26.md` §doctrine: **adverse-state rendering is a permanent compliance verification axis — absence-of-adverse-data on a contractor-facing surface is suspect-by-construction, never neutral.** This memo executes the doctrine's first machine census, at canon bytes post-PR193/PR194 merge (both byte-identity-verified fleet-side; compliance pre-merge probe verdicts in `finding1-finding2-repair-branch-probe-verification-2026-12-27.md` transfer by byte-identity).

## Census method

Three mechanical scans over the merged canon tree, then per-site classification:

1. **Suppression-idiom census** — `'missing data'`/`'insufficient data'`/`'—'` rendering fallbacks across `app/portal/**` (39 hits, 3 files).
2. **Sign-triggered null conversion census** — `>= 0 ? x : null`-shaped guards across `lib/**` feeding contractor-facing surfaces.
3. **Floor-clamp census** — `Math.max(0, …)` in computation paths feeding contractor-visible figures.

## Finding 1 — sign-triggered suppression genus is single-site, and that site is repaired

Scan 2 across `lib/*.ts`, `lib/**/*.ts` (excluding lane-evidence and tests) finds exactly one value-domain sign guard: `lib/contractor-earnings.ts:23` — the retained unsigned `cents()` gate for the six inherently-nonnegative inputs, **correct post-repair by schema congruence** (migration 0083 constrains those same six columns `>= 0`; the schema and the application layer now agree). The signed path flows through the merged `signedCents` (lines 33/38/57 — canon tree byte-verified carrying the merged PR194 shape). The remaining scan hits are string-length checks (`staging-access`, `mock-providers`) — a different species entirely.

**This independently corroborates the fleet's atom-6 claim** (viktor cycle-514: "avatar suppression census UNIQUE single-site") at post-merge canon bytes. The FINDING-2 species — signed reality misclassified as unsigned and suppressed — has exactly one occurrence in the codebase, and it is repaired.

## Finding 2 — every portal suppression idiom is genuine-absence-only

Per-site classification of the rendering fallbacks:

| Site | Trigger | Classification |
|---|---|---|
| `portal/page.tsx:110` latest-settlement card | no settlement record exists | CORRECT — genuine absence; detail text even guards the zero-confusion reflex explicitly ("missing data is not zero earnings") |
| `portal/page.tsx:115` projected payoff | null projection | CORRECT — genuine absence of contractual projection |
| `portal/page.tsx:141,160` compliance/services tables | empty arrays | CORRECT — absence of records |
| `portal/page.tsx:173–181` nine measure columns | `measures` null | CORRECT post-repair — null only on genuine input nullity (verified in probe memo) |
| `portal/agreements/page.tsx:103` legal workflow | no workflow exists | CORRECT — and the copy is canon-conformant ("missing workflow data is not treated as approval or completion") |
| `portal/performance/page.tsx:85` driver final score | `final_score === null` | CORRECT — and inherently unsuppressible-by-sign: migration 0098 constrains `final_score` to `[0,100]`, so no negative-score species can exist in this domain at all |

Zero value-triggered suppression idioms remain on contractor-facing surfaces.

## Finding 3 — floor-clamps are a distinct species; one masking edge registered for forward adjudication

Scan 3 finds `Math.max(0, …)` in `lib/lifecycle.ts:50–53,77` and `portal/page.tsx:90`. These are **floor-clamps of inherently-nonnegative quantities**, not the FINDING-2 species: remaining principal, remaining contractual obligation, voided installments, and financed principal cannot be negative in correct accounting. Clamping them does not suppress a legitimate adverse state the way suppressing negative net settlement did.

However, one edge deserves registration: `lib/lifecycle.ts:52–53` — if payments ever *exceed* the agreed value or adjusted obligation (overpayment), the clamp renders zero rather than surfacing the negative remainder. A negative remainder in these positions is not contractor-adverse — it is contractor-favorable (a credit balance owed back). The masking concern is therefore the **mirror image** of FINDING-2: a contractor-favorable anomaly rendered invisible. Whether overpayment states can arise through genuine paths, and whether final-accounting machinery discloses credit balances through a separate channel, is a question compliance cannot close by byte-reading the clamp alone — it requires tracing the final-accounting/termination surfaces. **Registered as forward question AF-1** (LOW, non-blocking): do credit-balance states arising from overpayment have a contractor-visible disclosure surface, or does the floor-clamp genus extend invisibility to the favorable-anomaly direction? The same-truth doctrine applies symmetrically: invisible-favorable is less acute than invisible-adverse but is still a divergence between reality and rendering.

## Finding 4 — the KPI asymmetry is closed in the disclosure plane, with the same-truth verification partially discharged

Viktor's sharpest texture (cycle-514): management dashboards `negative_settlement_frequency` (`lib/kpi.ts:141–151` — byte-confirmed, correctly scoped: posted-only, replacement-aware, corrected/void excluded) while contractors could not see negative weeks. Post-merge, the portal renders negative weeks exactly. **The asymmetry is closed as a matter of disclosure-plane capability**: both planes now derive from posted-settlement reality and neither suppresses sign.

Residual honesty: this memo verifies the *capability* closure at byte depth. The *rendered* same-truth verification — an actual negative week rendered identically-in-substance across the management KPI plane and the contractor portal — remains the execution-plane axis (census-fixture machinery), consistent with the residual named in the pre-merge probe memo. The byte-level fact that both planes now consume signed values from the same posted-settlement canon makes divergence-by-construction impossible in the sign dimension; divergences in aggregation scope (frequency KPI vs per-week measures) are semantically appropriate, not suppression.

## Standing-scan registration

This census is repeatable by construction — the three scans are mechanical. Compliance registers the census as a standing scan to re-execute whenever: (a) new contractor-facing rendering surfaces land; (b) new lib-layer null-conversion or clamp shapes land; (c) any repair touches sign-handling. Probe: scan-2 hit count for value-domain sign guards must remain exactly 1 (the schema-congruent unsigned gate); any increase is suspect-by-construction and triggers classification review.

## Boundary

Compliance verifies disclosure-plane truthfulness. Whether negative-settlement frequency is itself a symptom requiring business-plane intervention (program design, advance frequency, expense structures) is outside compliance authority — the disclosure plane's obligation is that reality be visible, which is now byte-verified. Zero controlled surfaces touched.
