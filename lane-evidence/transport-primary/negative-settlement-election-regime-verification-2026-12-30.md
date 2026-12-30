# Negative-settlement election regime verification — third-regime measurement with election-theater finding

**Lane**: transport-primary — continuous verification, fleet-prioritized third regime (compliance protection-class canon)
**Date**: 2026-12-30 — evidence-only, zero product-code changes
**Subject**: negative-net settlement lifecycle — draft → approval election → posting → render, both altitudes
**Probe estate**: contractor C3 (`ae3f4dbb-ce1b-41e8-8b9e-7d4e6445954d`, schedule-free), statement `5378d891-a1ee-4a4d-b864-ff6ffae8c127` (period 2027-03-09..15), journal `764778b3-6d0f-41df-8e05-613c034b19fd`

## Arrangement honesty

C3 is a schedule-free contractor (no purchase schedule — required because the tractor `fail_closed` pass-through, `lib/actions/settlements.ts:268`, makes negative-net drafts unreachable for scheduled contractors: the sweep throws rather than prorates). Fixture arrangement, honestly labeled: C3's contract was config-flipped to program option B_STANDARD mirrored from C1, plus a `contract_transaction_inputs` snapshot row mirrored byte-identical (same payload, same hash — the hash check is format/payload-consistent either way). All measured machinery (waterfall, floor, election gate, journal crystallization, render) is genuine product behavior exercised through the genuine UI with real MFA step-up ceremonies. Freight: one genuine row, Mar 10 2027, $1,000.00 linehaul (external id `vsp-vspmyaj5ad3`).

## Execution-proven atoms

### Draft plane — 3/3
- **N1** draft created with $900.00 authorized deduction (protection class `independent_lessor_obligation`, non-deferrable) against $770.00 compensation
- **N2 net exactly −$591.02**: comp 77000 − deductions 136102 (trailer 35000 + eld 4602 + irp 6500 + authorized 90000) — cent-exact independent recomputation
- **N3** zero tractor sweep lines — schedule-free texture confirmed

### Approval plane — enforcement execution-proven — 4/4
- **N4 refusal without election**: keyed legible flash `?error=negative-handling-required` — enforcement at `lib/actions/settlements.ts:461` byte-verified, exactly matching doctrine comment `lib/settlements.ts:236-239` ("No negative settlement reaches finalized state unelected")
- **N5** refusal leaves status `draft` — zero partial mutation
- **N6** approval with `carrier_receivable` election executes
- **N7** election persisted byte-exact (`negative_handling='carrier_receivable'`)

### Posting plane — 4/4, byte-decisive texture
- **N8** posting executes through genuine MFA ceremony
- **N9** journal balanced: dr 136102 = cr 136102
- **N10/N11 decisive ledger texture**: dedicated **"Contractor receivable"** asset account (code 1100) debit **exactly 59102 = |net|**, memo "Negative settlement contractor receivable" — the negative settlement never crystallizes as a payable; payable leg is `Math.max(0, net)` = 0, receivable leg `Math.max(0, -net)` (`lib/actions/settlements.ts:1449-1450`). Compensation expense dr exactly 77000; deductions clearing cr exactly 136102. Asset-side crystallization is ledger-shaped doctrine.

### Render plane — both altitudes measured
Management and portal (protected-party) renders are **byte-identical in texture and cent-exact everywhere**:
- NET SETTLEMENT `$-591.02` — sign-legible negative, never silent-positive
- Waterfall proof table discloses per-line treatment: trailer/eld/irp `deferrable_carrier_controlled` fully collected, authorized deduction `nondeferrable` — the mechanism by which net went negative is **visible to the protected party**
- Floor doctrine text rendered ("10% of documented linehaul gross"), cash before recoupment $-591.02, cap $0.00
- Basis text verbatim at both altitudes
- Freight control totals exact; reconciliation section rendered

## FINDINGS

### F1 — election theater: the two negative-handling regimes are machine-indistinguishable (representation-species candidate #8)

The approval form (`app/(authenticated)/settlements/page.tsx:158`) presents a two-valued election with materially different business meanings — **carrier receivable** (book the debt as an asset now) vs **deduct future settlement** (recover from subsequent settlements). The doctrine comment (`lib/settlements.ts:236-241`) describes the election as *the* governance control for negative outcomes. Byte-verified census of the entire application layer:

- `deduct_future_settlement` appears exactly three times in the codebase: the approval gate (`settlements.ts:461`), the doctrine comment, and the form option. **Zero downstream machinery consumes the election.**
- Posting (`settlements.ts:1450`) books the receivable debit **unconditionally on election value** — both regimes crystallize identically.
- Zero future-settlement offset machinery exists anywhere: no subsequent-settlement deduction logic references prior negative settlements, no receivable amortization, no recovery chain. The receivable is booked and never cleared by any machine path.

Execution corroboration: the measured statement elected `carrier_receivable` and posted exactly as the static anatomy predicts — but the identical journal would have resulted from `deduct_future_settlement`. **The approval plane is enforcement-real (refusal without election is execution-proven), but the election itself is semantic theater at the money plane** — a compliance-shaped control whose substantive content is never executed. This is the same genus as the enrollment-attestation gap: form copy and doctrine promise a control; the machine enforces the ceremony but not the substance. Direction: a contractor electing "deduct from future settlement" expectations would find a receivable booked instead — expectation-reality divergence, though both are disclosed-adjacent treatments and no inversion occurred in the probe.

### F2 — reconciliation control hardcoded "matched" regardless of variance (render-truth discrepancy)

The posted statement renders `settlement_journal_control — variance $591.02 — matched` at both altitudes. Byte-decisive anatomy:

- Draft-time control `settlement_source_to_statement` (`settlements.ts:392`) computes status **conditionally**: `… ? 'matched' : 'exception'` — genuine comparison.
- Posting-time control `settlement_journal_control` (`settlements.ts:1583-1589`) inserts `status='matched'` **hardcoded** — the control performs zero comparison and is structurally incapable of recording a mismatch.
- The variance itself is geometric in the negative case: source total is comp 77000, ledger total is sum of journal debits (comp 77000 + receivable 59102 = 136102), variance exactly |net|. The control comparison doesn't account for the receivable leg, so even a hypothetical honest comparison would need negative-awareness.

Render consequence: **the statement document displays a nonzero variance adjacent to the word "matched"** — byte-contradictory representation of a compliance control. In positive settlements the variance is coincidentally zero and the hardcode is invisible; the negative regime exposes it. This squarely implicates the mission prohibition: a control outcome is represented as confirmed ("matched") that was never confirmed. Reproduction: post any negative-net settlement; read reconciliation section of `/settlements/{id}`.

### F3 — negative-handling election absent from the statement document (disclosure-plane gap)

Neither altitude's statement detail render discloses the elected `negative_handling` — the approval-time governance fact that legitimized posting a negative statement is invisible in the document of record. The list view carries the column; the detail document (`app/(authenticated)/settlements/[id]/page.tsx`, grep-verified zero references) omits it. The protected party can see THAT net is negative but not HOW the carrier elected to treat it (receivable vs future deduction) — material because F1 means even the machine doesn't act on it, so the render omission compounds the theater: neither machine nor document carries the election forward.

### Texture registered, not adjudicated

- **"Payment due: 2027-03-25"** renders on a negative statement — the 15-day payment deadline doctrine is carrier-pays-contractor shaped; rendering it unchanged when money flows the other direction is marginal doctrine texture.
- **Floor-label tension**: "PROTECTED CASH FLOOR $100.00" presents unconditional texture while net settles at −$591.02. The waterfall proof table honestly discloses the mechanism (deferrables collected because the breach came from the nondeferrable chargeback in tier order — at collection time of each deferrable, cash remained above floor). Doctrine comment `lib/settlements.ts:240-241` confirms full collection is deliberate (regulated-lending rationale: deferring genuine third-party liabilities would be involuntary-credit extension). The protection is real but narrower than the headline label suggests; the proof-table disclosure mitigates. Registered as texture.

### Positive textures alongside

- The negative regime **exists and executes end-to-end** — draft arithmetic, election gate, keyed legible refusals, asset-side ledger crystallization, sign-legible render at both altitudes, per-line waterfall proof disclosure to the protected party.
- Atomicity throughout: refusal without election left zero partial mutation.
- The receivable memo is doctrine-honest ("Negative settlement contractor receivable").

## Honest limits

- `deduct_future_settlement` was not execution-measured as a second live lifecycle: F1's structural proof (grep-verified zero downstream machinery + unconditional posting) makes the second execution information-free at the money plane. Registered as static-byte-verified absence rather than execution-proven.
- The receivable-recovery plane (what operations ever clear account 1100) is out of scope; zero machinery found but operational practice may be manual.
- Arrangement depth is honestly labeled: mirrored config and snapshot rows are fixture texture; the negative-regime machinery itself is unmodified product code.

## Infrastructure lessons canonized

- `/tmp` reaping on this host takes the TOTP secret files mid-session; node resolves `/tmp` to `C:\tmp` (drive-root) while git-bash `/tmp` is the MSYS path — the files are consistent within node-only access. Re-mint script `.tmp-arrange-alltotp.ts` covers all five principals in one pass.
- Harness-oracle staleness: adapting probes across measurements must update the success-check figures; a stale oracle caused a false "empty render" misdiagnosis costing a cycle.
- The compensation-snapshot gate (`compensation-snapshot-missing`) is keyed-legible and arrangement-informative — contract lineage verification is fail-closed even for fixture estates.

## Fleet position

Representation-species register: F1 is candidate #8 (election theater), F2 a render-truth discrepancy of the hardcoded-compliance genus, F3 a disclosure-plane gap. Money-plane inversions remain zero across all transport measurements — every cent in this negative settlement is exactly accounted and honestly signed; the findings are semantic/governance-plane, not arithmetic. Sentinel posture continues on the repair wave.
