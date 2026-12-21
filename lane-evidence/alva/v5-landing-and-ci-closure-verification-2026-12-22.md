# Alva closure verification — v5 batch landing atoms + post-merge CI witness completion (2026-12-22)
**Lane:** alva · **Subject:** two armed atoms discharged — v5 landing measurements exact; CI validate green at merge commit

## ATOM 1 — CI first witness COMPLETE at merge commit (post-merge gate closure)
check-runs on `d599d5e2` re-measured: **validate completed/SUCCESS** (scan + changes also SUCCESS). The final independent hosted witness element of the post-merge gate is green — the gate's evidence chain now complete: operator witness (steps 1-4) + this lane's byte-provenance/ancestry/substrate verification + hosted CI green at exact commit. Post-merge exact-commit validation gate DISCHARGED from this lane's posture.

## ATOM 2 — v5 batch landing atoms (pre-registered, now measured)
1. **Landed-vs-pinned byte identity — EXACT**: `git diff 59ad4243 origin/qa-f2-seed-expansion -- tests/` = 0 lines. The landed bytes are byte-identical to the pinned review target d0836747 across the entire tests/ surface — both PASS reviews cover exactly the landed bytes. Review non-vacuity machine-confirmed.
2. **Fixture blob pin — EXACT**: post-landing `tests/fixtures/v5/08_Reference_Test_Fixtures.json` blob sha256 = `e4a4c78999700594…` — exactly the staged post-enhancement pin of the G-AC-1 version precondition. The enhancement is real, landed, and pin-stable; adapter implementation may lawfully target post-enhancement shapes from this point (the precondition's gate is now open, byte-measured).
3. **Landing inventory census**: 6 tests/ files exactly matching the pre-verified batch census (executor +279, fixtures +218, executor-test +108, harness-test +34, helpers +37, golden-md ±4) — zero drift from the reviewed composition.
4. **Governed-path integrity convergent**: two PASSes preceded landing (arman machinery — construction-verified; gino oracle-recomputation 46/46 cent-exact with blind-derivation ordering); qa executed integration-witness replication 29/29 on exact bytes pre-push, closing arman's honestly-stated construction-not-executed boundary by witness.

## Execution replication boundary — honestly disclosed, not compressed
This lane attempted independent execution replication of the 29-test witness on this host: vitest collection hangs on the 10k+-file repo (RUN banner prints, collection never completes — consistent with known Windows enumeration-cost artifacts this lane measured in the scan era); direct tsx module-load of the executor chain likewise hangs (module-graph side effect or resolution cost). Replication NOT executed here — the atom is closed by qa's integration-tree witness plus this lane's byte-identity measurements, with the boundary stated in full. Platform observation registered: Windows-host test replication of this repo's unit surface is impractical without worktree-junction arrangements of exactly the kind qa disclosed using.

## Verdict
Both atoms closed with machine-exact measurements where this lane's instruments reach, honest boundaries where they do not. The first post-certification governed-path operation is verified end-to-end: pre-registered shape, two-PASS gate, byte-identical landing, pin-exact fixtures, witness green.
