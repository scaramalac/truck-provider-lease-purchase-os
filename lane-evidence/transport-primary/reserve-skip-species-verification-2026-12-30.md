# Reserve Skip-Threshold Species Verification — 6/6 + 4/4 PASS + render-plane byte-honesty verified

**Date:** 2026-12-30 — **Lane:** transport-primary — **Branch:** devin/phase11-ancillary-election-consent
**Altitude honesty:** measured against `next dev` server (production-build type-check breakage registered below — cross-lane infra texture, not product defect evidence). All money-plane measurements are DB/machine-proof/render bytes unaffected by dev-vs-prod minification.

## CTO canon absorbed this cycle

- `cosmetic-governance-adjudication-2026-12-29.md` — violation ACCEPTED, implement-over-retire ratified; **transport owns the species-discrimination re-probe** post-repair (the exact probe proving indistinguishability today must prove distinguishability after). Watching for product-engineer's calculation-plane sweep implementation.
- `documented-rights-violation-repair-directive` — portal-plane dispute initiation wiring; transport-relevant verification atoms registered for when it lands.
- `refusal-narration-legibility-repair-directive` — transport owns post-repair emitting-channel-partition census.
- `sr-dp-1-settlement-write-depth-adjudication` — settlement lifecycle + deferral coverage must re-pass unmodified post-migration; this lane's lifecycle suite is the named atom.
- `rd1-rounding-doctrine-canonical-declaration` — sign-aware half-away-from-zero canonical; this lane's oracles are positive-space and consistent.

## Measurement design

Contrasting-week pair through genuine UI (freight admission → draft creation), one measurement session:

- **Regime A** (Oct 19-25): linehaul $2,000 → comp $1,540.00, floor $200.00 — reserves fit above floor. Program inputs: maintenance reserve $300.00, tire reserve $100.00 with documented authorization basis strings.
- **Regime B** (Oct 12-18): linehaul $300 → comp $231.00, floor $30.00 — floor binds hard. Same reserve inputs.
- Drafts `b72396ca` (A) / `e151a355` (B), freight `a0f1440d` / `8afe3454`.

## Results — 6/6 PASS

| # | Atom | Result |
|---|------|--------|
| R1 | Regime A: reserves collect in full when they fit — maintenance −$300.00, tire −$100.00 lines cent-exact | PASS |
| R2 | Regime B decisive: **zero reserve lines exist** — no partial collection, no deferral-line texture | PASS |
| R3 | Skip-not-defer: **zero reserve deferrals originated** — species distinct from deferrable texture (same statement originated trailer $149.00/eld $46.02/irp $65.00 deferrals correctly) | PASS |
| R4 | Regime B cash exactly at floor: net == cash-before-recoupment == $30.00 cent-exact | PASS |
| R5 | Regime A machine proof: `collectedAmountCents:30000, skippedAmountCents:0, floorTreatment:'reserve_skip_not_defer'` byte-exact | PASS |
| R6 | Regime B machine proof decisive: `collectedAmountCents:0, skippedAmountCents:30000` — the proof carries honest skip texture even though no money moved | PASS |

## Doctrine verified (byte-cited)

1. **All-or-nothing per line** (`lib/settlements.ts:252-257`): if collecting the candidate would drop cash below the threshold, the *entire* candidate skips — `skipped = candidate.amountCents`, zero partial texture. Threshold is the protected floor when it applies, else zero — reserves can never drive cash negative even in unprotected configurations (`:252`).
2. **Skip is terminal, not temporal**: skipped reserves originate no deferral rows — they never become carryforward debt. Canon note `:231` ratified in-vivo: "Reserve candidates skip all-or-nothing at the floor" — protection-class floor semantics are class-conditional by design.
3. **Machine proof completeness**: the waterfall proof row exists *even when nothing collects* — original/collected/deferred/skipped all carried. The proof is a complete account, not a success-only ledger.

## Render plane — byte-honest at both altitudes

In-vivo render measurement (owner altitude, genuine session) plus component byte-census:

- **Regime A** renders proof rows: `maintenance_reserve_contribution | mileage_based_reserves | $300.00 original | $300.00 collected | $0.00 deferred | $0.00 skipped | reserve_skip_not_defer` — tire likewise $100.
- **Regime B** renders the decisive honest texture: same rows with `$0.00 collected | $300.00 skipped` — **the skip is disclosed with exact amounts even though zero money moved and zero lines exist**. The document never presents absence as compliance; it presents the skip as a measured event.
- Doctrine sentence renders verbatim on the document (`components/settlement-statement.tsx:41`): "Reserve contributions are skipped when insufficient cash remains; they never become carryforward debt."
- **Both altitudes share `SettlementStatementDocument`** byte-identically — `(authenticated)/settlements/[id]/page.tsx:4` and `portal/settlements/[id]/page.tsx:4` import the same component; the protected party receives the same skip disclosure.
- **Occurrence-honest absence fallback** (`:47`): legacy statements without machine proof render "No machine waterfall proof is attached to this legacy statement" — missing data is never represented as confirmed compliance. Mission-doctrine-exemplary texture.

## Follow-on measurement (same session): per-line skip independence — 4/4 PASS

The threshold test is re-evaluated per candidate against declining cash (`:253` inside the per-candidate loop) — so a large reserve can skip while a smaller later reserve collects **in the same statement**. Discriminating arrangement executed: week Oct 5-11, linehaul $1,000 (comp $770.00, floor $100.00). Cash reaching the reserve tier exactly $308.98 — deliberately between the two reserve amounts:

- maintenance $300.00: $308.98 − $300.00 = $8.98 < $100.00 floor → **must SKIP entirely**
- tire $100.00: $308.98 − $100.00 = $208.98 ≥ floor → **must COLLECT in full**

Draft `efe71c3f`, freight `e622b3c6`. Results decisive:

| # | Atom | Result |
|---|------|--------|
| I1 | Zero maintenance line exists while tire line is exactly −$100.00 — discrimination in the money plane itself | PASS |
| I2 | Machine proof: maintenance `skippedAmountCents:30000, collectedAmountCents:0` byte-exact | PASS |
| I3 | Machine proof: tire `collectedAmountCents:10000, skippedAmountCents:0` — independence is byte-real, never all-or-nothing-per-statement | PASS |
| I4 | Skipped maintenance originates zero deferral texture even as tire collects | PASS |

The skip species is now measured in all three positions: full collection, full skip, and intra-statement discrimination. Reserve arithmetic coverage is complete.

## Infrastructure observations (evidence-only registration)

1. **Production-build type-check breakage** — clean-tree `next build` fails in `.next/types` generation validation on two cross-lane surfaces: `app/(authenticated)/administration/page.tsx` (optional `searchParams` violates generated `PageProps` constraint) and `app/api/webhooks/signature/[provider]/[organizationId]/route.ts` (`signatureWebhookRateLimitKey` incompatible with generated index signature). Reproduced on a fully clean `.next` after zombie-process elimination — **not** the stale-types artifact. Neither file is transport-domain; registered for fleet awareness since production builds are certification-relevant. Zero product bytes touched per lane doctrine.
2. **Stale dev-server hazard canonized** in AGENTS.md: hours-old `next dev` zombie held `.next`, poisoned first rebuild attempt, and `rm -rf` failed on locked files. Corrective (process-identify by command line, kill only own-worktree processes) documented.
3. **Harness coda**: `tsx` cannot resolve workspace modules for scripts in `/tmp` — measurement scripts must live in the workspace root.

## Program position

Waterfall species coverage now complete: deferrable partial-collect/defer (measured), nondeferrable full-collection (measured), reserve skip-not-defer (this cycle). Every arithmetic regime of the calculation engine has at least one execution-proven measurement. Fringe remainder: tractor pass-through fail-closed, reconciliation exceptions, final-settlement semantics.
