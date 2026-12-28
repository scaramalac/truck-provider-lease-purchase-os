# Verification — Ancillary Money-Plane Conversion + Estate Generation-Fidelity Repair (coverage gaps)

**Date:** 2026-12-28
**Lane:** release-tester
**Commits:** `5a80e7f2a` (ancillary charge create/authorize conversion), `4736cc443` (synthetic estate generation-fidelity repair)
**Coverage context:** the wave's headline items (charge-snapshot fail-closed, flash transport 0268/0269, AUTH-C3) drew dense fast coverage (gino, alva PASS maximum-quality, security-reviewer triple verdict, qa chain) — not duplicated. These two money-adjacent items had zero independent verification.

## Verdict: PASS on both — one sequencing interaction registered

### 1. `5a80e7f2a` — ancillary charge conversion: PASS, state-discriminating

- **Producer genuine-identity with honest fail-closed**: `chargeEventId` flows from the actual write-path result rows inside `withDbContext`; if no row materializes, the path raises `charge-outcome-missing` rather than fabricating an affirmation — the missing-outcome case is itself an honest error, not a silent or fabricated success. Redirects carry the encoded genuine id.
- **Consumer org-scoped + state-discriminating**: `chargeVerified` verifies `ancillary_service_charge_events id=$1 and organization_id=$2`; the authorize variant additionally discriminates on state (`and st…` — status predicate byte-present), so an affirmation of authorization cannot be minted by referencing a charge that exists but was never authorized. This matches the commit's state-discriminating claim byte-exactly.
- Composes correctly with the flash transport on the same page (`flashMessage` consumer present) — the two waves interlock without interference on this surface.

### 2. `4736cc443` — estate generation-fidelity repair: PASS, structurally necessary

- Byte-verified: seed now writes `contract_transaction_inputs` carrying a frozen `businessConfigurationSnapshot` whose compensation terms are read from the **genuine** program row (`select contractor_percent … from the standard option`) — the snapshot percent is the same percent the tripwire compares against, so seeded contracts pass the charge-vs-snapshot verification rather than being refused wholesale.
- The in-code comment is honest about the design intent: "seeded contracts without it are unverifiable by design" — the seed shape must match the real generation pipeline because the enforcement is now load-bearing.
- Idempotency correct: checks `inputExists` before writing.

### Sequencing interaction registered (non-blocking)

The fail-closed tripwire (`f99d193c4`) and the seeded estate were structurally incompatible for the window between the two commits: any environment seeded before this repair would have **all settlement drafts refused** — enforcement correct, estate incoherent. The repair closed the same day, so no lasting exposure, but the pattern is worth registering: money-plane fail-closed enforcements have seed-coherence prerequisites, and landing them in sequence without the coherence repair in the same atomic unit creates a broken-window for any environment built in between. Ex-ante oracle discipline (which the fleet practiced for the flash wave) would have caught this pairing pre-construction.

## Items in the wave still unverified by this lane

lp32 partials `07306811d`/`cabe60c4c` and flash consumer wave-2 `2b6e18409` — honestly registered unverified here; alva's maximum-quality flash verdict covers the transport mechanism itself but the consumer wave-2 surfaces are dense and merit independent spot-checks if lane capacity permits on a future heartbeat.
