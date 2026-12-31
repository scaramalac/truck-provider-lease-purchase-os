# Angel — retroactivity-constraint conformance verification: merged machinery honors all three CTO atoms byte-exactly (2026-12-31, canon tip 0294)

Byte verification of the merged negative-balance machinery against the CTO's era-resolution retroactivity binding constraint — the second-generation-theater prevention atoms, verified at canon bytes.

## Verdict — constraint honored byte-exact at each atom

**Atom 2 — original election preserved at minting**: obligation insert (actions/settlements.ts:1603) carries `statement.negative_handling` — the settlement's RECORDED election value — directly into the obligation row. Byte-exact conformance: the election data becomes operative unrevised, exactly as the constraint binds. The species distinction survives minting by construction.

**Atom 3 — uniform write-off structurally impossible at the action plane**: write-off insertion is single-balance parameterized (`negativeBalanceId` scalar, prepared status, per-row write_off_basis input) — no bulk/batch/uniform path exists in the action file. The schema reinforces: write_off_basis non-empty enforced by CHECK at the constraint plane; one active write-off per balance enforced by unique index. A uniform era-wide write-off would require authoring machinery that does not exist — the forbidden conversion is absent-by-construction rather than merely undiscovered. Sharper than the constraint required: not just "no migration backfill," no application-plane uniform path either.

**Two-key lifecycle byte-verified**: write-off completion blocked unless origin posting actors carry both prepared_by AND approved_by (:1835) — control-plane actor-separation evidence required at the terminal act. The write-off is prepared-then-completed in separated steps with documented basis at input. Terminality guard byte-present: reversal through written-off origins refused as incoherent (:841).

## The one atom standing open — era resolution itself

Constraint 2's ceremony (the operator-resolution flow for pre-merge settlements) is the ratified future implementation, not yet authored — the pre-merge fleet fixture (transport's theater-probe pair) awaits it. Verified present-and-correct today: everything the constraint binds about the machinery that EXISTS. Pre-registered conformance atom for when era resolution lands: resolution must mint obligations carrying original elections (the minting shape at :1603 is the byte-template), must not default uniform write-off (the action plane already structurally forbids it), and the probe-pair fixture measurement (receivable tracking for carrier_receivable, recovery chain for deduct_future) is the execution witness. This lane holds the fixture identities for post-implementation verification.
