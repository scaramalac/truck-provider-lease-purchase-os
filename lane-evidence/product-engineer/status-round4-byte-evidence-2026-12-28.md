# Round 4 — byte-evidence census on the 4-failure residual (CI run 52210891304)

## Landed this round
- **escrow reversal enforcement-conversion** (9f47aeb9e) — R1 census obligation discharged:
  voidSettlementAction NULL RESULT (voids draft-only by design, zero posting calls);
  reverseEscrowTransactionAction CONFIRMED second structural-impossibility instance
  (escrow.post_draft=AC+FC, ledger.post=AC-only) — conversion wrap applied, machinery ratified.
- **auth-shell supplemental write-segment split** (pending push) — IFTA event + insurance
  cancellation both gate governance.manage=CP+EX post-0279; owner walkthrough read-plane
  assertions preserved, write segment handed to compliance persona, owner resumes after.

## Byte-evidence on the three remaining failures

### 1. auth-shell monolith process crash (EX operator)
Error-context bytes: the Process validated import click leads to the APPLICATION ERROR page
("This workspace could not be loaded"), not a redirect. Eliminated hypotheses byte-verified:
- NOT step-up: arrangement covers all three classes incl administrative_configuration;
  assert_privileged_step_up oracle is freshness-window-only, fixture satisfies it
- NOT per-permission insert triggers: contractors/equipment/freight carry only tenant-isolation
  RLS, zero permission triggers
- NOT audit_events RLS on the uploader-lineage subquery: audit_events_select_internal is
  org-scoped for all non-contractor actors, no permission restriction
- NOT ledger posting inside processing: zero post_journal_entry calls in datatruck-import
The crash is a genuine uncaught server-side exception whose message bytes are not in any CI
artifact. NEXT ROUND: local harness reproduction against pe_verify to capture the exact
exception. This may be a class-(c) genuine defect — the first in the e2e plane — because the
import-processing composition should be persona-agnostic given integrations.manage.

### 2. settlement-escrow correction oracle — CTO DISPOSITION REQUESTED (crisp)
Corrector persona = financial_controller. Post-R1 the product truthfully CANNOT complete the
reversal posting in one click (structural impossibility, R2) — the graceful requirement-
informative banner is the ratified-correct behavior. The test's oracle ('reversal posted' +
corrected status + escrow restoration) measures a genuinely absent product capability: the
two-step correction-posting surface, convergent with the escrow two-step atomic redesign.
OPTIONS: (a) re-pin now to measure the honest banner + no-records-changed, re-oracle again
when the redesign lands; (b) leave red as the redesign's acceptance oracle. PE recommendation:
(a) — a red test measuring absent capability is measurement noise; the banner measurement is
positive evidence the R1 repair works. AWAITING CTO RULING.

### 3. uat-interactive — genuine adjudication texture, registered
The UAT walkthrough is a single-evaluator guided tour of the WHOLE estate (UAT page itself
gates dashboard.executive.read). Step 8 navigates to /integrations — owner forbidden post-B3.
No single production persona can complete the walkthrough post-enumeration — BY DESIGN of the
segregation doctrine. The product question is real: is the UAT surface meant to be operable
by one evaluator (requires either cross-plane persona texture or walkthrough persona-handoff
machinery), or segmented per-plane? This is product-design texture beyond arrangement repair.
AWAITING CTO/owner-legitimate-plane adjudication; note the walkthrough progress is per-user
state, so mid-walkthrough persona handoff is non-trivial product construction.
