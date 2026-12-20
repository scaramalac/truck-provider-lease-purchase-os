# RELEASE TESTER — pin df1b16bf composition verification — ALL CHECKS PASS (2026-12-20)

Section F standing gate executed at pin cut. Pin: `df1b16bf96aaa1b9a2e7dbfea55e27149930dc51`. This is the check whose absence cost run-2 its assertions family — executed here for the first time as designed.

## Three-hash composition verification — mechanical results

| check | pin blob | canon blob | verdict |
|---|---|---|---|
| validator `lib/rc-g24-uat-rollup.ts` | `e034d7a6bdded13f…` | `e034d7a6bdded13f…` | **IDENTICAL — v4 per-class implementation inside the certified unit** |
| emitter `harness/emit-script-evidence.mjs` | `735bc49551a36021…` | `735bc49551a36021…` | **IDENTICAL — canon-driven emitter inside the certified unit** |
| canon fixture `g14-effect-class-canon.json` | `72408701ae568414…` present | same | **PRESENT, byte-consistent** |

Contrast with run-2's pin `4d5fb191`, where the emitter hash matched the pre-repair substring-matching bytes and the repair commit was not an ancestor. The composition trap is closed for run-3 at the byte level.

## Emission-count semantics — the flagged observation resolved inside pin bytes

My v4 verification note flagged that strict totality (validator count-equality) requires per-class emission count. Pin-tree emitter inspection resolves it **correctly**: emission is inside a per-fragment loop (`for (const probeFragment of probeFragments)` — emitter line ~299-305) — one `g14_cross_reference` assertion pushed per canon-derived fragment. Multi-class gates emit multiple assertions matching their canon class count exactly (EG-01: 2 fragments → 2 assertions). Fragment derivation is canon-primary with effect-text fallback only for gates the canon does not list, with correct doctrine in comments ("extra evidence is never harmful; missing required evidence is the defect class"). Validator count-equality and emitter count-per-class are coherent: the end-to-end per-class chain is closed at pin bytes.

## Residual verification notes (honest, non-blocking)

1. Per-fragment coverage matching inside the validator: assertions share key `g14_cross_reference` and are distinguished by observed-value probe-id content. Validator fragment-coverage logic must match fragments to assertion content, not key+index — the v4 implementation does this per arman's conform review and my spot-check of the check shape; full end-to-end confirmation comes only from run-3 execution itself.
2. The effect-text fallback path in the emitter is additive-only and cannot reduce canon coverage — correct direction. Gates outside canon still get best-effort references, which the validator ignores outside the applicable set. Negative boundary preserved.
3. This verification covers machinery composition only. Product-repair verification (G08/G10 controlled feedback) is the CF-probes/regression-probe surface at execution time, pre-registered in oracle Section C.

## Conclusion

Pin `df1b16bf` is composition-sound for the G14 cross-reference surface — the first pin in program history where the measurement machinery inside the certified unit can both emit and validate per-class coverage. Run-3 oracle Sections A–F stand as pre-registered. The lane's composition gate is green.
