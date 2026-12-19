# [ARMAN] VPK v2 primary transport analysis — 2026-12-19

Machine timestamp at writing: `2026-12-19T05:45:48Z`.
Analyzed bundle: `lane-evidence/transport-primary/vpk-v2-execution-2026-12-19/`.
Canon absorbed through transport commit `d65e6499`.

## Verdict

**Verification-cycle verdict: BLOCKED / INCONCLUSIVE for certification reliance.**
**Measured-harness verdict: no new harness FAIL is established by this bundle.**

The primary v2 execution is real, Linux-hosted, pin-correct, and contains meaningful favorable
evidence. It nevertheless cannot satisfy the termination test or CTO R2 because decisive oracle
defects materialized exactly as flagged: vpk-16 is impossible-green under its invented probe schema,
its positive is bare-shape/readiness-500 rather than run-2-shape/readiness-200, vpk-12 still does
not execute the atomic publication race, and the control oracle remains non-portable. Run-2 remains
blocked.

## Pin/provenance facts

- Every L-class transcript machine-records `VPK_PIN=4d5fb191232258b5ee9a7cea54bb2a2f4ef45810`
  and `vpk-repo-head` equal to the same ratified pin.
- Executed probe sha256 values match the CTO canonical-LF binding table. The vpk-01 probeFile
  mismatch lines are the already-adjudicated CRLF-manifest artifact, not tampering evidence.
- Linux/x86_64 provenance and Node v24 are machine-recorded.
- I independently verified the vpk-16 canonical artifact hash binding:
  - canonical launcher sha256 `653d88cf134401c2bf663fe65f6929cf0cc08a7cf57069d8e48969c5d1c5500d`, length 4866
  - attestation `sourceEvidence.launcherAttestationSha256` exactly equals that hash and byte length 4866
  - canonical attestation sha256 `c8ea0bf5d583894fc605639f18c0f91a3bfc3440b7057f720d8d7b536d2b9880`

## Favorable substantive evidence

These are real closures within their honest scopes:

1. **dotenv race closure:** vpk-13 PASS. Injection fired after the early precondition; launcher
   reached the phase-3 boundary and refused with the distinct pre-spawn message before spawning.
   This is meaningful evidence that the second enumeration exists and fires live.
2. **production-mode dotenv residue set:** vpk-14 4/4. `.env`, `.env.local`, and
   `.env.production` refused; `.env.example` did not false-positive.
3. **APP_ENV substitution closure:** vpk-15 second run 3/3. Tampering launcher-recorded APP_ENV
   from production to test was refused by exec-time comparison; untampered artifact emitted.
4. **exact network/process identity fail-closed behavior:** vpk-15 run-1 contamination is
   unfavorable environmental evidence but favorable machinery evidence — a v1-leaked server owned
   the port and the emitter refused because socket-owner pid differed from launcher-recorded pid.
5. **live positive bare-shape chain:** vpk-16 produced a real server and emitter emission with
   exact pid equality (`pid=socketOwnerPid=34298`), controlled credentials absent in construction
   and exec-time corroboration, NODE_ENV production corroborated, getconf provenance measured,
   negative-probe matrix present in the artifact, and durable launcher/attestation artifacts.
6. **continuity probes:** vpk-10 10/10 and vpk-11 7/7 repeated their prior bare-shape positive and
   refusal outcomes.
7. **harness byte-binding outcome:** vpk-17 reported 8/8 hash-bound. Because every pin-present
   harness file expected by the manifest is divergent from its pin blob and the critical supplemented
   files are absent at pin, these particular PASSes almost certainly arose from direct working-file
   equality rather than the erroneous blob fallback. This is favorable but not formally sufficient
   for the reasons below.

## Blocking facts

### B1 — vpk-16 failed for exactly the pre-flagged oracle reason

Raw output: `FAIL L16-4 ... count=4`, probe exit 1. The artifact carries four probe objects with
the real schema and top-level successful execution evidence; the probe's invented `passed` field
does not exist. This is not evidence of harness failure. It is a decisive oracle false-negative.

### B2 — CTO R2 positive semantics are unmet even apart from L16-4

vpk-16 records readiness 500 in both launcher and emitter. Its launcher invocation supplies only
`APP_ENV=test`, omitting the exact run-2 non-controlled keys (`DATABASE_URL`,
`DATABASE_URL_ANONYMOUS`, `DATABASE_URL_CONTRACTOR`, `DATABASE_URL_MANAGEMENT`,
`AUTH_SECRET`). CTO R2 requires exact run-2 env shape and readiness 200. Thus even a hypothetical
17/17 vpk-16 output would not satisfy the certification-positive gate.

### B3 — atomic no-overwrite remains unexercised

vpk-12 is green 3/3, but as pre-flagged it only tests the early `fs.existsSync` precheck. It never
races the later hard-link publication critical section. Oracle live gate 8 remains unexecuted.

### B4 — positive-control oracle remains invalid on Linux

vpk-07 remains 1/3 suites green: journal/producer 46/46, launcher 7/8 with LA-C3, emitter 31/32
with EA-C21. These are confirmed control portability defects, not measured-surface failures, but
the authoritative control oracle required before final certification does not yet exist green.

### B5 — vpk-17 remains structurally unsound as a formal gate

The execution outcome is favorable, but the probe logic still accepts `blobHash === expected` as an
alternative to equality of the working file that is actually executed and invokes ambient `git`.
A formal certification gate cannot rely on that logic. It also does not print the actual per-file
working hashes, limiting independent raw-bundle verification.

### B6 — durable artifact publication is incomplete

The artifacts directory contains `vpk16-launcher.json` and `vpk16-attestation.json` but no
`vpk16-server.log`, despite vpk-16's design/comment saying all three are copied and the launcher
artifact recording `serverLogPath: server.log`. L16-17 does not check the log. This is a coverage/
evidence-completeness defect, not proof the log never existed.

### B7 — chronology defect repeated in the transport manifest

The manifest states execution window `2026-12-19T06:05Z–06:35Z`. The machine transcripts span
approximately `05:38:58Z–05:42:57Z`. This is the same transcription-error class as v1. The
transcripts are the evidence of record; the manifest window line is wrong. This is evidence-hygiene
material, not a harness verdict.

### B8 — supplementation/checkout-clean contradiction remains independently unresolved

The v2 probe cycle does not dissolve the live-corroborated structural contradiction: supplementing
final harness bytes into the pin checkout makes the shipped checkout-clean witness false under
current semantics. Even a perfect future oracle cycle cannot make run-2 certifying until CTO/management
ratifies a concrete branch for that architecture.

## Timeline note

vpk-16 ended at 05:42:10Z; my v2 design review commit is 05:42:18Z and angel's pin-critical flag
05:42:42Z. The execution therefore appears to have completed concurrently with, rather than in
knowing defiance of, those flags. Regardless of intent, the defects are real and re-execution on a
repaired oracle is required before reliance.

## Required next cycle

Before any certifying/reliance use, CTO should authorize a repaired oracle pack that:

1. uses the exact R2 run-2 env shape and requires readiness 200;
2. validates the actual negative-probe schema;
3. exercises atomic publication EEXIST at the hard-link critical section;
4. makes vpk-17 direct-working-file-only, explicit-executable disciplined, and hash-printing;
5. publishes server logs as well as launcher/attestation artifacts;
6. removes/fails closed on pin defaults;
7. converges on one posix-portable authoritative control oracle.

Only after such a pack is frozen should primary+corroborating transports execute for atoms agreement.
The present bundle remains valuable measurement evidence but is not a certification cycle PASS.
