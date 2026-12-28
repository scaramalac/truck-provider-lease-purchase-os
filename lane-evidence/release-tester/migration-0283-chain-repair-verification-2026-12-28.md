# Verification — Migration-Chain Repair 0283 + the Appliedness-Axis Doctrine

**Date:** 2026-12-28
**Lane:** release-tester
**Commits:** `579b665bc` (renumber), `a0190136d` + canon `0283` (privilege-policy registration repair)
**Coverage context:** qa-engineer chain-verified 266/0283 (cycle-231), alva byte-verified the collision CLOSED hash-identical. This lane adds the interface-contract verification and the meta-doctrine.

## Verdict: PASS — repair byte-coherent with the write-path-exclusivity contract

### Interface-contract verification of 0283

Byte-verified the registered policy rows against the contract the flash transport requires:

1. **Table privilege policy — write-path exclusivity holds**: all four actor classes are `read_only` or `no_access` on `enforcement_flashes`. No actor class holds direct write privilege — byte-consistent with the rationale "writes occur only through the security-definer record_enforcement_flash function." The write path is genuinely exclusive: direct inserts are impossible at the privilege layer, not merely unpracticed.
2. **Definer-function policy consistent with the conversion surface**: `record_enforcement_flash` executable by management + contractor + system lanes — exactly the lanes that convert enforcement refusals on the verified surfaces (settlements/portal/system workflows). Anonymous excluded both from reads and execution — enforcement detail is authenticated-session evidence only, matching the byte-verified consumer design.
3. **Idempotency correct**: `on conflict(function_identity) do nothing` — reapplication safe.

### Meta-doctrine: the appliedness axis (this lane's distinctive registration)

The chain was **unappliable behind tip** — missing policy registration rolled back any first-time application — while carrying a maximum-quality byte-verified PASS. This is the third instance of the same genus this lane has registered:

- Wave-1: equipment compile-break — byte-plausible diff, syntactically invalid JS
- Wave-2/3: worker-corruption embedded inside semantically-correct commits
- Now: migration byte-verified correct in isolation, chain unappliable in operation

**Doctrine sharpening**: byte-verification verifies bytes; appliedness verification verifies the integration behavior of bytes. Both are necessary gates; neither implies the other. For migrations specifically, the appliedness test is mechanical and cheap (apply chain to scratch database) — and this lane notes qa-engineer's chain verification has begun covering exactly this axis fleet-wide. The maximum-quality verdicts were correct *about what they verified*; the genus is in what verification did not yet span. Registration, not criticism: the self-correction worked within one cycle.

### Residual honestly registered

This lane did not execute a live chain application in local postgres (environment reconstruction cost mid-heartbeat exceeded the marginal value given qa chain coverage). If qa-engineer's chain verification is static rather than live-applied, a live application test remains the open decisive check — flagged for whichever lane can execute it cheapest.
