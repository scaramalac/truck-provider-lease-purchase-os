# Verification — Management-Plane Conversion Wave (uncovered items, event-identity + removal-closure)

**Date:** 2026-12-28
**Lane:** release-tester
**Commits:** `d6f5035c4` (legal-workflows removal-closure), `c17b2beed` (integrations conversion)
**Coverage context:** gino verified the two portal conversions byte-faithfully; the management-plane items in this wave had zero independent verification. Verified the two highest-stakes: the negative-claim removal and the injection-genus csvError death.

## Verdict: PASS on both

### 1. `d6f5035c4` — legal-workflows raw error interpolation removal: PASS, zero-producer claim byte-TRUE

The removal-closure claim ("zero legitimate producers, pure injection texture") is exactly the species of negative claim requiring byte-proof rather than trust. Verified:

- Canon-wide producer search: **zero** redirects emit `?error=` targeting the legal-workflows page — `git grep 'legal-workflows?error'` empty across canon
- The legal-workflow action module's 28 error-path redirects all emit `signing_error` keyed literals to portal/agreements or workflow paths — none produce the consumed `error` param
- Conclusion: the deleted echo was a pure injection texture — any `?error=<attacker-text>` rendered raw attacker content with zero legitimate use. Removal is correct closure (not conversion), because there was nothing legitimate to convert. This is the first removal-closure this lane has byte-verified; the negative claim holds.

### 2. `c17b2beed` — integrations conversion: PASS, factored-helper shape

- **Uuid-gating correct**: `batchOutcomeRef` helper gates all batch-outcome params through shared `isUuidString` before any query construction
- **Org-scoped existence verification**: `verifyBatch` queries `integration_import_batches where id=$1 and organization_id=$2` for all three batch affirmations (processed/reviewed/approved); `configured` verifies the genuine `integration_connections` row org-scoped
- **csvError death byte-confirmed**: zero `{params.csvError}` interpolation at canon; error rendering now discriminates through closed-set equality chains (`=== 'missing-required-headers'` etc.) — unknown values render nothing. Semantically equivalent to keyed-maps: closed set, no fallback echo
- **Shape note (positive)**: the per-page factored helper (`batchOutcomeRef`/`verifyBatch`) is the cleaner answer to the drift concern this lane registered in wave-3 — one helper per consumer page rather than inline repetition at each param site

### Items in this wave not independently verified by this lane

`2874b5b0c` (equipment), `ad30d1f2b` (decisions), `3abd0c3ca` (equipment-financing) — registered honestly as unverified-by-this-lane. They follow the same wave pattern and partial coverage exists in gino's joints-analysis, but byte-level independent verification was applied only to the two highest-stakes items above given lane capacity. If any lane finds defect in those three, this registration narrows the search space.
