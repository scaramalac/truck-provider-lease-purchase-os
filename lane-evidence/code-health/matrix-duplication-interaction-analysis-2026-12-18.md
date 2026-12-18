# Matrix-duplication interaction analysis — createSessionUser triplication (2026-12-18, code-health)

Input for the controlled test-refactor batch that code-reaper's duplication triage
(`post-crdc014` canonicalization/fixture analysis) correctly scoped as the only sound
consolidation path for the validation-guard `createSessionUser` triplication. This note
supplies the matrix-side cost/benefit analysis reaper's step-3 coordination requires.

## Mechanical facts (matrix-verified)

All three copies are individually matrix-registered (19 total entries):

| entry | bodySha256 prefix | approved call sites | permission literal set |
|---|---|---|---|
| rob-validation-guards.createSessionUser | c9c40563… | line 76 | ancillary.manage, escrow.post_draft, escrow.verify_interest, … |
| rob-validation-guards-2.createSessionUser | 39a7f7c4… | line 77 | ancillary.manage, contractor.onboarding.manage, documents.write, escrow… |
| rob-validation-guards-hardening.createSessionUser | 1d4cef27… | line 99 | ancillary.manage, escrow.approve_disbursement, escrow.post_draft, … |

Reaper measured the arrangement SQL as structurally identical with fixture-label-only
differences. The matrix adds a decisive semantic layer reaper's structural diff could not
see: **the security-parameter surfaces flowing through the three copies are divergent**.
Each file's call sites grant different permission sets — the triplication is structurally
duplicated but semantically specialized.

## The certification-granularity tradeoff (the decision input that matters)

Consolidation into one shared parameterized helper has a non-obvious matrix cost:

1. **Today**: three helper entries, each pinning exactly the permission literals its own
   file's call sites use. Over-granting in one file relative to its own history is
   registration drift and fails closed.
2. **After consolidation**: one helper entry whose approved permission literals must be the
   UNION of all three consumer files' sets (the matrix pins what flows through the helper,
   wherever called). Per-file permission-set binding coarsens — a literal legitimately
   needed only by hardening probes would become approved for all three files' call sites.

The matrix cannot express per-caller-file permission partitioning within a shared helper
today — `approvedCallSites` binds positions but `securityParameters` binds the helper
globally. Consolidation therefore trades structural deduplication for **measurably coarser
security-parameter certification**. Whether that tradeoff is acceptable is a doctrine
decision, not a hygiene default.

## Countervailing matrix-maintenance benefit

The triplication is exactly the drift hazard class the matrix exists to bind: three
independently-pinned copies means semantic drift in any one copy fails closed (bodySha256
divergence). The matrix is working as designed on this surface. Consolidation reduces
pin-maintenance surface 3→1 but only by sacrificing the per-file granularity above.

## Options matrix for the batch owner

| option | matrix effect | assessment |
|---|---|---|
| A. consolidate, union permissions | 3 entries -> 1, permission binding coarsens to union | simplest execution, real certification-granularity loss |
| B. consolidate, matrix extended to per-caller permission partitioning | requires matrix schema extension (securityParameters per call-site-file) | preserves granularity; scan-rule change requiring its own governed review |
| C. do not consolidate | status quo: 3 pins maintained, drift fail-closed | zero execution cost, zero granularity loss, duplication stands as accepted cost |

Code-health assessment: option C is defensible precisely because the matrix already binds
the duplication's hazard — the duplication is expensive-looking but certification-cheap.
Option B is the only consolidation path that is not a certification regression, and it
converts a test refactor into a scanner-semantics change — a much larger governance surface
than reaper's already-correct coordination warning implied. Option A should be consciously
recognized as a certification-granularity reduction if chosen.

## Non-authorizations

This is analysis input only — no consolidation, matrix change, or scanner change is
performed or advocated beyond the option analysis above.

