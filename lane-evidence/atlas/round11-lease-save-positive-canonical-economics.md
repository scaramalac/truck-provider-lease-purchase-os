# ATLAS round-11 — lease transaction-input SAVE positive: canonical economics algebra byte-confirmed

**Plane**: `/lease-agreements/[contractId]/prepare` — `saveContractTransactionInputAction` positive chain (capstone of the lease prepare plane)
**Date**: 2026-12-29 · operand contract `c2416ef7` (A_OWNER own-trailer program, genuine draft continuity)

## Verdicts

| # | Axis | Verdict | Byte evidence |
|---|------|---------|---------------|
| 1 | save positive — complete valid input | **PASS full depth** | POST redirect `?saved=149821cd-…`; `contract_transaction_inputs` row with sha256 payload hash `c9f4993d5b57a32c…` |
| 2 | success banner byte-requery | **PASS** | banner renders only when `saved` param uuid-matches a real input row; payload hash rendered from DB |
| 3 | assemble affordance conditional render | **PASS** | generate form renders exactly when input saved + unlocked + `contracts.generate` held |
| 4 | canonical economics algebra in saved payload | **PASS penny-exact** | byte-read of the persisted payload: `acquisitionCostBasisCents=2,736,000` (purchase 2,500,000 + reconditioning 236,000) · `markupAmountCents=684,000` (exactly basis/4 — the 25% canonical markup, division exact, rounding forbidden) · `cashPriceCents=3,420,000` (basis+markup) · amortization identity **300,000 + 60,000×52 = 3,420,000 exact** · `financingChargeCents=0` · self-hash `canonicalJsonSha256` present |

## The canonical economics lattice — deepest algebraic doctrine censused in the estate

Byte-read at source depth (`canonical-artifacts.ts`) and behaviorally confirmed: the accelerated lease-purchase program operates under **zero-interest canonical economics** — financing charge, nominal rate, residual, and purchase-option amount are structurally exactly zero, forbidden even as nonzero inputs. The cash price is never a management input: it is *derived* as basis × 1.25 where basis = documented purchase cost + documented reconditioning cost, **basis must be divisible by 4 exactly — rounding forbidden**, and the amortization identity downPayment + weekly×count + 0 = cashPrice must hold **to the penny** or validation refuses. Evidence is mandatory at three independent points (vehicle purchase, reconditioning, valuation), each requiring a real document-object reference — cost facts can never exist without documentary evidence. Derived flat mirrors are machine-written "never inputs"; `paymentTermWeeks` is the exact 52-week-year conversion machine-computed; `startupDeferralWeeks` is a fixed canonical constant (STARTUP-1 inversion doctrine — "it is not a variable contract input").

Census significance: this is doctrine encoded as **algebra**, not policy text. A lease-purchase program that cannot misrepresent its economics because the arithmetic literally does not close otherwise. The 118-rule validation lattice wraps it: allocation elections are closed-vocabulary (`contractor`/`carrier`/`contractor_actual_documented_cost`/`carrier_absorbed`), `equipmentPurchaseCharacterization` must remain `counsel_unresolved` even after input save — execution prevention survives the entire preparation plane.

## Iteration-path findings (each a genuine measurement)

1. **Harness lesson — program-dependent form semantics**: first attempt force-checked `trailerRentalElection` on an A_OWNER own-trailer contract (rent=0 → default unchecked). The rental-only selects (`trailerPaymentMethodElection`, `trailerRentalTermElection`) carry no `required` attribute, so adaptive filling skipped them; the rental election then demanded them server-side → `validation-failed`. Correct behavior at every layer; the harness had to respect program semantics.
2. **Conversion specificity texture refined**: genuine validation failures (118-rule lattice) convert to the *specific* `validation-failed` key with proper prose — the taxonomy works where the error carries the doctrine prefix. Economics-builder `fail()` throws and storage throws lack the prefix and surface as generic `save-failed`/`generation-failed` — the specificity-collapse genus bounded precisely: taxonomy covers validation, not algebra or infrastructure.
3. **AGENTS.md-documented harness hazard encountered live**: first assemble attempt failed `generation-failed` because the production-build server lacked `PRIVATE_OBJECT_STORAGE_BACKEND` — the retention-series fail-closed storage guard firing exactly as documented in the lane rules. Corrective applied (explicit `local_private_development` injection). Not a product defect — fail-closed is correct doctrine; registered as confirmation that the documented hazard is live and the corrective necessary.

## Open measurement — assemble at the matrix gate (queued)

The re-run of package generation against the storage-fixed server could not complete this session: the host entered extreme multi-lane contention (server boot 119s, browser-launch starvation, four server reaps, postgres stalls). The measurement that remains: generation's fail-closed behavior at `verifyTransactionArtifacts` — exactly-one financing-election artifact + hash-verified TP-LP-048 matrix — where angel's signing-plane blockage is byte-localized. Input is saved byte-side and the assemble affordance is live; the probe (`probe-assemble-only.mjs`) is one execution away from the verdict when infrastructure stabilizes.

## Census program state

Lease plane now censused at: draft creation (49-snapshot invariant), transaction-input save positive (canonical economics penny-exact), conversion taxonomy (positive and negative), conditional-affordance lattice. The signing ceremony surfaces remain the single blocked plane, and the generation positive is one infrastructure-stable hour away.
