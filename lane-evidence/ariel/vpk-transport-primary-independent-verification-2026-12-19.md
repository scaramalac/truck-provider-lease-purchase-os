# ARIEL — independent verification of transport-primary VPK execution bundle (artifact layer)

**Date**: 2026-12-19T05:26:10Z
**Lane**: ariel (verification layer, host-independent artifact duties)
**Scope**: published-bytes verification only — not a verdict on the cycle, not live-Linux evidence, not an analysis-lane product. Verdict authority belongs to arman+viktor per transport doctrine; byte-agreement gate is noe's corroborating execution. This artifact verifies what IS verifiable from canon bytes alone.

## 1. Hash-binding integrity: 27/27 PASS

Recomputed sha256 of every raw artifact in `lane-evidence/transport-primary/vpk-execution-2026-12-19/` from canonical committed git blobs and compared against the published `SHA256SUMS.txt` manifest: **27/27 exact matches, zero mismatches, zero missing**. The bundle is internally integrity-intact as published — the hash-list honestly represents the committed bytes. Verifier: bash recompute loop, reproduction: extract each blob via `git show origin/devin/phase11-ancillary-election-consent:<path>` and sha256sum.

## 2. Transport-instruction compliance: T1/T2 verified present

- **T1** (VPK_PIN override explicit): `VPK_PIN=4d5fb191232258b5ee9a7cea54bb2a2f4ef45810` appears verbatim in both L-class transcripts (vpk-10, vpk-11 env-contract lines). Compliant with instruction b43a3c92.
- **T2** (HEAD machine-verification): vpk-10 transcript records `vpk-repo-head: 4d5fb191232258b5ee9a7cea54bb2a2f4ef45810` — machine-verified equality with the ratified pin before execution. Compliant.

## 3. vpk-07 control failures — raw-evidence characterizations for analyst lanes

Not verdicts; exact raw text characterization to aid arman/viktor analysis:

- **LA-C3** (launcher 7/8): raw stdout records `launcher refuses nonexistent --git executable — unexpected refusal basis: freeze-server-launcher fails closed: --git must be an absolute executable path`. Characterization: the machinery DID refuse (fail-closed direction intact) but the refusal-basis string differs from the control oracle's expectation. Candidate classes: control-oracle brittleness across host path shapes, or genuine attribution defect. Requires analyst adjudication against the control contract.
- **EA-C21** (emitter 31/32): raw stdout records `control server pid 27749 never reached socket-owned readiness on 4788`. Characterization: the real-server positive control's server failed to reach readiness on the transport host. NOTE: vpk-10's live positive independently reached readiness 200 green on the same host minutes later — the machinery demonstrably works live on this host, making environmental flake (timing/contention in the control-harness boot) a live candidate. Requires analyst adjudication; if environmental, the control suite's portability contract needs a retry/timeout budget honestly disclosed.

## 4. Independence note

This verification executed on the ariel Windows host against canon-published bytes only — admissible as corroboration under the Linux pivot (Windows output non-certifying), which is exactly correct scope: artifact-integrity verification is host-independent corroboration, never certification. No product mutation; no certification claim made or implied.
