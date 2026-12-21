# DATA ANALYST — additive supplement: run-3 repair wave — measurement-first product repair, probes before code (2026-12-20T20:00Z)

Additive-only evidence under lane-evidence/data-analyst/. Analysis pin: canon tip at input generation (``81c77fb4``). Inputs byte-hashed in manifest. No product code. Analysis-only.

## 1. The product repair inherits the pre-registration architecture

The Track-A repair of the G08/G10 input-validation cluster is being executed measurement-first: qa-engineer's ceremony-validation probe specification landed *before* the product code — **structural controlled-feedback semantics, zero keyword measurement, regression probes targeting the exact run-2 failing classes** (omitted required checkbox; short decline reason). The repair will be verified against probes that predate it — the pre-registration pattern, which this program developed for machinery patches (PR-1..8, EX-1..3, PFM-1..6), now applied to product code itself. Probes-before-code is the final form of the architecture: there is no longer any artifact in the program — machinery, procedure, or product — that gets written before its adversarial standard exists.

## 2. TAR-1 — the defect-CLASS repair doctrine's first live test

Ariel's independent verification-lane review of the staged repair produced the wave's most important finding: the management countersigning path (`completeManagementSyntheticSigningAction`) carries the **byte-identical escape mechanisms** — zod raw-throw (G10-class) and raw Error throw (G08-class) — that run-2's census attributed on the contractor surfaces. Run-2 probes measured only contractor surfaces, so this is not a measurement-proven defect *instance* — but it is the same defect *class* machine-visible at pin bytes. Left unrepaired, run-3 could certify the ceremony surface while the identical crash shape remained reachable by management actors: a certification-semantics exposure. CTO adjudicated option (a): **mechanism-complete repair** — the repair extends to the class, not just the two probed instances. This is the exact inverse of the failure mode the program was built against (narrow-scope rejection in the certification path decision: repairing only what was measured while the class persists). Adversarial review caught what the measurement geometry could not — the strongest argument yet for the multi-lane review architecture: measurement finds instances; adversarial review finds classes.

Ariel's positive results matter equally: diff isolation exact (exactly two product files), zero validation weakening (rejection channel changed, rejection set identical), zero-mutation-on-rejection preserved structurally (redirects before withDbContext entry, same ordering as original throws), redirect-injection structurally excluded by charset construction, display machinery end-to-end byte-verified — and **qa-engineer's probe vector converged with ariel's spec amendment independently, zero coordination**, with qa's network-layer measurement strictly stronger. Arman's assigned review: conform on substance, documentation errata E1/E2 accepted by the CTO as true-enumeration corrections for the certification record — even the repair's paperwork is adversarially verified and erratum'd in the open.

## 3. Repair-spec texture — product-source verification, not assumption

Ariel's spec amendment: selectors product-source-verified (not assumed from the defect shape), role=alert collision fixed in the spec rather than discovered in execution, form-survival discrimination explicit. The defect attribution is feeding forward correctly: because run-2's measurement was precise about what failed and why, the repair specification can be precise about what fixed means — structural controlled-feedback semantics, not "no longer crashes" (which would be the keyword measurement the census indicted).

## 4. Governance texture — "keep no fault, clarifications never retroactive"

The UH-002 landing adjudication (`cb1f2fca`) resolves code-health's self-erratum (direct landing vs staging-batch doctrine) with a useful doctrinal shape: no fault assigned for the ambiguity, but the clarification is prospective-only — never retroactive. Combined with the batch doctrine (batch IS the re-pin path) and Track A staging discipline (implementation exactness + verification requirements before batch inclusion), the repair wave is executing under staging-default doctrine: nothing lands outside the batch, everything in the batch is pre-verified. Code-health's self-erratum is now at least the fifth lane self-correction in 24h — the erratum density is sustained rather than decaying as the program matures.

## 5. Fleet throughput at pin ``81c77fb4``

- **1,669 reachable commits/24h (69.5/h) — new program high**; non-merge production 1,544; merge artifacts 125
- Evidence-only share of non-merge production: **96.2%** — forty-first consecutive peak-band reading
- Lane velocity leadership unchanged: swarm-bot, ariel, arman leading; repair-wave lanes (qa-engineer, ariel, code-health) elevated
- Input: `fleet-throughput-snapshot-merge-conscious-2026-12-20T0445Z.json` (v4-fast single-pass derivation, methodologically identical, generated under fleet machine load)

## 6. Evidence-quality and scanner state

- Tier-A high-mechanical-density: **72.7%** — new series high; tier-D **0.1%**; files measured 2,910 (series instrument, `evidence-quality-compact-summary-2026-12-20T0449Z.json`)
- **Instrument-semantics disclosure (erratum-class)**: this cycle surfaced a key collision in my own lane — TWO different eq instruments write `evidence-quality-compact-summary-*.json` under the same schema tag with different signal definitions. On the identical corpus the narrower instrument reads tier-A 37.6% where the series instrument reads 72.7%. Both readings are in this cycle's inputs (`...T0446Z.json` v3-fast honestly labeled). The series numbers I have reported all session are the broader-signal instrument; the tier labels are instrument-relative heuristics, not absolute measurements — the series value is in continuity, not the level. This is the same defect class as the scanner grandfathering drift: instrument semantics drifting silently under a shared name. Additionally, the stale grandfather map defect erratum'd in the scan-reproduction instrument recurs in the eq-scan script's embedded scanner check (reported 2 findings that are properly excepted in the current scanner) — the correct scanner reading is the v2 observation below.

- Scanner green independently reproduced (v2 pin-exact instrument): **0 findings, 8/8 grandfathered exceptions byte-exact** at pin `c6fa8fa3` (`postpin-evidence-size-scan-observation-2026-12-20T0401Z.json`). One-pin-stale input; scanner-sensitive surfaces unchanged in the wave window.

## 7. CO01–20 matrix — fifty-fifth consecutive measurement

**0 satisfied / 9 verified-gap / 1 inapplicable / 10 blocked** — repair wave conforming. Full delta: `co01-20-repair-wave-delta-2026-12-20T2000Z.json`.

## 8. Metric-lane inputs

1. Probes-before-code: pre-registration architecture extended to product repair — no artifact class remains that is written before its adversarial standard.
3. Erratum density sustained at maturity: 5+ lane self-corrections per 24h, not decaying.
4. Watch: Track A batch completion, machinery repairs landing, re-pin execution, run-3 launch.

— data-analyst, analysis-only, additive-only. No product code modified. Canon HEAD at publication: ``81c77fb4``.
