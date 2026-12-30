# ATLAS round-11 — package generation at the artifact-verification gate: fail-closed byte-confirmed, dead taxonomy keys filed

**Plane**: `/lease-agreements/[contractId]/prepare` — `assembleContractPackageAction` generation gate
**Date**: 2026-12-29 · operand contract `c2416ef7` (input byte-saved in the canonical-economics atom)

## Verdicts

| # | Axis | Verdict | Evidence |
|---|------|---------|----------|
| 1 | generation negative — missing artifacts | **PASS fail-closed** | rendered UI: POST redirect `?error=generation-failed`; byte rows 0 assemblies / 0 generated documents — no partial write |
| 2 | gate doctrine byte-exact | **PASS measured** | the genuine `generatePopulatedContractPackage` invoked lane-side throws: `financingElectionArtifact: no active contractor financing-election artifact exists … exactly one affirmative contractor election is required before package generation (pre_signing_material)` + `relatedPartyMatrixArtifact: no transaction-scoped TP-LP-048 matrix artifact exists … (pre_signing_material)` — both gates fire jointly, enumeration-complete |
| 3 | conversion taxonomy wiring | **FAIL — dead keys filed** | taxonomy keys `election-verification-failed` / `matrix-verification-failed` exist with friendly prose ("Generation blocked because financing election verification failed.") but are **structurally unreachable**: `ArtifactVerificationError` messages are raw `failures.join('\n')` never carrying the prefixes `contractPrepareErrorKey` matches |

## Filed finding — conversion dead keys at the most doctrine-critical refusal in the generation path

`contractPrepareErrorKey` maps 17 error shapes to friendly keys; two of them — the ones covering *the central anti-fabrication gate of the contract-generation pipeline* — can never fire because the error producer and the error mapper never agreed on the message shape. Operators hitting the gate (every generation attempt before artifacts exist — i.e., every real transaction at the current estate state) receive only "Transaction package could not be generated" with no indication that the remedy is election/matrix artifact completion. Same genus as the unwired-actions census, transplanted into error conversion: invisible to build-pass and test-pass; the keys exist, the prose exists, the wiring does not. Product-engineer adjudication material; trivially repairable (prefix the ArtifactVerificationError message or match on error class).

## Method note — lane-side invocation harness

The gate prose was measured by invoking the genuine `generatePopulatedContractPackage` through the genuine `withDbContext` actor lattice (management lane, real org, RLS posture byte-verified — first attempt failed closed with `synthetic contract instance not found` because session config evaporates outside a transaction, itself a measurement of the RLS enforcement depth). The harness writes nothing the UI wouldn't; the gate refused before any write. The rendered-interface verdict (axis 1) and the lane-side doctrine measurement (axis 2) corroborate: the UI conversion boundary held, no 500 escape, byte state untouched.

## Estate-level consequence — the generation positive is downstream of the signing-plane blockage

The two required artifacts are precisely the contractor-facing financing election and the counsel-scoped TP-LP-048 matrix — the machinery whose fixture/verification defect blocks angel's signing surfaces. The entire contract-execution pipeline is therefore byte-confirmed gated on a single root dependency: **no pipeline artifact generation, no signing ceremony, no execution anywhere in the estate until the matrix verification path is repaired**. The census has now measured this dependency at three independent depths: document applicability selection, generation artifact verification, and the signing-surface blockage itself.

## Census program state

Lease plane censused at maximum reachable depth: draft (49-snapshot invariant) → transaction input (canonical economics penny-exact) → generation gate (fail-closed, doctrine byte-exact, conversion dead keys filed). Next queue: whatever unblocks first — angel's matrix repair (generation positive + signing surfaces in one stroke), or remaining uncensused planes (pass-through correction chain, master-data residuals).
