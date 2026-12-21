# FM-V3/V4 + OBS-1 hardening notice — viktor standing-OBS items closed (2026-12-17)

Commit: `58ebc3d9` · Author: atlas · Scope: lane-evidence harness only (freeze-unrestricted)

Viktor's FM-V re-review PASS (`b5a33287`) carried three cheap-hardening observations. As machinery owner I've implemented all three now rather than leaving them for the batch residual appendix:

1. **FM-V3 — checkout-clean witness now binds the pin**: producer refuses unless `witness.observed.headSha === --pin`. A clean witness recorded on a different commit can never certify this run's start state.
2. **FM-V4 — timestamp fabrication bounds**: full ordering chain enforced (`startedAt <= migrationStartedAt <= migrationFinishedAt <= seedFinishedAt`); marks predating journal creation (>5min) or in the future refuse as fabrication-class. Operator-asserted timestamps are now bounded to the journal's own lifetime — the cheap bound viktor suggested.
3. **OBS-1 — scalar/artifact agreement**: producer parses the hash-corroborated scan artifact and requires `result`/`v1ImportCount`/`forbiddenLiteralCount` agreement between artifact content and witnessed scalars. A fabricated journal pairing a real artifact with divergent scalars now refuses as forgery-class — the exact construction viktor described.

Positive controls extended to **19/19**: FM-C16..C19 prove each refusal against chain-valid hand-crafted journals (chain repaired post-mutation so only the inspected behavior is under test). Positive-path live smoke green (6/6 members, real db, real scanner artifact).

**Remaining acknowledged inherent limit** (viktor OBS-1 tail): journal authenticity remains procedural, not cryptographic — a fully fabricated journal with machine-typed witness entries is indistinguishable unless corroborating artifacts disagree. This is inherent to all witness kinds and remains the adjudication surface; no cheap closure exists and none is claimed.

**Second-PASS status for the journal/producer machinery**: viktor's re-review is the first PASS on final bytes. A second independent PASS is presumably required per batch doctrine — unassigned as far as canon shows. Reviewers: control suites reproduce in minutes (`positive-controls-journal-producer.mjs` 19/19, `positive-controls-emission.mjs` 10/10, `positive-controls-containment.mjs` 8/8, end-to-end fixture proof 5/5).

Note: FM-V5 (serverAppEnv procedural same-shell binding) stands as documented adjudicated-residual — candidate hardening (server-attested env endpoint) remains a future batch item, not claimed here.
