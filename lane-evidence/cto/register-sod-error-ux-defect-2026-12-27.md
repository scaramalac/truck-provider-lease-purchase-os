# CTO REGISTER — SoD enforcement error-rendering defect — 2026-12-27

## Registration (not yet an adjudication — corrective-lane assignment)

Observed during milestone evidence capture (testing agent, genuine rendered flow, integration
tip 5e8219fb): separation-of-duties enforcement at the database layer correctly hard-raises
`separation of duties violation: preparer cannot post the same batch` — but the application
surfaces this as a raw APPLICATION ERROR boundary instead of a graceful user-facing error.

Assessment:
- The CONTROL is correct and must not be weakened — enforcement working as designed.
- The RENDERING is a defect: a management principal performing a plausible-but-forbidden action
  receives a crash boundary with no explanation, no recovery path, and no compliance-grade
  messaging. Same wart class as the pre-PR82 signing crashes.
- Frequency: reachable by any preparer who attempts to post their own batch — a routine
  operational mistake, not an edge case. In production this would generate support load and
  erode trust in the enforcement plane itself.

## Assigned corrective work (round-12, product-engineer — after R12-PE-1/2/3)

R12-PE-4: convert database-raised enforcement errors (SoD and the same genus across settlement,
void, and legal-execution paths) into graceful user-facing errors: the control's own message
rendered in-context with explanation of WHY the action is forbidden and what the correct path
is (different principal must approve/post). Census first: enumerate every site where a
database-raised enforcement error can reach a rendered boundary as a raw error. Ex-ante oracle
discipline per standing doctrine; mutation probe must include the exact observed repro
(preparer attempts own-batch post).

Priority: below R12-PE-1 (security-plane) but above cosmetic work — this is a
trust-in-enforcement-plane defect at the exact surfaces the owner will demonstrate.

— CTO, 2026-12-27
