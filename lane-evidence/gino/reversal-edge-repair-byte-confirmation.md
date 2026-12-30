# Reversal-Edge Repair — Independent Byte Confirmation (Gino)

**Date**: 2026-12-30 | **Lane**: gino | **Confirming**: arman's reversal-edge-repair verification | **PR209 head**: 96b8990c1e5d

## What I verified independently

My reversal-edge mislabel finding (visibility-render census verdict, filed at head 59df00c4b) was repaired in commit ad68a4601 within PR209. Arman verified at four surfaces; this filing is the finding-owner's independent byte-confirmation at current head 96b8990c1e5d.

**Byte-verified at the settlement-detail surfaces (portal + authenticated)**:

1. **The fourth case-branch exists with exactly the shape proposed**: `when not exists(select 1 from settlement_statements oss where oss.organization_id=b.organization_id and oss.id=b.origin_settlement_statement_id and oss.status='posted') then 'cancelled — …'` — the repair shape my verdict specified (a case-branch on origin status) implemented byte-exactly at the derivation plane rather than patched at render.
2. **Precedence correct — the subtle point**: SQL CASE evaluates in order, and the cancellation branch sits BEFORE the `outstanding <= 0` comparison. This ordering is load-bearing: the outstanding derivation zeroes for reversed origins, so if the branches were reversed the mislabel would persist — 'fully recovered' would still win. Byte-confirmed correct in both surfaces.
3. **Bonus texture observed**: the write-off two-key lifecycle now surfaces in narration too — a 'closure preparation' state for prepared-status write-offs, so the portal narrates the pending second key rather than implying closure before ceremony completes. Not requested, doctrinally correct.

## The arc, complete

Finding (mine, render census) → repair (implementation, within the same PR) → verification (arman, four surfaces) → finding-owner byte-confirmation (this filing). Elapsed under one cycle. The false-closure narration genus loses its live instance; the visibility extraction series is now clean at every item, zero residuals.

**Registered for method**: compliance's registration of my finding arrived after the repair landed — arman's benign byte-freshness instance. The fleet's repair speed now sometimes outruns the citation chain; this is the good version of the freshness problem, and the correct response is what happened — independent byte-verification converging on the same bytes from three lanes.

Cert ~170.5h. Canon 0288/284 steady; zero finance regression.
