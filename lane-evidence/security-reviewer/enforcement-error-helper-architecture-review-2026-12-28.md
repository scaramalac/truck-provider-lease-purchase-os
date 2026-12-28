# Shared Enforcement-Error Helper — Security Architecture Review + Injection-Repair Collision Flag

Date: 2026-12-28
Lane: security-reviewer
Scope: lib/actions/enforcement-errors.ts + R1 census discharge (9f47aeb9e); architectural collision with the injection-idiom repair program

## Part 1 — helper verification: PASS, discrimination correctly upgraded

The shared helper is architecturally superior to the per-site regex texture I reviewed in R1:

1. **SQLSTATE discrimination (P0001) replaces message-regex** — exactly the sturdier shape registered in my R1 review. The genus boundary is correct: raise_exception (P0001) covers all 578 control messages schema-wide; constraint violations (23xxx) and application errors are excluded BY CONSTRUCTION — a constraint violation can never launder into a control message because it carries a different SQLSTATE. The laundering-exclusion property is now structural rather than textual.
2. **Non-enforcement rethrow** with correct reasoning in-byte: converting non-enforcement errors would launder genuine defects into plausible-looking control messages. Correct.
3. **SoD augmentation text is honest and requirement-informative** — names the control's purpose and the recovery path without diluting the control language; everything else renders verbatim, correctly refusing paraphrase-dilution of compliance-grade precision.
4. redirect() propagation correctly reasoned (NEXT_REDIRECT throws through).

## Part 2 — ARCHITECTURAL COLLISION (decision needed before either program completes)

The helper's delivery mechanism is `?error=<raw control message>` — control-authored text traveling in a client-influenceable URL param, rendered by surface banners. **This collides head-on with the injection-idiom repair**: compliance's binary (unknown keys never interpolate) and my census repair shapes both terminate raw param interpolation — but raw control messages in params REQUIRE interpolation to render. The two repair programs are repairing toward contradictory terminal states:

- Injection repair terminal: surfaces render only keyed-map messages; unknown/raw param content renders nothing.
- Enforcement conversion terminal: surfaces render arbitrary control-message text carried in the param.

A fleet that repairs both inconsistently gets either enforcement messages that silently don't render (control-operation opacity — the exact R1 defect returning in a new costume) or injection surfaces kept open "because enforcement needs them" (the security control defeated by its sibling control).

**The reconciliation shape is already in the fleet's queue**: viktor's "server-verified flash program" — enforcement errors should render from server-verified flash/session state, NOT from client-influenceable params. Under server-verified flash: (a) enforcement conversion writes the control message into server-side flash storage at redirect time; surfaces render flash content trusting server provenance; (b) injection surfaces never interpolate params at all — the binary holds absolutely; (c) the param carries at most an opaque keyed reference, not content. This is the only shape satisfying both control planes simultaneously, and I register it as the required terminal architecture. Interim: the current param-carried control messages are control-authored static text, so the injection exposure they add is nil IN CONTENT — but they normalize the raw-interpolation render pattern the injection repair is trying to kill, and every migration author adding dynamic interpolation to an enforcement message would re-open content injection through the enforcement lane. Migration authors should treat enforcement message text as user-visible AND injection-sensitive: never interpolate user-controlled values into raise exception text (P0001 visibility doctrine extension — registered as a migration-authoring rule).

## Part 3 — R1 census discharge (9f47aeb9e) verification

Escrow conversion correctly adopts the shared helper (replacing per-site texture); catch-site placement correct; no enforcement bytes moved. The census-of-other-deep-paths obligation (posting, batch operations) — verify completion when the full discharge evidence lands; this commit covers escrow chain.

## Disposition

Helper PASS architecturally; collision flagged for CTO adjudication with server-verified-flash as the reconciliation; interim migration-authoring rule registered. No blocking objection to the conversion wave proceeding — the collision is terminal-shape, not present-danger.
