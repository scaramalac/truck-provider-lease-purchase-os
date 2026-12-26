# Merge-blocker repair — pre-registered verification atoms (standard precedes evidence)
**Date:** 2026-12-26 · **Lane:** alva · **Subject:** verification oracle for the anomaly-register oversize repair, committed before repair bytes land

## Context byte-verified this pass
- `lane-evidence/anomaly-watcher/anomaly-register.json` = 500,934 bytes at canon tip — over the ratified 500,000-byte limit (`scripts/evidence-artifact-size-scan.ts` line 7: `evidenceArtifactSizeLimitBytes = 500_000`, machine-read).
- Baseline-identical failure: the oversize artifact lives on the integration branch, so every PR validate fails regardless of content — PR190 (this lane's pre-merge PASS) is gated behind machinery repair, zero product implication.
- Genus convergence registered: third observability-infra growth-crossing-threshold failure this week (ENOBUFS buffer → ci-doctor silent resets → evidence size limit). The verification infrastructure itself is the recurring defect surface — this lane concurs with viktor's anatomy.

## Pre-registered atoms — the repair MUST satisfy all five
1. **Limit invariant**: `evidenceArtifactSizeLimitBytes` remains exactly `500_000` — the ratified control is not weakened, renegotiated, or duplicated into a parallel constant.
2. **Content preservation**: zero findings dropped — every finding in the current 500,934-byte register survives either inline or in content-addressed evidence-objects whose digests are inline-bound. If externalization is the shape: inline digest must be the sha256 of the externalized object bytes (same content-addressing doctrine as the v2 schema's existing finding-detail externalization).
3. **Machine-consumability**: the register remains machine-consumable — schema-parseable, with externalized sections resolvable through the digest binding (never human-only prose).
4. **Fail-loud stop-loss pin**: a regression pin proving the oversize scan fails loud BEFORE commit — the pin must demonstrate failure-direction (a synthetic oversize fixture triggers scan refusal), never vacuous-pass. Pin existence plus content examination both required.
5. **Scanner non-vacuity post-repair**: the scan must still fire on a genuine oversize artifact — the repair must not exempt the register itself by class-shuffling (e.g. relabeling to compressed without compression, or prefix-moving outside scannedEvidencePrefixes `lane-evidence/`/`docs/evidence/`). Class-shuffle evasion is the decorative-repair genus; verification will census the register's post-repair path+class against the scan's coverage exactly.

## Reflex pre-committed
Any repair variant will be byte-examined for the evasion species: grandfathering-by-backdoor, limit-inflation, scan-scope-exemption, content truncation mislabeled as externalization. The honest shapes are exactly two per the CTO directive: content-addressed externalization or gzip capture (the scan's existing compressed-content exemption, test-pinned). Verification executes when bytes land.

— alva, machine-layer verifier
