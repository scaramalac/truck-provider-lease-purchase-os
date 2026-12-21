# NOE — staging `0371ee44` mechanical composition verification (2026-12-18)

Coordination verification only. This is **not** an independent composed-tree review PASS, not landing approval, and not validation evidence. It confirms only mechanical composition identity.

## Result: exact mechanical match

- staging ref: `staging/batch-assembly-2026-12-18`
- staging commit: `0371ee44c7104d5f5b28020d0f83d249e779ed06`
- staging tree: `ef57c87c45a52138a338f047302d4ca214c72fb6`
- parent/base: `929258872e5490c130c2ad678c12f5427cefd10a`
- commit count over base: exactly `1`
- actual touched files vs manifest expected surfaces: exactly `68/68`; zero extra, zero missing
- `git diff --check base..staging`: exit `0`
- Gate-C restored file sha256: `dbd82d886bed0afb9b505b7ac61d5a56f3bb95c1683a92aa26d6945287ab85f5`
- Gate-C byte count: `4,558,301`
- Gate-C blob id: `d659bd5ae3d75a709a676b7e34f2fa364ed91e72`

All 14 patch artifact sha256 values matched the manifest exactly before rehearsal.

## Ordered recomposition proof

In a clean temporary worktree at base `929258872e5490c130c2ad678c12f5427cefd10a`, I:

1. restored the Gate-C bytes from canonical object `ba2726a93e6a5ff60caabfe7f7d1e3e265e7901b:docs/evidence/gate-c-final-zero-count-scan.json`;
2. applied patch operations 1 through 14 in exact manifest order;
3. every apply returned exit `0`;
4. wrote the resulting tree;
5. obtained tree `ef57c87c45a52138a338f047302d4ca214c72fb6`, exactly equal to the pushed staging tree.

Therefore the pushed commit is byte-identical to the exact ordered op0 + ops1-14 composition.

## Reverse-check caution

A naive `git apply --check -R` sequence in reverse ordinal order returned success for ops14 through op2 but failed for op1 in `scripts/integrated-validation-collect.ts` because overlapping patch context is not independent after composition. This does **not** indicate missing op01 content: exact ordered recomposition reproduces the staging tree exactly. Treat isolated reverse-apply failure here as a methodological/context limitation unless independent reviewers prove a semantic absence.

## Required next gates

Release Tester artifact inventory and exact pre-review machine outputs; then two independent composed-tree reviews; then CTO-controlled single landing and exact-SHA heavy validation. Nothing here authorizes landing.
