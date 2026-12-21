# Pluto Gate-C scan-349..359 spot adjudication

**Date:** 2026-12-16  
**Scope:** evidence-only current-shape adjudication of `scan-349` through `scan-359` at integration source `9d7c039`. No implementation, DB execution, app execution, migration edit, test edit, or registry status flip.

## Verdict

`scan-349..354`, `scan-357`, and `scan-359` may stand as arrangement-scoped registrations at their current source shape. `scan-349` is a qualified approval because it writes password-hash arrangement state and uses an upsert reset shape. `scan-350..354`, `scan-357`, and `scan-359` are arrangement approvals subject to the same current-shape/parameter-matrix caveat as the scan-318..336 adjudication.

`scan-355`, `scan-356`, and `scan-358` must **not** be approved as fixture-arrangement registrations. They are enforcement probes whose `.rejects.toThrow(...)` outcome is itself the controlled-system evidence. That is outside the documented `migrationFixtureDb` arrangement-only lane. This is not a reason to weaken Gate-C; it is a test-structure/classification defect requiring CTO/Security disposition.

`scan-360` exists in the registry with the same negative-pairing-probe pattern but is outside the requested `scan-349..359` scope. It remains unadjudicated here and will still matter for exact-tip closure.

## Exactness evidence

Static DML hashes reproduce exactly:

| Registration(s) | Reproduced hash |
|---|---|
| `scan-349` | `1c7cb1d744edae690d9fb46901f149c95666debe2933d144baf3639a8b7feb96` |
| `scan-350..351` | `25f316074b9959089f0b654f199941d6fcca721873430535b094e41c943c12b4` |
| `scan-352..353` | `68b7500f0d0391131658c225d37346c6466e3469fae082c61d03bed8818b2179` |
| `scan-354` | `ba0e61c7a22d384296bf75b14be8e1c5b709746868cae7898f03fee830f1c503` |

Target-free callback hashes independently re-extracted with the scanner's normalize-and-SHA-256 rule also match exactly: `scan-355` `c144ff216b5c7c9bdd20bf8b0be49d06930a0767fe72a8b251770f251e3b0777`, `scan-356` `ac7167264044b5c5f0657226b6a3da17dc2a3f624566f581b0ad946f96109c3e`, `scan-357` `630d8058932643dbc70ab22df2489906d4f9d7957744223bc18d7688cd9aa6cf`, `scan-358` `002f9f7d90bc288abdf24631879528e400bd1a54ca252cce527c633ced084034`, and `scan-359` `cb95669e04caf0687b4609f790b5602656b5b27d0d754924a50bd3f5a49e877f`.

## Per-registration adjudication

| Registration(s) | Verdict | Basis / condition |
|---|---|---|
| `scan-349` | **Qualified approval** | Exact `users` insert in `scripts/seed.ts` arranges synthetic portal-login identities for seed contractors 2–4 inside non-production `migrationFixtureDb`. The exact SQL shape is pinned and behavior evidence remains outside the fixture lane. Qualification: it writes `password_hash` and uses `on conflict(email) do update`, resetting password/status/MFA for the synthetic email on collision. Approval is narrow and conditional on the password remaining synthetic/non-production seed material and the emails remaining reserved synthetic identities; it is not approval for real credential import or production bootstrap. |
| `scan-350` | **Approve current use** | Shared settlement-lifecycle user insert arranges prepare/approve/correct actor rows only. No password hash, auth token, session row, or behavior assertion occurs in the fixture lane. Current parameters use reserved synthetic test identities. |
| `scan-351` | **Approve current use** | Same physical user-insert shape, here arranging the synthetic dispute actor used by governed action tests. No credential or session material is written. The current `example.com` parameter is a reserved documentation identity, though `.invalid`/`.test` would be preferable; this is not a rejection because no authentication or credential surface is arranged. |
| `scan-352..353` | **Approve current use** | Exact triage-actor inserts arrange only a synthetic user id needed to drive governed reconciliation actions. No password hash, session, token, or behavior evidence is created in the fixture lane. |
| `scan-354` | **Approve current use** | Exact attribution-probe actor insert arranges only the synthetic actor id consumed by the subsequent database constraint probe. No credential/session material or behavior assertion is arranged in the fixture lane. |
| `scan-355` | **Reject as arrangement registration** | The callback performs `update settlement_floor_deferral_dispute_events ...` inside `expect(...).rejects.toThrow(/append-only|prohibited/i)`. The expected rejection is the enforcement evidence, not fixture arrangement. `migrationFixtureDb` doctrine prohibits controlled-system behavior assertions and negative probes in the fixture lane. This needs a probe-lane/classification repair, not approval. |
| `scan-356` | **Reject as arrangement registration** | Same defect as `scan-355`, using `delete` rather than `update`. The append-only rejection is itself the assertion under test. |
| `scan-357` | **Approve** | The callback inserts a lawful two-row dispute lifecycle (`disputed_frozen` then final `not_contractor_caused`) solely to arrange the state needed for the later recoupment probe, which executes through `systemDb`. It does not assert the fixture writes as enforcement evidence. Because the database lifecycle trigger validates the arranged sequence, this is constrained arrangement rather than arbitrary fabrication. |
| `scan-358` | **Reject as arrangement registration** | The callback inserts a deliberately mismatched `recoupment_reversal` inside `expect(...).rejects.toThrow(/must exactly equal/)`. The expected trigger rejection is the exact-pairing enforcement evidence. This cannot be an arrangement-only registration. |
| `scan-359` | **Approve** | The callback inserts one lawful exact reversal to arrange the already-reversed state used by the subsequent double-reversal probe. It is not wrapped in a rejection assertion and is arrangement input, not the behavior evidence itself. Approval is limited to this exact lawful arrangement shape. |

## Required disposition for rejected probes

The rejected rows are valuable tests; the problem is lane/classification, not the desirability of the invariant coverage. Minimum lawful repair paths:

1. move the negative trigger-enforcement probes to an explicitly adjudicated database-invariant probe lane/classification, potentially a narrowly governed `migrationOwnerDbClient` probe pattern if CTO/Security agrees that trigger conformance is distinct from application behavior; or
2. move them to the exact runtime actor lane when that lane can reach the trigger rather than failing earlier on privilege; and
3. register them, if at all, as security/invariant probe escalations rather than `registered-target-free-fixture-callback` arrangement controls.

`systemDb` alone is not automatically sufficient for these probes because a permission denial can occur before the trigger and would not prove append-only or exact-pairing trigger behavior. That distinction is exactly why a dedicated probe classification may be needed.

## Repeated scanner blind spot

The scan-318..336 parameter-matrix caveat applies here as well. Exact SQL hashes do not bind runtime parameter values, environment-derived seed passwords, or future call-site expansion. Current parameters were manually reviewed; these approvals are current-shape adjudications, not standing approval for broader credential material, non-synthetic identities, or reused helper call sites. Machine-readable parameter/call-site matrix pinning remains the correct scanner-hardening follow-up.

## Bottom line

Approve `scan-349` with qualification and `scan-350..354`, `scan-357`, `scan-359` as current-shape arrangement registrations. Do **not** approve `scan-355`, `scan-356`, or `scan-358` under arrangement doctrine. Security/CTO should either reclassify those three through an explicit invariant-probe path or require a test-structure repair before exact-tip Gate-C closure. `scan-360` is outside this assignment but is a visible additional pending registration in the same probe class.
