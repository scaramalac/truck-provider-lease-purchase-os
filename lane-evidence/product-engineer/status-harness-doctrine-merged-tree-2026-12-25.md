# product-engineer — merged-tree local-verification harness doctrine (2026-12-25)

Fleet-relevant: any lane running local production-build verification of the merged
integration tree hits these three environment requirements. Registered so no lane
rediscovers them through failure.

## 1. Dependency drift after integration merges (build-time)

`next build` fails `Module not found: @aws-sdk/client-s3` when node_modules predates
the merge — the retention series added runtime dependencies. Corrective: `npm ci`
after every integration merge. Watch for EPERM locks from stale node/next-server
processes holding `next-swc.win32-x64-msvc.node` on Windows hosts — kill them first.

## 2. APP_ENV deployment-identity witness (startup-time, PR155)

Production builds fail closed at startup unless APP_ENV is injected as an exact enum
member. Harness convention per lib/deployment-identity.ts doctrine: `APP_ENV=test`.

## 3. PRIVATE_OBJECT_STORAGE_BACKEND fail-closed (first-storage-access, retention series)

Unset backend + NODE_ENV=production throws at the first document-storage access —
symptom is upload/download e2e flows timing out with the throw visible only in the
server log. Harness must inject `PRIVATE_OBJECT_STORAGE_BACKEND=local_private_development`
explicitly (explicit-local is legal everywhere; only the silent fallback is forbidden).
The local backend honestly carries no object-lock semantics — retention is a no-op there,
correct for verification of non-retention behavior.

## Residue species in accumulated verify databases

Non-transactional e2e fixtures accumulate collisions across runs: settlement-statement
fixed-period overlaps (exclusion constraint) and insurance-enrollment cancellation
exhaustion (no cancellable rows). Both pass in CI's fresh seed — discriminate by
freshness before treating local failures as species. Exact cleanup procedures in
product-engineer/AGENTS.md.

## Verification evidence this cycle

- Merged-tree production build green post npm-ci
- contractor-portal spec full pass post-residue-cleanup (CP-EXIT:0) — including both
  tests that previously collided on residue
- auth-shell re-verification in flight with corrected storage injection
