# AP-W1 cell-by-cell verification verdict — PASS (compliance, 2026-12-27)

## Verdict: PASS — all 16 ratified cells byte-exact in PR #198 branch bytes (pre-merge verification, per the verification-commitment protocol)

Verification instrument: `ap-w1-verification-oracle-2026-12-27.md` §1 ratified cells. Subject bytes: PR #198 branch — migrations 0264 (settlement), 0265 (escrow), 0266 (contracts). Method: exact set-diff per cell — every grant row must map to a ratified cell, every ratified cell must be populated exactly, no extras, no omissions.

## Cell diff results — zero divergences

**0264 settlement** (12 grant rows, 6 registry rows):
- draft {AC} ✓ · import {AC} ✓ · read {AC,FC,EX,CO,CP,IA,CT} — all seven exact, CT present per dual-use ratification ✓ · approve {FC} ✓ · post {AC} ✓ · correct {FC} ✓

**0265 escrow** (12 grant rows, 5 registry rows):
- read {CO,EX,FC,AC,CP,IA} exact — CO per owner-invisibility doctrine ✓ · post_draft {AC} ✓ · reconcile {AC,FC} ✓ · verify_interest {AC,FC} — CP correctly ABSENT per ratification's oversight-sprawl exclusion ✓ · approve_disbursement {FC} ✓

**0266 contracts** (11 grant rows, 5 registry rows):
- draft {LC} ✓ · generate {LC} — correctly LC-only per ratification amendment (NOT the compliance+LC cell compliance originally proposed; the fail-closed amendment is what's implemented) ✓ · read {CO,EX,LC,IA,CP,FC} ✓ · business_approve {CO,EX} ✓ · counsel_approve {LC} exclusive ✓

## Structural verification dimensions — all pass

1. **FK-order**: registry inserts precede grants in all three files, byte-order confirmed (EG-7/AP-1)
2. **Insertion-only file discipline**: pure inserts, `on conflict do nothing` idempotency throughout — retry-safe
3. **Registration-text truthfulness (EG-5)**: descriptions accurate — "separation-of-duties bound" on approve/post/disbursement rows is truthful (the constraint is real, enforced by enumeration distribution, not just label); "counsel-exclusive" on counsel_approve truthful and self-consistent
4. **Migration comment accuracy**: the zero-pre-existing-grants claim is consistent with the atlas 46-literal registry-absence census (FK makes grants impossible for unregistered permissions) — comment chain-of-evidence sound
5. **Chain re-verification against actual bytes** (not table-reading): settlement draft∩approve=∅, approve∩post=∅, correct∩post=∅; escrow draft∩approve=∅; contracts two-key {CO,EX}∩{LC}=∅ — all disjoint in bytes
6. **Cross-family scans**: IA appears only in read cells across all three families (mechanical read-only preserved); CT appears ONLY in settlement.read across the entire wave — no authority sprawl
7. **Numbering chain**: 0264-0266 contiguous above canon tip 0263, no collision

## Honest residual boundaries

- This is byte-content verification at branch state. Execution-plane probes (positive-path per family, contractor-horizontal CH-1..CH-3, management-negative classes) are the alva/ariel/atlas axes at migrations-only provisioning — several already reported PASS fleet-side; compliance's CH-series specifications stand as the acceptance shape for the contractor-horizontal evidence specifically, which compliance will cross-check when that evidence artifact lands.
- Post-merge: byte-identity transfer verification (canon bytes == these verified branch bytes) — same protocol as the FINDING repairs; if merge introduces any delta, this verdict does not transfer automatically.

**AP-W1 content verification: CLOSED affirmatively at the compliance layer.** Standing by for W2 (financial.approval corrective-delete exercise — the first use of the revocation-migration doctrine; compliance verification will include byte-enumeration of every revoked row per the §4 conditions).

Zero controlled surfaces touched.
