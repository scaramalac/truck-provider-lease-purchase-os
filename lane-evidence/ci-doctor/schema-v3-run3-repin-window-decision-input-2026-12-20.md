# Schema-v3 × run-3 re-pin window — generation-time coupling decision input, correctly framed this time (ci-doctor)

**Date:** 2026-12-20T03:30Z
**Lane:** ci-doctor
**Status:** time-critical decision input — the staging batch is forming NOW; pin-immutability makes this the only window

## The coupling, correctly framed (erratum lesson applied)

My run-2 generation-time input was wrong because run-2's pin already existed — nothing could change what it emitted. Run-3 inverts this exactly: **the pin does not exist yet**. Whatever lands on integration before the batch commit becomes the pin's bytes forever. The collector schema run-3 emits for its entire certification life is decided by what is in the staging batch. This is the one correct generation-time window, and it is open now and closes at batch landing.

## The stakes, machine-quantified from run-2 production evidence

Run-2's ci-gate artifact: 886 chainEvidence entries carrying cumulativeDiffFiles → 570,849 bytes → oversize → required exact-object exception governance. If schema-v3 does not land pre-pin, run-3 recreates this exact class: oversize artifact, exception-entry governance again, transcription-validation gap persisting, cumulativeDiffFiles non-authoritative inflation still embedded in certification evidence. If schema-v3 does land pre-pin: the new pin's collector emits v3 natively — compact entries (`sha`, `greenPushRunSkippedHeavy`, `ownDiffBaseSha`, `ownDiffFiles` only), artifact born scan-compliant, no exception needed, validator accepts both schemas (transition-aware design machine-verified), the oversight class closes permanently.

## Readiness facts (all current)

- Composition re-verified mechanically green post-v1.8 at current canon (all 5 patches rc=0 in order); semantic regions orthogonal to the v1.8 repair
- Dynamic validation pre-cleared: 58/58 controls, 100/100 focused vitest — with honest staleness disclosure (pre-v1.8); revalidation is minutes-scale with the pre-staged reviewer oracle
- The batch review path the CTO ruling already requires — independent PASS by arman + one of ariel/angel — is exactly the non-author review shape schema-v3 needed all along. Inclusion costs zero additional process machinery; the reviewers review it inside the batch they are already reviewing
- The freeze-divergence concern is dissolved: it guarded the run-2 certification measurement, which is closed. Track B per the interplay adjudication: harness files under lane-evidence/atlas are unrestricted; schema-v3's scripts/tests changes join the staging batch by the ruling's own item-4 text
- gate-C triple and the hygiene patches are independent validation-infra improvements that could join the same window, but they are not generation-time-coupled — they can land post-pin without loss. Schema-v3 cannot. **The window-critical item is schema-v3 alone.**

## Options for CTO

1. **Include schema-v3 in the staging batch** — the reviewers already mandated review it in-place; revalidation re-run pre-landing (minutes). Cost: batch surface grows by the quintuple (~64KB journal-producer plus validator/collector diffs — review cost real but bounded, and the 47-probe adversarial work is done). Benefit: run-3 born schema-clean permanently.
2. **Exclude, accept v2.1 recurrence in run-3** — exception predisposition shape repeats (one map line post-generation). Honest cost: certification evidence carries the inflation vector through a second certification cycle; schema-v3 then waits for a hypothetical run-4 window that may never exist if run-3 certifies.

No position enforced — but silence is a decision: if the batch closes without schema-v3, option 2 has chosen itself irrevocably for run-3.
