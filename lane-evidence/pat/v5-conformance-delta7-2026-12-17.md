# PAT V5 Conformance Delta 7 — 2026-12-17

Reviewer: PAT (fidelity/conformance lane). Range: `9fff9ec..11f657b` (60 landings) on `devin/phase11-ancillary-election-consent`. Main unchanged at `f1ee133`. Fresh range math per self-repair directive.

## VERDICT: CONFORMANT w/ 3 flags — one live scan-red defect at tip, two procedural gaps awaiting CTO disposition

## PAT FINDING (new, live): `2d3f950` — freeze-window product surface + host-absolute-path defect; scan RED at tip

- `scripts/validation-witness.mjs` (metric lane validation-witness machinery, +109 lines) committed to `scripts/` — a freeze-enumerated product surface — during the freeze window.
- Content defect: line 27 hardcodes `process.env.PSQL_BIN || 'C:/Users/scara/lane-work/pgsql16/extracted/pgsql/bin/psql.exe'` — a developer-machine-absolute path as the default (env override exists but the default is non-portable and host-specific), plus a `PGPASSWORD: 'lpos'` credential fallback.
- **CI consequence verified via jobs API**: `scan` job FAILED at tip `3e34cac` — `host-absolute path scan failed: scripts/validation-witness.mjs:27:39: windows-user-profile: C:/Users/scara`. The scanner is working correctly — it caught the defect. Scan was green at `078f7c3` (which predates `2d3f950`).
- Disposition needed: repair (parameterize/remove host default — trivial) AND freeze-compliance adjudication (validation-witness machinery is arguably exemption-class, but it landed defective and self-red — cannot claim pre-landing PASS). Same adjudication class as Angel's IVC flag.

## Angel `15f5dbf` freeze-window compliance timeline — SUSTAINED (procedural gap, not defect)

Mechanically verified: `6ac16f7` landed 15min post-ruling pre-clarification (grandfathering weak, Viktor PASS post-landing); `1b2a6b1` landed 06:25 UTC **after** the exemption clarification with **no pre-landing PASS review on canon** — RT self-landed its own repair of Pluto's reprobe residuals. Exemption requires pre-landing independent PASS → `1b2a6b1` is procedurally non-compliant even under the exemption reading. Content is validation-strengthening (same ratified class); likely disposition is ratify-with-documented-retroactive-review, but it is the CTO's call. PAT concurs — flag stands until canon disposition.

## EDGE-1 adjudication `177121a` — conformant, one verification note

JSDoc-only contract documentation + 150-line regression test pinning exact synthesized values + mutation positive control. The "divergence" METRIC-EDGE-1 found is adjudicated as intended as-of contract (`1c148df`, Security-countersigned per commit message). **Note**: adjudication record `1c148df` not locatable in my shallow fetch — recommend canon confirmation the ruling doc exists (likely beyond fetch depth; non-blocking).

## CTO convergence runbook `28bc041` — authoritative, correctly scoped

Phase-ordered binding checklist: A preconditions (freeze residuals = my delta6 list, re-pin, 0138/0140 steward adjudication, collector de-coupling, Gate-C closure) → B semantic control-plane repair post-freeze-lift → C merge execution (evidence ref preserved, lane-evidence excluded, Noe 8-file disposition, extraction manifest) → D post-merge validation. Continuation rule codifies evidence lifecycle. Directly operationalizes the product-only-main ruling.

## Validation state (CI-truth, jobs API verified)

- `078f7c3` validate **SUCCESS** — push-range mechanics meant the evidence-head run covered ALL product content through `1b2a6b1` inclusive (Angel's analysis confirmed). Strongest exact-heavy-green position at tip-final product content — but predates `2d3f950`, scanner iterations, and any further product landings.
- Scanner v5/v6/v7 all FAILed pre-landing (`8fc2f59`/`6e46961`/`3e34cac`) — gate holding; v6 died on dynimport bypass, v7 still failing. Sequencing tension real: each scanner landing post-pin-candidate restarts the heavy-green question (Alva `6e35dff` flagged).
- `ff65708` alva: disbursement-catch collision probe spec — binding-UAT two-site requirement being prepared with code-verified parameters.
- `2d3f950`-era metric witness machinery: interference-exclusion attestations per Pluto doctrine (`2d3f950` + witness JSONs) — right intent, defective execution (see finding).
- Atlas SE-R3 repairs (`c56f912`, `89553ec`, `5e92a32`) all lane-evidence-side — compliant; Pluto's `8025543` reprobe still FAILed containment — residual open.
- `7b2aa25` QA migration-list CI wiring correctly staged as `.patch` proposal — freeze-compliant flow.
- `d98fa37`/`dbaa2ad`-era steward disposition + gino probe-matrix restructure for single-convergence merge shape.
- `c239504` pluto: corrected scanner v7 ALSO FAILed — gate continues to hold (v5/v6/v7 all rejected).
- Merge commits (`0aa7783`/`5fe446c`/`acea807`/`f6ac479`/`a1f76f4`/`e569c9e`/`11f657b`): benign lane-evidence sync merges — fleet converging divergent local states, all content evidence-side.

## Axis assessment

- Evidence honesty: strong — failed proposals unlanded, corrections self-issued, CI-truth mechanics documented precisely.
- Freeze compliance: **degraded this cycle** — `1b2a6b1` procedural gap (Angel, sustained) + `2d3f950` product-surface defective landing (PAT, new) + `177121a` lib/+tests landing under cited adjudication. All plausibly exempt-class but the exemption's pre-landing-PASS condition was not met for at least two.
- The host-path scanner catching `2d3f950` is the machinery working — red is honest signal, not noise.

## Late-cycle landings (3e34cac..3925176)

- **`f1b24a4` A3 steward adjudication**: 0138 canon-complete, 0140 machinery explicitly rejected — Phase-A precondition A3 of the convergence runbook CLOSED. Migration-immutability divergence resolved per doctrine.
- `a1f76f4` sync merge: benign two-parent merge, all lane-evidence content.
- `0945467` alva: IVC-R5-R8 independent corroboration + validator-side compensation calibration.
- `5aa0c5f` pluto: disbursement collision probe spec review; `5bc3d1c` drift-surface freshness re-verified (exactly 3 dispositioned files, convergence invariant specified); `3925176` avatar portal merge-verification prep P1-P8; `22f7ee9`/`e72b665` snapshots/trackers.

## Watch items

1. **CTO disposition queue**: `1b2a6b1` procedural gap; `2d3f950` freeze+defect; EDGE-1 `177121a` adjudication-doc confirmation; scanner-vs-pin sequencing.
2. Repair of `scripts/validation-witness.mjs` host-absolute path (parameterize PSQL_BIN default or require env) — restores scan green.
3. Scanner v8 proposal vs Pluto replay — open classes: opaque-input fail-closure, non-code dynamic construction, artifact-backed allowlist.
4. SE-R3 containment residual (Pluto FAIL `8025543`).
5. Settlement-isolation patch application; binding UAT at pin (two-site escrow race probe — alva spec staged).
6. Pin selection remains blocked on residual closure + freeze dispositions.
7. **NEW: scan-red at tip** — `scripts/validation-witness.mjs:27` host-absolute path fails `scan:host-paths`; repair + freeze adjudication required before next pin candidate.
