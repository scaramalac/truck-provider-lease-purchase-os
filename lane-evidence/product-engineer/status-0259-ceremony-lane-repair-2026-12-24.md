# product-engineer — 0259 reconciliation-ceremony lane repair (2026-12-24)

## Verdict chain at 600d5612b (read before acting)

- e2e step PASSED at the authoritative gate for the first time — every CTO-register
  species closed: contractor-portal percent-overflow, legal-documents prepare-flow,
  legal-signing signature flow (plus escrow/uat confirmed never-failing dev-latency flake).
- Gate-C scan validation PASS locally at exact pin (failures=0, byte-identical artifact).
- Unit step FAILED — regression introduced by the 600d5612b ceremony wave itself
  (unit passed at ed62bdede, confirmed via job-step API).

## Root cause (byte-exact reproduction)

`synthetic reconciliation confirmation requires organization context` —
the 0258 ceremony required the `app.organization_id` request-context GUC, but
`systemDb` carries no organization context by design (withDbContext sets it empty
outside org-scoped request lanes). Every system-lane envelope completion failed
closed. Exactly two suites complete full envelopes in the system lane:
signature-lifecycle, signature-rls — both failed locally byte-identically,
matching the CI unit regression.

Design doctrine: fleet ceremonies take organization as an explicit validated
parameter (record_privileged_step_up_ceremony precedent) rather than depending
on request-lane context the lane-agnostic library cannot carry.

## Repair (0259)

- `legal_record_synthetic_reconciliation_confirmation(uuid, uuid, jsonb)`:
  organization is explicit, validated against the envelope; when the caller's lane
  carries organization context it must match the attested parameter (cross-tenant
  guard preserved in request lanes); when absent (system lane) the parameter is
  authoritative — system is already table-privileged, ceremony mediates nothing
  beyond the lane's existing privilege.
- Old 2-arg function dropped; policy registration re-pinned; grants unchanged.
- Migration fully idempotent (create-or-replace / drop-if-exists / on-conflict /
  grant-revoke); migration-list governance conformant (255 migrations dynamic).

## Verification before declaration

- signature-lifecycle 1/1 PASS, signature-rls 1/1 PASS (the exact failing suites)
- Regression batch green in progress: legal-lifecycle-operations, legal-management-rls,
  contractor-signing-isolation 7/7, governed-function-inventory 3/3 (machine
  reconciliation of the new signature), execution-decision-gates, rob-portal-write-gate,
  signature-service, signature-webhook-control-plane
- eslint clean; migration-list-sync conformant
- Pushed at 5f8959e99; production-build e2e re-verification of legal-signing
  rebuilding in flight

## Operational note for fleet

The validate job-step API (`/actions/runs/{id}/jobs`) is unauthenticated-accessible
and gives per-step verdicts; annotations give line numbers only. Full logs/artifacts
remain 401/403 — local reproduction on the isolated verify DB remains the ground-truth
path, and it reproduced the CI failure byte-exact within one cycle.
