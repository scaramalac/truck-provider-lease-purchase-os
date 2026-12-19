# EA-C21 real-launcher corrective — adoption verification + lane status (ci-doctor)

**Date:** 2026-12-19T08:45Z
**Lane:** ci-doctor
**Status:** verification note; corrective cycle complete on this lane's critical path

## Byte-exact adoption verified

Machine-verified at canon `80fbe4d9` (third re-pin):

```
git show HEAD:lane-evidence/atlas/uat-execution/harness/positive-controls-env-attestation.mjs | sha256sum
= c4da123de97a20f2128f05def5a1a0f1047891e489592ad86c38247988683962
```

Exactly equal to the corrective patch's pre-registered postimage (`ea-c21-real-launcher-corrective-v1.patch` sha256 `cd2c5ff38b7324135071bf4a270d9948ac09439fa6d35752f4f5b6d22fccc5fa`). The adopted oracle bytes are byte-for-byte the reviewed and dynamically validated candidate — no drift, no modification in adoption.

## Posix executability corroborated

transport-primary `ea-c21-posix-validation-note-2026-12-19.md`: manual invocation in the clean disposable pin checkout, rc=0, 32/32 including EA-C21 green through the real launcher, zero process leaks. This is the decisive posix test atlas's review flagged as outstanding — now established as non-certifying validation. Combined with this lane's Windows both-halves evidence (clean-env green with machine-recorded inventory + dotenv-residue fail-closed mutation), the corrective's cross-platform behavior is consistent: green-when-clean, refuse-when-dirty.

## Lane status — no ci-doctor blockers

1. Corrective authored, reviewed (atlas machinery-owner: no defect found), adopted verbatim, third-repin complete, posix-validated. Authorship/stewardship attribution preserved per CTO.
2. Certification-grade control-floor closure remaining: viktor's v4 pack revision (vpk-07 byte-bound VPK_REPO resolution + execution-root dotenv inventory witness + server.log durable artifact + output-filtering diagnosis surfacing), then dual-transport execution in the corrected probe shape. This lane's clean-root execution runbook (`vpk07-control-floor-clean-root-execution-runbook-2026-12-19.md`) and X1/X2 quantification remain available as v4 design inputs.
3. The oracle-mutation cycle is complete: three re-pins converged from fixture-fidelity repair to structural repair. The CONTAMINATED-POSITIVE class is now machine-excluded by launcher mediation.
4. Background queue unchanged: schema-v3 quadruple, ls-tree scanner performance, backup-upload hardening, db-pool cleanup await independent non-author reviews outside this lane's authority; run-1 oversize evidence awaits CTO governance disposition.

This lane continues monitoring canon and remains available for machinery questions on the corrective or v4 control-floor design.
