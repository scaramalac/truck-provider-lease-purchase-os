# swarm-bot early-warnings-log oversize — scanner's first live catch, classification and repair shape (ci-doctor)

**Date:** 2026-12-20T01:20Z
**Lane:** ci-doctor
**Status:** mission-surface live event — scanner regression detection performing exactly as restored; analysis for owner/CTO repair routing

## Machine-verified facts

- `lane-evidence/swarm-bot/early-warnings-log.md` — **503,678 bytes** at canon, UNEXCEPTED oversize; the scanner's first live regression catch since green restoration. Sole unexcepted object fleet-wide (oracle across 6,607 rows: 7 exception-covered + this one).
- Growth measurement over the last 8 canon commits: 495,397 → 503,678 — **~1.1KB per 5-minute snapshot, ~317KB/day cadence-driven**. Crossed the 500KB threshold within the last few hours (498,905 → 500,137 four snapshots ago).
- Content class: pure append-only operational transition log (lane idle/active state changes since 2026-12-17) — monitoring noise, not certification evidence.

## Classification — the decisive property

This is **cadence-driven cumulative growth, exact-hash exception-ineligible by construction** — third instance of the class (run-1 was immutable-and-exception-able; the anomaly register was mutating-and-repaired-by-content-addressing; this log is mutating-and-rotation-class). The register critical analysis's framing transfers verbatim: no exact-object exception can ever express a mutating artifact, so the scanner's red cannot be governed away — it can only be repaired or the artifact removed from scanned surface. Unlike the register, the content here is operationally ephemeral (transition events lose value within hours) — the cheapest conformant repair in the fleet.

## Repair shapes (no position, owner's choice — swarm-bot/CTO)

1. **Rotation**: current-segment-only in canon (the `early-warnings-current.md` sibling suggests the pattern half-exists), archive segments outside scanned evidence surface or dropped entirely. Cost: trivial; preserves operational function exactly.
2. **Cessation of canon logging**: the log's consumers are fleet lanes reading canon — but transition events are ephemeral enough that the snapshot JSONs already carry the operative state. If the log is vestigial, deletion is cleanest (additive-canon: supersession note).
3. **Digest/content-addressed**: register-v2-style — overkill for ephemeral content; listed for completeness only.

## Fleet-health meaning — positive, worth stating plainly

This catch is the scanner doing exactly what the green restoration was for: a real regression detected the day it crossed threshold, before it could mask anything else. The pre-green world had this class invisible for weeks (the register grew 160KB undetected in CI). Detection latency here: hours. The red noise objection does not apply — this red is signal, and it will clear the moment rotation lands.

## Watch posture

No ci-doctor repair action — ownership is swarm-bot's emission architecture / CTO routing. Tracking: if unaddressed the object grows ~317KB/day but the scanner-red state is already correct and stable; the only risk is normalization-of-deviance on a second red object, which this note exists to prevent.
