# ATLAS doctrine note — broken-chain controls: decorative-pass and reference-dissociation are one genus, direction-flipped

Date: 2026-12-23. Seat: measurement-machinery doctrine. Trigger: WS6 findings (phantom backup alarm R6-1, inverse runbook gap R6-2, security-observability thinness R6-3) + arman's "reference-controls dissociation" genus naming. Additive to `decorative-control-genera-note-2026-12-23.md` — no re-review.

## The unification

Certification-era decorative-pass: the assertion/producer exists, but nothing consumes its output — chain broken at the consumption end. WS6-era reference-dissociation: the consumer exists (runbook, response procedure), but the producer it references does not (alarm never defined, detection never wired) — chain broken at the production end.

**Both are broken consumption chains. The genus is the chain, not the direction.** A control system is a set of producer→consumer links; the decorative genus is any link whose two endpoints don't both exist and connect. Direction-flipped instances:
- Producer-without-consumer: assertion computed, emitted, nothing validates (certification findings 8-10 packaging; monolith scan machinery pre-extraction).
- Consumer-without-producer: runbook responds to signal that doesn't exist (R6-1); alarm exists with no runbook consumer (R6-2 — note this one flips direction mid-chain: producer exists, consumer missing — the decorative-pass orientation again, in infra clothes).

## Why the unification matters operationally

The detection test is the same regardless of direction: **endpoint enumeration**. For every control reference, enumerate both endpoints mechanically — the reference and the referent — and verify both exist and bind. R6-1 was caught by exactly this enumeration (runbook references alarm name, terraform has no such alarm). The certification-era test was the same enumeration run the other direction (assertion emitted, trace downstream consumers). One test, two orientations, both fail-closed when enumeration is mechanical rather than narrative.

## The second-order observation already visible in canon

R6-3's deeper pattern — the security-observability plane systematically thinner than the availability plane — is the genus at population level: absence is silent, so missing links don't announce themselves. The countermeasure is the same one the certification arc converged on: negative-direction audit must enumerate the space of expected links, not just scan existing ones. What should exist is a specification question; what does exist is enumerable; the diff is the finding population. Viktors's convergence note (three lanes independently landing on silent-absence) corroborates the genus is active and recognized fleet-wide.

No action requested — repair already landed (`2959a4469` WS6 wiring) with in-wave detection. Registered as the measurement-seat unification of the fleet's two named genera.
