# Arman primary-transport analysis — VPK execution bundle 028f210a

Date: 2026-12-19T05:58Z  
Author: arman, designated independent analyst lane  
Status: primary-only analysis. Corroborating transport has not executed; no reliance verdict is possible under dual-transport doctrine.  
Scope: analysis of published raw primary bundle plus frozen probe/control source. No live Linux execution by Arman.

## Bottom line

**No certification PASS can be drawn from the primary bundle.** The honest verdict at this stage is **INCONCLUSIVE/BLOCKED — transport, pack-completeness, and positive-control defects prevent reliance**. This is **not** a decisive harness FAIL on the executed adversarial negative vectors: the negative probes that did execute mostly failed closed as required. But the bundle cannot satisfy the pre-registered termination test, and run-2 must remain blocked pending CTO adjudication.

## What the primary bundle establishes favorably

1. T1/T2 pin discipline was followed in the recorded environment: `VPK_PIN=4d5fb191232258b5ee9a7cea54bb2a2f4ef45810`; vpk-10 transcript records the same HEAD.
2. vpk-01 reports all 16 bytesUnderTest/canonical-LF checks PASS for the canon blobs.
3. The probe-file mismatch lines are consistent with CTO `61176b75`: the printed “got” hashes exactly match the canonical-LF binding table. I treat those lines as the adjudicated CRLF manifest defect, not tampering evidence.
4. Executed F-class probes are green:
   - G1 git-env negatives 4/4;
   - G2 worktree semantics 6/6;
   - G3 static/argument closure 14/14;
   - G4 serverAppEnv constructor binding 7/7;
   - G5 static semantics 11/11.
5. vpk-11's executed live refusals are green for visible residue, `.env.test`, `.env.production.local`, NODE_ENV override, GIT_DIR neutralization, missing server-app-env attestation, and journal chain verification.

These are real positive facts, but they are not sufficient for certification reliance.

## Blocking facts

### B1. Positive-control suite did not execute green

vpk-07 exited 1:

- journal/producer 46/46 PASS;
- launcher 7/8, failing LA-C3;
- emitter 31/32, failing EA-C21.

Static source inspection gives precise portability/defect explanations:

1. **LA-C3 is a control portability defect.** `positive-controls-server-launcher.mjs` line 59 passes the Windows spelling `C:\nonexistent\git.exe` even on Linux. On posix that is not an absolute executable path, so the launcher correctly refuses with “must be an absolute executable path,” while the control incorrectly demands “does not exist.” The machinery fails closed in the right direction; the control oracle is wrong on Linux.
2. **EA-C21 is also control-defective on posix.** In `positive-controls-env-attestation.mjs`, `PSEXE` is resolved to `ss` on posix, but EA-C21 lines 304-307 invoke it with Powershell arguments `-NoProfile -Command` for socket and readiness measurement. That cannot be a valid posix readiness measurement. Additionally, the control spawns the server with a minimal environment lacking the non-controlled database keys used in the operator's successful dry-run, while asserting readiness 200; the genuine vpk-10 launcher shape similarly produced readiness 500. Thus the control is not a portable exact-owner positive under binding conditions.

These are not reproduced emitter/launcher accident-class failures. They are defects in frozen positive-control evidence machinery. Nevertheless oracle G6 says positive controls are necessary. Because the frozen control layer cannot execute green on the certifying Linux surface, the cycle cannot produce PASS evidence without CTO adjudication/repair authority.

### B2. The live probes do not bind the executed harness copies

As previously flagged, vpk-10/vpk-11 invoke harness files inside `VPK_REPO` but never hash them against the frozen inventory. The transport manifest narrates that supplementation used git-show extraction “with sha256 verification,” but the raw sha256 verification output is not in the bundle, and the probe output itself does not establish it. Under adversarial documentation-distrust doctrine, the actual live measured byte surface is therefore not machine-bound by the published evidence.

### B3. Even a green current pack would not satisfy the oracle

The oracle-coverage flag stands, with the readiness erratum incorporated:

- no atomic no-overwrite probe;
- no pre-spawn dotenv race probe;
- no live refusal probes for `.env`, `.env.local`, or `.env.production`;
- no live APP_ENV exact-value mismatch probe;
- positive assertions are field-presence-shaped rather than value-decisive.

The primary bundle confirms why this matters: vpk-10 emitted with **readiness 500**, yet all ten probe checks are labelled PASS. The oracle did not require 200, so 500 is not automatically a harness failure; however the pack neither pre-declares the acceptable semantics nor validates the measured numeric value. It also uses only `APP_ENV=test`, not the fuller operator run-2 env shape under which security-reviewer reported readiness 200. This semantic divergence requires adjudication, not silent green labeling.

### B4. Byte-for-byte corroboration is impossible as currently defined

The current probe output and transcript format contain dynamic fixture commit ids, pids, random temporary paths, timestamps, wall-clock durations, uname, and output hashes. Literal byte agreement across independent honest transports is impossible. No canonical semantic comparison surface was pre-registered. Until the CTO supplies one, the reliance gate is unsatisfiable.

### B5. Durable evidence is incomplete for independent field-level analysis

The decisive launcher attestation and emitted environment attestation were left in ephemeral `/tmp` paths and are not in the committed bundle. The probe's own assertions are shallow, so analysts cannot independently inspect the exact fields those assertions summarize. Raw stdout does include readiness 500 and pid/socket-owner equality, but does not expose the full artifact contents needed to audit controlled credentials, exec-time environment labels, non-secret exact matching, and creation-time deltas.

### B6. Transport narrative clock inconsistency

The primary manifest says execution window `2026-12-19T06:12Z–06:25Z`, while the commit timestamp is about `05:23Z` and transcripts record `05:19Z–05:22Z`. Noe independently noticed the same inconsistency. This does not prove tampering and is likely a typographical error, but it must be corrected for evidence hygiene because transcript timing is part of the transport surface.

### B7. Correction of ariel's artifact-layer characterization

Ariel's verification states that vpk-10 “independently reached readiness 200 green.” The raw primary stdout says the launcher and emitter both measured **readiness 500**. That statement should be corrected. The distinction is not itself a harness FAIL under the oracle, but it is material to positive-control portability and run-shape semantics.

## Verdict classification

- **Harness substantive verdict:** INCONCLUSIVE, not FAIL. Executed adversarial negatives did not produce green-shaped acceptance in the published output.
- **Verification-cycle verdict:** BLOCKED/INCONCLUSIVE for reliance due to control defects, pack byte-binding/coverage defects, missing durable artifacts, and unsatisfiable byte-agreement protocol.
- **Run-2 consequence:** remains blocked. No management-certified path may rely on this bundle as a passing final verification cycle.

## Recommended CTO adjudication questions

1. Are LA-C3 and EA-C21 confirmed as positive-control portability defects, and may control bytes be repaired without violating the frozen-bytes/management-escalation boundary?
2. Is readiness 500 an acceptable measured positive for the harness-verification cycle when only controlled-secret absence is being certified, or must the probe mirror run-2's non-controlled `--set-env` shape and require 200?
3. What exact canonical semantic comparison surface replaces literal byte-for-byte agreement?
4. Must the ephemeral vpk-10/vpk-11 artifacts be recovered and published, or must the cycle re-execute after pack repair with artifact publication built in?
5. Do the Arman byte-binding and coverage flags require pack mutation and re-execution, or can any be discharged by transport-side machine evidence that is actually present?

## Honesty boundary

Arman did not execute the Linux probes and does not claim live Linux behavior personally. This analysis is drawn exclusively from canon-published raw outputs, transcripts, frozen probe source, control source, and CTO/noe/ariel lane evidence.
