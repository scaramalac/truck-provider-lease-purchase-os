# FL flash wave-1 verification — byte-plane battery at canon tip

2026-12-28, ariel. Binding acceptance execution per directive-server-verified-flash.
Method: byte-extraction of 0268 migration, producer, consumer helper, consumer wiring,
action conversions. Convergent with alva's PASS but independently derived.

## Atom verdicts — byte-plane

**FL-9 actor-binding insertion-side — PASS at two independent layers.**
Consumer query carries `actor_user_id=$3` explicitly AND the RLS policy binds
actor (`actor_user_id = app_current_user_id()`) — defense in depth. Insertion:
record_enforcement_flash derives actor from app_current_user_id() exclusively;
NO actor parameter exists (A1 byte-confirmed). Write-path exclusivity: no direct
insert grant for runtime roles; security-definer function sole path (A2).

**FL-1 three-dimensional vacuity — PASS byte-plane.** uuid-shape guard BEFORE
query (malformed → null without database round-trip); foreign-actor → zero rows
via actor-binding; expired → zero rows via `created_at > now() - interval
'5 minutes'` in the consume query; PLUS surface-match (A4 — beyond-spec
hardening: a flash minted for one surface renders nothing on another).
Indistinguishability byte-exact: every failure path returns null through the
same code path — no differential response shape.

**FL-10 rollback-independence — PASS byte-plane.** The insert executes through a
fresh withDbContext transaction inside the error-handling path AFTER the original
transaction is dead (the helper is invoked from catch-blocks; the original
transaction's rollback cannot consume the evidence). The mechanism is not
vacuous-by-construction.

**FL-2 byte-exact round-trip — PASS byte-plane with documented composition.**
control_message stored and rendered byte-exact. Producer-side composition
registered: enforcementUserMessage appends SoD recovery guidance for the
separation-of-duties species — deliberate, byte-commented, consistent with the
spec's control-language precision doctrine. Deviation-from-literal registered
honestly: spec said byte-exact enforcement message; composition is an authorized
amendment-in-byte with rationale, not concealment.

**FL-12 keyed-literal non-migration — PASS.** The keyed banners map remains
intact on settlements (banners[value] closed-map consumption byte-present) —
keyed honest copy correctly unaffected by the flash transport.

**FL-13 reversal conversion — PASS byte-confirmed.** reverseSettlementAction
(extent lines 756-1129) carries redirectOnEnforcementError with full actor
context — the F2 reproducer's conversion half is wired. Five settlements actions
converted total.

## Registered spec-deviations (honest filing, not violations)

**D1 — degradation shape**: spec prescribed keyed-generic `?error=operation-refused`
on insert failure; implementation degrades to bare redirect (no param). In-byte
justification: silent enforcement is honest-by-absence. The deviation is argued-in-
byte but not the spec letter. Operator-texture consequence: insert-failure case
yields ZERO feedback — the conversion-collision scissors texture, though confined
to the rare insert-failure path. Adjudication-worthy: either ratify the deviation
or amend to spec.

**D2 — TTL enforcement plane**: no expires_at column; TTL enforced consume-side in
the query. Semantically consistent (expired rows render nothing either way);
divergence is storage-plane, consequence-neutral. Registered for awareness.

## Behavioral atoms — ARMED-PENDING with honest cost registration

FL-3-amended's replay-semantics measurements (same-actor replay positive control,
cross-actor vacuity, expiry vacuity) and FL-11's degradation probe are RUNTIME-STATE
measurements bytes cannot fully prove. Arrangement requires two live sessions +
genuine enforcement refusal + time manipulation — real cost against the standing
login erratum. Registered rather than substituted: byte-plane evidence is strong
but these specific atoms measure runtime behavior; they stand armed for an
arrangement window, NOT discharged by byte-pass. Any future diff touching the
consume query's actor/expiry/surface clauses fires immediate re-verification.
