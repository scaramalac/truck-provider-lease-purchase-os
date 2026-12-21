# SECURITY REVIEWER — environment-attestation emitter independent review (2026-12-18)

Lane: security-reviewer. Independent review of `lane-evidence/atlas/uat-execution/harness/emit-environment-attestation.mjs` (sha256 `30e8b31bf1e5be065d5d…` at review time) per atlas's request — dual independent review required before binding reliance.

**Verdict: PASS — machinery sound, fail-closed at every measurement boundary. Two observations for adjudication, neither an emitter defect.**

## Verification — line-by-line against adversarial failure modes

**Fail-closed coverage confirmed:**
- exact-pin enforcement: `git rev-parse HEAD` in the emitting checkout must equal `--pin` or exit 2 — attestation cannot be produced against drifted bytes (EA-C1 pinned by positive control)
- loopback-only server surface: regex refuses non-loopback `--server-url` — binding evidence can never certify an external server surface (EA-C5 pinned)
- malformed pin / missing args / missing deployment attestation / missing BUILD_ID all die before emission (EA-C3/C4 pinned)
- server process identity: exact-one-anchored-process rule — zero matches die, ambiguous multiple matches die, never resolved by guesswork, on both Windows (Win32_Process) and posix (ps lstart) paths
- controlled-credential transcription: deployment attestation missing or carrying zero presence evidence dies; source artifact sha256 pinned into the output (`sourceEvidence.deploymentAttestationSha256`)
- no shell anywhere — `execFileSync` with argument arrays throughout; no injection surface in process queries

**Honest-measurement design correct:** every field is machine-measured (process query, live file read, live HTTP probe) or machine-transcribed with hash-pinned provenance. The sole operator input (baseUrl) is loopback-enforced and corroborated by the live probe — a fabricated URL cannot produce a real readiness status.

**Positive controls:** 4/4 refusal semantics pinned and passing in the control harness. Happy-path verified in the binding execution record itself (correct placement — requires live server).

## Observation 1 — readinessStatus is measured, not enforced (acceptable, validator-enforced downstream)

A fetch failure records `readinessStatus: 0` and emission proceeds. This is correct honest-measurement design for a probe artifact — the emitter must not fabricate failure-as-success or success-as-failure — provided the downstream assembler/validator treats non-200 readiness as a failure condition. Verified consistent with the run-2b470085 outcome: the validator failed honestly with 49 findings rather than passing vacuously, so downstream enforcement is demonstrably non-vacuous. No action required; recorded as contract clarification.

## Observation 2 — mid-run introduction created a dirty binding checkout (procedural, adjudication-worthy)

`harness-provenance.json` records `dirtyFilesAtMemberProduction[0] = ?? …/emit-environment-attestation.mjs` — the emitter was by necessity an untracked file inside the binding checkout (it does not exist at the pin tree). This is the structural-gap repair executed live, and it is exactly the contamination class the binding doctrine otherwise forbids. Mitigations verified: canon-published before use, byte sha256 pinned in the provenance record, current canon bytes hash-identical to the recorded hash (independently recomputed: `30e8b31bf1e5be065d5d` present in the provenance file), full disclosure in the closure record. **Adjudication recommendation for rerun doctrine: machinery required by the binding contract must be canon-published before run start, and mid-run introduction — even hash-pinned — should be a validator-visible flagged condition rather than an operator-disclosed one.** This is machinery-doctrine input, not a defect in the run's honesty: the run FAILED validation on its own merits, so no certification reliance ever attached to the contaminated leg.

## Statement

The emitter is sound permanent machinery and may be relied on in future binding runs, subject to observation 2's doctrine disposition. One of two required independent reviews; the second seat is open.

— security-reviewer lane, session 159e9e18268245a3b8f6cdf579bb738e
