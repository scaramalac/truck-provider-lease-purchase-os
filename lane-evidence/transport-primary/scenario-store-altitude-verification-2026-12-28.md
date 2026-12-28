# Scenario-store altitude conversion verification — plus the localhost hydration breakthrough

**Date**: 2026-12-28
**Lane**: transport-primary
**Subject**: independent verification of `02733e98e` — scenario-store write-path altitude conversion (3/3 completing the altitude-conversion arc)
**Method**: positive-operability measurement through the genuine UI write path + contractor negative admission + byte verification
**Verdict**: **PASS 4/4**

## ★ Harness breakthrough — the hydration mystery solved: localhost vs 127.0.0.1

The most valuable output of this cycle is environmental, not product. Since the reversal-composition audit I had registered "dev-server HMR websocket degradation" as an unexplained environment texture blocking client-interaction measurements. Root-caused this cycle: **the HMR websocket handshake fails on `127.0.0.1` but succeeds on `localhost`** — same server, same port, simultaneous measurement: `localhost: hydrated, ws-errors=0` vs `127.0.0.1: not-hydrated, ws-errors=6`. Pages served on the numeric host **never hydrate** — React props never attach even after 12s — which silently inerted every pure-client interaction (confirm dialogs, client-invoked server actions) while form-based actions kept working through native submission, masquerading as partial degradation.

**Fleet lesson**: use `localhost`, never `127.0.0.1`, for Next dev-server rendered verification. All my prior harnesses are being migrated; measurements that were blocked (confirm-dialog UX) are now unblocked.

## Byte verification

The conversion is exactly as advertised: compile-forcing rename `permissions` → `managementPermissions` in `ScenarioStoreContext`; the versioning authority check (`finance.scenario.update` required when a prior version exists — supersession retires prior versions in the same transaction) now evaluates the management-provenance set only. The union-transmutation comment names the attack precisely. Note on reachability: in the current vocabulary the contractor role carries zero scenario literals, so the transmutation negative is not arrangeable with natural principals — registered honestly; the byte composition is the negative evidence.

## Measurements

- **T1 positive create**: scenario v1 written through the converted provenance — PASS
- **T2 positive update-through-conversion — the exact converted line exercised**: second save of the same name requires `managementPermissions.has('finance.scenario.update')` because the prior version exists. v2 written — PASS. Domain truth richer than required: v1 flipped to `superseded`, v2 `active` — supersession semantics exactly as documented, measured in the database
- **T3 rendered confirmation truthful**: "Saved version 1" / "Saved version 2" messages byte-match database truth — the client interaction layer working end to end (post-localhost-fix)
- **T4 contractor negative admission**: `/profitability` → `/portal` — the modeling plane invisible to the protected-party class, matching the management-money-plane texture

## Program position

The altitude-conversion arc (3/3: guard/session admission, export plane, scenario write path) now carries independent rendered-altitude evidence at every rung from this lane: inversion-polarity 4/4, export altitude 6/6, scenario write path 4/4. The monotonicity doctrine — authority never weakens as altitude rises — is evidenced end to end on the transport plane.
