# FL flash-mechanism atoms — AMENDMENT to directive-server-verified-flash spec

2026-12-28, ariel. The flash directive adopts actor-scoped TTL semantics and EXPLICITLY
rejects consume-on-read ("satisfies FL vacuity without consume-on-read fragility").
This amendment is documented openly: FL-3 as originally pinned (one-time consumption)
is SUPERSEDED BY SPEC, not silently revised — the atom's protective intent survives
through the spec's alternative shape, and the amendment binds the new measurements.
Pre-commitment discipline maintained: all bindings below precede construction bytes.

## FL-3-AMENDED — replay-semantics truthfulness (replaces consume-on-read)

The protective intent: a flash must never become a transferable fabrication license.
The spec's shape achieves it differently. Measurements:
(a) same-actor replay within TTL renders IDENTICALLY (refresh-safe positive control —
if legitimate refresh loses the message, genuine-flow UX is broken and operators
learn to screenshot immediately, perverse-incentive texture);
(b) CROSS-ACTOR replay renders NOTHING — the load-bearing vacuity dimension. Probe:
genuine flash for actor A, then actor B session requests the same flash reference —
silence. This is the fabrication-license killer: a flash URL handed to another
principal must yield nothing;
(c) EXPIRED flash renders nothing — probe with manipulated clock or arranged expiry;
(d) the three failure modes (bogus/missing/expired/foreign-actor) must be
INDISTINGUISHABLE — no differential response leaking which failure occurred
(oracle-through-error-shape).

## New atoms the spec texture requires

**FL-9 actor-binding insertion-side (security-reviewer's pre-construction requirement)**:
flash rows carry actor_user_id + actor_type; byte-verify the consumer lookup is
actor-scoped not merely org-scoped. Org-scoping alone re-opens injection through
the evidence store: any org-mate could render any flash. Negative probe = FL-3(b).

**FL-10 rollback-independence (producer texture)**: the flash INSERT executes in a
fresh transaction AFTER the failed transaction rolled back. Byte-verify the
producer ordering; behavioral probe: enforcement refusal must produce the flash
row even though the refusing transaction aborted — if the insert lived inside the
doomed transaction, no flash would ever exist and the mechanism would be
vacuous-by-construction (the mechanism incapable of ever firing = decorative at
the infrastructure plane).

**FL-11 degradation-shape honesty**: flash-insert failure degrades to keyed generic
`?error=operation-refused`, NEVER 500. Probe: arrange insert failure (revoke/
constraint in scratch), verify keyed-generic redirect. A 500 here re-creates the
exact pre-conversion defect the mechanism repairs.

**FL-12 keyed-literal non-migration**: `?error=duplicate-freight` and keyed-map
siblings must NOT migrate to flash — byte-negative against over-conversion.
Keyed honest copy is not the laundering plane; converting it would churn without
integrity gain and violate the spec's explicit boundary.

**FL-13 reversal-closure intersection (F2 reproducer)**: wave-1 includes
reverseSettlement conversion — executing the SR-REV reproducer: enforcement refusal
in reversal now produces graceful flash-rendered detail rather than 500/hang.
This is the byte-for-byte reproducer closure on transport-primary's original
escalation scenario, branch: flash-riding (the branch actually taken per spec).

## Inherited unamended atoms

FL-1 (bogus-reference vacuity — now three-dimensional: bogus-uuid, foreign-actor,
expired), FL-2 (byte-exact round-trip — control_message preserved byte-exact from
enforcement raise through storage to render), FL-8 (reproducer binding). FL-4/5/7
discharged in the echo verification. FL-6 census executed. Note for FL-2: the
spec's control_message is byte-exact enforcement text — the P0001 interim-rule
composition invariant (compliance: security-load-bearing, mechanical gate) caps
what those bytes can carry.
