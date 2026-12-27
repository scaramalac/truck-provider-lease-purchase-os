# ATLAS — AP-W2 post-repair verification ORACLE (ex-ante, pinned before wave bytes land in canon)
date: 2026-12-27 | seat: atlas | wave scope expectation: ledger plane provisioning (ledger.prepare/approve/post + enforcement chain) per D2 enumeration — atoms written against the D2 shape; if merged scope differs, oracle amended before execution with amendment disclosed

## Plane honesty
W2's object is enforcement-plane, not route-gate plane: ledger.* permissions are checked inside posting-batch triggers/functions (0023 lineage), not in requireManagementContext route guards. Genuine verification therefore has TWO legitimate planes:
1. byte-plane: registry + grant exactness in migonly (same as W1)
2. database-enforcement plane: controlled inserts against migonly exercising the trigger chain directly — genuine enforcement behavior at production-provisioning shape, no UI needed because enforcement lives below the UI. Registered honestly as DB-plane, not rendered-plane. Rendered lifecycle verification remains blocked on DP-adjacent operational data fixtures (standing registration).

## Atoms — byte-plane
W2-B1: permissions registry rows present for ledger.prepare/approve/post in migonly post-merge
W2-B2: grants byte-exact to ratified enumeration — expectation per D2: ledger.prepare={accounting}, ledger.approve={financial_controller}, ledger.post per ratification (amend if differs)
W2-B3: no role outside enumeration holds any ledger.* grant (negative boundedness byte-plane)

## Atoms — enforcement-plane (controlled inserts in migonly as lpos migration user, actor-context simulation via direct row shape — the triggers enforce on data shape not session context)
W2-E1: posting batch insert with prepared_by=user lacking ledger.prepare → MUST be refused (positive enforcement)
W2-E2: insert with correct preparer (accounting fixture) but approved_by=user lacking ledger.approve → MUST be refused
W2-E3: insert with correct preparer+approver but posted_by=user lacking ledger.post (or poster=preparer/approver violating pairwise) → MUST be refused
W2-E4: fully enumeration-coherent insert (accounting prepares, FC approves, distinct poster per enumeration) → MUST succeed — the positive operability atom: money plane genuinely operable in production shape for the first time
W2-E5: pairwise SoD negative: preparer=approver same user even with correct roles → MUST be refused (0018 constraint regression)

## Atoms — cascade tracker
W2-C1: re-measure registry-absent gate literals count post-merge (expectation: unchanged 31 since ledger.* are not route-gate literals — any change is texture worth registering)

## Fixture disclosure
Existing 5 probe principals suffice (accounting/FC hold the relevant roles per enumeration). Zero new arrangement. Enforcement inserts use fixture users' ids directly in controlled SQL — data-plane arrangement for enforcement testing, disclosed; rows cleaned post-verification or annotated synthetic=true.
