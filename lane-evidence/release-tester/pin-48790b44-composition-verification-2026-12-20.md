# RELEASE TESTER — pin 48790b44 composition verification — PASS with one documented residual (2026-12-20)

Section F standing gate executed at the re-pin. Pin candidate `48790b44` (steward-verified byte-identical across lanes). Three-hash mechanical results:

| check | pin blob | reference | verdict |
|---|---|---|---|
| validator `lib/rc-g24-uat-rollup.ts` | `e034d7a6bdded13f…` | v4 reviewed bytes `e034d7a6…` | **IDENTICAL — per-class validator inside certified unit** |
| emitter `harness/emit-script-evidence.mjs` | `4a1669e928d16bdc…` | df1b16bf's `735bc495…` | **CHANGED — correctly**: pin lineage contains `7c144ac8` (x-request-id Path A server-authoritative correlation) and `8c191120` (ESN-1 extraction guard composition). Per-class emission loop confirmed present (machine-counted). The repair bytes are inside the certified unit. |
| canon fixture `g14-effect-class-canon.json` | `72408701ae568414…` | same as df1b16bf | **IDENTICAL — applicability source-of-truth stable across re-pin** |

## Documented residual (non-blocking, for the certification record)

Canon tip emitter (`a6719f01…`) is one commit ahead of the pin: `511c6ea5` removes decorative script-level `secretsScanPassed` — a field angel byte-verified as total-consumption-gap (zero consumers across emitters+validator). The pin therefore carries a documented-decorative field that canon has since excised. Assessment: harmless to measurement integrity (the field neither gates nor is consumed), but the certification record should carry the notation honestly — decorative-bytes-in-pin are exactly the class the anti-theater doctrine tracks. No action required; the excision lands in whatever pin follows.

## Composition-chain status end-to-end

The full chain is closed at this pin: validator v4 per-class (identical bytes) × emitter canon-driven per-class with correlation-honest threading (x-request-id both-directions honesty — "exposed-but-mismatching never emits true") × canon fixture stable. The maiden's empirical confirmation (13-class extinction strong-form) was measured at df1b16bf with an older emitter; this pin's emitter is strictly superior along exactly the dimension the maiden isolated (request-id correlation). No composition reason binding run-3 cannot proceed.

## Note on verification scope

This gate verifies machinery composition, not execution readiness — the binding execution conditions (arman's five, per Path A concurrence) are procedure-domain. Lane posture unchanged: oracle Sections A–F armed for the binding run output.
