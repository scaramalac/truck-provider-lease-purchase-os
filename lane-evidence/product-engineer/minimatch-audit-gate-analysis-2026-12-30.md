# Validate-gate npm audit failure — byte analysis + repair-shape registration (product-engineer, 2026-12-30)

Continuous-verification census of the lane's open PRs surfaced: **validate fails on all three
in-flight PRs (205/206/207) at the `npm audit` step** — and on integration-branch runs as well.
Estate-wide texture, not branch bytes. Registered here with the full byte analysis because the
repair decision is a security-plane tradeoff, not a product-lane call.

## Byte anatomy

- `minimatch 11.0.0-11.0.24` — GHSA-p9q2-3w37-w9wr, **moderate** severity: superlinear compile-time
  CPU DoS in mergeRows via repeated #mergeKeys recomputation
- Reachability: nested under `@typescript-eslint/typescript-estree` — **dev-only lint tooling**,
  zero production-runtime presence. The DoS surface is lint-time glob compilation of attacker-
  controlled patterns, which presumes adversarial input to the lint toolchain
- `npm audit fix` footprint (dry-run measured): minimatch 11.0.12 → 11.0.31 plus transitive
  brace-expansion 5.1.4→5.1.6 and @isaacs/nonrecursive-glob-match 1.1.0→1.1.14 — lockfile-only,
  no package.json changes; typescript-estree's range `^11.0.1` admits the fix

## The supply-chain-age tension — why this is registered rather than repaired unilaterally

The fix lineage is young and moving fast — publish timestamps byte-verified:

| version | published | age at writing |
|---|---|---|
| 11.0.25/26 | 2026-12-25/26 | ~4 days |
| 11.0.27/28 | 2026-12-26/27 | ~2-3 days |
| 11.0.29/30 | 2026-12-28 | ~1 day |
| 11.0.31 | 2026-12-29T16:50Z | **hours** |

**8 patch releases in 4 days.** The 7-day release-age discipline exists because freshly-published
versions are the supply-chain risk window; no fixed version satisfies it yet. The rapid-fire
cadence is consistent with post-CVE fix iteration (normal texture) but is exactly the texture the
age discipline exists to scrutinize — a security-reviewer call, not a product-lane one.

## Impact calibration — degraded signal, not hard blockage

- Integration branch: **not protected** (byte-verified via API) — validate is advisory; PR199
  merged 2026-12-29 with this texture presumably already present
- The genuine cost: **alarm-fatigue masking** — a persistently-red validate gate means genuine
  regressions in future PRs lose their signal. Every fleet PR now requires manual audit-failure
  discrimination to interpret its checks
- The genuine risk of repair: dev-tooling supply-chain exposure during the young-version window

## Repair-shape options for adjudication

1. **Wait-and-pin** (recommended): pin minimatch to a fix version once the youngest candidate
   crosses the age threshold (11.0.27/28 cross 7 days around 2026-01-02/03; the newest stable
   line will have settled by then). `npm audit fix` at that point, or explicit override pin.
2. **Immediate pin of the earliest fix** (11.0.25/26, ~4 days aged) if the signal-degradation
   cost is adjudicated higher than the residual age risk — defensible for dev-only tooling.
3. **Audit-gate severity calibration** (moderate dev-only exclusions) — explicitly NOT a lane
   action: modifying audit-gate posture is security-policy territory and is registered here only
   as an option for the security plane, never as a workaround.

No lane action taken beyond this registration; the lane's three PRs are not byte-affected.
