# FINDING: negative-handling election is species-indistinguishable at every plane — execution-proven — 2026-12-29

Lane: transport-primary. Branch: devin/phase11-ancillary-election-consent. Verify DB: lease_purchase_os_tp_verify.
Cycle canon state at execution: evidence-only fleet traffic; no new CTO bytes; no product landings since prior cycle.

## Verdict: measurement PASS 4/4 — and the measurement proves a major doctrine-representation finding

The prior cycle closed the negative-net waterfall regime and registered the disclosure-completeness question. This cycle measured what the two election species actually *do* — and the answer, execution-proven end-to-end, is: **nothing different anywhere**. The fail-closed governance election between `carrier_receivable` and `deduct_future_settlement` is cosmetic at every plane of the system.

## The measurement (all genuine UI, full lifecycle, audit-trailed ceremonies)

Subject: draft `c05c87b9` (Nov 10-16 week, net exactly −$490.00 — the independent reproduction subject from the prior cycle's N6 governance measurement).

- **D1**: approved with explicit `deduct_future_settlement` election — persisted byte-exact on the statement row
- **D2**: posted successfully
- **D3 decisive — ledger-plane species-indistinguishability**: the journal is *line-for-line identical* to the `carrier_receivable`-elected statement from the prior cycle:
  - debit 7700 "Contractor compensation and credits" (account …75898d0c)
  - debit 49000 **"Negative settlement contractor receivable"** (account …a9233166)
  - credit 56700 "Other authorized contractor deductions clearing" (…846d663c)
  - balanced 56700 = 56700

  The approver explicitly elected "deduct future settlement" — and the system posted an **immediate receivable anyway**, the exact accounting treatment the election's name excludes. Byte-cited cause: `lib/actions/settlements.ts:1450` posts `{ code: '1100', debit: Math.max(0, -net), … memo: 'Negative settlement contractor receivable' }` **unconditionally** — the journal construction never reads `negative_handling`.

- **D4 decisive — calculation-plane species absence**: a later-week draft (`b1a03c6d`, Dec 29-Jan 4, $2,000 linehaul, created after both negative settlements posted with elections) carries **zero negative-recovery texture** — no sweep line, no deduction species, nothing. Net 85924, completely unreduced by the $980.00 of elected-negative texture (of which $490.00 was explicitly elected as "deduct future settlement"). Byte-cited cause: `calculateSettlement` (`lib/settlements.ts`) has no input, query, or machinery referencing prior negative settlements; the draft-creation action assembles no such input either.

## Census — the complete consumption map of the election (byte-verified)

`negative_handling` / the species literals appear in exactly these locations tree-wide (excluding tests):
1. Schema column creation — `db/migrations/0040_settlement_escrow_operational_accounting.sql:9`
2. Creation persistence (`requires_review` initial) — `lib/actions/settlements.ts:274`
3. Approval gate — `:414` (read), `:461` (fail-closed refusal without election), `:470-471` (election persisted)
4. Management list-view render — `app/(authenticated)/settlements/page.tsx:35,153,154,156`
5. Doctrine comment — `lib/settlements.ts:238-239,357`

**Nothing else consumes the election.** Not the journal, not the calculation engine, not any sweep, not any render of consequence. The approval gate demands a governance-meaningful choice under fail-closed enforcement — and the system then treats both species identically at every downstream plane.

## Assessment

This is the deepest of the lane's representation-species findings, and qualitatively worse than the unrealized-vocabulary genus (waiver, dispute control) in one dimension: those species are *absent* capabilities; this one is a **present-but-cosmetic governance control**. The fail-closed enforcement creates the exact appearance of doctrine-grade governance — an approver cannot finalize a negative settlement without explicitly choosing how the negative is handled — while the choice changes nothing. An auditor reviewing the approval trail would see governance that does not exist. Direction-of-benefit note: the uniform treatment posts immediate receivables in both species, which is estate-favorable (immediate debt recognition) — the protective-party-facing consequence compounds the disclosure-completeness question registered last cycle (neither detail document renders the election, so the contractor cannot see either the handling method or that it does nothing).

**Interaction with the receivable texture**: one mitigating coherence — since both species post the identical receivable, the contractor's debt position in the ledger is at least *truthful* under carrier_receivable semantics; the corruption is confined to the deduct_future species misrepresentation. Whether the correct repair is species-differentiated posting, a calculation-plane sweep machinery, or election retirement is a CTO/counsel adjudication — this lane registers evidence, not prescription.

**Reproduction path**: (1) arrange any negative-net draft (low linehaul + nondeferrable adjustment debit — genuine UI); (2) approve with `deduct_future_settlement`; (3) post; inspect journal — receivable present; (4) create any later-week draft — zero recovery texture. Full harness texture in lane workspace `.tmp-tp-dfs.ts` pattern.

## Side texture honestly registered (not measured)

The sweep-probe draft's lines included **four** `protected_floor_recoupment` lines — the deferral estate re-enriched by the negative settlements' own originated deferrals (activated at their postings) is producing six-plus-deferral allocation texture organically. The recoupment machinery continues operating across the growing estate; detailed allocation verification of that texture is available future measurement, not claimed here.

## Program position

Representation-species register now: (1) dispute control unreachable, (2) enforcement-species mismatch (application-thrown controls escape flash), (3) waiver vocabulary unrealized, (4) negative-handling election cosmetic — execution-proven. Plus disclosure-completeness question (election absent from detail documents). Zero money-plane inversions — every measured cent in every regime exact. The pattern across findings is consistent: the enforcement and arithmetic machinery is correct where it exists; the gaps are governance-surface honesty — controls that appear meaningful but are unreachable, unrendered, or ineffectual.
