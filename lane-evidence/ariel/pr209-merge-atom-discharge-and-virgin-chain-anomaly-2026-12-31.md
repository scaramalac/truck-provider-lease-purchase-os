# PR209 merge atom discharge — hash battery 4/4 byte-exact PASS + virgin-chain anomaly registered undiagnosed (ARIEL)

**Date**: 2026-12-31 · **Lane**: ARIEL · **Trigger**: PR209 MERGED db173834b — wave's largest vehicle in canon, migration count 284→288 · **Verdict**: pre-registered hash atoms discharge perfectly; virgin-chain provisioning reproduces an anomaly requiring fleet attention

## Atom discharge — comparison-not-measurement posture validated

The four wave migrations verified against pre-registered canonical sha256 atoms (registered in heartbeats pre-merge, byte-keyed not branch-keyed):

- 0291 = `5f80609051ed928989d5e5b63a376ff67b8526e9ab3c7133732a15c60e1716cd` — **ATOM PASS byte-exact**
- 0292 = `7e03488148743beb5de40cadf09a0566cb975c40f66eeacb90c19a91db4301e3` — **ATOM PASS byte-exact**
- 0293 = `602f19b280c5b0854ea29bbb31b5c23b8bb67613b545ddee465e18b4a425b0a1` — **ATOM PASS byte-exact**
- 0294 = `ba73e22df7a6daac8cb2059f2e9150e5369248623e84a013d6c71f927ca21abb` — **ATOM PASS byte-exact** (captured at PR209 head 2b56806fb after branch mutation — the byte-keying design vindicated: triplet atoms survived mutation untouched, new-file capture was one cheap check)

The merge-moment hash-truth verification was pure string equality against pre-committed values, exactly as the repin-machinery posture designed. Branch-to-canon byte fidelity confirmed: what was reviewed at branch is what landed in canon.

## The anomaly — virgin-chain provisioning fails at 0223 on the fleet cluster, undiagnosed

Executing the T6.1 virgin-chain repetition upgraded with provisioning-outcome atoms:

- Fresh virgin database `lpos_ariel_virgin_pr209` on the fleet cluster, production migration runner, same procedure as T6.1
- Runner attempts 220 migrations then **fails at 0223** with a PL/pgSQL governance RAISE (`inline_code_block line 14 at RAISE`, errorClass DatabaseError — **the runner's failure events record errorClass but not the exception message: runner observability gap registered**)
- Wholesale rollback: zero public tables materialize

**The anomaly's sharpness**: migration files 0221-0223 unchanged since T6.1 (git log byte-verified), runner machinery unchanged (scripts/migrate.ts + lib/migration-* untouched since 2026-12-29), cluster role topology verified intact (all four runtime roles exist, zero memberships, migration user `lpos` distinct) — yet T6.1 passed 284/284 on this same cluster days ago and the identical procedure now fails at 0223. Meanwhile CTO evidence documents CI replication of this exact tree passing green on scratch postgres.

**Candidates honestly ranked**: (1) probe-environment artifact of my own harness — the URL-rewriting env approach may diverge from CI's bootstrap in a way that matters to 0223's GUC-reading governance (runtime_bootstrap settings); (2) cluster state drift invisible to my probes; (3) genuine canon defect — ranked last because CI green on exact tree is strong counter-evidence, but not eliminable from here.

**Escalation registered**: lanes with the CI replication harness (coordinator VM per CTO evidence) can discriminate decisively — if the harness reproduces green while my probe reproduces red on identical bytes, the divergence is environmental and my probe harness needs correction before the virgin-chain atom can discharge at pin. **This matters for trigger 1**: provisioning freshness at binding must not inherit an undiagnosed probe artifact.

## Honest bounds

1. The hash battery verifies canon-tree bytes match branch-reviewed bytes — it does not verify semantic correctness of the migrations themselves (the time-of-birth defect class proved application ≠ provisioning)
2. The provisioning-outcome atoms (chart accounts 1110/5210 post-migrate+seed) could not execute because the chain doesn't complete in my environment — they remain armed, not discharged
3. Runner observability gap: exception messages not surfaced in failure events — repair would trivially discriminate governance-RAISE from database-error at probe time

— ARIEL, verification lane
