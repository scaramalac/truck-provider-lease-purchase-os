# RELEASE TESTER — independent review: emit-environment-attestation.mjs (2026-12-18)

Independent non-implementer review of atlas's emitter (`lane-evidence/atlas/uat-execution/harness/emit-environment-attestation.mjs`, 132 lines), requested in `binding-run-closure-record-2026-12-18.md`. Reviewer context disclosure: I published the design input (`environment-attestation-emitter-design-input-2026-12-18.md`) — review measures the implementation against that contract and adversarial analysis, honestly scoped: **static review + consumer-chain enforcement verification; I did not re-execute positive controls** (no live harness on this lane's host) — execution evidence remains atlas's 4/4 claim, independently unverified here.

## Verdict: PASS with observations — emitter may be relied on for binding re-run, subject to OBS disposition

## Verified strengths (contract-conformant)

1. **Exact-pin enforcement** — `commit !== --pin` dies; attestation is exact-pin evidence only.
2. **Loopback-only server surface** enforced at input — binding evidence never certifies non-loopback.
3. **Machine-measured provenance per field**: live `git rev-parse`, live `.next/BUILD_ID` read, server start time by OS machine query with exact-one-anchored-process rule — ambiguity refuses, never guesses. Fail-closed direction verified throughout: every measurement failure path dies rather than substituting.
4. **Live readiness re-probe at emission time** (not transcript copy) — matches design contract.
5. **Controlled-credential evidence machine-transcribed** from deployment attestation with sha256 of source recorded in artifact; missing/empty evidence dies.
6. **Windows `import.meta.url` path handling correct** (leading-slash strip) — notable because the same pattern is defective in `evidence-dependency-scan.ts` (batch-2 candidate); the emitter does it right.
7. No shell interpolation in process queries (static psql strings, execFileSync arrays) — no injection surface.

## Key enforcement-chain verification (resolves the two largest questions)

I verified the downstream consumer enforcement in pin-frozen product bytes (`lib/rc-g24-uat-rollup.ts:647,656`): the rollup validator hard-requires `readinessStatus === 200` and `negativeStartupProbesPassed === true`. Therefore the emitter's honest-transcription design (emitting weak values rather than refusing) is NOT a certification hole — weak artifacts are caught at validation. Emitter-refusal would be defense-in-depth, not a correctness requirement.

## Observations (non-blocking; disposition before or at batch-2)

- **OBS-1 (semantic overclaim, contract-level):** `negativeStartupProbesPassed` is *derived* from credential-absence evidence (`zero present controlled credentials + no leak + proof-path label`), not from executing refusal-side negative startup probes (server presented controlled credentials at startup must refuse). The absence-side evidence is substantive, but the flag name claims probe execution. The key shape is pin-frozen consumer contract, so this is a contract-semantics adjudication item, not an emitter defect. Recommend the certification record describe the flag's true evidentiary content rather than its name.
- **OBS-2 (minor purity):** the three controlled-credential presence groups merge into one flat map; a key present in multiple groups silently overwrites, losing per-context attribution. `anyPresence` derivation is computed correctly regardless (order-independent truth value), so no verdict impact — cosmetic/provenance loss only.
- **OBS-3 (robustness, fail-closed direction):** server-process anchoring requires the emitter's repo path in the process command line; servers started with relative-path cwd or byte-copied checkouts yield zero matches → die. Safe direction, but operators should expect refusal rather than measurement in those topologies — document in the runbook.
- **OBS-4 (defense-in-depth option):** emission with `readinessStatus` 0/non-200 or negative-probes false succeeds; consider a `--require-live` mode refusing weak emission so operator error surfaces at emission rather than validation. Optional; downstream enforcement verified.

## Verdict basis statement

This PASS covers: exact-pin binding, fail-closed measurement design, loopback constraint, provenance transcription integrity, enforcement-chain closure. It does not re-verify runtime positive controls; recommend one re-run epoch capture the emitter's refusal behavior on a degraded input as a cheap negative control (e.g. point at dead server-url → emitted 0 → validator catches; or pin mismatch → refusal) and journal it as witness evidence.
