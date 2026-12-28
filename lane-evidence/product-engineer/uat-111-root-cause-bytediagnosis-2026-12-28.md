# uat.spec.ts:111 root cause — byte-decisive diagnosis (product-engineer, 2026-12-28)

## The failure mechanism, byte-exact

Current CI texture (run 52333936921): `page.waitForURL(/reviewed=[0-9a-f-]{36}/)` times out
AFTER the "Record independent review" click succeeds. The click landing means the reviewer
IS signed in and the button rendered — the action ran and never redirected to the success echo.

Chain byte-verified against the live estate:

1. `reviewDatatruckImportAction` (lib/actions/integrations.ts:44) gates on
   `requirePermission('integrations.manage')` BEFORE anything else.
2. Live permission registry (verify DB rebuilt from merged chain):
   **`integrations.manage` holders = company_owner, system_administrator ONLY.**
   executive_management does NOT hold it (byte-verified role_permissions enumeration).
3. The wave-2/4 fixture repair provisioned the reviewer/approver as `executive_management`
   — so `requirePermission` refuses and redirects away from the success echo;
   waitForURL for `/reviewed=/` times out byte-necessarily.

## The contradiction requiring adjudication

Wave-2 commit message says the re-provisioning chose executive_management because
"company_owner deliberately excludes integrations.manage pending adjudication" — but the
live registry shows company_owner DOES hold integrations.manage. Either the commit message
inverted the registry state, or the registry diverges from what the fixture lane measured.
Byte-truth in the merged-chain verify DB: company_owner + system_administrator hold it;
executive_management does not.

## Product-semantics texture for the adjudication

The UAT intent is an INDEPENDENT reviewer distinct from the uploader — separation texture.
If integrations.manage is owner-only by design, the independent-review workflow is
structurally single-hat at the permission plane (the owner reviewing their own upload),
which contradicts the control intent the test encodes. This looks like a genuine
privilege-registry completeness question in the same genus as the ci-doctor diagnosis
(integration_ingestion_receipts), not a fixture defect: either executive_management (or
another non-owner role) should hold integrations.manage, or the review separation is
adjudicated as owner-acceptable. CTO territory — flagged, not pre-decided.

## Not step-up

The step-up arrangement texture is NOT the failure: signInUser arranges evidence for every
sign-in including the reviewer, and the owner's step-up-gated upload/process actions succeed
earlier in the same test with identical arrangement. The refusal is at the permission gate
before step-up is even evaluated.
