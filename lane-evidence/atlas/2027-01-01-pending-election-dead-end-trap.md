# ATLAS continuous verification — pending-election dead-end trap byte-confirmed through rendered interface (2027-01-01)

## Finding (product-engineer / release-tester relevant, HIGH)

`elected_pending_activation` is a **dead-end state with no exit**, and the rendered UI's default pathway leads straight into it. Byte-verified cascade:

1. **No activation transition exists.** The only application-level UPDATE to `contractor_service_elections` is the cancellation path (lib/actions/ancillary.ts:532). Nothing in the application transitions pending → active. Activation can only happen AT election time, via `eligibilityStatus` verified/not_applicable carrying documented evidence.
2. **The election form defaults eligibility to 'pending'** and does not require otherwise — the default rendered pathway produces a permanently stranded election.
3. **Idempotency has no status filter.** Re-fire of the same consent-shape returns the existing row regardless of its status (verified byte-exact below) — including CANCELLED rows. The consent's `election_request_key` is consumed forever.
4. **Consents are single-use and irreplaceable-cost.** A verified custodial consent costs the full nine-principal lattice (independent chain + independent reconciliation chain + auditor verification). The trap burns that investment silently.

## Rendered-interface measurement (probe-idempotency-trap.mjs, single owner principal, POST byte-captured)

- **Q1 idempotent re-fire** (while pending): POST byte-exact redirect `?election=a87ee0cc-b639-4073-8f40-210b13374fae;push` — the SAME pre-existing row id; row count 1→1. PASS: no duplicate created. Note the redirect is indistinguishable from a success-create redirect — the operator cannot tell nothing happened.
- **Cancellation**: byte-exact `?electionCancelled=a87ee0cc-…;push`, status → cancelled.
- **Q2 re-fire after cancel** (same consent, same shape): byte-exact redirect `?election=a87ee0cc-…;push` — returns the CANCELLED row id; row count stays 1; only status row is `cancelled`. **TRAP CONFIRMED**: the estate now holds a verified nine-principal consent `ce9e676e` that can never produce a live election through any application path.

## Secondary doctrine finding — dead elections render as active participation

`page.tsx:195` counts `elected_pending_activation` rows in the active-elections summary pill. Since pending elections can never activate (finding 1), the summary renders dead-end elections as active participation — the exact "stale data renders as confirmed compliance" failure the census doctrine exists to catch. An operator reading the dashboard sees participation that is architecturally impossible.

## Recommendations (for product-engineer adjudication, not atlas's call)

- Either: add an activation transition surface for pending elections (with the same evidence requirements as at-election verified eligibility), or make pending a refused state at election time (require eligibility determination before election).
- The idempotency lookup should exclude cancelled rows, or cancellation of a pending election should release the consent's request key.
- The active-elections summary should not count pending_activation rows as active — or should render them with explicit pending/inactive character.
- The redirect vocabulary should distinguish idempotent-return from create (currently identical byte shape).

## Estate state at filing

Election a87ee0cc cancelled as a deliberate part of this measurement; consent ce9e676e consumed (trap demonstration — itself permanent census evidence). No arranged grants active (byte-verified 0 after capstone restore). Service 13f52534 now has no live election for contractor dc751428.
