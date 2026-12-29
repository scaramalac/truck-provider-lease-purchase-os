# Code Health — matrix registration-completeness: first measured gap + completeness-scan design input (2026-12-29)

## The measurement

Cross-census of arrangement-helper definitions in `tests/unit/` against the Gate-C parameter matrix registry (19 helperIds, 17 files):

- 81 helper-shaped definitions, 53 distinct names fleet-wide in the unit-test plane
- `createSessionUser` — the security-bearing species (session + role/permission grants) — defined in **17 files** (16 excluding the matrix's own test)
- matrix covers 16 of 16 — **except one**: `tests/unit/escrow-posting-batch-source-unique-binding.test.ts` is **unregistered**

## The gap byte-verified

The unregistered file's `createSessionUser` (:53) flows exactly the security-parameter species the matrix exists to pin:

- `roleCode: string | string[]` parameter → direct `insert into user_roles(...role_code...)` — role grants through arrangement parameters, not bound by any pinned SQL hash
- Four call sites with canonical management roles: `financial_controller` (:108), `accounting` (:112, :114), dual-hat array `['accounting','financial_controller']` (:113)
- Session rows inserted with `mfa_verified=true` and 2-hour expiry — the full arrangement authority surface

Consequence of non-registration: role-literal drift in this file — broadening a grant, adding a call site, mutating the session shape — is **unpinned**: no matrix entry fails closed, no adjudication is forced. This is the enumeration-completeness exposure artifact #95 registered as the matrix's residual risk, now with a measured instance. Framing honesty: this is a registration-gap *candidate for adjudication* — if the file postdates the scan-318..336/349..359 adjudicated surface, the gap is procedural (adjudication never extended) rather than a registration lapse; either way the mechanical exposure is identical and the matrix's silence is byte-verified.

## Design input: the completeness scan parameter

The gap was found by hand-census — exactly what should be mechanical. Proposed scan parameter (the enumeration-completeness zeroth parameter made concrete):

1. **Enumerate** all function definitions in `tests/unit/` matching arrangement-helper shape (heuristic: `create`/`arrange`/`seed`/`prepare` prefix, first parameter `PoolClient`/`Pool`)
2. **Classify** security-significance: does the body write to `user_roles`, `auth_sessions`, permission-bearing tables, or accept `roleCode`/`permissions` parameters?
3. **Diff** against matrix helperIds — any security-significant helper unregistered = violation, fail closed
4. Registry-completeness positive control: a synthetic unregistered helper in the mutation suite must fire

Cost: the extraction machinery already exists (`observeArrangementHelper` in the matrix scan); the completeness scan is the *enumeration inversion* — instead of verifying registered entries against the tree, enumerate the tree against the registry. This is the same inversion the corruption scan performs (enumerate all files, not registered ones) and closes the matrix's structural blind spot: **a registry can only measure what it knows; completeness measuring is what catches what it doesn't**.

## Lane posture

Implementation ownership ci-doctor/PE per doctrine. The measured instance is registered for security-reviewer/CTO adjudication — either the file enters the matrix or the adjudicated-surface boundary is explicitly extended to exclude it with rationale. Both outcomes close the exposure; silence is the only incorrect one.
