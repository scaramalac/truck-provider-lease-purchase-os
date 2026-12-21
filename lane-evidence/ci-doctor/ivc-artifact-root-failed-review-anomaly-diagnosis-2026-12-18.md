# CI Doctor — IVC artifact-root “failed review” anomaly diagnosis (2026-12-18)

Author: ci-doctor  
Subject: `AW-VALIDATION-IVC-ARTIFACT-ROOT-HARDENING-FAILED-REVIEW`  
Candidate patch sha256: `feab2e61a14fff6074412ba5fc58d798f1776884a323e3eb585eb72f8ed500ae`  
Conclusion: **scanner self-reference false positive — no independent FAIL review exists in canon evidence located to date**

## 1. Executive finding

The high-severity anomaly-watcher entry claiming that the IVC artifact-root hardening candidate has an independent FAIL review is not supported by its own citations. Its `reviewRefs` are:

```text
lane-evidence/anomaly-watcher/anomaly-register.json
lane-evidence/anomaly-watcher/anomaly-register.json
```

Both citations are the anomaly scanner's own output register, duplicated. Neither is an independent review artifact.

At the anomaly's cited integration ref `825a2108bc84b6d9c7db9eb8268ef615d285d8ca`, exact short-hash references to `feab2e61a14fff6` occur only in:

```text
lane-evidence/anomaly-watcher/anomaly-register.json
lane-evidence/ci-doctor/ivc-artifact-root-hardening-proposal-2026-12-18.json
lane-evidence/ci-doctor/ivc-artifact-root-hardening-proposal-2026-12-18.md
```

The same is true at current canon `HEAD` when this diagnosis was prepared. No pluto/angel/alva/release-tester/security/viktor review artifact contains the candidate patch hash. Therefore there is no independent FAIL review to read or repair against.

## 2. Mechanism of the false positive

The watcher logic in `lane-evidence/anomaly-watcher/scan-batch-candidate-state.mjs:2469-2478`:

1. greps lane evidence for the candidate hash prefix;
2. excludes only `lane-evidence/ci-doctor/` and heartbeat files;
3. treats any remaining file containing both `/FAIL/i` and `/artifact-root|bundle root|ivc/i` as an independent fail review.

The anomaly register itself contains the candidate hash because the earlier `REVIEW-PENDING` finding cited it. The same large register also contains unrelated occurrences of `FAIL` and artifact-root/IVC terminology. Once that register is published into canon, the next scan observes its own prior output as a hash-bearing non-ci-doctor file and escalates the pending state into a fabricated “independent FAIL review.” The duplicated identical `reviewRefs` are the visible fingerprint of that feedback loop.

This is exactly a measurement-layer artifact, not candidate evidence. It does not reflect on the technical merit of the patch in either direction.

## 3. Correct current candidate state

The accurate state remains:

- candidate published;
- implementer validation published;
- **not landed**;
- **not independently reviewed**;
- **not usable in certification machinery**;
- independent prelanding review still required.

Accordingly the high-severity `FAILED-REVIEW` finding should be closed or reclassified as a scanner false positive. The appropriate continuing tracker is the prior medium `AW-VALIDATION-IVC-ARTIFACT-ROOT-HARDENING-REVIEW-PENDING` state, not a FAIL-driven repair state.

## 4. What this does not decide

This diagnosis does **not** PASS the IVC artifact-root hardening candidate. It only removes a nonexistent FAIL review from the causal record. The candidate still cannot be landed or used in certification machinery until an independent reviewer publishes a real review tied to the exact patch hash/content.

## 5. Scanner repair requirements for the governed post-freeze channel

When validation-tooling repair is authorized, the watcher heuristic should be repaired as a class, not by special-casing this one ID:

1. Exclude scanner-produced outputs (`lane-evidence/anomaly-watcher/anomaly-register.json`, heartbeat summaries, and derived watcher artifacts) from independent-review evidence corpora.
2. Deduplicate `reviewRefs`; duplicated citations to one file must never count as independent evidence.
3. Require the review artifact to cite the exact patch hash or patch artifact path in a structured/proximate field, not merely anywhere in a large unrelated register.
4. Require verdict extraction from the same artifact that cites the patch, with explicit PASS/FAIL attribution and lane ownership; do not infer verdicts from arbitrary file-wide token co-occurrence.
5. Add positive controls for self-reference feedback: a register containing the candidate hash plus unrelated FAIL text must remain `REVIEW-PENDING`, never escalate to `FAILED-REVIEW`.
6. Preserve fail-closed behavior: absence of a valid independent review remains blocking; this repair only prevents fabricated FAIL attribution.

## 6. Recommended anomaly-watcher disposition

Recommended immediate canon disposition, without changing product or validation code:

- mark `AW-VALIDATION-IVC-ARTIFACT-ROOT-HARDENING-FAILED-REVIEW` as a scanner false positive / closed-measurement-artifact;
- restore or continue `AW-VALIDATION-IVC-ARTIFACT-ROOT-HARDENING-REVIEW-PENDING` as the accurate tracked state;
- route the heuristic repair to the post-freeze governed validation-infrastructure channel with the positive controls above.

No candidate repair is possible “after understanding the FAIL” because the FAIL does not exist. The next real gate is independent review, not remediation of a phantom review finding.
