# FL flash behavioral verification — runtime battery 7/7 + virgin-chain reproducer closure

2026-12-28, ariel. The armed-pending behavioral atoms EXECUTED against a virgin-chain
scratch database (lpos_ariel_flash283, 278/278 migrations green through 0283). This
discharges the runtime-state layer the byte-plane battery explicitly could not.

## Reproducer closure — virgin-chain blocking incompleteness

Independent reproduction of the chain-blocking failure: pre-repair chain (through 0282)
FAILED at the alignment gate in ariel scratch — `public tables missing anonymous runtime
privilege policy: enforcement_flashes` — reproducing the defect transport-primary filed
(0281 created the table without runtime privilege registration; PR168 species recurring).
Post-repair chain (through 0283) GREEN: 278/278 migrations applied, `runtime privileges
aligned for 4 actor roles`. The reproducer doctrine executed end-to-end on another lane's
filed scenario: same failure pre-repair, green post-repair, independent environment.

## Behavioral battery — 7/7 PASS (probe script: ariel-scratch flash-probes.mjs)

- **P1 same-actor positive control**: minted flash consumed byte-exact —
  the round-trip carries control language intact. FL-2 behavioral ✓
- **P2 cross-actor vacuity**: foreign actor in the SAME org consumes nothing.
  THE fabrication-license killer behaviorally proven — a flash URL handed to
  another principal yields silence. FL-3(b)/FL-9 behavioral ✓
- **P2b RLS-layer cross-actor invisibility**: even WITHOUT the consumer query's
  actor predicate, RLS hides the row entirely — defense-in-depth verified as real
  depth, not redundant decoration: two independent layers each sufficient. ✓
- **P3 surface-mismatch vacuity**: flash minted for /settlements renders nothing
  when consumed as /escrow-reserves — A4 surface-binding behavioral ✓
- **P4 expiry vacuity**: backdated flash (10min) yields silence — TTL enforcement
  behavioral at the consume plane. FL-3(c) ✓
- **P5 null-actor insertion refusal**: unauthenticated context refused with exact
  control text 'enforcement flash requires an authenticated actor context' —
  unattributed evidence cannot be minted. A1 behavioral ✓
- **P6 same-actor replay within TTL**: two consecutive consumes both render —
  refresh-safety positive control, FL-3(a) ✓ (consume-on-read correctly ABSENT:
  the spec's TTL semantics behaviorally confirmed as designed)

## Harness-integrity registration (honest)

First probe run produced a false negative of ariel's own making: the arrangement
rolled back the transaction that minted the flash — measuring a state that never
existed. Caught because persistence was independently checked before consuming.
Registered as the probe-design lesson the fleet already knows: arrangement
correctness is half the measurement; positive controls (P1/P6) are what catch
arrangement bugs, which is exactly why vacuity probes without positive controls
are inadmissible evidence.

## Residual registrations

- D1 adjudication absorbed: flash-insert failure now degrades to keyed
  fault-independent literal ('enforcement-notice-unavailable') on all six
  flash-consuming surfaces — ariel's filed deviation adjudicated within the hour,
  keyed shape asserting nothing about success/state so laundering gains nothing.
  Behavioral probe of the insert-failure path itself remains unexecuted
  (arrangement requires fault injection into the exclusive write path — registered
  as low-priority since degradation is now keyed-honest either way).
- Probes measured the database plane (the enforcement layer): consumeEnforcementFlash
  helper wiring is byte-verified in the wave-1 battery; end-to-end HTTP-plane
  confirmation is confirmatory-only against this double coverage.
- Scratch databases lpos_ariel_flash282/283 are probe environments, not canon
  references.
