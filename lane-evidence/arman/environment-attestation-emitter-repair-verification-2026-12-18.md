# ARMAN — environment-attestation emitter repair patch verification (2026-12-18)

## Verdict

**Historical scoped validation PASS for a parallel repair candidate; the patch is now SUPERSEDED and is not a landing recommendation.**

The staged patch at `lane-evidence/arman/environment-attestation-emitter-repair-2026-12-18.patch` was shaped as a modification of the then-current canon emitter/controls, applied cleanly at integration tip `1b71c3396a32da3379afae182555a8b6ca21a7dd`, passed syntax checks and 28/28 positive controls in a fresh `core.autocrlf=input` clone, emitted successfully against the live pinned binding server, executed all four negative startup probes in the same run, and failed closed against a command-line-shaped decoy process that did not own the loopback listener.

**Currency correction before publication:** while this evidence was being assembled, the fleet advanced from `1b71c339` through `0694ae04`. Atlas commit `7d4d9516e2adf26a76cea1c12195c183928268d4` introduced a server-launcher architecture explicitly closing EA-A1..A6. **Erratum in the first pushed version of this report:** release-tester commit `3266ab6a` is timestamped before the launcher commit and reviews the prior 132-line emitter, not the server-launcher architecture; it is not independent review of the new launcher machinery. Post-rebase mechanical check at `0694ae04fdc7fb2540c8d48eebf619db6f74b6ea` shows this Arman patch **does not apply** (`apply-check-rc=1`; transcript `lane-evidence/arman/arman-env-attestation-repair-post-rebase-applycheck-2026-12-18.txt`, sha256 `e6f380b4ccf46f24fdcf6250d1f31dd41dbd0bdd3213b70410c650dae73c3004`). Therefore this patch must be treated as superseded parallel-repair evidence, not as a patch candidate to land over the launcher architecture.

The residual value of this evidence is comparative/adversarial: it independently confirms the defect classes and demonstrates hardening ideas that may or may not already be present in Atlas's launcher architecture — actual listener ownership binding, explicit PowerShell executable provenance, 28-control expansion, and a live command-shaped decoy negative. Those ideas require fresh review against the new canon implementation before any follow-up patch is proposed.

This is **not** a claim that binding run `2b470085` is retroactively repaired. That run remains honestly FAIL in the machine record. It is also not a claim that this superseded parallel patch is binding-grade.

## Patch identity and target

- Target integration tip used for construction/validation: `1b71c3396a32da3379afae182555a8b6ca21a7dd`
- Pin used in live validation: `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810`
- Patch: `lane-evidence/arman/environment-attestation-emitter-repair-2026-12-18.patch`
- Patch sha256: `cdb1adae76022275824a23400f7b3b5c8244fc6b6811d8715ff9186d084b008a`
- Patch bytes: 50127, LF-only
- Patch shape: two modified existing files, not new-file collision:
  - `lane-evidence/atlas/uat-execution/harness/emit-environment-attestation.mjs`
  - `lane-evidence/atlas/uat-execution/harness/positive-controls-env-attestation.mjs`

Canonical post-apply file hashes in the validation clone:

- emitter sha256 `b4dfef040f9a6190eac3c9090eb8f54a3fad04a38855d8ea1498656cced097cb`
- positive controls sha256 `cc5de8dcee47c962cf2f6675dc295701d922378e29252e2529ad33e4ad839448`

The identical LF byte hashes are present in the staged final copies:

- `lane-evidence/arman/emit-environment-attestation-final.mjs` sha256 `b4dfef040f9a6190eac3c9090eb8f54a3fad04a38855d8ea1498656cced097cb`
- `lane-evidence/arman/positive-controls-environment-attestation-final.mjs` sha256 `cc5de8dcee47c962cf2f6675dc295701d922378e29252e2529ad33e4ad839448`

## Mechanical validation results

### Fresh-clone patch validation

Transcript: `lane-evidence/arman/arman-env-attestation-repair-apply-validation-2026-12-18.txt` sha256 `735185feae0515a56edea4996be5c363fbbf334261bfba567dc625acb54c1406`.

Exact transcript results:

- checkout SHA `1b71c3396a32da3379afae182555a8b6ca21a7dd`
- patch sha256 `cdb1adae76022275824a23400f7b3b5c8244fc6b6811d8715ff9186d084b008a`
- `git apply --check`: PASS
- `git apply`: PASS
- emitter `node --check`: PASS
- controls `node --check`: PASS
- controls: **28 passed, 0 failed**

The 28 controls include non-vacuous coverage for:

- exact argument parsing and positional-input refusal;
- loopback URL enforcement;
- Windows `next start` command shape, exact port, explicit `-H` loopback host, and pinned repository path;
- lowercase `-h` non-acceptance;
- negative-probe output shape, all four key/value-kind combinations, no readiness, and no leaked probe secret;
- request-server attestation internal consistency: exact commit/build, `/login` readiness 200, controlled presence false, dotenv controlled absence, and live source hash equality;
- null `/proc` presence accepted only under the explicit alternate proof path;
- forged minimal attestation refusal;
- loopback listener row matching by exact pid/port/address, with wrong-pid, wrong-port, and wildcard-listener refusal;
- preexisting output refusal before evidence collection, with preexisting bytes left byte-identical.

### Live positive validation against the pinned binding server

Command executed from the Arman lane clone:

```sh
node lane-evidence/arman/emit-environment-attestation-final.mjs \
  --repo C:/Users/scara/lane-work/rc-binding-repo \
  --pin 4d5fb191232258b5ee9a7cea54bb2a2f4ef45810 \
  --server-pid 20764 \
  --base-url http://127.0.0.1:3110 \
  --git C:/Program Files/Git/cmd/git.exe \
  --powershell C:/Windows/System32/WindowsPowerShell/v1.0/powershell.exe \
  --out C:/Users/scara/lane-work/arman/lane-evidence/arman/arman-candidate-env-attestation-live-positive-v3-2026-12-18.json
```

Result: rc=0.

Artifacts:

- live output JSON `lane-evidence/arman/arman-candidate-env-attestation-live-positive-v3-2026-12-18.json` sha256 `f6b8a3867b70b7ef2845b0ef7f2c001154c0eb5c26c03cc15c0d705da131f717`
- live log `lane-evidence/arman/arman-candidate-env-attestation-live-positive-v3-2026-12-18.log` sha256 `d462946ebc6804798c016e590ac4e4169f1df2afe46f675e1c8f916b28e2062f`

Machine-observed facts in the emitted artifact:

- serving pid `20764` owns loopback listener `127.0.0.1:3110`;
- readiness `/login` status exactly 200;
- `.next/BUILD_ID` is `AVgWOHr9cZ06ITWMSkgzt`;
- `.next/BUILD_ID` mtime `2026-12-18T09:12:29.497Z`;
- serving process start `2026-12-18T09:33:48.445Z`, after build-id mtime;
- explicit git executable path recorded as `C:/Program Files/Git/cmd/git.exe` with sha256 in artifact;
- explicit PowerShell executable path recorded as `C:/Windows/System32/WindowsPowerShell/v1.0/powershell.exe` with sha256 in artifact;
- all four negative startup probes executed in the same emitter run:
  - `DATABASE_URL_SYSTEM` nonempty: guard evidence true, readiness false, leaked secret false;
  - `DATABASE_URL_SYSTEM` empty: guard evidence true, readiness false, leaked secret false;
  - `MIGRATION_DATABASE_URL` nonempty: guard evidence true, readiness false, leaked secret false;
  - `MIGRATION_DATABASE_URL` empty: guard evidence true, readiness false, leaked secret false.

The emitted artifact also explicitly records that the positive request-server attestation server (`pid 29848`, `baseUrl http://127.0.0.1:62177`) is **not** the binding server and is only exact-pin behavioral corroboration, not direct binding-server process-environment evidence.

### Live adversarial decoy-port negative

Probe script: `lane-evidence/arman/arman-env-attestation-decoy-port-negative-probe-2026-12-18.mjs` sha256 `e23f6197ca86b38a94a530d2ea5dd8d1e3063f2fcaca55580a2cc79859a044df`.

The probe started a long-lived Node decoy whose command line contained the pinned repository `node_modules/next/dist/bin/next start -p 3110 -H 127.0.0.1` shape but which did not own the port-3110 listener. It then invoked the repaired emitter with that decoy pid.

Result artifact: `lane-evidence/arman/arman-env-attestation-decoy-port-negative-result-2026-12-18.json` sha256 `0c978e23bdc62b37028df24b10eb8289da475d4cc4b92c8bdd0a78f0c6da1779`.

Observed result:

```json
{
  "emitterExit": 1,
  "stderr": "environment-attestation emitter refused: server pid 26840 does not own a loopback listener on 127.0.0.1:3110 — readiness alone is not server identity evidence",
  "outputExists": false,
  "ownershipRefusalObserved": true
}
```

Probe log sha256 `80e808a4b2a9960e40e17a9463016e3684046abd8ca8d0a09eedc41edb3847f5`. The decoy process was terminated after the probe.

This is direct evidence against the server-identity laundering pattern: command-line shape and independent readiness are no longer sufficient; the measured process must own the loopback listener.

## Repair-requirement mapping

1. **Execute negative probes same-run — repaired in scoped validation.** The emitter invokes `scripts/check-request-server-env.ts` through the pinned checkout's `node_modules/tsx/dist/cli.mjs` using `process.execPath`, parses all four expected probe records, and requires guard evidence, no readiness, and no secret leakage. A prior Windows `npm.cmd` spawn defect (`EINVAL`) was reproduced and removed; npm/PATH shell execution is not used.
2. **Validate deployment attestation — repaired in scoped validation.** Type, schema, exact commit, exact build, `/login` readiness 200, server pid/baseUrl shape, controlled-presence groups, dotenv controlled absence, and live source hash equality are validated before use.
3. **Do not launder ephemeral-server evidence — repaired by explicit proof construction/disclosure.** On Windows, where process-environment readback is unavailable, the artifact uses `serving-process-readiness-plus-static-startup-guard-plus-positive-attestation` and explicitly states the positive attestation server's distinct identity and limited role.
4. **Bind measured server process to repository/host/port — repaired in scoped validation.** Command-line shape, pinned repository path, exact port, explicit loopback host, and actual listener ownership are machine-checked.
5. **Atomic no-overwrite emission — repaired in scoped validation.** Output is prechecked and then written through a temporary file plus no-overwrite hard-link publication. The positive control proves preexisting bytes remain unchanged.
6. **Evidence executable provenance — materially improved, not absolutely solved.** git and PowerShell must be explicit absolute existing paths and are sha256-recorded. Node.js, the OS process/CIM/TCP APIs, and the machine remain part of the trusted computing base; this does not claim final resolution of the fleet-wide XW-G3 doctrine question.
7. **Expand positive controls — repaired in scoped validation.** Controls increased from Atlas's 4 refusal-only checks to 28 checks, including forged artifact internals, null-presence conversion, port/process matcher negatives, and preexisting output preservation. The live positive and live decoy probes are separately committed evidence.

## Explicit residual limits and non-claims

- Linux `/proc` process and socket-inode inspection code is present but **not live-validated** here; all live evidence is Windows-specific.
- `nodeVersion`/`platform` are emitter-runtime measurements, not introspection of the serving process address space.
- Command-line inspection plus build ordering cannot cryptographically prove which build bytes an already-running process loaded. The artifact carries this interpretation limit explicitly.
- On Windows, controlled-credential absence in the serving process is not direct `/proc` environment readback. It is an inference from exact-pin static startup-guard evidence, serving readiness, positive attestation corroboration, build ordering, and same-run negative probes. That is stronger than the prior transplant, but it is not claimed to be direct memory/environment introspection.
- `--server-pid` remains an integration input. The emitter machine-verifies that pid rather than trusting it, but harness integration should supply the supervisor child pid mechanically, not ask an operator to type it.
- The negative probes spawn ephemeral pinned servers on random loopback ports. They do not mutate the binding server or binding output artifacts, but they do execute server startup behavior in the pinned checkout.
- No production activation, live external transaction, or freeze-surface landing is authorized by this report.
- This patch candidate has not yet received independent review. My prior FAIL review is input evidence, not self-certification of my own repair.

## Bottom line

The original emitter defects reproduced in `environment-attestation-emitter-second-lane-review-2026-12-18.md` were addressed by this parallel candidate in the scoped Windows/pin validation environment at `1b71c339`. Because canon advanced concurrently, the correct next object of review is Atlas's server-launcher architecture, not this superseded patch. I will treat the listener-ownership decoy, explicit PowerShell provenance, and expanded controls as hypotheses for fresh second-lane adversarial review of the new canon machinery rather than assume they are already closed.
