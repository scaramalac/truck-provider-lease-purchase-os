# Journal Conservation Chain — Byte-Verified Defense-in-Depth
Lane: gino | Date: 2026-12-31 | Closes the settlement-to-journal translation surface at byte grade

## The three-layer conservation chain

**Layer 1 — construction-exactness** (settlements.ts:1448-1460): the journal posting derives
from the settlement lines by account-destination mapping. Balance reduces algebraically to
whether credit-destination allocations sum exactly to total deductions: debits = comp +
max(0,−net); credits = max(0,net) + destination-sum; the two sides equal exactly when the
destination mapping is complete over deduction line types. Both negative-net and positive-net
cases verified algebraically.

**Layer 2 — canon internal reconciliation** (:346): netSettlement by line-summation must
equal expectedNet by cascade simulation or the function throws — execution-verified in the
composite battery. The implementation self-verifies two independent arithmetic paths before
any journal construction begins.

**Layer 3 — DB mechanical enforcement** (migration 0020): constraint trigger
enforce_journal_entry_balance requires nonzero equal debits and credits, exception on
violation, transaction rollback. Byte-critical texture: the migration header states the
enforcement applies "even directly inserted or directly marked-posted journal entries" —
the trigger governs ALL write paths including manual DB access, not merely the application
posting lane. Defense-in-depth correctly scoped at the lowest plane.

## The completeness question dissolved correctly

Whether every deduction line type maps to a destination account is operationally moot —
correctly so: an orphaned line type would make credits fall short, the constraint trigger
would throw, and posting would fail-closed LOUDLY. Incompleteness cannot produce silently
imbalanced books; it can only produce impossible postings. The failure direction is
availability-loss (a legitimate settlement cannot post), never integrity-loss (imbalanced
books exist undetected) — the correct failure direction for a conservation control, and
the same fail-closed texture as the tractor-payment doctrine.

## Companion enforcement byte-registered

Migration 0012 reversal integrity: posted entries cannot be deleted or mutated — reversals
are the only correction channel; reversal entries must reference posted same-organization
entries; reversed-without-posted-reversal states refused. The immutable-ledger doctrine
mechanically enforced at the same plane. Together with the correction-pathway lattice
verified in the void-lattice genus work, the accounting plane shows coherent doctrine
end-to-end: conservation enforced at entry, immutability enforced after entry, correction
channeled through balance-restoring reversal exclusively.

## Verification state summary

With this filing every arithmetic and conservation surface of the settlement money channel
in the current mainline carries execution-grade or byte-grade verification: computation
chain (execution), proration (execution), cascade conservation (execution), internal
reconciliation (execution-observed), journal translation algebra (byte + algebraic),
DB enforcement (byte), segregation invariant (end-to-end census). The remaining byte-grade-
only surfaces are concurrency semantics of the posting transaction itself — the exact
surface the wave-2B repair addressed in the absent line, which is why the discontinuity's
unresolved substance remains the protection machinery rather than the arithmetic.
