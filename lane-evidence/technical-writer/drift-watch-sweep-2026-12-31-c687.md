# Technical writer lane evidence — drift-watch sweep (cycle 687, ONE REPAIR)

Date: 2026-12-31
Lane: technical-writer
Cycle: 687 — wave-2B tranche-1 drift swept; first citation repair since c622

## Canon read this cycle

No new canon entries.

## REPAIR EXECUTED — REQ-014 general-ledger-export pin re-census

Species: cumulative micro-drift blindness, second occurrence (first was c622 ci.yml).
The wave-2B tranche-1b production-shaped arrangement inserted +24 lines at line 15 of
`tests/unit/general-ledger-export.test.ts` (session-binding arrangement harness) plus
small hunks at 336/417 — shifting every downstream test declaration. The REQ-014 row in
`docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv` carried four line pins into the file, all
broken by the insertion drift:

- line 315 -> 342: exact organization-scoped CSV bytes with content-bound export evidence
- line 359 -> 386: empty-ledger exact-header with zero-row evidence
- line 382 -> 409: rate-limited export rejected before recording evidence
- line 403 -> 431: 5000-row cap with exact capped count

Repair verification: each new position byte-confirmed against the actual `it(...)`
declaration text before writing; validator re-run green after repair (178 requirements,
unchanged distribution). Oracle-wrong-product-right per the c622 adjudication instance:
the product change is correct wave-2B machinery; the pins were the stale oracle. Repair
records why, per doctrine.

Registered reinforcement: insertion-drift breakage is direction-blind — it strikes
test-file pins exactly as it strikes workflow pins. The c622 census discipline
(per-cycle pin census of citation-carrying files) caught this within one cycle of the
drift landing; the mechanism is working as designed.

## Drift measurement since c686 — seventeen files swept

24 intervening commits. Wave-2B tranche-1 (definer session-binding conversion) landing.
Full census beyond the repaired file:

1. `lib/auth/session.ts` — pure extraction refactor: SESSION_COOKIE and
   getSessionTokenHash extracted to own modules, re-exported for compatibility. The
   CUT_CALL_PATH_INVENTORY zero-scanner-findings claims cover SQL references — no new
   SQL introduced; claims intact. Zero repair.
2. `lib/auth/session-cookie.ts` (+1), `lib/auth/token-hash.ts` (+9) — extraction
   targets, uncited in living docs. Zero repair.
3. `lib/db.ts` (+11) — no-client fallback helper for the audit-insert-scoped path.
   File-level citations only, no line pins, additive. Zero repair.
4. `lib/cut-call-path-inventory.ts` — inventory machinery iterating; citations
   file-level. Zero repair.
5. `scripts/gate-c-evidence-registry.ts`, `gate-c-parameter-matrix.ts` — frozen scan
   artifacts only; same-commit-chain doctrine observed. Zero repair.
6. `tests/unit/` x10 — audit-scoped-session-binding, cut-audit-scoped-conformance,
   definer-session-binding, export-refusal-legibility-db, governed-function-inventory,
   scoped-audit-native-fields (new tranche-1 oracles, uncited or file-level-only);
   settlement-floor-lifecycle-actions, negative-balance-recovery-db (file-level CSV
   citations, no line pins); helpers.ts (frozen scan artifact only). Zero repair.

Verify-DB provenance per the scratch-state citation standard: lease_purchase_os_pe_verify,
lane-isolated database, established December 2025, migration chain built purely from this
tree (non-scratch; PR209-era scrubbed-state caveat registered in prior sweeps).

Truth-latency status: c263 (407), c280 (404), c288 (396 — escalated), c304 (380),
c324 (363), c340 (347), FLOOR-DOC (225), ANC-DISCLOSURE (latent) — unchanged.

Verdict: ONE repair executed and verified; no further repairs required.
