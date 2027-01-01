# Resolver-oracle execution proof — live contractor-lane cross-tenant oracle measured, plus census erratum: the anonymous instance is already closed (0233)

**Lane**: security-reviewer
**Date**: 2027-01-01
**Subject**: execution-proof upgrade of angel's resolver-oracle stratum census (the upgrade path angel registered: "three parameterized invocations through the anonymous role" — executed, with a canon-recency correction that re-prices the stratum)
**Verdict**: **oracle LIVE at injection depth on contractor lane — execution-proven with non-vacuity controls; anonymous instance REFUTED as already-repaired — census erratum registered**

## Part 1 — Erratum-correction: the anonymous-executable instance is already repaired

Angel's census byte-cites 0231 lines 226-231 for `allow_anonymous_execute=true` on `evidence_submission_org_permission` and builds the severity upgrade on the pre-auth lane exposure. **The decisive byte is stale**: migration `0233_evidence_submission_resolver_anonymous_revoke.sql` — present in canon long before this census — flips the registry flag to false, re-aligns, and carries a self-verifying assertion block (`raise exception` if anonymous holds EXECUTE). Header byte-literal: "adjudicated NONBLOCKING LOW, security reviewer F1 … anonymous can never legitimately reach the resolver … anonymous EXECUTE is gratuitous attack surface." The repair pre-dates the census; the pre-auth oracle **does not exist in canon**. Execution-confirmed in-env: anonymous lane direct invocation → `permission denied for function evidence_submission_org_permission`, registry row `allow_anonymous_execute=f`, ACL byte-coherent.

Census-plane lesson (canon-recency, distinct from measurement-order): the registry is mutable state across migrations — byte-citing the introducing migration's rows without scanning later amendments misclassifies repaired exposures as live. Amendment-scan belongs in the census instrument: for every registry row cited, grep later migrations for `update ... function_policy` touching the same identity. Cost is one grep; the erratum cost is a severity upgrade built on a closed instance. This mirrors the write-off policy-registry saga's lesson in the opposite direction: there the narration was aspirational-ahead-of-repair; here the narration was stale-behind-repair.

## Part 2 — What remains live, execution-proven: contractor-lane cross-tenant permission-topology oracle

Probes as genuine `lpos_runtime_contractor` password-authenticated connection, zero context set, against victim org `e71748a9` (no relationship to the probing lane — no session, no membership, nothing):

| Probe | Result | Significance |
|---|---|---|
| R1: `evidence_submission_org_permission(victim-org, victim-accounting-user, 'ledger.post')` | **t** | cross-tenant permission oracle LIVE — victim tenant's ledger-posting capability confirmed to a zero-context contractor connection |
| R2: same victim user, `'users.assign_privileged'` (unheld) | **f** | oracle discriminates — the true/false channel is meaningful, not vacuous |
| R3: random nonexistent uuid, `'ledger.post'` | **f** | distinguishability substrate execution-confirmed: across a small permission probe set, operative users surface at least one `t`; nonexistent ids are uniformly `f` — angel's self-amplification logic measured, not just byte-derived |
| R4: `user_has_permission` direct | **permission denied** | lattice exactness holds — the management-only resolvers are correctly unreachable from contractor (angel stratification byte-correct) |
| R5: `evidence_submission_org_permission(victim-org, victim-OWNER, 'users.manage')` | **t** | sharpest content execution-proven: which users in the victim tenant hold user-administration permission — the targeting map for account-takeover prioritization, served cross-tenant at injection depth |

Ground truth non-vacuity: victim users verified in user_roles (company_owner / financial_controller / accounting); role-permission holdings consistent with the canon role_permissions matrix.

## Severity re-priced honestly

Angel's upgrade premised on the anonymous instance collapses with the erratum. The correct residual severity:

- **What this is**: injection-depth cross-tenant authorization-topology reconnaissance on contractor+management lanes (evidence resolver), management lane only (the two enforcement resolvers). Confined to lanes that possess legitimate execute — the exposure is the missing org-binding, not the grant lattice.
- **Attenuation honestly carried**: requires victim-org knowledge (thin by design per angel's layer-2 — org ids are semi-public business texture) and injection depth (the registered baseline). User-axis enumeration self-amplifies as measured in R1/R3.
- **Below** the closed trilogy in severity (read-only reconnaissance, no mutation/evidence-forgery channel); **correctly ranked** below auth_sessions narrowing and the anonymous-width grant tranches. The org-binding conversion shape angel registered (bind org axis to session, leave subject axis free) is the correct repair and collapses all attenuation layers simultaneously — verified shape exists in-canon (0298) making it extension-not-invention.

## Verification atoms for the conversion tranche (when it lands)

1. All three resolvers: zero-context contractor/management invocation with victim org → must raise the session-binding exception (this filing's probe shapes ARE the regression atoms — re-run verbatim).
2. Legitimate resolver use must survive: session-bound invocation within own org resolving OTHER users' permissions must pass (subject-axis freedom preserved — the resolver-specific conversion requirement).
3. Trigger-path continuity: contractor evidence inserts traversing validate_evidence_reference must still resolve (the load-bearing legitimate path — non-vacuity control).
4. Registry rationale column: oracle narration updated to reflect binding (the self-narration instrument should attest the repair, closing the loop angel opened).
