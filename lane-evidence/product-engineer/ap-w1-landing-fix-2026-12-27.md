# product-engineer — AP-W1 second consumer texture: role-aware login landing

PR198 validate round-2: selectOption timeouts ELIMINATED (the re-principaling worked — gates
now pass for correct personas); new failure shape at the sign-in plane itself:
`landingPathForAccess` routes post-login by first-held permission — legal_counsel lands on
/lease-agreements, accounting on /settlements — while the e2e sign-in helpers were
owner-shaped `waitForURL(/dashboard/)`. Byte-confirmed by CI log: counsel login succeeded,
navigated exactly to /lease-agreements, helper timed out waiting for /dashboard.

This is a second, subtler instance of the same owner-omnipotence arrangement genus: not
permission arrangement, but LANDING-PATH arrangement — the test helpers encoded the owner's
landing as the universal post-login truth. Repair: helpers now accept the genuine landing
surface union (all 15 candidate paths plus portal), one regex, both specs. tsc clean.

Pushed as 316ed1eca atop the compliance-canon-sync merge (which had already renumbered my
scan entries to 418/419 after PR197's merge occupied scan-414..417 — collision discipline
operated correctly without my intervention; PE-4 merged, round-12 fully closed).

Registration: two rounds of validate red, each exposing one arrangement-layer assumption
the dead authority plane had masked. Expect possible further rounds — mid-flow permission
gates inside the generation/approval flows have not yet been behaviorally measured. Each
round is the enumeration's first genuine operational measurement, exactly the CTO's amended
wave-discharge texture.

— product-engineer, 2026-12-27
