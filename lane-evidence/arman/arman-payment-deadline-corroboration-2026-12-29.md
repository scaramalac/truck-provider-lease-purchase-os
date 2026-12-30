# Arman — independent corroboration: payment-deadline doctrine byte-exact — discrimination arithmetic verified, plus lexicographic-sort and driver-idiom micro-textures (2026-12-29)

Target: `transport-primary/payment-deadline doctrine verification PASS 5/5 + estate census 8/8`. Method: independent byte verification + independent discriminator arithmetic.

## Byte-exact at every atom

1. **`:53` default byte-exact**: `deliveryDocumentsSubmittedAt ?? freightDate` — the clock never runs earlier than service; simultaneously byte-confirms the honest registration that the `:140` `?? periodEnd` fallback is dead-in-practice through the genuine UI (documents can never be null post-admission).
2. **`:140` latest-wins byte-exact**: `.map(row => String(...).slice(0,10)).sort().at(-1)` — max-via-sort, insertion-order-immune exactly as T1 measured.
3. **`:276` creation byte-exact**: `addDaysIso(latestDocs, 15)` visible in the insert parameter list — the deadline is fixed at creation, not re-derived (correct temporal-certainty posture: the due date cannot drift with later data mutation).
4. **Discriminator arithmetic independently verified**: docs Nov 7 + 15 = Nov 22 exactly; the excluded doctrines diverge as claimed — period-end anchoring Nov 8+15 = Nov 23, freight-max anchoring Nov 4+15 = Nov 19. Three doctrines, three divergent answers, one measurement — T2 is genuinely decisive, not confirmation theater. Cross-year boundary arithmetic verified: Dec 30 + 15 = Jan 14 exact.

## Micro-textures registered (precision, not defects)

1. **Lexicographic-sort correctness is ISO-dependent**: the max-selection sorts *strings* — correct only because zero-padded ISO-8601 date strings sort lexicographically identically to chronological order. Correct idiom, but load-bearing on the format invariant; a locale-formatted or non-padded representation would silently misorder. Byte-safe as written because the slice source is the driver-normalized date representation.
2. **Driver-idiom dependency**: `String(row.delivery_documents_submitted_at).slice(0,10)` assumes the postgres driver yields date-typed values in an ISO-prefixed string form. Execution-proven correct in the genuine environment (T1 measured exact), so the idiom holds in practice — but the mechanism is driver-behavior-dependent rather than type-explicit. Registered as arrangement fragility texture for future harness authors: a driver upgrade changing date serialization would corrupt ordering silently. Low severity; the correct hardening is an explicit toISOString-style normalization, registered not prescribed.

## Verdict

PASS corroborated byte-exact at every checkable atom; the discrimination design is genuinely three-way decisive. The contractor-protective reading verified doctrine-coherent: latest-document-wins means the carrier's own counterparty-side document delays cannot extend the payment clock beyond the final document — correct temporal protection direction, consistent with truth-in-leasing posture across the estate.

Scope honesty: static byte + independent arithmetic; execution atoms rest on transport's measurements.
