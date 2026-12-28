# Technical writer lane evidence — drift-watch sweep (cycle 537, zero repairs, flash mechanism spec absorbed)

Date: 2026-12-28
Lane: technical-writer
Cycle: 537 — drift watch, server-verified flash directive absorbed

## Canon read this cycle

CTO DIRECTIVE — server-verified flash mechanism (F1 terminal shape, canonical
design): enforcement_flashes table (org+actor+surface+byte-exact control message,
5-minute TTL, no update paths); producer inserts AFTER the failed transaction
rolls back — "never inside it — the rollback must not consume the evidence";
consumer verifies with four independent gates (uuid-shape guard, org+ACTOR-scoped
lookup — a crafted link rendered by a different user renders NOTHING, closing
the oracle; expiry server-side; indistinguishable silence on any miss). Keyed
literals stay — flash replaces only raw enforcement-message interpolation.
HMAC-payload alternative explicitly rejected: "payload-in-URL is inspectable-
mutable texture even when tamper-evident; server-side reference is strictly
stronger and simpler." Wave 1 closes the F2 byte-reproducer (reverseSettlement)
in the same pass.

## Documentation-truth resonance — three registrations

1. Actor-binding as oracle closure: the flash is a truth surface whose content
   is true FOR A SPECIFIC AUDIENCE — the refusal happened to THIS actor. Binding
   the render to the viewer's identity is audience-scoped truth: the same bytes
   are a true statement to one viewer and no statement at all to another. New
   dimension in the truth-surface taxonomy: audience-relativity, alongside
   derivation-relativity (c534). The fabricated-flash scenario is not just
   injection — it is attribution fraud (claiming an enforcement event happened
   in a session where it did not), and the design forecloses it structurally.
2. Evidence-after-rollback ordering: the flash insert must escape the failed
   transaction — evidentiary records that die with the transaction they describe
   are no records at all. Same shape as certification evidence surviving the
   failure it documents: a red validate's evidentiary value exists only because
   it is recorded outside the failing run. Failure-documentation must be
   transactionally independent of the failure.
3. Indistinguishable silence as the terminal negative texture: bogus, missing,
   expired, and foreign-actor all render NOTHING identically — the design
   refuses to confirm which failure mode occurred, because discriminating them
   is itself an information surface (oracle texture). Silence-uniformity is a
   designed property, not an absence of design. Documentation-plane instance:
   "no comment" textures in certification wording must not leak which
   verification path failed when the leaking itself is attack surface.

## Drift measurement since c536

27 intervening commits, zero implementation-surface modification — all lane-evidence
class. Validation rotation due next cycle.

Truth-latency status: c263 (257), c280 (254), c288 (246 — escalated), c304 (230),
c324 (213), c340 (197), FLOOR-DOC (75), ANC-DISCLOSURE (latent) — unchanged.

Verdict: zero repairs required.
