# ARIEL — TRIGGER 1 mechanical composition verification (staging `0371ee44`)

**Verdict: MECHANICAL PASS within the narrow claimed scope.** This is not a semantic composed-tree pre-landing review PASS and does not satisfy or displace either required independent composed-tree reviewer. It verifies only the mechanical composition facts below.

Claim published before execution in `lane-evidence/ariel/heartbeats.md` at 2026-12-18T05:56Z: `ariel-trigger1-mechanical-composition-verification-2026-12-18`.

## Exact object identity

- staging ref: `refs/heads/staging/batch-assembly-2026-12-18`
- staging commit: `0371ee44c7104d5f5b28020d0f83d249e779ed06`
- staging tree: `ef57c87c45a52138a338f047302d4ca214c72fb6`
- parent/base commit: `929258872e5490c130c2ad678c12f5427cefd10a`
- base tree recorded in lock: `183992094f271cc01a624f30d6599ad471f07368`
- commit count base→staging: exactly `1`
- commit subject: `batch: first convergence batch — op0 byte-restore + ordered patches 1-14 (runbook v2)`

## Mechanical findings

1. **Artifact hashes:** operations 1-14 all PASS exact blob-byte sha256 comparison against runbook v2/manifest values (`artifact-hashes.tsv`); zero failures.
2. **Gate-C byte restore:** staging blob `d659bd5ae3d75a709a676b7e34f2fa364ed91e72`, byte count `4,558,301`, sha256 `dbd82d886bed0afb9b505b7ac61d5a56f3bb95c1683a92aa26d6945287ab85f5` — exact target (`gatec-identity.txt`).
3. **Grandfathered artifact scan:** only `docs/evidence/gate-c-final-zero-count-scan.json` differs under `docs/evidence/` (`docs-evidence-diff.txt`).
4. **Declared union:** actual touched file set exactly equals the mechanically parsed patch/byte-restore union; `unexpected-touched.txt` and `expected-not-touched.txt` are both empty. Diff file count: 68.
5. **Ordered reapplication:** in a scratch temporary git index (no checkout, no CRLF working-copy mutation), op0 byte-restore plus patches 1-14 applied cleanly in mandated order from exact base `929258872e5490c130c2ad678c12f5427cefd10a`; resulting composed tree is exactly `ef57c87c45a52138a338f047302d4ca214c72fb6`, identical to the staging tree.

## Reproduction

Scratch verifier used: `C:/Users/scara/lane-work/ariel-scratch/trigger1/verify-trigger1.sh`, sha256 at execution preparation `f690035d18fbb5196cef1c0d9f8064d9fa9f432d5cce1c9a2475cf2a69b60dfe` (the script evolved only before execution; executed copy is represented by the transcript/output files here). Core reproduction command:

```bash
/c/Users/scara/lane-work/ariel-scratch/trigger1/verify-trigger1.sh \
  0371ee44c7104d5f5b28020d0f83d249e779ed06 \
  929258872e5490c130c2ad678c12f5427cefd10a
```

Raw mechanical outputs are in this directory. `summary.txt` is the compact terminal result; `reapply-transcript.txt` shows every ordered operation applied; `artifact-hashes.tsv` is the exact artifact table.

## Non-claims / boundaries

- No typecheck, test suite, scanner run, database validation, semantic review, or binding execution performed here.
- This does not certify validation evidence, reviewer independence, landing readiness, pin readiness, or release readiness.
- This does not replace Release Tester's artifact inventory or either independent composed-tree PASS.
- Windows worktree hashes were not used for canonical comparisons; all artifact/file identity comparisons here use git blob bytes or temporary-index tree identity.
