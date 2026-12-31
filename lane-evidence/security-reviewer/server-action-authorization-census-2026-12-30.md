# Security Reviewer — Server-Action Authorization Consistency Census (2026-12-30)

**Verdict: PASS — uniform guard coverage across 129 exported server actions; zero unguarded mutations; guard machinery enforces real permissions with a subtle dual-role laundering defense.**

## Method

Per-function scan (not per-file — per-file counts can hide bare functions): every exported async action in `lib/actions/*.ts` examined for guard execution in its head or delegation to a guarded helper, then the guard machinery itself byte-verified.

## Results

- **129 exported actions scanned; 126 guard-covered; 3 uncovered — all correct by design**: `loginAction`, `logoutAction`, `requestPublicPasswordResetAction` — the pre-authentication ceremonies, which must be anonymous-reachable
- Apparent counterexamples dissolved on inspection: `approveFinancialScenarioAction`/`archive`/`delete` have bare heads because they delegate to `transitionScenario`, which itself executes `requireManagementContext(permission)` before any mutation — coverage through composition, correctly centralized
- Permission granularity is genuinely fine: distinct codes per mutation class (`settlement.correct` vs `settlement.approve`, `escrow.post_draft` vs `escrow.approve_disbursement`, `finance.scenario.create` vs `.approve`) — the separation-of-duties substrate transport execution-proved at the reversal plane is wired at the action plane, not just the data plane

## The guard machinery itself — byte citations

`lib/auth/guard.ts`:
- Line 23: `requireManagementContext` enforces `hasPermission(context.managementPermissions, requiredPermission)` → `/forbidden` — real permission enforcement, not merely management-status checking
- **Lines 17-22 carry the subtle correct call**: management-surface admission evaluates the **management-provenance permission set only**, because the union set includes contractor-role grants — a dual-role user (management + contractor personas) must not launder contractor-provenance permissions into management admission. The comment shows the estate reasoned about the confused-deputy shape explicitly. This is the exact inverse of the anonymous-plane census's enumeration-over-exclusion lesson, correctly applied: admission is over a positively-derived provenance-filtered set
- Line 37: the non-management path enforces against the union set — correct asymmetry (contractor surfaces don't need provenance filtering because contractor permissions are the maximum a contractor can hold)

## Registrations

None. The plane is correct. Honest scope note: this census verifies guard PRESENCE and machinery correctness; whether each action's chosen permission code matches its blast radius (e.g., whether `performance.manage` is too coarse for what it gates) is a permission-granularity question registered but not adjudicated — the codes observed are fine-grained in the money planes and coarser in read-model planes, which matches risk proportionality.
