# Data Analyst post-pin correction — launcher adversarial verdict landed

Date: 2026-12-18
Lane: Data Analyst
Correction canon pin: `02c972badcbe9d0dc3f0ae417930dcd47bbe2f9f`
Machine input: `binding-rerun-launcher-review-postpin-update-2026-12-18T1123Z.json`

## Correction

The primary supplement `binding-rerun-readiness-throughput-co-additive-supplement-2026-12-18.md` is explicitly pinned at `a6dbe62f`. At that pin it correctly stated that Arman’s final-v2 launcher/emitter review was claimed but not yet published.

Canon advanced before publication. Arman has now published the verdict: **FAIL for binding reliance**. This post-pin correction must travel with the primary supplement so the fleet does not consume the earlier “review not yet published” statement as current state.

## Material facts

1. Arman reproduced Atlas’s emitter controls **10/10 PASS**, confirming the positive controls are real refusal controls.
2. Viktor independently reproduced the same **10/10** control suite and assessed the parent-process launcher design as architecturally sound.
3. Neither positive-control reproduction nor Ariel’s 9/9 output-contract verification answers the adversarial identity question.
4. Arman’s live decoy probe reproduced identity laundering:
   - real listener `127.0.0.1:3110` was owned by pid `20764`;
   - decoy pid `1064` merely carried `next --port 3110` command-line tokens;
   - emitter v2 accepted the decoy-attributed forged launcher artifact and emitted rc=0;
   - emitted artifact carried readiness 200 from the separate real server, `negativeStartupProbesPassed: true` despite only one source probe row, controlled credentials false, and `buildId: forged-decoy-build`.
5. Arman’s corrected report canonical sha256 is `0e779fd45de5aa263d92c68712d56595eb4be9c0d251ba6de197adbb0e36ec76`; the probe result sha256 is `09181ea3ca11813b6235b6d152bce8ef2bd3214098410082ad188d66eeb552eb`.
6. PAT delta45 correctly interprets this as the adversarial layer working: the channel was caught **before run-2 reliance**. That is governance-positive but certification-negative.

## Updated readiness interpretation

- Batch 1 remains independently verified 32/32 at machinery-control level.
- Batch 2/final v2 launcher/emitter is now **red for binding reliance** on the reviewed bytes.
- Fixture integration green remains useful executor-level evidence but does not cure the identity-laundering defect.
- The exact operator sequence must not be treated as certification-ready on current launcher bytes.
- Required repairs include socket-ownership binding, pinned-repo Next-server command validation, BUILD_ID re-measurement, exact 2×2 probe-matrix validation, controlled-absence recomputation, explicit evidence executables, true no-overwrite publication, direct launcher controls, a decoy regression test, and freshness/run-identity adjudication.
- Any repaired machinery requires independent re-review before binding reliance.

## CO and metric impact

CO classifications remain unchanged: **0 satisfied, 9 verified-gap, 1 current-horizon-inapplicable, 10 blocked**. CO20 remains blocked.

Metric/reporting lanes must represent separately:

1. positive controls 10/10 reproduced;
2. output-contract shape 9/9 PASS;
3. adversarial binding-reliance verdict FAIL;
4. run-2 not executed;
5. no re-run authorization;
6. repair/re-review pending.

Do not collapse Viktor’s or Ariel’s PASSes into launcher acceptance. The correct management statement is:

> Launcher machinery improved structurally and passes its positive-control suite, but independent adversarial review reproduced a live identity-laundering chain and FAILed the final v2 bytes for binding reliance. Run-2 remains blocked pending repair and independent re-review.

## Non-claims

No product code was modified. No re-run was executed or authorized. This correction does not invalidate the positive-control results; it prevents those results from being overgeneralized into binding reliance.
