# Code Health — Gate-C scan hardening: arrangement parameter/call-site matrix (2026-12-17)

**Assignment:** CTO V5 workstream 1 — scan hardening backlog, parameter matrices for Gate-C registration quality.
**Doctrine source:** Pluto scan-318..336 adjudication ("Scanner blind spot requiring follow-through … extract and pin static parameter/call-site matrices for registered arrangement helpers, or require a machine-readable registration field enumerating approved helper callers and static permission literals") and scan-349..359 adjudication ("Machine-readable parameter/call-site matrix pinning remains the correct scanner-hardening follow-up").
**Landing:** `a198788` — `feat(gate-c): arrangement-helper parameter/call-site matrix`.

## What shipped

| artifact | purpose |
|---|---|
| `scripts/gate-c-parameter-matrix-scan.ts` | scanner check: AST-exact observation of arrangement helpers — normalized body sha256, call-site enumeration, static literal extraction, email-domain extraction — evaluated fail-closed against the pinned matrix |
| `scripts/gate-c-parameter-matrix.ts` | the machine-readable pinned matrix: 5 entries covering the adjudicated arrangement-helper surface of scan-318..359 |
| `tests/unit/gate-c-parameter-matrix.test.ts` | 11 tests: real-tree zero-violation validation + 9 positive controls + well-formedness |
| `lane-evidence/code-health/tools/emit-matrix-observations.ts` | mechanical matrix regeneration tool (re-pinning machinery) |
| `lane-evidence/code-health/parameter-matrix-ground-truth-2026-12-17.txt` | raw extraction output used to seed the matrix |

## The four blind spots closed

Per the adjudications, exact SQL hashes do not bind:

1. **Runtime parameter values** — e.g. the shared `role_permissions` insert hash is unchanged whether a caller grants `governance.manage` or `auth.control_plane.admin`. → Matrix pins the exact approved static literal sets (`permissionLiterals`, `roleLiterals`) per helper. Any literal outside the approved set = `unapproved_permission_literal`/`unapproved_role_literal` violation.
2. **Future call-site expansion** — shared helpers can acquire new callers with zero SQL-text drift. → Matrix pins the exact call-site set (line + enclosing function). New caller = `unapproved_call_site`; removed caller = `missing_approved_call_site` (stale-matrix drift); both directions fail closed.
3. **Non-static arguments** — a caller passing a computed/variable permission array defeats literal pinning silently. → Fail-closed `nonstatic_security_argument`: only statically resolvable literals are ever approved.
4. **Helper semantic drift beyond SQL text** — e.g. email template mutation, password-source change, added side effects with unchanged SQL strings. → Normalized helper-body sha256 pin (`helper_body_drift`), plus `emailDomains` extraction enforcing reserved synthetic identity domains (`example.invalid`, `synthetic.test`) regardless of hash.

## Matrix contents (extracted mechanically at `c9f0c01`, not hand-written)

| helper | pinned grants | call sites | notes |
|---|---|---|---|
| `admin-optimistic-concurrency.createSessionUser` | `governance.manage`, `finance.scenario.approve/archive/delete`, `operations.kpi.manage` | 3 | scan-329..336 surface; bespoke role per test |
| `admin-optimistic-concurrency.createGovernanceSession` | — (wrapper) | 4 | indirect arrangement surface made visible |
| `escrow-interest-concurrency.createSessionUser` | roles `accounting`, `financial_controller` | 4 | scan-327/328; grants **pre-existing production role definitions** — the highest-severity expansion surface |
| `settlement-floor-lifecycle-actions.createContractFreightFixture` | — (`company_owner` hash-bound in SQL) | 9 | scan-350..354; domain `synthetic.test` pinned |
| `general-ledger-export.createBaseFixture` | — (permissions hash-bound in SQL) | 5 | scan-318..326; transitive wrapper surface pinned |

## Positive controls (non-vacuity proof)

`tests/unit/gate-c-parameter-matrix.test.ts` — **11/11 pass** (verbatim: `Test Files 1 passed (1), Tests 11 passed (11)`, duration 24.62s):

- real-tree zero violations (baseline correctness of pins)
- negative control: unmutated copy → no violations
- permission broadening at approved call site → detected
- new call site → detected
- non-static permission argument → detected
- helper body drift with unchanged SQL text → detected
- realistic email domain (`contractors.realworldops.com`) → detected (domain + body drift)
- removed call site → detected (stale-matrix direction)
- role broadening to `company_owner` in escrow variant → detected
- renamed/missing helper → fail-closed `helper_missing`, never vacuous pass

## Scope boundaries (honest)

- **Coverage is the adjudicated arrangement surface** (scan-318..336, scan-349..359 approvals). The registry carries ~360 entries; extending matrix coverage to every shared arrangement helper repo-wide is follow-up work, mechanically supported by the same tooling.
- **Invariant-probe registrations (scan-355/356/358/360/362/363/364)** are outside arrangement-matrix scope by doctrine — they await Security's invariant-probe reclassification path, not arrangement pinning.
- **scan-349 env-derived passwords** cannot be statically pinned by construction; protection is the helper-body hash pinning the derivation pathway (`process.env.SEED_CONTRACTOR_PASSWORD || ownerPassword` → bcrypt) plus the existing qualified approval. Residual risk documented, not closed.
- **Line-number pinning** inherits the registry's exact-line fragility: any line-shifting edit to a pinned file forces re-pinning. This is deliberate fail-closed behavior matching Gate-C registry doctrine; re-pinning is mechanical (`emit-matrix-observations.ts`) but requires adjudication when semantics changed.
- **Enforcement path:** the unit test runs in the repo vitest suite (CI validation). Integration into the `generate-gate-c-scan-artifact` release artifact is a follow-up hardening step, not yet wired.

## Typecheck corroboration

`tsc --noEmit` over the tree including the new modules: see `tsc-matrix-corroboration.txt` (artifact committed alongside).
