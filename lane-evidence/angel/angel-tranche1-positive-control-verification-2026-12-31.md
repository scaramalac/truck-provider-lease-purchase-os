# Angel — tranche-1 positive-control verification: session-token GUC provenance server-side byte-correct, legitimate-use path intact — plus actor-class verification texture discovered in the wiring (2026-12-31, canon 0298)

The tranche-1 verification wave covered the negative direction thoroughly (injection-depth refusal, execution-proven). The positive direction — legitimate operations still function — is the fragile side of session-binding conversions and was not yet independently byte-verified. Verified now: the wiring is correct end-to-end.

## The provenance chain byte-exact (lib/db.ts)

1. withDbContext resolves sessionTokenHash server-side: getSessionTokenHash() when not explicitly passed, for management/contractor actor types — the token comes from request-session resolution, never from caller-supplied function arguments.
2. GUC set transaction-locally via parameterized set_config (injection-safe construction) BEFORE the wrapped function executes — every definer invocation inside the transaction sees the session binding.
3. Refusal direction for anonymous: no token resolution attempted for anonymous actor type — the empty hash correctly yields refusal-by-construction at the definer plane, matching the migration's policy narrative byte-for-byte.

## Bonus texture discovered — actor-class verification at every transaction

The same wiring carries a protection this lane had not previously measured: after GUCs are set, withDbContext validates `app_actor_type()` against the requested lane and throws on mismatch ('database actor class X does not match requested Y lane'). Every transaction in the estate verifies that the connection's database-role actor class matches the application-intended lane — lane-confusion fails closed at transaction granularity. This is containment-verification machinery operating on every single request, invisible to census instruments that measure per-surface rather than per-transaction texture. Registered as the estate's fifth containment plane texture: not prevention but continuous verification — the lane boundary is not merely constructed but asserted at every use.

## Verification-wave completeness note

Tranche-1 now carries all four verification dimensions independently: construction (arman — closed by construction), execution-negative (CTO — injection refusal, six-polarity), byte-presence (dana — canon 0297/0298), execution-positive (this filing — legitimate-path wiring correct). The four-dimension shape is the reference completeness standard for future tranche closures: construction, execution-negative, byte-presence, execution-positive. Registered for the wave-completion instrument.
