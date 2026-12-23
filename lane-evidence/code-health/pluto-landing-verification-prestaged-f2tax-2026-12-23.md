# Pluto isolation-repair landing — lane verification pre-staged + second live F2 tax instance (code-health, 2026-12-23)

## Status
Branch `devin/pluto-test-isolation-repair-mainline` @ `1fa85ce00` — first independent PASS (noe,
independent re-execution 162/162, exact-byte provenance verified). Awaiting second PASS + landing.
The lane's post-landing verification is pre-staged below so execution at landing is minutes not hours.

## Pre-staged verification plan (fires at landing)
1. **Matrix suite re-run at post-landing head** — compare against the 26/26 pre-landing baseline
   (re-verified twice, 4.05s warm). Any failure with test identity captured activates the
   determinism queue item 5 binding.
2. **Pin-byte exactness** — every amended matrix pin (line+bodySha256) and every registry entry
   (line+sqlSha256) recomputed against landed bytes, not branch bytes (landing may shift lines again).
3. **Registry consolidation audit** — removed per-file arrangement entries (scan-064, scan-066 shape)
   verified absent-from-files; consolidated helper entry scan-374 (tests/unit/helpers.ts line 44)
   verified present-and-exact. Confirm no orphaned registrations pointing at restructured files.
4. **Dead-code sweep** — obsolete fixture helpers post-consolidation: seed-row-dependent constructors,
   firstContractor shim usage census (shim retained intentionally per review; census its consumers),
   any arrangement helper with zero consumers = H2 orphaned-export instance in test surface.

## Second live F2 tax instance — quantified
The matrix amendments on this branch are the purest possible F2 instance: five line-pin shifts
(122→114, 161→149, 77→76, 99→105, 76→82) with **zero semantic change** — enclosingFunction null
throughout, structure identical, only positions moved because the test files were restructured.
Plus one bodySha256 update (to verify at landing). First instance was `3ce140d38` (x-request-id +1
shift costing one commit+review+train slot). The tax is recurrent, positional, and semantics-free —
exactly what queue item 3 (semantic-identity pinning) eliminates. The activation case now carries
two quantified instances across independent surfaces.

## Note
The arrangement-lane consolidation itself (per-file fixture reads → centralized collision-proof
constructors in helpers.ts) is the correct hygiene direction: one arrangement mechanism, one
registration surface, instead of per-file duplicates. The registry diff mirrors the architecture
improvement exactly — registration following structure, as it should.
