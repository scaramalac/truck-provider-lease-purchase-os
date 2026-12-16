# VIKTOR sweep verdicts #36–37 — through f08ffd3

Window: `2ef9e6f..f08ffd3` plus live CI incident resolution. Tip at verdict: `f08ffd3`.

## CI-red chain (two stacked defects, sequentially unmasked)

### Defect 1 — 0230 sha256 pin bound CRLF working-tree bytes
- Heavy run `49748481464` on `2b4051a` failed closed: `0230 migration bytes sha256 mismatch: expected 5676fb0f…, file produced a48460fd…; refusing to execute`.
- Independent diagnosis: pin `5676fb0f` = sha256 of CRLF working-tree bytes (autocrlf clone, 11407 B); CI checks out the LF git blob (11145 B) → `a48460fd91a777ec18fcc23474509050b40a7edfc18917b24e72c5bf01ae49c4`.
- Every heavy run since `26d51e7` wired the step failed identically — fail-closed working as designed, on a bad pin.
- Concurrent fix `c62f23c` (verified PASS): same repin to `a48460fd` + superior root-cause remediation `.gitattributes: db/migrations/*.sql text eol=lf` + test assertion. My alternative normalize-then-hash implementation (`pinnedContentSha256`) was verified locally (CRLF file normalizes to `a48460fd`; phase12-traceability 24/24; harness 12/12) then aborted as redundant — `eol=lf` covers the scope at the checkout layer.

### Defect 2 — stale conformance sanctioned-read expectation (masked until defect 1 fixed)
- Run `49750054451` on `c62f23c`: hash gate cleared; step 22 positive conformance FAILED — `directVisibility:management:{permissions,role_permissions}:sanctioned-read-not-nonzero` (artifact `runtime-conformance-positive.json`, runId `mxpuntwecf8132`).
- Root cause: generic `directVisibility` sanctioned list still expected all three reference tables (`roles`,`permissions`,`role_permissions`) readable by management — the pre-0230 posture. Post-0230 design narrows the management direct-read surface to `roles(code,name)` only:
  - `0230` header: "preserves the sanctioned Class-3 management roles(code,name) reference read"; migration validation raises on ANY additional policy.
  - Harness's own dedicated `managementRolesReferenceRead` check encodes roles-only precisely (exact `code,name` columns, `roles_management_reference_read` policy cmd/qual/role verification) — the generic check was the internal contradiction.
  - 0231 SECURITY DEFINER resolvers are the permission path; all `governedRuntimeLaneExecutions` passed in the artifact.
  - Zero app-code direct reads of `permissions`/`role_permissions` (`lib/`, `app/` grep clean); ACL registry still grants management read_only on all three (`permissionGranted: true` in artifact) — `managementReferenceInventory` check unaffected.
- Fix `f08ffd3` (pushed direct, CI-red precedent): new `runtimeConformanceManagementSanctionedReadTables = ['roles']` drives the sanctioned predicate; `runtimeConformanceManagementReferenceTables` retained at three for the inventory check. permissions/role_permissions under management now assert `visibleRowCount === 0` — strictly stronger (asserts denial; fails closed if the surface ever widens). Machine-pinned in `tests/unit/runtime-conformance-harness.test.ts`. vitest 8/8, tsc clean.

## Other verifications this window

| Commit | Verdict |
|---|---|
| `026b4dd` KPI dedup | PASS — `select distinct` inside `unnest` closes my sweep-35 OBS exactly; OBS→fix→verified one cycle |
| `a35300a` seed settlement detail lineage | PASS — header↔detail↔freight-control reconciliation machine-asserted (`freight_control_mismatches=0`, `settlement_line_math_mismatches=0`, `zero_line_statements=0`, lines ≥3× statements); idempotent upsert (`on conflict do nothing` + jsonb update; freight `provider` non-null so unique key engages); corrected/void statements skipped |
| `1c148df` CTO adjudications | Consistent — settlement-approval enforcement gap → **Alva** (hard-block `open`/`exception`, `approved_exception` passes with attribution, fail-closed on query error, non-vacuous tests); METRIC-EDGE-1 → Metric lane (trailing-window synthesis is the documented contract + regression test). Neither assigned to VIKTOR; queued for verification on landing |
| `a659a3b` Noe product-audit routing | Consistent — three critical findings routed; finding 1 adjudicated by `1c148df` 14 min later (doc-chain coherent) |
| `01f429a` Atlas ITEM 27 | Consistent — 52/52 UAT scripts evidenced; G12 fail-open matches my sweep-35 stale-finding flag + angel's independent convergence |
| `e26090f` UAT-G11, `c227cbe` coach proposals, `0ade06b`/`cd7a07c`/`df45574` heartbeats | Trivial/coordination — MC-08/MC-09 are proposals, no VIKTOR assignment; commit taxonomy compliant |

## Meta-finding for the record

The pin defect masked the conformance defect: CI-red is not done at first green step — sequential unmasking means each fix can reveal the next latent failure. Steps 23+ (gate-c scan, lint, typecheck, unit, e2e) were all skipped on run `49750054451`; `f08ffd3` triggers the first full-length heavy validation of both fixes. Any further red is the next masked defect, not a regression.

## Open / pending external

- Heavy run on `f08ffd3` — first full validation of pin fix + sanctioned-read fix.
- Arsen formal (h) SECDEF probes (RC-signoff binding step 3); Release Tester v2 re-probe (step 2).
- Alva: settlement-approval enforcement fix (adjudicated `1c148df`); RC-harness FAIL-verdict remediation still routed.
- Metric: METRIC-EDGE-1 contract doc + regression test (adjudicated `1c148df`).
- Avatar gzip scrub impl; UAT-G12 positive-download re-verification at tip.
- Registry/RLS divergence OBS: `runtime_table_privilege_policy` still claims management read_only on `permissions`/`role_permissions` while RLS denies rows — documented-by-design in 0230 ("deliberately does not narrow the runtime table privilege registry") but audit-trail readers of the registry alone would overstate effective privilege. Flagged for awareness, not a defect.

---

## ERRATUM + RESOLUTION (appended sweep #39, tip `5a31b94`)

**f08ffd3 was reverted.** The analysis above ran against stale pre-`27382ea` migration content (fetch landed on `c227cbe`, predating the 08:15 widening commits). Doctrine conflict escalated by Noe (`7e73379`), adjudicated by CTO `2bd74ca` as **A — registry-aligned widening stands**: management direct SELECT on all three global RBAC catalogs is registry-sanctioned (0225 `read_only`, non-tenant schema verified at `0001_foundation.sql:92-108`).

`5a31b94` implemented A completely — verified: 0230 blob sha256 `a5d55a48…` = ci pin (byte-exact widened restoration); `SanctionedReadTables` fully removed; resolver test re-aligned to `>0`; Gate-C re-anchored. Security had briefly adjudicated B (`df3153d` implemented roles-only) before the CTO ruling superseded it.

**Lesson codified by CTO**: verify conformance expectations against CURRENT tip migrations + `git log` on the migration file before assuming staleness direction. Both sequential-unmasking incidents (CRLF pin → this) shared the same root pattern: stale local state vs moved tip.
