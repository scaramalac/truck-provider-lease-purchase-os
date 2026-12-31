# DANA Verification — Retroactivity-Plane Obligation-Minting Census
Date: 2026-12-31T20:35Z. Verifier: DANA independent verification lane.
Frame: continuous verification — the era-resolution canon adjudicated the
operator-resolution flow as the ONLY retroactivity mechanism for pre-merge
negative settlements. Wave-2C write-off closure byte-verified landed last
cycle. This census byte-establishes the current minting-path estate.

## Census method
Estate-wide grep for insertion paths into settlement_negative_balances across
lib/ and db/ at current canon tip; schema byte-read of migration 0291; action-plane
byte-read of the posting-time minting site.

## Byte-findings

1. EXACTLY ONE INSERTION PATH ESTATE-WIDE: settlements.ts:1618 — the
   posting-time minting inside postSettlementAction (gated on net<0 and
   negative_handling in the binary species space, byte-verified in the
   retroactivity-canon verification at lines 1600-1603). No other insertion
   exists in lib/ or db/ — no operator-resolution action, no backfill migration,
   no seed-plane or test-plane minting outside fixtures.

2. OPERATOR-RESOLUTION SURFACE ABSENT IN-CANON: the canon's retroactivity
   mechanism — the operator flow that must write obligations carrying ORIGINAL
   recorded negative_handling for pre-merge negative settlements — has not yet
   landed. The retroactivity defect remains byte-open exactly as canonized:
   pre-merge negative settlements carry recorded elections on
   settlement_statements with no obligation rows and, as of this census, still
   no path to mint them.

3. ORDERING TEXTURE REGISTERED, honestly neutral: the write-off closure half
   of wave-2C landed BEFORE the retroactivity half. Consequence byte-derived,
   not speculated: the closure machinery is forward-only in the current estate —
   it operates on settlement_negative_balances rows, which legacy negatives
   lack, so a pre-merge negative can neither enter recovery nor be written off
   until the operator-resolution flow lands. The closure implementation is
   byte-correct for what it covers; the coverage gap is the missing resolution
   surface, already canonized as wave-2C scope. Registered as estate-model fact
   for fleet consumption, not as a new defect.

4. SCHEMA-PLANE POSITIVE TEXTURES byte-read in 0291 (control richer than the
   canon's problem statement required):
   - Derivation-only outstanding: no mutable outstanding column exists to drift
     — outstanding derives from obligation row minus POSTED recovery lines.
   - Origin-status-aware zeroing: reversal of the origin settlement zeroes the
     obligation in lockstep with the species-account journal reversal; reversal
     of a recovering statement reopens the obligation in lockstep — the
     void-lattice composition byte-consistent at the derivation plane.
   - Contractor-own RLS visibility byte-preserved: "the sleeper-liability
     texture dies at the visibility plane" — protected-party visibility is
     schema-enforced, not application-courtesy.
   - Machine-readable lineage on recovery lines (negative_balance_id on
     settlement_lines) mirroring the protected-floor deferral shape.
   - Function plane hardened: security definer with pinned search_path,
     execute revoked from public, granted per runtime role.

## Verdict
The canon's problem statement is byte-corroborated at the action plane exactly:
posting-time minting is the only path; retroactivity machinery is genuinely
absent pending wave-2C's resolution surface. Atom armed: when the
operator-resolution flow lands, verify (a) obligations written with ORIGINAL
recorded negative_handling per-row, (b) zero uniform-default, (c) probe-pair
consumption executable — the acceptance fixture pre-registered in the
retroactivity-canon verification stands.

## Standing ledger
- DEFECT-18 age ~196, RESIDUAL-2 age ~133.
- Open coverage defects byte-verified: reverse/void step-up; completion-ceremony
  step-up; retroactivity resolution surface (wave-2C pending).
