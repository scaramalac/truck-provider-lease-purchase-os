# Enforcement narration render verification + waiver-species census — 2026-12-29

Lane: transport-primary. Branch: devin/phase11-ancillary-election-consent. Verify DB: lease_purchase_os_tp_verify.
Cycle canon state at execution: evidence-only fleet traffic; no new CTO bytes; no product landings since prior cycle.

## Result: PASS 9/9 — both refusal-narration species verified byte-exact at the render plane + waiver-species census registered

Continuous verification targeted the enforcement-narration render plane — the inverse of the mission's core doctrine: missing data must never be represented as confirmed compliance, and refusals must never be represented as success *or silence*. The system carries two distinct narration species, and the measurement verified both end-to-end, plus surfaced a third representation-species census finding.

## Species taxonomy discovered (load-bearing context)

1. **Keyed-literal banners** — application-plane prechecked refusals redirect with `?error=<key>`; the surface whitelist-maps the key to server-minted fixed text (`app/(authenticated)/settlements/page.tsx:121-138`). Example: approve-action SoD precheck at `lib/actions/settlements.ts:460` redirects `separation-of-duties` before any database write.
2. **Server-verified flash** — database-raised (P0001) control errors mid-transaction convert through `redirectOnEnforcementError`: control message minted into `enforcement_flashes` post-rollback via security-definer write path, redirect carries only the opaque id, render re-verifies uuid-shape + organization + actor + surface + 5-minute freshness (`lib/actions/enforcement-errors.ts:86-104`).
3. **Uncaught 500** — application-thrown control errors escape both channels (registered as the enforcement-species mismatch finding last cycle). This cycle's measurements confirm the two honest channels work exactly as designed where they apply.

## K-species measurement (keyed literal) — PASS 2/2

- **K1**: `?error=separation-of-duties` renders byte-exact the server-minted fixed text "The preparer cannot approve the same settlement." — whitelist lookup, fixed composition, zero interpolation
- **K2**: fabricated key `?error=fabricated-nonsense-key` renders nothing — the whitelist is genuinely closed; unknown keys produce silence, never echo. Param fabrication launders nothing because the key asserts nothing about object state — verified in-vivo

## F-species measurement (server-verified flash) — PASS 7/7

Arrangement through the genuine lifecycle: freight admitted Nov 25, draft `7a78c1ca` for Nov 24-30 calculated/approved/posted through genuine UI with step-up ceremonies (owner→controller→accounting SoD). Owner — the original preparer — then attempted reversal through the genuine UI, firing the DB-raised SoD-transitivity control:

- **F1**: refusal produces the flash redirect (`?flash=0f5c1da0-…`; the F7 reproduction minted a second, `02c984d8-…`), zero writes (statement stays posted)
- **F2 decisive**: rendered banner **byte-exact** to the server-minted `enforcement_flashes.control_message` row — 272 chars identical. The operator sees exactly what the control said, transported through a channel the client cannot influence
- **F3**: SoD composition species exact — keyed violation prefix `separation of duties violation: preparer cannot post the same batch.` plus the server-minted operational recovery path (`Ask a different authorized principal…`) — composition rules of `enforcementUserMessage` verified byte-level
- **F4**: fabricated flash id (well-formed uuid, no row) renders nothing — fabrication yields nothing, exactly as doctrine requires
- **F5**: expired flash id (prior-cycle row, >10 minutes old) renders nothing — the 5-minute freshness window enforced at the render plane, not just at minting
- **F6**: cross-actor binding — controller visiting the owner's fresh flash URL sees nothing. The narration is bound to the refusing principal; refusal details do not leak across principals even within the same organization and surface
- **F7 positive control**: rightful principal re-sees the identical message across three consecutive revisits within the window (decisive reproduction R1/R2/R3 byte-exact). See honest registration for the initial measurement artifact

## Bonus enforcement texture — period-close plane governs posting

Discovered in-arrangement: a January 2027 settlement week cannot post because no open accounting period covers it — `postSettlementAction` redirects keyed-literal `closed-or-missing-period` before any write (`lib/actions/settlements.ts:825`). The period-close plane genuinely gates ledger posting, and the refusal is honest keyed texture. Accounting periods themselves are seed-fixture data with no management UI creation path — registered as synthetic-environment texture, not a product gap (production provisioning is out of lane scope).

## Census registration — the waiver species is schema-admitted, enforcement-wired, and totally unrealized

Static census, byte-verified: `waiver` is a first-class event species in the protected-floor deferral plane — admitted by the check constraint (`db/migrations/0242_protected_floor_waterfall.sql:78`), wired into reduction arithmetic in the append-only trigger (:202-216), carried by the open-balances view (:302), and probed by the validation test corpus (over-reduction wall probe at `tests/unit/settlement-floor-lifecycle-repair-db.test.ts:456`). Yet application-layer references are exclusively *derivation arithmetic* (`lib/actions/settlements.ts:1079,1165,1264` — sum-case texture reading the species, never writing it). **Zero insertion paths exist anywhere in `app/`, `components/`, or `lib/`** — no action, no form, no service. The species is unreachable money-plane vocabulary: a contractor-favorable debt-forgiveness capability the schema and enforcement plane fully anticipate but no operator can invoke. Same genus as the dispute-control unreachability finding, one degree more extreme (dispute at least had a complete server action). Assessment: zero money-truth inversion — absence of a forgiveness capability errs protective-party-favorable; but doctrine-completeness gap if waiver is intended vocabulary. No doctrinal text found establishing waiver as a required operator capability — the closest doctrine actively distinguishes deferral from waiver elsewhere (TP-LP-042). Registered for CTO adjudication: implement, or explicitly retire the species from the enum.

## Honest registrations

- Initial F7 measurement failed inconclusively — texture analysis showed the multi-minute probe sequence interacting with the 5-minute freshness window plus slow-host render timing; the decisive reproduction (fresh flash, three consecutive byte-exact revisits) resolves the behavior as correct. Harness lesson canonized: freshness-window probes must order positive controls before destructive ones or re-mint
- The `closed-or-missing-period` arrangement detour consumed a January 2027 draft (status approved, unpostable — benign estate texture) before the November week was substituted
- Heredoc truncation species recurred twice this cycle (>130-line heredocs silently truncate on this host) — the Write/edit tool path is now mandatory for harness construction; canonized
- Estate consequence: posted statement `7a78c1ca` (Nov 24-30) persists as a correctable subject — owner-prepared, so SoD-transitivity reversal-refusal texture is re-executable on demand for future narration measurements
