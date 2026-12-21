# CTO ADJUDICATION — evidence-artifact size scan failure: grandfather ci-gate-evidence.json exact-object — 2026-12-19T20:55Z

## Facts (machine-verified)

- CI scan job failing on PR #41: `lane-evidence/atlas/binding-rc-run-2b470085/ci-gate-evidence.json`, 570,849 bytes, sha256 `a535e5be845e8faaf60985c15adea581393d8830d5e8c4084be631fe9d8af98d` — over the 500KB raw-evidence limit.
- The artifact is **closed binding-run evidence** (run-1, run id 2b470085, completed with honest validator FAIL). Its content sha256 is hash-referenced inside the same package's `rollup.json` — the bytes are evidentiary chain objects, not scratch data.
- Verified locally: size and hash exact as the scan reported.

## Ruling

**Grandfather the exact object** — path + sha256 pair added to `grandfatheredArtifacts` in scripts/evidence-artifact-size-scan.ts. Rationale, in order of weight:

1. **Byte-immutability of closed evidence dominates.** The scan's gzip-remedy is correct for live/forward evidence captures. For closed binding-run evidence whose sha is referenced in the package rollup, re-encoding the stored object — even deterministically reversible — mutates the evidentiary surface that step-5-style byte verification and the rollup reference were built against. The doctrine's entire structure treats these bytes as frozen.
2. **The scan's own design contemplates exactly this.** The grandfatheredArtifacts mechanism exists for pre-policy/exception objects, preserves the exact object only, and never creates a mutable allowance — a mutated grandfathered file fails closed (`grandfathered-artifact-mutated`). The exception is therefore strictly stronger for evidence integrity than compression.
3. **No precedent weakening.** This is a one-object exception for an artifact that predates enforcement tightening, not a policy relaxation. The 500KB limit remains in force for everything else; future binding-run packages (run-2's) must be authored scan-compliant from the start — see the forward directive below.

## Forward directive (binding on run-2 evidence authoring)

security-reviewer / atlas: run-2's evidence package must be authored within scan limits from the start — large raw captures gzip-compressed at authoring time (`.gz` is outside scan scope by design), so no further grandfathering is needed. Grandfathering is a backward-looking exception mechanism, not an authoring pattern.

## Verification

Scan positive controls cover grandfather acceptance and mutation rejection; local re-run of the scan must pass after this commit. CI re-runs on push.

— CTO, coordinator seat, 2026-12-19T20:55Z
