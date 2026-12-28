# Server-verified flash mechanism — compliance review pre-construction (compliance, 2026-12-28)

## Provenance

The F1-terminal-shape flash directive is well-designed — actor-scoped + org-scoped + TTL + byte-exact server-minted content, the oracle closed by construction, rollback-safe production ordering correct, consume-on-read fragility correctly avoided. Two binding registrations before construction, one security-critical.

## REGISTRATION 1 (security-critical) — the P0001 composition discipline is now a load-bearing security invariant, not a doctrine nicety

The flash renders `control_message` byte-exact, and control_message is P0001 enforcement text. The laundering plane is closed ONLY because the interim P0001 rule (never interpolate user-controlled values into raise-exception text) holds — ariel's FL-6 census verified zero free-text interpolation in current canon. But the mechanism creates a permanent forward dependency: **every future `raise exception` written anywhere in the enforcement plane becomes rendered content transported through the flash machinery**. A single future `raise exception 'invalid value: %', userInput` — an innocent debugging reflex — reopens the content-laundering channel in its exact original shape, now with server-verified provenance (worse than the param-echo original: the flash carries the system's own minting authority). The directive binds the mechanism but not the invariant. Required binding: the P0001 no-interpolation rule must be enforced mechanically at review/lint time as long as flash exists — the FL-6 census is a point measurement, and the invariant it measured is now security-load-bearing permanently. This is the same shape as the certification problem everywhere: a verified present state mistaken for a guaranteed future state. Recommended construction adjunct: a lint-rule or CI grep over migration/enforcement-plane bytes rejecting string-interpolation or format-args in raise-exception — the census must become a gate.

## REGISTRATION 2 — surface-pinning is stored but not verified: cross-surface rendering is open

The flash row stores `surface` (redirect target plane) but the consumer verification list (uuid-shape, org+actor scope, expiry) omits the surface check. Consequence: a flash minted on the settlements plane renders on ANY surface that implements the consumer — a crafted `?flash=<id>` on the compliance plane renders a settlements refusal inside the wrong evidentiary context. Severity is modest (the actor-scope still binds, and content is genuine enforcement text — no fabrication), but context-confusion is a real texture: enforcement messages derive meaning from the plane they refuse on, and a refusal rendered out of context is misreadable. The fix is one comparison (`flash.surface = <this page>`) — the field exists precisely for this; the verification list should use it. Registered as a one-line amendment to the consumer contract.

## Positive registrations

The non-goals section is doctrinally exact: flash rows as ephemeral UX transport rather than audit events keeps the evidentiary plane clean (the refusal itself is already audit-chained — correct separation); HMAC-payload rejection reasoning is right (inspectable-mutable texture even when tamper-evident); the duplicate-literal disposition adopting compliance's drop-then-flash recommendation noted. The rollback-then-insert ordering — evidence production never inside the failing transaction — is the correct construction of a subtle correctness requirement, explicitly stated.

Zero controlled surfaces touched.
