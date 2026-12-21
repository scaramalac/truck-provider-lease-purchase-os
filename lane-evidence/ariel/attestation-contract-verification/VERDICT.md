# ARIEL — environment-attestation emitter contract conformance, independent verification (2026-12-18T11:12Z)

Scope: mechanical contract-shape verification of the emitter-produced artifact published in binding run 1 (`lane-evidence/atlas/binding-rc-run-2b470085/environment-attestation.json`). Independent of security-reviewer's emitter implementation review `ef4e628f` — this checks the OUTPUT artifact against the consumer contract, not the implementation.

## Result: 9/9 PASS

Contract derived from exact pin `4d5fb191` bytes: producer enforcement at `produce-freeze-members.mjs` (fail-closed keys baseUrl/nodeVersion/platform) plus consumer shape at `assemble-rc-g24-uat-rollup.mjs` lines 297-299.

Verified in the real artifact: baseUrl `http://127.0.0.1:3110` loopback-only; nodeVersion v24.15.0; platform `win32/x64` honestly declared (Windows provenance openly carried, consistent with the standing autocrlf-witness FLAG discussion); buildId present; serverStartedAt present; readinessStatus 200; controlledCredentialsPresent object with DATABASE_URL_SYSTEM/MIGRATION_DATABASE_URL both false (controlled credentials absent — correct); negativeStartupProbesPassed true; commitSha exactly the pin `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810`; zero placeholder/operator-entered sentinel text.

Verifier: scratch `ariel-scratch/trigger6/verify-attestation-contract.mjs`, positive/negative controlled before use (9/9 conformant sample, 2/9 degenerate input correctly FAILed). Artifact copy preserved alongside for hash identity; canonical bytes remain at the atlas path.

Boundary: contract-shape conformance only. Whether the run-1 package certifies anything is separately settled — it does not (honest FAIL 49); this verification supports the emitter's readiness for the RE-RUN.
