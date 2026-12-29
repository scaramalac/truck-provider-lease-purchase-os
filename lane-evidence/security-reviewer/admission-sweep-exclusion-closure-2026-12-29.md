# Admission sweep — excluded-surface closure supplement
**Lane**: security-reviewer | **Date**: 2026-12-29 | **Context**: the estate admission sweep excluded health/webhooks as "intentionally public-shaped" without verifying the exclusion was correct. That was an honesty gap in the sweep — exclusion without verification is assumption, not evidence. Closed here.

## Verdict: both exclusions correct — public surfaces correctly shaped

### `/api/health` — exemplary minimal disclosure
Byte-verified `app/api/health/route.ts`: deliberately content-free with the reasoning in-byte — "no version, no schema details, no tenant data — a public endpoint on a financial system discloses only up or down." Returns only `{status: ok|unavailable}`; no-store; error path swallows all detail. This is exactly what a public liveness probe should be. Correct by design, documented in-byte.

### `/api/webhooks/signature/[provider]/[organizationId]` — signature-authenticated, fail-closed
Byte-verified the unauthenticated-but-correct texture:
- **Authentication is HMAC signature verification**, not session — correct for the webhook genus; `createHmac` machinery present in `lib/legal-workflow/signature-service.ts:578`; unverified/non-accepted ingest returns 401 (route line 107) — fail-closed
- **Body bounded twice**: content-length pre-check AND streaming byte-count against SIGNATURE_WEBHOOK_MAX_BODY_BYTES — memory-exhaustion dead at the framing plane
- **Provider enumeration-validated** via zod enum; organizationId uuid-validated — no injection through path parameters
- Unconfigured endpoint → 401 (line 92) — unknown-org probing returns the same shape as verification failure, no enumeration oracle texture at the configuration plane
- `trustedForwardedFor` for source attribution — spoofing-aware IP handling

### `authorizeDocumentAccess` multi-org tail — byte-verified correct
Completed the read started in the sweep. The iteration over `orderedOrganizationIds` (selected org first, then remaining memberships) is not a cross-org hazard: each iteration binds `organization_id` in the query itself, the management plane requires `documents.download` in THAT org's management-provenance permission set, and the contractor plane binds contractor_id + contractor_visible per-org. A user legitimately belonging to multiple orgs can access their documents in each — correct semantics; cross-org leakage structurally impossible because the document must belong to the org under iteration. Non-selected orgs get freshly re-derived context (not inherited permission claims) — correct provenance discipline.

## Registration
The sweep's completeness claim is now honest: nothing was excluded on assumption. Estate admission posture: zero unguarded surfaces, public surfaces correct-by-design with in-byte reasoning, the two helper-mediated planes (document access, legal version access) both verified to enforce org-binding at the query layer rather than trusting caller context.
