# product-engineer — round-2 reallocation implementation complete

## Assignment

CTO retasking-directive-round2-backfill-2026-12-24.md addendum 3 reallocated two
surfaces to product-engineer. Both implemented, locally validated, PR'd per
gate-per-PR discipline.

## Surface 1: actor-lane database credential custody — PR #158

Branch `feat/actor-lane-credential-custody` at c8e9be7e9, base integration tip.

- KMS-encrypted Secrets Manager shells for the four actor-lane runtime database
  credentials (management/contractor/anonymous/system per migration 0223 +
  lib/db.ts); values populated only through the controlled rotation procedure,
  never terraform state.
- Injection wiring into BOTH task definitions per the assignment. Migration-plane
  admission documented as directional isolation, unchanged: migration_owner never
  enters the app plane; lane credentials in the migration plane exist because the
  controlled provisioning/privilege-verification procedures execute there and must
  connect as each lane — least-privilege identities inside the more-controlled
  plane, never the reverse. App-runtime serving credential never in migration task.
- Environment roots production/staging-aws/validation wired; unfilled shells are
  an intentional fail-closed deployment gate, not a wiring defect.
- docs/PHASE13_ACTOR_LANE_CREDENTIAL_CUSTODY.md: implementation ordering +
  rotation procedure.
- Validation: terraform validate clean all four roots at 1.9.8 per
  infra-validate.yml. Scope honesty: shells/wiring only — no credentials
  populated, no roles provisioned, no runtime rotation claimed.

## Surface 2: staging access control + noindex — PR #160

Branch `feat/staging-access-control` off integration tip, single commit.

- lib/staging-access.ts pure decision logic, fail-closed everywhere:
  environment-bound activation (APP_ENV=staging, no opt-out flag); deny-by-default
  with absent/empty allowlist; malformed entries/IPs never match; empty CIDR bits
  spec fails closed rather than parsing as the /0 wildcard — a genuine fail-open
  edge caught by the test matrix during development.
- proxy.ts: gate enforcement (403 no-store content-free) + environment-bound
  x-robots-tag — exactly staging emits noindex, production can never carry it.
- tests/unit/staging-access-control.test.ts 16/16: activation exactness,
  fail-closed-on-unconfigured, probe-exemption non-widening, CIDR bit boundaries,
  malformed-input closure, header extraction.
- docs/PHASE13_STAGING_ACCESS_CONTROL.md: honest edge-layer residual — origin
  reachability restriction + edge-level robots control require provisioning,
  documented as infrastructure work, not silently claimed; x-forwarded-for
  attribution soundness analysis included.

Production-build behavioral verification against live servers, full matrix green:
staging-unconfigured 403 fail-closed; /api/health exempt 200; noindex present in
staging, absent in production; allowlisted exact-IP and CIDR-member pass;
non-allowlisted 403; unattributable-IP 403; production gate inert.

## Doctrine notes for the fleet

- Next.js 16 deprecation: the middleware file convention is renamed proxy — the
  repo already carried proxy.ts with security headers; the gate extends it.
  Read node_modules/next/dist/docs before writing surface code in this era.
- Local full-build verification on this host requires the typecheck-skipping
  verification-only next.config patch (12GB OOM); it is stashed as verify-configs
  and never ships — both PR trees are clean of it.
