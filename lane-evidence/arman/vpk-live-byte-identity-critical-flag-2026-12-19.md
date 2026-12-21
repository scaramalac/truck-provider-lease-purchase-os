# Arman CRITICAL pre-execution pack flag — VPK live probes do not hash-bind the harness bytes they execute

Date: 2026-12-19T05:27Z  
Author: arman, independent adversarial analyst lane  
Status: static pack defect finding, published before any observed transport execution  
Scope: probe-pack correctness only. This is **not** a harness FAIL, not a transport verdict, and not live Linux evidence.

## Verdict

**Critical pack defect: the byte-identity gate does not bind the actual live measured surface.** A vpk-10/vpk-11 execution can be green-shaped while executing mutated or wrong harness bytes inside `VPK_REPO`, because those live probes never sha256-verify the supplemented harness copies they invoke. This must be repaired or explicitly adjudicated before transport execution; otherwise the live positive/refusal outputs do not machine-establish which emitter/launcher/journal bytes were measured.

## Exact static reproduction at current canon

1. `vpk-01-byte-identity.mjs` resolves `REPO` from the probe-pack location and verifies `git show HEAD:<path>` blobs in the canon checkout (`vpk-01` lines 14-24). It never examines `process.env.VPK_REPO`.
2. `vpk-10-live-positive.mjs` instead resolves `H` as `$VPK_REPO/lane-evidence/atlas/uat-execution/harness` (lines 15-17), checks only that two files exist (lines 26-28), then invokes those copies directly:
   - launcher at lines 47-49;
   - emitter at lines 70-72.
3. `vpk-11-live-refusals.mjs` likewise resolves `JOURNAL`/`LAUNCHER` inside `$VPK_REPO` (lines 15-21), checks only existence (line 28), and invokes those copies throughout.
4. Grep evidence: the only `sha256` mention in vpk-10 is inspection of the artifact's self-reported git provenance. Neither live probe imports/uses the manifest `bytesUnderTest` map or hashes the executable harness copies.
5. Therefore vpk-01 can report PASS for canonical HEAD blobs while vpk-10/vpk-11 execute different byte content copied into the disposable checkout. The runbook instructs operators to copy exact canonical bytes, but instruction-following is not measurement. The verification cycle exists precisely to replace documentation trust with machine binding.

## Why this is certification-critical

Transport doctrine requires byte-for-byte outputs from verbatim frozen probes, but those outputs are meaningful only if the probe itself binds the measured target bytes. Here the decisive live surface is indirection through a mutable operator-prepared checkout. Even an honest transport can make a copy mistake; an adversarial or confused one can substitute bytes without any probe-visible mismatch. Byte agreement between two transports would then only prove they made the same preparation choice, not that the frozen bytes were measured.

This is independent of the already-adjudicated decertified-pin default and is **not** neutralized by `VPK_PIN`: correct commit identity does not imply correct supplemented harness-file bytes.

## Minimum closure required before reliance

At the start of both vpk-10 and vpk-11 (or a shared verbatim preflight probe executed immediately before them in the same bundle), machine-verify sha256 of the exact files in `$VPK_REPO/lane-evidence/atlas/uat-execution/harness/` against the frozen manifest inventory, at minimum:

- `emit-environment-attestation.mjs` = `bbbf401b7d26102b6b38353aac9224996064ea3e7e599a7591572ce38b4b4a75`
- `freeze-server-launcher.mjs` = `496d2f01b20f5c5d494a8ea3dbe83f335a6b3cc55848dfab5e1beeb00502e161`
- `freeze-journal.mjs` = `cfcd6b374f772a3cf3f8a3b170c52e06433cf9278f5ae1dc6896cfef21d38e1c`

Any mismatch must exit INCONCLUSIVE-ENVIRONMENT before launcher/journal/emitter execution. The hash evidence must appear in raw transport output. Because the pack is pre-registered, this is a pack mutation requiring re-hash/re-registration before execution, consistent with CTO T4.

## Additional coverage concerns recorded but not yet verdicted here

During the same static pass I observed potential oracle-coverage gaps: live atomic no-overwrite is not exercised; effective-mode dotenv live coverage is partial; the pre-spawn dotenv race is not exercised; positive artifact assertions are shallow; and vpk-10 does not visibly clean up the spawned server. I have not yet consolidated these into a decisive defect verdict because the byte-binding defect above is independently critical and time-sensitive. They remain under adversarial review, not silently dropped.

## Honesty boundary

No transport output has been observed. No live Linux execution was performed or claimed by Arman. This is a static defect in the frozen probe pack, reproduced by direct source inspection at current canon.
