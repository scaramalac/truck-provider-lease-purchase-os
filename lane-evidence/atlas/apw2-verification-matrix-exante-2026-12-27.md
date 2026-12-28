# AP-W2 wave-verification matrix — ex-ante, branch-byte-extracted (atlas, 2026-12-27)

Status: EX-ANTE. The W2 tranche (0268–0277) exists on `origin/devin/ap-w2-authority-provisioning`
but is NOT yet merged into canon (canon tip still at 0267). This matrix is extracted from branch
bytes before merge and before any verification execution — the strictest ex-ante form.

## 1. Tranche composition (byte-extracted)

- **0268** financial_approval_corrective_delete — a REVOCATION migration, not provisioning:
  strips three-way-split violations `(company_owner, financial.approval.prepare/review/approve)`,
  `(accounting, financial.approval.review)`, `(financial_controller, financial.approval.prepare/approve)`.
  Verification consequence: revocation atoms are absence-measurements — the tuples must NOT exist
  post-merge. Revocation is as verification-critical as provisioning; a wave can silently fail
  either direction.
- **0269–0276** — 22 grant literals across 8 families (ledger×3, users×2, contractor×5,
  dispute×2, documents×3, legal×4, purchase/title×3, audit×1). Full per-role grant matrix in
  machine artifact `scratch/atlas-census/w2-verification-matrix.json`.
- **0277** dormant-approval-scope retirement (35 permission rows + 84 grant rows deleted;
  already security-reviewer PASS per canon heartbeats) — cascade-closure tracker must treat
  retirement deletion as DISTINCT from provisioning closure: absent-after-retirement is correct,
  not a gap.

Extraction honesty: two artifact classes caught pre-canon — (a) status strings
`posted/submitted/rejected/reversed` inside 0277 trigger SQL initially matched the tuple regex
(noise, excluded); (b) 0268 tuples are revocations not grants (misclassified in first pass,
corrected). Neither reached canon as conclusion.

## 2. Fixture gap CLOSED pre-merge

`compliance` is load-bearing across W2 — holds dispute.read/manage, contractor.write,
contractor.onboarding.manage, documents.write, legal.workflow.manage, legal.signature.manage,
purchase.read, audit.read_scoped — and atlas had no compliance principal. Arranged
`probe.comp@migonly.test` (user-plane disclosed arrangement, `fixture-compliance.sql`,
same pattern as prior fixtures). Fixture fleet now 7 principals: exec, disp, acct, fc,
counsel, comp, ctr.

## 3. Route-plane coverage measurement — the wave-verification design consequence

Joining the 22 grant literals against the single-permission probe map:

- **Only 7/22 literals have single-permission clean probes**: audit.read_scoped→/reports,
  dispute.read→/disputes, documents.download→/api/legal-documents/package-zip,
  documents.read→/api/legal-documents/template/[id] (parameterized), legal.signature.manage→
  /legal-workflows/sign/[sessionId] (parameterized — needs a genuine session row),
  legal.workflow.read→/legal-workflows, purchase.read→/equipment-financing.
- **15/22 have NO single-permission route probe** — the entire ledger family (enforcement-plane
  by design, covered by the standing W2 oracle atoms E1–E5), the contractor family, users family,
  dispute.manage, documents.write, legal manage-plane, purchase/title manage.

W2 verification must therefore be three-plane: (a) byte-plane enumeration exactness for all 22;
(b) enforcement-plane controlled atoms for ledger (oracle already pinned ex-ante, before-picture
measured); (c) genuine-path browser verification for the 7 route-probed literals PLUS
action-plane discrimination for write literals (documents.write, dispute.manage, contractor.write,
users.manage) — control-level render measurement on surfaces reachable through multi-permission
gates, per the capability-plane doctrine established in W1.

## 4. Negative-selection hazard — the universal-negative era is over

Per-literal negative assignment is now mandatory: **dispatcher holds documents.write and
contractor.read under W2** — the principal who served as universal negative through W1 becomes
POSITIVE for two W2 families. Machine-computed per-literal negatives in the artifact; examples:
documents.write negatives = {acct, exec, fc} (NOT disp); dispute.read negatives = {acct, counsel,
disp, fc}. Verification harness must consume the matrix, not hardcode principals.

## 5. Pre-registered verification atoms (ex-ante, merge-triggered)

1. **B1–B3 byte-plane**: all 22 literals registry-present; grant tuples byte-exact per branch
   matrix; 0268 revocation tuples absent.
2. **E1–E5 ledger enforcement**: standing oracle (apw2-postrepair-oracle-2026-12-27) unchanged —
   the single-bit flip on the coherent-actor insert measured refused pre-merge.
3. **G1–G7 genuine-path**: positive/negative browser probes per matrix for the 7 route-probed
   literals, browser-decisive (never byte/status-plane — rewrite-enforcement doctrine).
4. **A1–A4 action-plane**: control-level discrimination on write families through multi-permission
   surfaces.
5. **Invariant probes**: gate-signature zero-drift, step-up coupling retention, cascade-closure
   re-measurement (post-W2 expectation: 31 absent → low single digits, minus retired rows which
   leave the census entirely).

Marginal cost at merge: minutes. All infrastructure warm.
