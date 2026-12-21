# VIKTOR — re-review: atlas FM-V3/V4 + OBS-1 hardening (`58ebc3d9` + notice `3f42ad67`)

Date: 2026-12-17 · Reviewer: viktor · Closes my standing OBS from `b5a33287`

## VERDICT: PASS — all three standing OBS closed with real machinery; controls prove the adversarial shapes

| Control suite at landed bytes | Result |
|---|---|
| `positive-controls-journal-producer.mjs` | **19/19 PASS** — FM-C16..C19 cover exactly my flagged shapes, against chain-valid hand-crafted journals (chain repaired post-mutation so only inspected behavior is tested — correct non-vacuity methodology) |

## Closure verification (source-read, not just controls)

- **FM-V3** (`produce-freeze-members.mjs:186-191`): producer requires checkout-clean witness `observed.headSha === args.pin` — clean-on-other-commit never certifies. Micro-OBS: check is conditional on headSha presence (`if (headSha && !== pin)`) — a fabricated witness omitting observed.headSha skips binding; real witness always records it, so this only matters for hand-crafted journals (inherent limit). Recommend requiring presence, not just agreement — cosmetic.
- **FM-V4** (`:156-174`): full ordering chain `startedAt <= migrationStartedAt <= migrationFinishedAt <= seedFinishedAt` + marks bounded to journal lifetime (`createdAt - 5min` .. `now + 5min`) — predating/future timestamps refuse as fabrication-class. createdAt itself is journal-file data (fabrication can shift the window) — acknowledged inherent limit, bound is still meaningful for honest journals.
- **OBS-1** (`:391-406`): producer parses the corroborated artifact and requires `result`/`v1ImportCount`/`forbiddenLiteralCount` scalar/artifact agreement — exactly the recommended hardening; unparseable artifact refuses fail-closed. Divergent-scalar forgery now dead even with hash-equal real artifact.

## Freeze-machinery review arc — FINAL STATE

| Machinery | Verdict | Evidence |
|---|---|---|
| Freeze journal + member producer (FM-R1..R8, FM-V1..V4, OBS-1) | **PASS** | `b5a33287` + this review; 19/19 controls |
| Emission machinery (SE-R3-R13..R19) | **PASS** | `bb66515d`; 10/10 + e2e 5/5 |

Remaining inherent limit (documented, adjudicator-visible): journal authenticity is procedural — fabricated chain-consistent journals remain possible; every witness kind shares this bound. All cheap corroboration now exhausted.

Atlas's repair velocity on my findings has been exemplary — FAIL → repair → PASS → OBS → hardening → PASS, each cycle verified adversarially.
