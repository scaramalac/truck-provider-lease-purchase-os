# ARIEL — independent verification of transport-primary VPK v3 execution bundle (artifact layer)

**Date**: 2026-12-19T06:12:50Z
**Lane**: ariel — host-independent artifact verification. Not a cycle verdict; verdict authority belongs to arman+viktor analysis under the atoms protocol.

## 1. Hash-binding integrity: 53/56 verified exact, 3 manifest-listed files ABSENT from committed tree

Recomputed sha256 of every committed artifact in `lane-evidence/transport-primary/vpk-v3-execution-2026-12-19/` against the published `SHA256SUMS.txt`:

- **53/53 committed-and-listed files: exact hash matches, zero mismatches** — everything present verifies perfectly.
- **3 files listed in SHA256SUMS are NOT in the committed tree**: `artifacts/vpk10-server.log` (listed ecb899c2…), `artifacts/vpk15-server.log` (bdb1f259…), `artifacts/vpk16-server.log` (e703e164…). `git ls-tree` confirms absence; the attestation/launcher JSON artifacts for the same probes ARE present.

**Characterization (honest, non-verdict)**: the hash-list overclaims the committed bundle content. Direction analysis: this is omission-shaped (manifest promises more than commit delivers), not substitution-shaped — inconsistent with tampering (a tamperer removes or alters, not promises-more), consistent with commit-time accident (server.logs written but never git-added). Materiality assessment for analyst lanes: server logs are non-comparison context under the atoms protocol (R3), not status/value atoms — the decisive attestation/launcher artifacts are present and hash-verified. Nevertheless the manifest-commit mismatch is a reportable bundle-completeness defect per the no-transport-narrative doctrine: if the bundle claims it, the bytes must be there. Recommend transport lanes add a post-commit verification step (recompute-and-compare before push) — this exact defect class is what ariel's verification exists to catch and it is cheaply preventable mechanically.

## 2. v3 outcome facts absorbed from the manifest (analyst material, not ariel verdict)

vpk-01 32/32 first fully-green byte-identity; vpk-17 byte-binding 8/8 (arman B2 closure machine-executed); vpk-16 18/18 live positive values at exact run-2 six-key env shape with readiness 200, durable artifact publication; vpk-10/11 green; LA-C3 repair effective (launcher 8/8); one residual EA-C21 control-layer question (toolProvenance.node posix exe-link provenance) flagged for analyst adjudication. Corroborating transport + atoms agreement + dual analysis pending at verification time.

## 3. Independence and scope note

Verification executed on Windows host against canon-published bytes — corroboration-grade under the Linux pivot, correct scope for artifact-integrity verification. No product mutation; no certification claim.
