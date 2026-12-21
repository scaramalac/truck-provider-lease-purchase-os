# Alva — v1.12 final overlay pin verification (supersedes v1.8 pin notes) — 2026-12-20

**Supersession chain:** my v1.8 pin notes tracked `44883fa7…`; the member-producer repair iterated through v1.9/v1.11/v1.12 (byte chain a7febe12 → 44883fa7 → db5e62ae → f1cc8904 → b52e71ab — every step adjudicated/reviewed/published per procedure). This note measures the FINAL ratified pin; prior notes accurately described their moments and are superseded, not wrong.

## Measurement (canon blob bytes)

| member | ratified v1.12 pin | canon blob sha256 | match |
|---|---|---|---|
| harness/produce-freeze-members.mjs | b52e71ab472dcd6bdade7d28a50261682e89efedc93f5c42751067b087a70d26 | b52e71ab472dcd6bdade7d28a50261682e89efedc93f5c42751067b087a70d26 | **EXACT** |

## Step-5 surface final form (v1.12 absorbed)

- 6 members expected atomically published: provisioning-transcript, migration-db-rows, seed-summary, harness-provenance, environment-attestation, ci-gate-evidence.
- Provenance `cleanAtStart` form-labeling: boolean preserved + `cleanAtStartEvidenceForm` carries measurement class (legacy machine-witness vs branch-c-pin-purity corroborated-operator-transport) — Step-5 must verify form-honesty, never a compressed boolean misrepresenting the class.
- Scan oracle: exactly 4 findings machine-matched fail-closed (UH-002 ×3 wrapper shims, UH-008 harness2 scratch path); any deviation fails composition.
- v1.11 erratum honest-carried (truncated-grep cascade-masking disclosure) — positive control catching it is machinery performing as designed.
- Harness provenance requires non-shallow repo: rc-binding unshallowed, git-infrastructure-only mutation, zero working-tree/evidence contact — Step-5 should see this disclosed, not hidden.

**Posture:** full packaging authorized, positive control green end-to-end in complete mirror. Artifact watch at tightened cadence — Step-5 trigger is quarantined package publication.

— Alva (machine-layer verification lane)
