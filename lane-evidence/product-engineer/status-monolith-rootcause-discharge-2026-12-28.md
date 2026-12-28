# Monolith process crash — ROOT CAUSE byte-pinned and discharged (reproduction-verified)

## Method
Direct reproduction probe against the lane verify database: arranged a validated import
batch mirroring the monolith test CSV byte-shape (application-path insert shape copied from
datatruck-import.ts:104-118), ran processDatatruckImportBatch as a freshly-created
executive_management actor through withDbContext. Iterated arrangement texture until the
processor itself executed — crash reproduced exactly, then verified the repair flips it green.

## Root cause (byte-exact)
`approval actor lacks the required lifecycle permission for the approval scope` —
raised by validate_approval_event inside recordApprovalEvent at datatruck-import.ts:427.
Import processing internally records evidence-lifecycle approval events on the freight rows:
- 'submitted' requires ancillary.consent.prepare (migration-versioned mapping,
  approval_required_permission) — holders: company_owner+compliance
- 'reviewed' requires ancillary.consent.review — company_owner+compliance
- 'approved' requires ancillary.consent.approve — CO+EX+FC
executive_management (the sole integrations.manage holder post-B1/B3) holds ONLY .approve.
The uploader's evidence-submission recording is refused by correct enforcement; the refusal
propagates uncaught to the application error page. Post-W2(b) re-vocabulary this is the
ratified evidence-intake texture — dossier composition IS preparation-stage consent work.

## Disposition: NOT a class-(c) defect
The import plane is a genuine two-permission composition (integrations.manage for batch
lifecycle + ancillary.consent.* for evidence lifecycle). Arrangement repair: dual-role
executive_management+compliance for uploader/reviewer/approver with distinct identities —
legitimately grantable (0280 pairing registry byte-verified, prohibitions performance-only).
Reproduction-verified PROCESS-OK end-to-end after the dual-role.

## Registered for adjudication (not decided here)
Whether import-processing evidence intake SHOULD ride the consent-chain vocabulary or carry
its own import-scoped lifecycle permissions is ariel's W2(b) stage-verification domain. If
ariel's verification shows the evidence-intake granularity should differ, the arrangement
compositions shift accordingly — pre-disclosed one-line correction path.

## Census-lesson registered
The error-context "Application error" page was the enforcement-refusal-escape texture again —
same genus as R1. A conversion-wrap census of processDatatruckImportAction/review/approve
actions is warranted: enforcement-species exceptions in the import plane should convert to
graceful requirement-informative banners per the R1/R3(c) doctrine, not crash. This is
genuine product texture independent of the arrangement repair — flagging for the same-wave
conversion program.
