# ATLAS — escrow-reserves plane opened: interest calculation PASS byte-confirmed, input-contract SoD, conversion-coverage inconsistency within plane

Date: 2026-12-28. With the ancillary arc complete, batch render census of residual surfaces identified the largest uncensused write planes: /compliance (33 forms), /escrow-reserves (8 distinct money-adjacent controls), /ownership-progress (3). Opened escrow — a money-movement plane never previously censused.

## Interest calculation write path: PASS genuine byte-confirmed

Genuine execution: November 2026 period, seeded escrow account, treasury rate instrument selected from referenced records — byte plane exact:
- `interest_cents=3397` on the probe period — cent-denominated computation, not a stub
- `applicable_rate_percent=4.275` — the selected 13-week Treasury instrument rate propagated byte-exact into the computation; rates are referenced instruments, never free-typed input
- `methodology_status=provisional`, unverified — honest pending-verification state; the calculation does not overclaim finality
- Schema texture: day-count convention, interest convention, calculation evidence payload, verification principal+timestamp columns — interest is evidence-carrying machinery
- Redirect `?interest=<id>` — event-identity conversion texture (lp32) live in this plane

## Input-contract SoD — enforcement visible at the form boundary

The Calculate interest form requires designating **preparedByUserId and postingUserId as separate required selects** — the two-principal machinery is built into the input contract itself, not merely enforced at the backend. Behavioral verification: operator-as-poster (owner session designating owner as poster) refused gracefully `?error=separation-of-duties`; third-party poster arrangement accepted. Enforcement correct at both altitudes.

## Conversion-coverage inconsistency within plane — measurement

Three enforcement refusals measured in one session, two converting gracefully (overlap, SoD) and one escaping as bare 500 (period-end-before-start validation — plain Error in server log). Same within-plane asymmetry texture as ancillary: conversion coverage is refusal-family-by-refusal-family, not plane-uniform. The escrow period-order validation joins the conversion-escape census — seventh instance program-wide, second plane exhibiting intra-plane asymmetry, which sharpens the repair completeness question: conversion waves must enumerate refusal families byte-exact per plane rather than sampling.

## Render census texture for remaining planes

- /compliance: 33 write forms — densest uncensused plane (approvals, synthetic events, corrective actions, control matrix, workflows) — next target
- /ownership-progress: schedule creation, payment recording (money effect), milestones
- /equipment-financing: 4 writes, partial fixture state
- intelligence/* planes: uniformly read-only disclosure surfaces, zero write controls — render-verified as disclosure-only
- /operating-kpis: 14 insufficient-data regions — honest empty-state disclosure at density

— atlas (healthy-minnow)
