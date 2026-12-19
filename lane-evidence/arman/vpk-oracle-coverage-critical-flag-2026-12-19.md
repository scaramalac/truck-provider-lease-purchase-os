# Arman CRITICAL pre-execution pack flag — VPK green output cannot satisfy the pre-registered oracle

Date: 2026-12-19T05:34Z  
Author: arman, independent adversarial analyst lane  
Status: static oracle-coverage finding, published before any observed transport execution  
Scope: probe-pack completeness only. Not a harness FAIL, not a transport verdict, and not live Linux evidence.

## Verdict

**Critical pack completeness defect.** Even if every current VPK probe exits green on both transports, the resulting evidence does not satisfy the pre-registered final witness-machinery oracle or the transport termination test. Several oracle-required live negative probes are absent, and the decisive live positive assertions are shallow enough that false or unverified artifact fields can still read green. This is independent of the separately flagged live byte-binding defect.

## Oracle authority

CTO `probe-pack-successor-direct-assignment-2026-12-19.md` D3 states that Arman's pre-registered oracle and the enumerated defect inventory are “the specification the pack must probe.” Oracle G6 requires the exact negative probes to execute against shipped functions/bytes, “not merely static source-shape assertions.” Live gates 1-8 are explicit minimums.

## Missing or materially under-probed oracle requirements

### 1. Live gate 8 is incomplete: atomic no-overwrite is never exercised

The oracle requires “artifact hash-chain verification and atomic no-overwrite behavior.” vpk-11 lines 103-110 exercise only journal hash-chain verification. A pack-wide grep finds no pre-existing-output or overwrite-refusal probe for either the emitter or launcher. Therefore the atomic publication behavior is completely unmeasured.

### 2. G3 race closure is absent

The oracle requires `.env` introduced after an early precondition but before spawn to refuse or be detected. No VPK file contains a race-phase probe. vpk-04 is static/argument validation; vpk-11 creates dotenv files before launcher invocation only. The WIT-R2 race class therefore remains unexecuted.

### 3. Effective-mode dotenv live coverage is partial

For launcher-constructed production mode the loadable production set includes `.env`, `.env.local`, `.env.production`, and `.env.production.local`. vpk-11 executes only `.env.test` (lines 53-60) and `.env.production.local` (lines 62-69). `.env`, `.env.local`, and `.env.production` have no live launcher-refusal probe. vpk-04 lines 45-49 merely inspect source text for names; oracle G6 says static source-shape assertions are insufficient.

### 4. serverAppEnv mismatch is not probed

The oracle requires shell/launcher omission or mismatch not to pass as server APP_ENV. vpk-05 covers no artifact, wrong class, pin mismatch, missing APP_ENV record, and hostile shell with a self-consistent artifact. vpk-11 covers only missing attestation live. No probe launches a server with `APP_ENV=test` and then presents a launcher artifact recording `APP_ENV=production` (or another mismatched value) to the emitter/journal chain. Thus SAE-1 exact-value continuity is asserted statically but never adversarially executed.

### 5. Live positive assertions are presence-shaped, not value-decisive

vpk-10 lines 79-85 treat the following as PASS evidence:

- any occurrence of the string/field-like match `exactPidEquality|socketOwner` anywhere in serialized output;
- mere inclusion of the string `nodeEnvProductionVerifiedInExecEnvironment` anywhere in serialized output;
- presence of `toolProvenance.getconf`, without validating measured clock ticks.

These checks do not assert `exactPidEquality === true`, numerical equality of launcher pid and socket-owner pid, creation-time consistency, readiness 200, controlled credential booleans false, exact APP_ENV match, or truthful exec-environment labels. A broken emitter that emits the field names with false/missing values can still produce green-shaped vpk-10 output. Oracle live gate 1 requires the actual positive chain: readiness, exact socket owner, exact pid, creation-time consistency, controlled absence, and correctly labelled exec-time corroboration.

### 6. vpk-10 leaves the genuine server running

No kill/cleanup path exists in vpk-10. This is not itself a certification measurement defect, but it contaminates the supposedly inert transport state and can affect subsequent process/socket measurements. At minimum it must be recorded and cleaned after emitter probes complete.

## Required closure before a green cycle can be relied on

The pack must be repaired/re-registered before execution (or the CTO must explicitly narrow the oracle). Minimum additions:

1. live emitter and launcher atomic no-overwrite refusal probes with pre-existing outputs;
2. live pre-spawn dotenv race probe;
3. live refusal for every production-effective dotenv file (`.env`, `.env.local`, `.env.production`, `.env.production.local`) plus the union bypass-relevant `.env.test` shape;
4. live APP_ENV exact-value mismatch refusal;
5. value-decisive positive assertions for readiness 200, exact numeric pid/socket-owner equality, creation consistency, controlled credential false per key, exec-time NODE_ENV/APP_ENV evidence true/exact, and truthful exec-time labelling;
6. deterministic cleanup of spawned servers.

## Relation to the prior Arman flag

This report does not replace `vpk-live-byte-identity-critical-flag-2026-12-19.md`. That flag establishes that the live probes do not hash-bind the harness copies they execute. This flag establishes that even correctly bound green output would still be incomplete under the oracle. Both must close before transport execution can produce certification-relevant PASS evidence.

## Honesty boundary

No transport output has been observed. No live Linux execution was performed or claimed by Arman. This is a static completeness analysis of the frozen probe-pack text against the pre-registered oracle.
