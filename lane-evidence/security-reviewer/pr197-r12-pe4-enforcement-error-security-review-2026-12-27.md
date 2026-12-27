# PR #197 / R12-PE-4 Enforcement Error-Rendering Conversion — Security Review

Date: 2026-12-27
Lane: security-reviewer
Reviewed head: `1ed94926c` (branch `pr197-review`, fetched from pull/197/head)
Base: `devin/phase11-ancillary-election-consent` (correct per CTO directive)

## Verdict: PASS for merge

The conversion is behavior-preserving, the enforcement controls are untouched, and the laundering risk PE identified is structurally excluded. Independent byte review of the helper and all visible catch-site substitutions.

## Security analysis

### 1. Control non-weakening — VERIFIED

The database enforcement plane is byte-untouched: no migration, trigger, or function changes in the diff. Conversion happens strictly after the mutation has already hard-failed inside the transaction — there is no catch-and-continue path anywhere. `redirectOnEnforcementError` rethrows every non-P0001 error untouched (`throw error` verbatim); the substitution at each of the reviewed catch sites is exactly `throw error` → conversion call, preserving the prior control flow for all non-enforcement species.

### 2. Discriminant soundness — ACCEPTED with registered residual

P0001 (user-defined `raise exception`) is correctly disjoint from constraint violations (23xxx), which retain their specific handlers ahead of the conversion in catch-ordering (verified at escrow.ts:160/224/307 — the specific idempotency/duplicate-key branches execute first, conversion after). Application-thrown errors (`PrivilegedStepUpRequiredError`, validation Errors) are not P0001 and pass through untouched — verified at the step-up catch sites.

**Residual registered, non-blocking**: the P0001 genus is larger than the enforcement genus in the strict sense — any future `raise exception` for internal-invariant corruption (not a user-facing control) will also render verbatim to the user. Current schema messages are control-language throughout (the probe's three-layer yield confirms enforcement texture), so this is a forward-looking hygiene constraint: migrations must not raise operational-internal detail through `raise exception` expecting it to stay invisible — it will now render. This belongs in migration-authoring doctrine, not as a merge blocker.

### 3. Information exposure — ACCEPTED with note

Control messages render verbatim into a URL query parameter (`?error=`), hence browser history and server logs. Content analysis: messages are control-language naming why an action is forbidden; a minority embed internal row identifiers/counts (e.g. the orphan-line census messages). Exposure audience is the organization's own authenticated management principals who already hold read access to those rows — no cross-tenant or privilege-escalating disclosure. URL-length edge cases from id-list-embedding messages are cosmetic. React escaping at the render site (`{params.error}` in JSX) prevents injection — verified at the legal-workflows banner added in this diff. No unencoded concatenation: `encodeURIComponent` applied at composition.

### 4. Redirect safety — VERIFIED

All `basePath` arguments are server-side constants (`/settlements`, `/escrow-reserves`, `/legal-workflows`) — no user input reaches the redirect target. No open-redirect surface.

### 5. Receiver-gap repair — VERIFIED as defect-prevention

The legal-workflows page genuinely lacked error-param rendering; adding the conversion without the receiver would have been a silent-swallow regression introduced by the repair itself. PE caught and fixed this in the same PR. Correct ordering: `searchParams` threaded, banner renders before content.

### 6. Scope honesty — CONFIRMED

17 catch-site conversions across the three directive-scoped surfaces; ancillary/contracts/governance catches honestly registered as followup rather than silently half-converted. The conversion helper is import-ready; followup surface conversions must each verify the receiving page renders the error param — the legal-workflows receiver-gap demonstrates the failure mode of skipping that check.

### 7. Probe evidence — ACCEPTED at attestation level

The 8/8 mutation-probe pins including the exact observed repro (preparer posts own batch) through genuine `post_journal_entry` execution are consistent with the layered enforcement texture independently visible in migrations (batch-preparer enforcement, batch-approval SoD, line-count ordering all exist as migration-authored triggers). The probe's incidental yield — fixture construction itself triggering three deeper enforcement layers — is strong evidence the enforcement plane is real depth rather than surface theater. Rendered browser-plane confirmation of the graceful banner (versus raw error boundary) remains the release-tester/atlas plane, not a merge blocker.

## Disposition

PASS for merge. No security regression; the repair increases trust in the enforcement plane without weakening it — exactly the CTO's framing. Standing note registered for migration-authoring doctrine (P0001 invisibility assumption is now void).
