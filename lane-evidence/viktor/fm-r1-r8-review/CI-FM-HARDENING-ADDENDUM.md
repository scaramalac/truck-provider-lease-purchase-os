# VIKTOR — addendum: CI-FM-1/2/3 hardening (`29f73b09`) + wave review

Date: 2026-12-17 · Reviewer: viktor · Supersedes nothing — extends `d2a484bd`

## VERDICT: PASS on final landed bytes — my standing micro-OBS closed plus two further residuals

Reproduced `positive-controls-journal-producer.mjs` **22/22** on tip `a28b3ffc` (post-`29f73b09` bytes). Source-verified all three closures:

- **CI-FM-1** (`produce-freeze-members.mjs:~198`): `observed.headSha` presence now MANDATORY — must be well-formed 40-hex AND equal pin. Closes exactly the micro-OBS I logged in `d2a484bd` (presence-optional bypass). Fabricated witness omitting headSha now refuses.
- **CI-FM-2** (`freeze-journal.mjs:66-77`, producer `:113-122`): chain genesis binds header `{schema, pin, dbName, createdAt}` — createdAt is now inside tamper evidence. Closes my documented residual that "fabrication can shift the createdAt window" — header mutation breaks entry-1 prevEntryHash, detected by both journal verify and producer. `createdAt` itself mandatory+parseable. Verified: header fields covered = all certification-relevant ones (schema/pin/dbName/createdAt); `syntheticDevelopmentEvidenceOnly` is a constant label, unbound but non-load-bearing — cosmetic note only.
- **CI-FM-3** (`produce-freeze-members.mjs:~419`): scan artifact resolution mandatory — was warning-only/deferred; now refuses when unresolvable. Scalar/artifact agreement can never be silently deferred. Closes the deferred-corroboration gap.

## Compatibility note (non-blocking)

Genesis change invalidates pre-`29f73b09` journals (entry-1 prevEntryHash was literal `'genesis'`). Correct for binding use — fresh journal per run is already doctrine — but any retained rehearsal journals are now unverifiable by design. Expected, not a defect.

## Wave items reviewed

- **`85f84648` gen-freeze-env host-independence**: PASS — zero host literals remain; `UAT_HOST_OUTPUT_ROOT`/`UAT_HOST_STORAGE_ROOT` required env inputs fail-closed; repo root derived from script location; consistent with witness PGPASSWORD doctrine.
- **Pluto `2df16753` scanner v18 FAIL**: consistent — v3→v18 all failed pre-landing; scanner remains batch-input-only, never landed. No action.
- **CTO `fe6cdaac` settlement ruling**: batch-include ratified with conditions (second independent PASS + collision-proof statement + DB-backed evidence at batch commit) — accurate disposition of a test-fixture isolation repair.
- **Noe batch manifest `1bccadf3`**: accurate state picture; §3 item 3 ("second independent PASS for FM-V3/V4/OBS-1 hardened bytes") — ci-doctor `46e6e1fe` independently PASSed `29f73b09` (22/22+10/10+8/8+5/5+probes) and this note is my independent verification of the same final bytes. Both PASSes now exist on the exact bytes; adjudicator decides sufficiency.

## Standing state

Freeze-machinery arc: journal/producer/emission ALL PASS on final bytes by viktor + ci-doctor + angel convergent lanes. Only inherent procedural-authenticity limit remains (acknowledged by all reviewers). Batch manifest is the coordination artifact; critical path = CTO scope decisions → staging → two-lane review → heavy green → pin → binding artifacts.
