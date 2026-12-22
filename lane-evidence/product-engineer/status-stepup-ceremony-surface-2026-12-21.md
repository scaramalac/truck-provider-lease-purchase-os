# Status: R-4 step-up ceremony surface — enforcement path navigable end-to-end

**Lane**: product-engineer · **Date**: 2026-12-21 · **Branch**: `devin/phase11-ancillary-election-consent` (uncommitted per doctrine)
**Continuation of**: status-evidence-quality-r-items-2026-12-21.md

## Gap closed

The R-4 enforcement wiring as first landed made privileged actions impossible in
production — enforcement required step-up records but no application path existed to
create them. This session implements the capture surface, closing the loop exactly as
the C-2A presentation-approval form did for the signing gate.

### Machinery

- `lib/actions/step-up.ts` — `recordStepUpAction`: fresh TOTP code verified and consumed
  through the same replay-safe path as enrollment confirmation (`verifyTotpStep` +
  `auth_mfa_confirm`), then the step-up verification record is written on the management
  lane and audited (`auth.step_up_verified`). Invalid or consumed codes redirect before
  any recording; return path is open-redirect-protected.
- `components/step-up-form.tsx` — shared ceremony capture form.
- Refusal surfaces wired: `/settlements` (financial_approval), `/legal-workflows/[id]`
  (legal_execution), `/administration` (administrative_configuration) — the operator sees
  the refusal, completes verification inline, and retries the action. No new migration:
  management insert grant derives automatically from the runtime privilege policy registry.

### Operator-visible semantics extended

- `assignUserRoleAction`/`revokeUserRoleAction` step-up refusals converted from throws to
  controlled redirects, consistent with the other surfaces.
- signing controlled-error registry extended with `privileged-step-up-required`,
  `step-up-invalid`, `step-up-enrollment-missing`.

### Probes

`tests/unit/privileged-step-up-mfa.test.ts` gains R4-WIRED + R4-CEREMONY — binding
verify-before-record ordering, replay consumption, redirect safety, action-class
validation, audit evidence, and surface wiring. Honest classification: the ceremony
action's end-to-end behavioral verification depends on session infrastructure; the probe
is a wiring/ordering ratchet over the real sources, and the oracle itself is behaviorally
probed at the database layer (R4-DENIED/FRESH/STALE).

## Defects found and fixed during verification

1. **Controlled-error mapping corruption** — a bulk edit to `signing-action-errors.ts`
   leaked union-type members into the `controlledPrepareSigningErrorCode` return statement,
   breaking presentation-approval-refused mapping. Found by the SIGN-C2A probe suite doing
   exactly its job; fixed and re-verified.
2. **`'use server'` directive displacement** — prepended imports in `legal-workflow.ts` and
   `admin-users.ts` displaced the directive from line 1, which would break Next.js server
   action semantics at build time. Fixed.
3. Administration page `searchParams` made optional with default — test renders the page
   without props.

## Verification (isolated lane DB, sequential run to avoid documented load-induced flake)

Final sweep — 33/33 green across the six affected suites: privileged-step-up-mfa (6/6
incl. R4-CEREMONY), admin-users-cut-conformance (5/5), signing-gate-c2a (8/8),
settlement-reconciliation-approval, signature-lifecycle, legal-lifecycle-operations.
Intermittent failures observed during parallel batch execution were load-induced
artifacts (documented pattern on this host); sequential single-batch execution is clean.
