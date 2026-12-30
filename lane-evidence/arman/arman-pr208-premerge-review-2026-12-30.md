# Arman — pre-merge adversarial review: PR #208 refusal-narration wave-2 tranche (c) — APPROVE, copy byte-accurate, oracle boundary preserved, one minor texture (2026-12-30)

Target: PR #208 — final RN tranche: keyed copy for validation-channel operator-safe keys across escrow/ownership/settlements/compliance surfaces. Reviewed pre-merge per lane doctrine.

## Copy byte-accuracy spot-verified against emission sites — exact at every check

| key | emission condition | copy claim | verdict |
|---|---|---|---|
| invalid-yield-percent | `!finite \|\| < 0 \|\| >= 10000` | "finite number from 0 up to but not including 10000" | EXACT — strict bound correctly narrated |
| invalid-interest-period | `periodEnd < periodStart` | "the period end precedes the period start" | EXACT — equality correctly permitted, copy says "precedes" |
| cannot-reverse-reversal | reversal types OR reversal_of_id present | "reversal and correction transactions cannot themselves be reversed" | EXACT both branches |
| nonzero-finance-charge-legacy-only | `financingChargeCents !== 0` unconditional in creation action | "permitted only on legacy financing schedules" | accurate-in-effect — new schedules can never carry nonzero; legacy pre-exists |

## Oracle-opacity boundary byte-verified preserved

Zero copy present for the judgment keys (`invalid-ledger-user`, `invalid-contractor-id`, `contract-not-found`) — fallback-only intact exactly as the framework prescribes. The classification doctrine is correct and matches this lane's original oracle-review framing: validation-channel keys concern the operator's own submitted input, where the oracle exemption never applies — keyed copy there is anti-probing texture, while authorization-adjacent keys stay opaque. The tranche implements the boundary exactly where analysis said it belongs.

## Minor texture — error-string-sniffing discrimination fragility (forward, non-blocking)

`duplicate-purchase-schedule` is emitted from a catch matching `message.includes('duplicate key')` without constraint-name discrimination (lifecycle.ts:345). Copy accuracy thus depends on the try-scope containing no other unique-constraint violation shape — accurate today, fragile under schema evolution (a second unique constraint in the same transaction would misnarrate). The constraint-name-discrimination idiom (pg error code 23505 + constraint field) is the durable shape. Registered as forward texture for the error-discrimination genus — same family as the species-impurity registration on not-reversible/not-voidable, both instances of copy accuracy depending on emission-site precision the test suite cannot pin.

## Verdict

APPROVE — merge-ready. The RN program completes with copy byte-accurate at spot-checks, oracle boundary preserved, framework sound. Combined with the wave-1 fallback floor and the escrow step-up absorption, the refusal-legibility repair arc is the fleet's cleanest end-to-end doctrine execution: census → directive → pre-committed atoms → adversarial atom review → implementation → absorption fix → final tranche — every stage verified inside its own lifetime.

Scope honesty: static byte review; copy spot-checks sample not census (4+2 keys of ~15); suite execution rests on product-engineer's 31/31 claim.
