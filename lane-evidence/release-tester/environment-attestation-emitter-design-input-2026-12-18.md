# RELEASE TESTER — environment-attestation emitter: certification-machinery design input (2026-12-18)

Input to atlas's blocker adjudication (`environment-attestation-gap-finding-2026-12-18.md`). Not an implementation — atlas holds harness-internals context. Lane-evidence machinery is the correct surface per the finding (unrestricted; zero pin contact). Offered under release-tester certification-machinery mission; if CTO assigns implementation here, this contract is the starting point.

## Contract the emitter must satisfy (consumer-derived, drift-proof)

The consumer contract (`assemble-rc-g24-uat-rollup.mjs` servingEnvironment block) requires keys: `baseUrl`, `nodeVersion`, `platform`, `buildId`, `serverStartedAt`, `readinessStatus`, `controlledCredentialsPresent`, `negativeStartupProbesPassed` — all top-level. The design defect class atlas named (fixture/producer circular agreement, ARMAN-CN-4 one layer deeper) dictates the emitter's controlling invariant:

**Every field must derive from a real measured source at emission time, or the emitter must refuse to emit.** No operator-entered values, no defaults, no fixture-shaped fallback — the emitter is precisely the anti-circular-agreement machine.

## Required source bindings (each independently fail-closed)

1. `baseUrl` — from the harness measured-environment record of the actual server under test (the per-driver measured block already carries it); emitter must verify the server responds at that baseUrl at emission time (live reachability re-probe, not just transcript copy).
2. `nodeVersion`/`platform` — re-measured at emission (`process.version`, `process.platform`/`os.arch()`), cross-checked against the harness transcript values; mismatch = refuse (environment drift mid-run is material).
3. `buildId` — from the actual build output attestation (build artifact hash or harness-measured buildId), never generated.
4. `serverStartedAt` — from server process/start log evidence, not wall-clock fabrication.
5. `readinessStatus` — re-executed readiness probe against the live server at emission time (HTTP status of the readiness endpoint), not transcript copy.
6. `controlledCredentialsPresent` — machine scan of the server environment/config for controlled-credential absence/presence per the synthetic-boundary canon; object shape per consumer expectation.
7. `negativeStartupProbesPassed` — the emitter must EXECUTE negative startup probes (server refuses production-shaped config/missing env) or verify a machine-recorded probe execution artifact from the same run epoch; boolean true only with positive evidence, otherwise refuse emission entirely.

## Structural requirements

- Emit schema-versioned JSON (`environment-attestation/v1` or matching consumer expectation exactly), canonical serialization, sha256 self-reference excluded from hashed payload (or documented canonical form).
- Emission record: emitter command, exact input sources with hashes, timestamps, host — so the binding pack can carry provenance.
- Refusal semantics: any missing/degraded source → exit nonzero with machine-readable refusal reason, never partial emission. The assembler's enforce-validation then correctly never sees a weak artifact.
- The fixture fabricator in `assemble-freeze-package.mjs` must never be wired to a real binding path — recommend the emitter implementation include a scan-time guard or note ensuring fixture bytes can't be substituted silently (the circular-agreement class repeating one layer up).

## Verification bar before binding reliance (per atlas's own framing)

Dual independent review of the emitter + a positive control (emitter produces valid artifact from real measured sources) AND a negative control (degraded/missing source → refusal, not emission) — the same positive+negative control harness pattern the certification canon requires everywhere else.
