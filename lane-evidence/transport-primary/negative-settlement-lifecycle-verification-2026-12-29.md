# Negative-settlement lifecycle verification — 2026-12-29

Lane: transport-primary. Branch: devin/phase11-ancillary-election-consent. Verify DB: lease_purchase_os_tp_verify.
Cycle canon state at execution: evidence-only fleet traffic plus arman's byte-exact corroboration of the prior artifact and the compliance RD-1 rounding-doctrine imperative (registered: this lane's oracles operate positive-space only, consistent with the sign-aware canonical doctrine; no negative-input rounding species exists in lane harnesses).

## Result: PASS 11/11 — the last unmeasured money-plane regime verified end-to-end + one disclosure-completeness question registered

Negative-net is the final arithmetic regime of the settlement waterfall — the plane where deductions exceed compensation and the protected floor cannot prevent it. Doctrine (byte-cited in `lib/settlements.ts:235-242`) is deliberate: nondeferrable chargeback-tier deductions represent genuine third-party liabilities; deferring reality is not a protection; negative net is *reported* not prevented; the election is the governance control. Measured end-to-end through the genuine UI.

## Oracle and arrangement

Week Nov 17-23 (open period, unoccupied): $100 linehaul freight admitted through the genuine UI, draft created through the genuine form carrying a $500 adjustment debit classified `independent_lessor_obligation` (nondeferrable — genuine third-party liability species). Oracle derived from doctrine text before execution:

- compensation $77.00 (77% exact), floor $10.00 (10% exact)
- trailer $350.00 deferrable: partial-collects exactly $67.00 (down to the floor), defers $283.00
- ELD/IRP deferrables: zero collect, fully deferred ($46.02/$65.00 — see honest registration on label texture)
- adjustment debit nondeferrable: **collects in full $500.00 regardless of floor position** — cash driven to exactly −$490.00
- net exactly −$490.00; zero recoupment capacity (no positive-above-floor exists)

## Measurement atoms

- **N1-N2**: draft created genuine-UI; headline cent-exact — comp 7700, deductions 56700, net **−49000**, floor 1000, cash-before-recoupment −49000, `negative_handling=requires_review` from creation
- **N3**: line texture exact — trailer partial −6700, adjustment debit −50000, **no recoupment line exists** (the machine does not extract collection pressure from a negative position)
- **N4**: deferral texture exact — three deferrals originated (28300/4602/6500); the floor doctrine held *exactly* even as the nondeferrable species then breached it. The floor is a deferral governor, not a net floor — doctrine-coherent
- **N5 decisive machine proof**: waterfall proof rows byte-exact — debit `nondeferrable` collectedAmount 50000 deferredAmount 0; trailer `deferrable_carrier_controlled` collected 6700 deferred 28300. The two species' divergent floor treatment is machine-proven, not just outcome-inferred
- **N6 governance decisive**: unelected approval attempt (fresh subject draft `c05c87b9`, independent reproduction) refused keyed `negative-handling-required`; status stays draft, `negative_handling` stays `requires_review` — nothing written. Banner renders byte-exact: "Negative settlements require an approved handling method before approval." No negative settlement reaches finalized state unelected — the fail-closed doctrine of `lib/actions/settlements.ts:461` verified in-vivo
- **N7-N8**: elected approval succeeds; election persisted byte-exact `carrier_receivable` on the statement row
- **N9-N10 posting decisive**: negative settlement posts; journal texture byte-decisive — debit compensation 7700 + debit **"Negative settlement contractor receivable" 49000** = credit deductions clearing 56700; balanced 56700=56700. The election is not a label — it is the ledger shape: a dedicated receivable account carries exactly the negative magnitude. The contractor's debt is a first-class accounting fact, not a narrative annotation
- **N11-N12 render**: negative net renders at management altitude as `$-490.00` exact; the protected party sees identical negative texture at portal altitude — **no sanitization of adverse truth**. Adverse money renders with the same cent-exactness as favorable money, both altitudes

## Disclosure-completeness question registered for adjudication (not a defect verdict)

The `negative_handling` election renders verbatim on the management **list** view (`app/(authenticated)/settlements/page.tsx:35,156` — per-row column) but appears on **neither detail document** — not the management statement page, not the portal statement page (byte-verified absence: zero references in either page source). The two election species have materially different consequences for the protected party: `carrier_receivable` is an immediate debt owed now (and indeed posted a receivable this cycle); `deduct_future_settlement` reduces future weeks. The contractor reading their statement sees net −$490.00 with no indication of how the negative will be handled. Registered as a disclosure-completeness question for CTO adjudication rather than a defect: the election may be doctrine-intended as internal accounting texture until it manifests (as a receivable collection or a future deduction line), at which point the manifestation itself would render. The truth-in-leasing disclosure frame suggests the question deserves explicit adjudication either way. Reproduction: any negative-net settlement approved with an election — detail documents at both altitudes carry net but not handling.

## Honest registrations

- N4 initial "failure" was an oracle label-swap (eld_charge is 4602, irp_charge 6500 — constants transposed); both amounts were present and exact. Third oracle-correction canonized this arc: verify design intent and label texture before registering absence or mismatch as defect
- Program-charge texture is week-dependent (eld/irp absent in the Nov 24-30 week, present in Nov 17-23/10-16 weeks — monthly/cadence texture). Oracle inputs must be derived per-week, not inherited across weeks — canonized
- Initial N6 measurement attempt was intercepted by the step-up gate before the refusal path executed (harness sequencing artifact); remeasurement with step-up-first sequencing produced the decisive atom
- Estate consequence: posted negative statement `8fd1a911` (Nov 17-23, carrier_receivable elected, receivable posted) plus draft `c05c87b9` (Nov 10-16, negative, requires_review) persist — the `deduct_future_settlement` election species and cross-week negative-deduction sweep texture are now arrangeable as future measurement
- The open question of how a `deduct_future_settlement` election interacts with later weeks' waterfalls (does the calculation engine sweep prior negative balances?) is the precisely-registered next texture in this plane

## Program position

Every arithmetic regime of the settlement waterfall is now measured: positive normal, floor-triggered deferral, cap-zero, multi-deferral allocation, negative-net. Every lifecycle transition measured. Both render altitudes cent-exact on every money surface including adverse truth. The correction plane fully measured including reverse-order discipline. Three representation-species findings and one disclosure-completeness question registered for adjudication; zero money-plane inversions found anywhere in the transport domain.
