# CO10 Growth Partners & Shared Strata IP Governance — Deep Verification

Lane: DANA  
Date: 2026-12-18  
Branch/HEAD at execution: `devin/phase11-ancillary-election-consent` / `a1182e1e9f55e8d1d645cea13d7f1e0d05b6cb90`  
Canon refreshed before execution: `pin-ratification-and-authority-designation-2026-12-18.md`; `gmr3-unsatisfiability-cig004-adjudication-2026-12-18.md`; `staging-v2-landing-authorization-2026-12-18.md`  
Freeze posture: no product-surface edits; lane evidence only.

## Bottom line

**CO10 overall verdict: FAIL — canon acceptance evidence absent / implementation incomplete.**  
This is not a finding that the existing legal or organization-isolation machinery is weak. The adjacent machinery is substantial and several narrow controls passed. It is a finding that the exact CO10 commercial-partner, tenant-boundary, entitlement, tenant-lifecycle, cross-company-IP, and exact-release-security acceptance objects are not present as executable implementation evidence at the audited SHA.

Zero static hits are treated as **evidence gaps**, not proof that no differently named capability exists. Here, however, the CO10 acceptance vocabulary is exact and the scan covered both implementation/legal assets and docs; the absence of both implementation and planning hits is material.

## Mechanical artifacts

| Artifact | SHA-256 | Result |
|---|---:|---|
| `lane-evidence/dana/probe-co10-partner-ip-positive.mts` | `027f17e74138ed66962faa1108dfbe7f1d8d865ef982753c19bcb9ee6f3a068e` | probe source |
| `lane-evidence/dana/probe-output/co10-partner-ip-positive.json` | `e67edefb6e2045f3bab749826adf16f009a8895bd51af17876791d263dde12c0` | **PASS**, 5/5 positive control groups |
| `lane-evidence/dana/probe-co10-partner-ip-static.mjs` | `c9d4d54b7ead8f741743bcd2c32ce70ef0d496ead37a78e6045071fe132d9225` | probe source |
| `lane-evidence/dana/probe-output/co10-partner-ip-static.json` | `87bf670745701a0054169c8b9766c728e85ee33626aa45ab2fb987db2cf90eee` | 691 implementation/legal-asset files + 93 docs files; expected adjacent needles all present |
| `lane-evidence/dana/probe-output/co10-legal-pure-vitest.txt` | `85d10844d0dd055081c5e071e69fb37b18be9163982c3235be666341f2a6d603` | **2/2 files, 14/14 tests passed** |
| `lane-evidence/dana/probe-output/co10-legal-parity-targeted-vitest.txt` | `274a3a9acf491726902784071a79f2a43747cd526b0e754eaf6ea3c0e272851d` | **1/1 file, 2 targeted tests passed**, 41 unrelated heavy tests skipped |
| `lane-evidence/dana/probe-output/co10-db-vitest-attempt.txt` | `621a7ae341cd51b6ec3a589605acd5689e1333c7459253ac090d51a5f658d621` | 1 passed / 24 failed before assertions due local env; **INCONCLUSIVE**, not a product failure |

Reproduction commands:

```bash
npx tsx lane-evidence/dana/probe-co10-partner-ip-positive.mts
node lane-evidence/dana/probe-co10-partner-ip-static.mjs
npx vitest run tests/unit/phase11-legal-manifest.test.ts tests/unit/legal-workflow-rules.test.ts
npx vitest run tests/unit/legal-parity.test.ts -t 'verifies ZIP members against artifact hashes|preserves and detects mutations to approval and execution status semantics'
npx vitest run tests/unit/auth-control-plane-foundation.test.ts tests/unit/legal-execution-gates.test.ts tests/unit/signature-webhook-hardening.test.ts
```

The final command requires a valid DB/auth environment. On this host it fails before assertions with `DATABASE_URL` and `AUTH_SECRET` undefined; one test not requiring those paths passed. No DB/RLS/browser behavior is certified locally.

## Positive controls executed

### 1. Legal execution boundary — narrow PASS

Machine-executed facts:

- The 49-document legal manifest contains exactly 49 documents.
- Every document has execution approval `not_approved`.
- Every document has attorney approval `pending`.
- Every document carries `licensed_counsel_review_required` as a blocking exception.
- Missing privacy disclosure, electronic-communication consent, and electronic-signature/E-SIGN consent document families are explicit blocking gaps.
- The approval/execution status validator accepts a synthetic draft-only/non-executable manifest and detects mutations that would make it executable, signature-eligible, attorney-waived, or approved.

Corroborating Vitest:

- `tests/unit/phase11-legal-manifest.test.ts` and `tests/unit/legal-workflow-rules.test.ts`: **14/14 passed**.
- Targeted `tests/unit/legal-parity.test.ts` controls: **2/2 passed**.

### 2. Deterministic applicability and execution blocks — narrow PASS

Machine-executed facts:

- Complete synthetic transaction facts still produce `activationBlocked=true`.
- Privacy and E-SIGN workflow blockers are present.
- Every required or conditionally required document in the probe population is execution-blocked and counsel-review-blocked.
- Resolution hashes are deterministic for identical facts and change when authoritative facts change.
- Missing authoritative facts produce `awaiting_information`, not silent omission.
- Contradictory equipment facts do not bypass population restrictions.

### 3. Legal artifact integrity — narrow PASS

Machine-executed facts:

- Exact lease-purchase source text is accepted.
- A one-digit financial mutation is detected.
- Added conflicting waiver language is detected.
- Valid synthetic ZIP artifacts match their hashes.
- A substituted ZIP member is detected by hash mismatch.
- Missing DOCX/PDF members are detected structurally.

This is strong reproducibility/anti-substitution machinery for generated legal artifacts, but it is **not** evidence of a signed historical production contract remaining reproducible after a draft policy change.

### 4. Commercialization/security planning boundaries — documented PASS, implementation not certified

Machine-checked documentation facts:

- `docs/phase18-bi-saas-architecture-spec.md` labels itself a planning document.
- It states that the platform is already multi-tenant in schema but single-carrier in operation.
- It prohibits cross-tenant aggregate tables in the single-carrier phase.
- It states that the legal document package is not licensable without counsel disposition.
- It explicitly authorizes no KPI publication, multi-tenant onboarding, licensing, or commercialization activity.
- `docs/phase19-extreme-qa-plan.md` includes cross-organization read/write and RLS-bypass adversarial taxonomy and states that the plan authorizes nothing.
- `docs/counsel-decision-matrix-rr026.md` states that every legal-package document remains execution-blocked/counsel-review-required and is not legal advice.

These are honest planning and boundary controls. They are not executed commercial tenant isolation proof.

### 5. Organization-selection source primitives — static PASS, runtime INCONCLUSIVE

Machine-checked source facts:

- `app/select-organization/page.tsx` labels organization selection as an explicit tenant boundary and states reauthorization against membership on every request.
- `lib/auth/session.ts` calls `auth_select_session_organization` and `auth_session_access_context`.
- `lib/auth/guard.ts` carries the selected organization into management/contractor context checks.
- Migration `0225` gates organization selection through active organization membership and audits `auth.organization_selected`.
- Migration `0230` enables/forces row-level security on auth control-plane tables.

The DB-backed tests that would prove these behaviors (`auth-control-plane-foundation`, `legal-execution-gates`, `signature-webhook-hardening`) could not execute locally because required environment variables are absent. Verdict: **INCONCLUSIVE** for runtime behavior.

## Static acceptance scan

Scanned 691 implementation/legal-asset files (`app`, `lib`, `db`, `tests`, `scripts`, `legal-package`) and 93 docs files.

Exact CO10 acceptance literal hits:

- Implementation/legal assets: **0**
- Docs: **0**

Co-occurrence results:

- Commercial tenant/entitlement/transaction/server-side implementation: **0 files**
- Capability/entitlement matrix implementation: **0 files**
- Cross-company IP register implementation: **0 files**
- MoveStrata source/IP reuse prohibition implementation: **0 files**
- Tenant deletion/provider revoke implementation: **0 files**
- Commercial read-only transaction gate co-occurrence: **0 files**
- Organization-selection runtime co-occurrence: **4 files** (adjacent auth control-plane implementation/tests)
- Tenant-isolation adversarial plan in docs: **1 file** (`docs/phase19-extreme-qa-plan.md`)

One `partner/conflict/disclosure` co-occurrence exists in `legal-package/documents-data.json`; it is legal-package content, not a partner-conflict operating control or acceptance test.

All expected adjacent-surface needles were present; the scan's `missingExpectedSurfaceNeedleCount` is zero.

## Phase-level verdicts

### Phase 11 — legal and disclosure compatibility for intelligence and partners

**Verdict: PARTIAL positive evidence; full acceptance FAIL/INCONCLUSIVE.**

Passed narrowly:

- Legal package remains execution-blocked and counsel-review-required.
- Missing privacy/electronic-consent/E-SIGN families are explicit blockers.
- Deterministic applicability and artifact-substitution controls pass.
- Counsel matrix and legal research register preserve professional-review boundaries.

Not proven or absent:

- Signed historical contract reproducibility after draft policy changes: **INCONCLUSIVE** — requires DB/runtime evidence.
- Unapproved signature template remains disabled: adjacent execution blockers strongly support this, but live lifecycle proof is **INCONCLUSIVE** locally.
- Data-use authorization/partner disclosure machinery as a partner-facing CO10 surface: **FAIL — evidence absent** beyond general missing-consent blockers.
- Partner referral involving regulated activity remains disabled: **FAIL — no implementing surface found**.
- Explicit attorney/CPA review identification exists in counsel documentation, but it is not proof of completed professional review.

### Phase 15 — human SOPs for intervention and partner operations

**Verdict: FAIL — exact acceptance evidence absent.**

The exact tabletop scenario vocabulary for affiliated partner proposals, unsupported providers, partner conflicts, load-contribution validation, and routing to authorized owners produced zero exact implementation/docs hits in this scan. Prior Dana tranches likewise found no executed tabletop matrix. Planning or generic SOP material is not execution evidence.

### Phase 18 — commercial intelligence versus internal transactional boundary

**Verdict: FAIL — commercial boundary implementation evidence absent; adjacent single-carrier organization controls are partial only.**

Positive adjacent facts:

- Organization selection is explicit and membership-governed in source.
- Auth control-plane forced-RLS machinery exists.
- Signature webhooks are organization/endpoint/secret bound in source.
- Phase 18 planning correctly distinguishes schema multi-tenancy from single-carrier operation.

Blocking gaps:

- No commercial capability/entitlement matrix implementation found.
- No feature-flag-off server-side transaction denial proof found.
- No tenant deletion/provider revoke future-access control evidence found.
- No two-tenant same-load-number/separate-ledger acceptance evidence found.
- No proof across APIs, jobs, caches, exports, or AI retrieval found.
- No commercial-intelligence-only customer transaction restriction implementation found.
- No cross-company IP register or MoveStrata reuse prohibition implementation found.

DB-backed tenant/RLS proof remains **INCONCLUSIVE locally** due missing environment; even if executed, it would not by itself satisfy the commercial entitlement and packaging portions of CO10.

### Phase 19 — exact-release security and quality addendum

**Verdict: FAIL as executed acceptance evidence; planning surface present.**

`docs/phase19-extreme-qa-plan.md` is a real adversarial-test plan and includes the required tenant-isolation classes. It expressly authorizes nothing. No exact-SHA execution evidence was found for the full CO10 addendum matrix covering cross-tenant APIs/jobs/cache/vector retrieval, privilege escalation, audit tamper, duplicate posting, malicious source content, approval bypass, secret leakage, restore, immutable corrections, missing-data unavailability, and no real funds/legal events. Local DB-backed security tests were not executable.

### Later phases 20, 24, 26–29, 31–33, 35–40

**Verdict: DEFERRED as required by CO10.** Absence of implementation is consistent with the change order and is not treated as a product defect.

## Overall CO10 verdicts

| Control objective element | Verdict |
|---|---|
| Draft-only legal package execution blocking | **PASS — narrow pure/synthetic scope** |
| Legal artifact hash/substitution integrity | **PASS — narrow pure/synthetic scope** |
| Deterministic legal applicability and counsel blockers | **PASS — narrow pure scope** |
| Organization-selection and control-plane RLS source primitives | **Static PASS; runtime INCONCLUSIVE** |
| Signature webhook organization/endpoint binding | **Static surface present; runtime INCONCLUSIVE** |
| Commercial entitlement/capability matrix | **FAIL — no implementing surface found** |
| Feature-flag transaction authority boundary | **FAIL — acceptance evidence absent** |
| Tenant deletion/provider revoke future-access stop | **FAIL — evidence absent** |
| Two-tenant same-load-number isolation acceptance | **FAIL — evidence absent** |
| API/jobs/cache/export/AI retrieval cross-tenant proof | **FAIL — evidence absent** |
| Commercial-intelligence-only transaction prohibition | **FAIL — evidence absent** |
| Partner referral/regulated-activity disablement | **FAIL — evidence absent** |
| Partner conflict/affiliated-partner tabletop execution | **FAIL — evidence absent** |
| Cross-company IP register / MoveStrata reuse prohibition | **FAIL — evidence absent** |
| Exact-release security/quality addendum execution | **FAIL — acceptance evidence absent** |
| DB-backed legal execution/auth/RLS behavior | **INCONCLUSIVE locally** |

## Dana conclusion

CO10 is **not canon-satisfied at this SHA**. The strongest positive evidence is defensive in nature: the legal package cannot presently be treated as approved/executable under the pure manifest controls, artifact substitution is detectable, counsel review remains blocking, and organization selection is explicitly membership-governed in source. Those controls are important prerequisites, but they do not implement or verify the commercial partner/tenant boundary CO10 requires.

Dana does not claim live tenant isolation, legal execution, professional approval, commercial readiness, or exact-release security validation from this local evidence.
