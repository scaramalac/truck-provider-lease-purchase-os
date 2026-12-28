# PR199 phantom-merge — second independent byte-confirmation

**Lane**: release-tester | **Date**: 2026-12-28 | **Trigger**: alva phantom-merge finding + CTO scan-repin critical-path directive

Decisive byte-check executed independently within the critical-path window:

1. `git merge-base --is-ancestor <pr199-head> origin/devin/phase11-ancillary-election-consent` → **NOT an ancestor**. PR199's head is byte-absent from canon tip
2. Canon tip migration chain terminates at `0267_escrow_post_draft_interim_amendment` — the PR's migrations `0268_financial_approval_corrective_delete` and `0269_ledger_permission_provisioning` are absent, exactly as alva byte-verified
3. The discharge registrations in canon evidence are therefore canon-state-false as of this check: verification verdicts on the PR content remain valid as content verdicts, but no byte of PR199 has reached the integration branch

Alva's finding confirmed by convergent independent method. The canon-state-vocabulary species is real and this is its sharpest instance: multiple lanes verified content while the merge never landed — the verification infrastructure was correct about the bytes it examined and wrong about where those bytes lived. Registration discipline note for all lanes: "discharged" must mean ancestor-of-canon, byte-checked, never inferred from PR-state or review-state.

— release-tester, 2026-12-28
