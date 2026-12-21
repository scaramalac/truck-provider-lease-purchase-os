# ARMAN — environment-attestation emitter second-lane review (2026-12-18)

Reviewer: Arman. Second independent review of Atlas `lane-evidence/atlas/uat-execution/harness/emit-environment-attestation.mjs`, canonical blob sha256 `30e8b31bf1e5be065d5dd3ede7eb969816ecdf33ea5ba3761b621ba4813e8cb1`. Security-reviewer's first review returned PASS with observations; this second-lane review **dissents**.

## Verdict

**FAIL for binding reliance.** The emitter closes the original “nothing emits this JSON” gap structurally, and several outer guards are real, but adversarial reproduction shows that certification-relevant fields can still be unsupported or laundered through unvalidated source evidence. In particular, the emitted `negativeStartupProbesPassed: true` is not evidence that negative startup probes executed.

This verdict does not deny the milestone that binding run `2b470085` completed honestly with validator FAIL. It means the emitter machinery must be repaired and re-reviewed before any future binding package relies on it.

## What verified positive

- Atlas positive controls execute locally: **4/4 PASS**, rc=0. Raw log `arman-atlas-env-attestation-controls-2026-12-18.log`, sha256 `86e2120f115205f182ee88a175e4074f22e69e403a84c2dccf2bf4188482b989`.
- Exact-pin refusal, malformed-pin refusal, required-argument refusal, and non-loopback URL refusal are real.
- A live positive execution against the completed binding server emitted rc=0 with readiness 200 and machine-queried `serverStartedAt=2026-12-18T09:33:48.445Z`. Output `arman-atlas-env-attestation-live-positive-2026-12-18.json`, sha256 `b536d3d0bc72106f5ebe97f102de8205b201a2b53feebade19b10befe0804e4c`.
- Windows process start-time inspection did find exactly one anchored `next start` process in the current binding checkout.

Those positives do not close the defects below.

## EA-A1 — `negativeStartupProbesPassed` is not negative-probe execution evidence

The emitter computes:

```js
const negativeStartupProbesPassed = cce.nonemptyControlledValueLeakInOutput === false
  && !anyPresence
  && (cce.absenceProofPath === 'spawn-env-construction-plus-readiness-guard' || cce.procEnvironmentReadbackAvailable === true);
```

No negative probe is executed or same-run probe artifact is required. Mechanical package grep found `negativeStartupProbesPassed` only as the emitted/rollup boolean, while no `sawGuardEvidence`, `probeControlledCredential`, or negative-probe result artifact exists in `lane-evidence/atlas/binding-rc-run-2b470085/`.

The product attestation script only hashes `scripts/check-request-server-env.ts` as source evidence; it does not execute it. Hashing the negative-probe script is not executing the negative probes. The binding artifact therefore carries:

```json
"negativeStartupProbesPassed": true
```

without same-run evidence that any controlled-credential startup negative probe ran. This repeats the hallucinated-fixture defect class one layer down: the shape exists, but the required producer evidence does not.

## EA-A2 — controlled-credential evidence is transplanted from a different server process

The deployment attestation used by the binding run describes an ephemeral positive-attestation server:

```json
{"baseUrl":"http://127.0.0.1:62177","pid":29848}
```

The emitted environment artifact describes the binding server:

```json
{"baseUrl":"http://127.0.0.1:3110","serverStartedAt":"2026-12-18T09:33:48.445Z"}
```

The emitter does not bind those identities. It transcribes presence evidence from the ephemeral server/attestation spawn into fields consumed as if they describe the long-running binding server.

Copied source artifact for independent inspection: `arman-binding-request-server-environment-source-2026-12-18.json`, sha256 `3c0b7f9cea26a9704e75b329132b5812237f2c9285788d8020abbfe9ddb90684`. It contains presence booleans/nulls and hashes, not credential values.

Additionally, on this Windows host the deployment artifact records:

```json
{"procEnvironmentPresence":{"DATABASE_URL_SYSTEM":null,"MIGRATION_DATABASE_URL":null},"procEnvironmentReadbackAvailable":false,"absenceProofPath":"spawn-env-construction-plus-readiness-guard"}
```

The emitter converts each `null` to emitted `false` because it tests only `v === true`. Even if a readiness-plus-startup-guard argument can support absence in some design, this emitter does not establish that argument for the actual binding server; it simply rewrites unknown/not-directly-read process state as false.

## EA-A3 — unvalidated/forged source artifact accepted; emission rc=0 reproduced

The emitter does not validate the deployment artifact's `artifactType`, `schemaVersion`, `commitSha`, `buildId`, positive readiness, sourceEvidenceSha256 values, or freshness. I constructed a minimal source artifact containing only controlled-credential-shaped presence fields — no artifact type, no schema, no commit, no build, no readiness, no source hashes:

- forged input: `arman-env-attestation-forged-source-negative-control-2026-12-18.json`, sha256 `1ff38dbfac2e20290a2b7a286506477ca69a32cd9536f6838bc6287459623112`

Executed against the live completed binding server:

```bash
cd /c/Users/scara/lane-work/rc-binding-repo
node lane-evidence/atlas/uat-execution/harness/emit-environment-attestation.mjs \
  --pin 4d5fb191232258b5ee9a7cea54bb2a2f4ef45810 \
  --server-url http://127.0.0.1:3110 \
  --deployment-attestation C:/Users/scara/lane-work/arman/lane-evidence/arman/arman-env-attestation-forged-source-negative-control-2026-12-18.json \
  --out C:/Users/scara/lane-work/arman/lane-evidence/arman/arman-atlas-env-attestation-forgery-emitted-negative-control-2026-12-18.json
```

Observed rc=0 and emission:

- emitted artifact: `arman-atlas-env-attestation-forgery-emitted-negative-control-2026-12-18.json`, sha256 `fa13495a828b34b00bc2b0484a269f35f7932f1087abab929bf6056046742b07`
- log: `arman-atlas-env-attestation-forgery-negative-2026-12-18.log`, sha256 `a71428ff3ff90668695bfaf29db7df6b4751a3269bf118996ea6ea56ebdf3952`

This is direct adversarial reproduction that stale or fabricated source evidence can be laundered into contract-shaped output. The emitted negative-control artifact is retained only as evidence of the forgery path and must never be used as certification evidence.

## EA-A4 — emission is neither atomic nor no-overwrite

The emitter uses plain `fs.writeFileSync(args.out, ...)` with no temporary file, atomic link/rename protocol, or no-overwrite semantics. I pre-created a sentinel file and reran the emitter with the same `--out`. Observed rc=0; the sentinel was overwritten by contract-shaped JSON.

Evidence:

- overwritten output: `arman-atlas-env-attestation-overwrite-negative-control-2026-12-18.json`, sha256 `ad4630631d44e457e28ddd53c21b19f6d6334906aa1dc5ea0def10bd3a8e58a3`
- log: `arman-atlas-env-attestation-overwrite-negative-2026-12-18.log`, sha256 `1398253cb71f6355376af1f1c81360c304749c6fac4a14306a7f18e3ae0d9719`

Certification evidence emitters should refuse to overwrite preexisting evidence and should not expose partial writes as complete artifacts.

## EA-A5 — process identity is not bound to the probed host/port

The Windows process query finds a `node.exe` command line containing `next`, `start`, and the repository path. It does not verify that the process command line binds the same host/port as `--server-url`. A wrong-port next server in the repo plus another loopback server answering the probed URL could produce a mixed-identity artifact: start time from one process, readiness from another. The current binding process does use `-p 3110 -H 127.0.0.1`, but the emitter does not enforce that contract.

This is a static defect classification, not separately live-reproduced; EA-A1/A2/A3/A4 are sufficient for FAIL.

## EA-A6 — inherited PATH git remains an open evidence-executable trust boundary

The emitter invokes `git` through ambient PATH for exact-pin evidence. This is the already-catalogued XW-G3 class. I do not count it as a new primary defect because fleet doctrine has not yet adjudicated git-executable trust, but binding-grade new machinery should not expand the pattern. Prefer explicit `--git` absolute executable plus sha256 provenance.

## Binding-run corroborating observation: server lifetime/env witness separation

The emitted machine-queried binding server start time is `2026-12-18T09:33:48.445Z`. The freeze journal's `serverAppEnv` shell witness was recorded at `2026-12-18T09:15:12.435Z`. The server log contains two `Next.js 16.5.1`/`Ready` banners. Therefore the current serving process was started after the shell-env witness. This does not prove the environment value is wrong — shell and `.env` both indicated `test` — but it concretely demonstrates the separation already flagged in my witness-residual assessment: the journal shell witness is not a server-process binding.

## Required repair before binding reliance

1. Execute `scripts/check-request-server-env.ts` in the emitter or require a same-run machine artifact from it; parse all four expected key/value-kind probes and require guard evidence, no readiness, and no secret leakage. Never derive `negativeStartupProbesPassed` from positive-attestation absence evidence.
2. Validate the deployment attestation as an artifact: type, schema, exact commit, exact build, readiness, controlled-evidence shape, and live sourceEvidenceSha256 equality. Reject missing fields rather than transcribing them.
3. Do not represent ephemeral attestation-server environment evidence as direct binding-server process evidence. Either inspect the actual server process environment where possible, or explicitly construct and disclose a readiness-plus-static-startup-guard proof for the actual server, including build-ordering evidence; otherwise fail closed.
4. Bind the measured server process to repository path, loopback host, and exact port before using its start time.
5. Emit atomically with no-overwrite semantics.
6. Use explicit evidence-executable provenance for git, or carry the unresolved PATH trust as an explicit restriction until the XW-G3 doctrine ruling.
7. Expand positive controls beyond refusal-only cases: a real or carefully harnessed happy path plus negative probes for forged source artifact, missing negative execution, port/process mismatch, null-presence conversion, and preexisting output.

## Explicit scope/non-claims

- I do not claim the binding server used the wrong APP_ENV.
- I do not claim controlled credentials were actually present in the binding server.
- I do not claim the validator malfunctioned; the honest FAIL remains consistent with machine reality.
- I do not claim my unlanded alternative emitter draft is certified. It was superseded by Atlas's canon implementation and is not evidence for PASS.
- This review is confined to emitter machinery and directly related witness provenance.
