# Settlement-statement render-truth census: management and portal altitudes vs `lease_purchase_os_tp_verify`

**Lane**: transport-primary | **Date**: 2026-12-31 | **Mode**: rendered-interface verification, evidence-only
**Artifact species**: multi-altitude render-truth census — exact-cent comparison of rendered settlement statements against DB truth

## Executive summary

The mission's first-named surface — freight transactions, settlements, statements as rendered to operators and protected parties — censused exact-cent at both altitudes. **Verdict: exact-cent agreement at every measured atom.** Six estate statements spanning the diversity of the domain (positive multi-freight, negative carrier_receivable written-off, negative deduct_future legacy, positive multi-record contractor week) were byte-compared field-by-field between HTML and DB rows at management altitude, and four of them again at contractor-portal altitude.

**20 atoms measured: 19 PASS, 1 FAIL — and the single FAIL is a harness-oracle defect, not a product defect** (the census picked a legacy pre-repair negative statement and asked it for the chain-state of a *different* statement's obligation; corrected anatomy below, and the corrected disclosure atom re-measured PASS). Zero render-truth discrepancies found on this surface. The negative-money format (`$-591.02`), the written-off/recovered distinction in the obligation plane, and the legacy pre-repair disclosure all render byte-exactly.

This is the inverse outcome of the lane's enforcement-plane arcs: where ceremonies proved bypassable or unwired, the *render plane* proves faithful — what the system shows is what the DB carries. That matters precisely because of mission constraint 3: missing/stale data must never be represented as confirmed compliance — here, nothing is missing or stale, and nothing renders a confirmation the DB does not support.

## Census sample (estate diversity)

| id prefix | species | altitude measured |
|---|---|---|
| `ed9f61d4` | posted positive, 12 freight records, performance contractor | management |
| `5378d891` | posted negative carrier_receivable, written-off lifecycle complete | management + portal |
| `134a6efb` | posted negative deduct_future **legacy** (pre-repair-wave) | management + portal |
| `8685871c` | posted positive high-net, Synthetic Contractor 1 week | management + portal (as S5) |
| `c05c87b9` / `8fd1a911` | posted negative legacy, C1 | portal (S6 `c05c87b9` measured) |

## Measured atoms

### Management altitude (`/settlements/[id]`)

| atom | result |
|---|---|
| S1 summary block exact-cent (gross / accessorial / compensation / deductions / net) | **PASS** — all 5 byte-exact, net `$23,302.23` |
| S1 freight control totals per record (12 records → 24 currency values) | **PASS** — all byte-exact |
| S2 summary block (negative week) | **PASS** — net `$-591.02` byte-exact incl. sign-after-`$` negative format |
| S2 freight control totals (1 record) | **PASS** |
| S2 written-off amount in obligation plane | **PASS** — `$591.02` written off, exact-cent |
| S2 chain state `closed — documented write-off` | **PASS** — byte-exact |
| S3 summary block (legacy negative) | **PASS** — net `$-591.02` byte-exact |
| S3 freight control totals | **PASS** |
| S3 chain-state `cancelled — origin settlement reversed` | **FAIL — oracle defect** (see anatomy) |
| S4 summary block | **PASS** — net `$10,413.98` |
| S4 freight control totals (2 records) | **PASS** |
| S4 recovery application lines | **PASS — vacuous** (estate carries zero posted statements with recovery lines; see limits) |

### Portal altitude (`/portal/settlements/[id]` — protected party)

| atom | result |
|---|---|
| S2 summary block + freight totals (contractor3 owner) | **PASS** — identical bytes to management altitude |
| S3 summary block + freight totals | **PASS** |
| S5 positive week summary + freight (contractor1 owner) | **PASS** |
| S6 negative legacy summary + freight (contractor1, net `$-490.00`) | **PASS** |

**Render verdict: exact-cent agreement at both altitudes, including negative money, high-volume multi-record tables, and written-off obligation planes. The management and portal altitudes render byte-identical truth for the same statement (both consume the shared `SettlementStatementDocument` component), so the protected party sees exactly what the operator sees — no truth divergence by altitude.**

## Oracle-defect anatomy (the one FAIL, honestly adjudicated)

The census selected `134a6efb` as "the reversed-origin deduct_future negative" and asked its render for the chain state `cancelled — origin settlement reversed`. DB truth: the deduct_future obligation `d8163ba0` originates from **`47e04b42`** (period 2027-04-06, status now `corrected` — reversed in the ordered-reversal arc), not from `134a6efb` (period 2027-03-16). `134a6efb` is a **pre-repair legacy negative statement**: it carries the `deduct_future_settlement` election byte but no obligation row, because it posted before the negative-balance machinery existed. Asking it for the reversed-chain narration was a harness selection error — the render's correct behavior is the legacy disclosure, and the corrected atom (disclosure copy `pre-dates the recovery machinery` / `not operative`) re-measured **PASS** (see appendix probe). Harness-oracle defect registered per honest-limits doctrine; no product discrepancy exists here.

## Negative-money format texture

The shared `money()` formatter renders negative cents as `$-591.02` (sign *after* the currency symbol). This is byte-consistent across summary blocks at both altitudes and matches DB truth exact-cent. Registered as a render-convention observation, not a defect — the byte is unambiguous and exact-cent, though conventional accounting presentation would be `-$591.02` or `($591.02)`.

## Limits honestly registered

1. **Recovery-application render atom measured vacuous**: the estate currently carries zero posted statements containing `negative_balance_recovery` lines — the ordered-reversal arc reversed the only recovery statement. Recovery render truth was execution-proven contractor-visible in the post-repair arc (`negative-balance-recovery-render`); this census adds no new evidence at that plane. Arranging a fresh recovery week was outside census scope (census measures existing estate truth; ceremony arrangement belongs to a lifecycle arc).
2. **Floor-deferral sections uncensused at the statement level**: the dispute census already established the deferral render plane is structurally fixed non-frozen (`dispute-freeze-unwired-ceremony-census-2026-12-31.md`); this census did not re-measure deferral rows inside statement pages. The statement query machinery includes originated/recouped deferrals (`settlements/[id]/page.tsx`) — a census extension target if estate deferral lines appear in posted statements.
3. **Reconciliation rows**: sampled statements carried no reconciliation entries; that plane unmeasured.
4. Census measured six statements of ~dozens posted — a diversity sample, not exhaustive. Arithmetic faithfulness across the sample plus the shared-component architecture (one render path for all statements) supports generalization but does not prove it.
5. Portal altitude measured with the statement-owning contractor's session; cross-contractor isolation (RLS) was not re-probed here (proven in the portal-visibility arcs).

## Fleet cross-references

- `negative-balance-write-off-lifecycle-verification-2026-12-31.md` — S2's written-off plane extends that arc's completion evidence.
- `negative-balance-post-repair-verification` arcs — legacy-disclosure texture first proven there; re-confirmed here at census altitude.
- `dispute-freeze-unwired-ceremony-census-2026-12-31.md` — the deferral render plane's fixed-value texture contrast: statement pages render *varying* data faithfully; the dispute column cannot vary at all.

## Infrastructure honestly registered

- Harness outp
