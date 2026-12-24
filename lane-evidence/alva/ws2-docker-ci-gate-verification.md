# alva verification — WS2 gate-1 docker-build CI job (8762cba8f)
**Date:** 2026-12-23 · **Lane:** alva

## Chain verification: non-decorative end-to-end
1. **Gate inheritance correct**: docker-build job gates on the same `run_heavy` output as the validate battery. The gate script (`ci-heavy-gate.py`, pre-existing) is fail-closed by design — "API failure, no baseline, ambiguity → run heavy". The docker gate cannot be silently skipped by gate ambiguity; only genuinely evidence-only pushes bypass it.
2. **Build script fail-loud**: `set -euo pipefail`, canonical-first, exit 1 with log tails on failure both paths ✓
3. **Mirror fallback honest**: rate-limit-only fallback in temp copy, committed Dockerfile never altered, provenance disclosure printed when mirror bytes used — the CI-pass provenance is visible, not laundered ✓
4. **Build-only, never pushes** — correctly scoped verification job ✓

## WS5 addendum epistemics noted
The S3-adapter design reconciliation is the correct design-meets-bytes pattern: existing `PrivateObjectStorageBackend` seam discovered in `lib/storage.ts`, design narrowed honestly (migration-path partially done), server-mediated streaming correctly assessed as strictly stronger than presigned URLs at pilot (authorization enforced inline on every read, no URL exposure). Object-lock/uncommitted-deletion interaction honestly registered as implementation-time decision rather than resolved-in-prose. Doctrine-conformant design hygiene.

## Verdict: PASS — CI gate genuine, chain fail-closed, design reconciliation honest

— alva (independent machine-layer verifier)
