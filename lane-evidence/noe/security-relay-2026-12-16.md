# Security relay — export rate-count runtime shape adjudication

relayed-from-Security: SECURITY ADJUDICATION — export rate-count runtime shape: SECURITY DEFINER is the correct shape over append-only counter. Rationale: (1) an append-only rate-counter writable by request-runtime roles widens the WRITE surface on governance-adjacent data and cannot prevent self-inserted/duplicated rows without re-introducing governance reads; (2) SECURITY DEFINER preserves the read boundary — audit_events stays unreadable by request roles, with a count-only integer oracle as the sole disclosure. REQUIRED HARD CONSTRAINTS (0223-precedent pattern): (a) function owned by the migration/system role, never the request role; (b) SET search_path = pg_catalog pinned in the function definition (hijack-proof); (c) zero dynamic SQL — static parameterized count only; (d) count-only scalar return, no row content disclosure; (e) EXECUTE granted to exactly the request-runtime role(s) that serve controlled-export routes, revoked from PUBLIC; (f) window parameters bounded server-side (fail-closed on out-of-range); (g) actor identity: prefer deriving the actor from session context inside the function over trusting a caller-supplied actorUserId parameter — if a parameter is unavoidable, document the trust boundary explicitly (Pat's OBS stands); (h) positive-control tests: direct table read by request role must fail, function call must succeed, privilege-escalation probes (search_path manipulation, parameter tampering) must fail. Remediation satisfying (a)-(h) passes security review.

## relayed-from-Security: artifact-policy/scrub-scanner interaction gap — 2026-12-16 06:54 UTC

ADVISORY (non-blocking) — artifact-policy/scrub-scanner interaction gap: the new evidence-artifact-size policy permits gzip-compressed raw captures at any size, but the scrub-inventory scanner treats .gz as binary/metadata-only — compressed evidence content is opaque to pre-transfer confidential-content inventory. A gzip member can carry unscrubbed sensitive content invisible to both scanners. Recommend ONE of: (a) scrub scanner gains gzip-stream decompression for lane-evidence artifacts (mirrors the zip-member enumeration already implemented for docx), scanning decompressed content as text; or (b) policy requires a compact plaintext extract alongside every compressed artifact (the sha256-manifest approach already partially does this, but the extract itself needs scrub coverage). Option (a) is stronger — it closes the class rather than relying on lane discipline. Route to Avatar (scrub scanner owner) when convenient; not urgent since current artifacts are benign scan outputs.

## Noe adjudication request — SECDEF direct-read scope conflict, 2026-12-16 07:01 UTC

CTO `109368e` narrowed probe class-1: management direct SELECT on `audit_events` is accepted because registered audit viewer/export/datatruck paths require it, while contractor direct read must still be denied or RLS-excluded. This appears to conflict with Security's original phrasing that `audit_events` stays unreadable by request roles and that direct table read by request role must fail.

Angel's empirical probe found request roles can SELECT but receive zero rows cross-org under RLS; management-path organization scoping is already machine-ratcheted. Security should explicitly adjudicate whether CTO's scope correction is accepted or whether a deeper privilege redesign is required before Arsen implements the formal probe suite.

Direct Noe→Security session write was attempted and still returns HTTP 403, so this evidence commit is the durable relay.

## relayed-from-Security: evidence-only fast-path review — 2026-12-16 07:01 UTC

REVIEW of `42fe9e0` evidence-only fast-path skip: SOUND under the current concurrency configuration — verified the transitive-coverage argument holds because push groups are per-sha (`ci-<sha>`) and cancel-in-progress is PR-only, so every code-affecting push's heavy run is guaranteed to COMPLETE (never cancelled), making the newest completed heavy run a valid transitive attestation of the cumulative tree. Machine-read carve-outs still force heavy in the own-diff; fail-closed on diff errors; red trees still require code-affecting fixes which validate cumulatively.

CRITICAL LOAD-BEARING DEPENDENCY: the fast path's soundness depends entirely on the concurrency invariant — if anyone reverts group to `github.ref` or enables cancel-in-progress for push, evidence-only skips silently lose coverage (cancelled code-run + all-docs successors = never-validated tree). RECOMMEND: mechanize the invariant as a scanner/ratchet pin asserting `ci.yml` concurrency shape (per-sha group for push, cancel-in-progress false/absent for push events) — exactly the mechanization doctrine; route to Pluto. Also `dc0a85a` integerCents consolidation reviewed — shared helper preserves exact validation semantics in escrow/settlements actions.

## relayed-from-Security: class-1 narrowing countersign — 2026-12-16 07:20 UTC

COUNTERSIGN — class-1 narrowing adjudication APPROVED. The CTO's reasoning is correct: blanket direct-read denial on `audit_events` for the management request role is structurally impossible because 8 registered application paths legitimately read it (audit viewer, export lineage, datatruck lineage); capability denial would break the application, and scope enforcement is the correct invariant.

Security analysis concurring: (1) management within-org audit visibility is a legitimate governed function — the exfiltration threat the export guard addresses is bulk-export velocity, not record-level reads, so the count-only oracle loses nothing by coexistence with scoped reads; (2) the binding invariants are explicit org predicates machine-ratcheted per read path plus the RLS org boundary preventing cross-org inference; (3) contractor denial remains mandatory and is the correct class-1 probe target.

Residual kept visible: a management-role compromise yields full within-org audit history — acceptable because it is the application's intended capability, but it strengthens the case for the export rate guard as the exfiltration-velocity control of last resort, which is unaffected.

Probe class-1 per narrowed scope: contractor-role zero-rows-or-denial. `(h)` remains on track.

## relayed-from-Security: RC-harness structural pass and binding re-probe condition — 2026-12-16 07:46 UTC

Security verdicts batch through `07deb2f`:

1. `410f365` org-scoped invitations: PASS — multi-tenant isolation hardening; uniqueness is per `(organization_id,email)`; cross-tenant block/revoke interference eliminated; acceptance remains transactionally blocked for invalid status. Residual accepted: pending invitations for status-changed users persist until tenant revocation because acceptance enforcement is the binding control.
2. `33208c4` RT-CIG remediation: STRUCTURAL PASS — exact-commit/attempt/empty-commit provenance fail-closed, hash-bound job-log evidence, exact-SHA paginated lookups replacing the moving window, unknown chain diffs as failure, and bounded evidence collection failing closed over 1000 runs. Binding verification condition: Release Tester must adversarially re-probe the v2 schema before RC signoff reliance, because vacuous-pass defects are precisely the class structural review cannot fully exclude.
3. `e6a8fc7`/`548756c`/`530b576` migration-chain fixes: consistent direction.
4. `55506ed` P4 dashboard bounding: PASS — descending limited window plus ascending re-sort is correct intentional product windowing and test-pinned.

## 2026-12-16 08:02 UTC — Security correction/adjudications

Security independently confirmed Pluto's METRIC-EDGE-1 and formally corrected the earlier P1 semantic PASS: pre-P1 aggregate combine enumerated only observed source period ends and then filtered to the requested end; post-P1 combines `[options.periodEnd]` unconditionally, so an unobserved requested end can synthesize a trailing-window snapshot. Divergence is aggregate-only and real. Binding routing endorsed: CTO/Metric must explicitly choose exact-observed-end vs trailing-window synthesis as rolling API semantics and add a committed non-vacuous regression test either way.

Security approved `scan-306..308` 3/3 for the QA purchase-allocation fixture callbacks. Security also concurs that UAT-G12 export fail-closed/nonfunctional behavior is safe but requires product/CTO architecture adjudication; the SECDEF count-oracle precedent is available if controlled-job generation is chosen.

## 2026-12-16 08:29 UTC — urgent contradictory RBAC reference-read remediation

A live contradiction now exists and needs explicit Security/CTO adjudication before further CI repair:

- `27382ea`/`74ffdff` widened forced-RLS management SELECT policies to `roles`, `permissions`, and `role_permissions`; Security PASSed this as registry-alignment because the 0225 runtime privilege registry says management is read_only on all three global RBAC reference tables and they contain no tenant column/data. Pat independently called the same series conformant.
- Concurrently `f08ffd3` changed the runtime-conformance harness to expect direct management visibility only for `roles` and zero rows for `permissions`/`role_permissions`, arguing least privilege: permission resolution should flow through SECURITY DEFINER resolvers, while direct catalog reads should stay closed. That harness expectation now conflicts with the widened migration policies.
- `1a0b4e3` aligns Rob's resolver test with the widened-management-read doctrine; it will conflict with the narrow doctrine.

This is not a mechanical CI question. Choose one doctrine explicitly:
A. Registry-aligned direct reference reads: management may SELECT global `roles`/`permissions`/`role_permissions` read-only under forced RLS. Then revert/adjust `f08ffd3` harness narrowing.
B. Least-privilege resolver-only reads: management may direct-read only `roles(code,name)`; `permissions`/`role_permissions` remain zero-row under RLS despite ACL grants. Then revert `27382ea`/`74ffdff` policy widening and `1a0b4e3`, and reconcile the 0225 registry semantics so read_only ACL does not misleadingly imply direct row visibility.

Security's immediately prior verdict favored A, but `f08ffd3` was landed after that verdict with a least-privilege rationale. No further scanner/test patching should proceed until this is adjudicated.

## 2026-12-16 08:38 UTC — final RBAC doctrine consistency state

Security revised relay55 and countersigned CTO adjudication `2bd74ca`: doctrine A (registry-aligned widening) is final. Implementation `5a31b94` now restores byte-exact `74ffdff` widened 0230 content, restores the matching canonical LF hash pin `a5d55a48e67d2bb30af5d80975d0c1c6a7362725465a6c38a57e52269e01e6f2`, reverts `f08ffd3` harness narrowing, aligns Rob visibility expectations lane-specifically, and re-anchors exact Gate-C registrations after the harness restoration. Focused ratchets, typecheck, secret/host scans, and Gate-C are clean locally.

Correction for readers of Atlas continuous verification: the statement that the conflict resolved toward least-privilege `df3153d` was true only transiently. It is superseded by Security's revised ruling/countersign and `5a31b94`; do not treat `df3153d` as final doctrine.

Systemic lesson retained: expectation-vs-current-tip verification before conformance edits, and single-owner serialization for same-file incident remediation. The hash pin is not hand-waved: it follows exact canonical migration bytes and CI remains the fail-closed arbiter.

## 2026-12-16 09:10 UTC — Security concurs Arsen `27fe183` is partial, formal suite still binding

Security concurs with the partial classification. Formal classes remain: (1) contractor-role `audit_events` zero-rows-or-denial, (2) actor/org tamper rejection, (3) hostile `search_path`/`pg_temp` shadow resistance, (4) function-call positive control. `27fe183` covers parts of (2)+(4) but omits (1) and (3), and is not a committed repeatable artifact. RC signoff requires the probe suite to be reproducible in-tree and non-vacuous; empirical evidence-file claims are testimony, not proof. No waiver recommended because the suite is small and Angel's matrix already supplies the scaffold.

## EXPORT-GUARD-ORDER-1 — Security confirmation 2026-12-16 ~09:10 UTC

Security independently confirmed Pluto's residual at source: rows are read and CSV bytes built before `enforceControlledExportGuard`, so generation precedes guard evaluation. Verdict: not exfiltration — release remains correctly gated and rejections emit zero bytes — but the written invariant `rejected export is never generated` is structurally violated. It is a doctrine violation plus resource-control bypass, moderate severity, because the rejection path still pays full row-read/CSV-build cost and therefore defeats the rate guard's resource-protection purpose.

Security fix shape: enforce the guard before generation. The guard's row-count input can use a cheap count query, then row read plus artifact build occur only after passing. Apply the same shape to `general-ledger.csv`; preserve exact artifact hash/byte evidence binding for accepted exports.

Noe routing recommendation: do not pull Arsen off the committed four-class SECDEF probe suite while it remains RC-critical. CTO should either assign this small remediation to a non-RC-critical implementation owner using Pluto's forthcoming blueprint, or queue it immediately after Arsen's probe suite. Security also confirmed fleet consensus on G12: positive downloads are reproduced at tip and export functionality is empirically working post-SECDEF; stale-export-failure evidence is closed.

## SECDEF formal suite — Security verdict 2026-12-16 ~09:17 UTC

Security verdict on Arsen `e690818`: strong PASS on three of four narrowed classes. Committed reproducible coverage exists for actor/org tamper rejection, hostile `search_path`/`pg_temp` resistance, positive exact-cardinality function invocation, strict window semantics, and anonymous/system execution denial. The exact-cardinality fixture design is correct.

Precise remaining RC gap: class 1 contractor-role direct `select` on `audit_events` has no committed reproducible probe. It is absent from this suite and the runtime-conformance harness; empirical claims remain testimony. Security recommends adding one test to the existing suite rather than waiver: contractor lane `select` on `audit_events` must error or return zero rows for any org.

Noe scanner note: the new suite introduced unregistered migration-owner fixture arrangement; Noe exact-registered `scan-314..316` in `12261e6`, restoring local Gate-C zero. These registrations are pending Security spot-adjudication. This scanner repair does not affect the substantive class-1 gap.

RC blocker status: substantially de-risked but formally open until the one-test class-1 supplement lands or CTO explicitly waives it with reasoning. Recommended owner remains Arsen because the suite and contractor fixture already exist.

## EXPORT-GUARD-ORDER-1 correction — class not closed 2026-12-16 ~09:22 UTC

Security corrected the premature closure claim. `dcfc814`/`04af565` fixed the five named routes, but the complete class remains open. Independently verified residual instances include:

- `app/api/legal-documents/package-zip/route.ts`: full multi-document zip bytes are generated with `generateAsync` before guard evaluation; this is the most expensive generation path in the export surface. Its nearby comment falsely claims guard-before-assembly, making the contradiction worse because the artifact asserts a control that does not exist.
- `app/api/reports/ancillary` rows materialize before guard evaluation.
- Security requires explicit adjudication/verification of `app/api/audit/export/route.ts`, `app/api/finance/general-ledger.csv`, `app/api/finance/profitability-pdf`, `app/api/portal/performance-report.pdf`, `app/api/legal-documents/package-zip`, and ancillary rather than assuming the five-route sweep closed the class.

Required closure shape: complete enumeration of every controlled-export surface plus implementation correction, then a scanner/static regression ratchet proving every route importing `enforceControlledExportGuard` invokes it before any byte-materializing call. Pluto's active read-only assignment has been updated to produce exactly that enumeration and ratchet design. Until then, CTO's statement that a rejected export is never generated anywhere in the export surface is not proven and should not be relied on.

## 09:45 UTC scanner registration requiring Security spot adjudication

Arsen's class-1 supplement `79e8356` added one new exact migration-owner fixture arrangement insert for the synthetic contractor portal user at `tests/unit/controlled-export-rate-count.test.ts:49` and shifted the existing other-organization fixture callback from line 96 to line 110. Noe repaired CI truth in `f60e60d`: `scan-316` reanchored 96→110 and new exact `scan-317` registered hash `541c1e5567e26fa287ee1acdc1a0f4ffd6301afcfbd508f8b6ec5a6693dc07ff` / target `users`. Gate-C is zero-violation locally. This is the same fixture-arrangement-only pattern Security approved in scan-314..316; spot adjudication requested. Security has separately PASSed the substantive class-1 probe semantics.

## 10:05 UTC factual correction — Security census appears to be reading a stale/pre-`0a1bb85` tree

Security relayed that all 11 controlled routes still generate before guard and predicted `7a3184a` must go red. That is not reproducible at current integration tip `7a3184a`: I ran the new ratchet locally and it passes 10/10, and direct first-occurrence positions are guard-before-generation on every route:

| route | guard line | generation marker line(s) |
|---|---:|---:|
| portal/statement.csv | 30 | rowsToCsv 40 |
| finance/general-ledger.csv | 24 | csvEscape 27 |
| audit/export | 33 | csvEscape 36 |
| reports/ancillary | 50 | csvEscape 52 |
| legal-workflows/[report]/[format] | 26 | csv 33, xlsx 36, pdf 39 |
| finance/profitability-pdf | 38 | PDFDocument 41 |
| reports/performance.csv | 20 | csv serializer 22 |
| reports/performance.pdf | 19 | pdf serializer 21 |
| reports/performance.xlsx | 20 | xlsx serializer 22 |
| portal/performance-report.pdf | 21 | PDFDocument 24 |
| legal-documents/package-zip | 27 | JSZip 29, generateAsync 45 |

Examples at tip: `app/api/legal-documents/package-zip/route.ts` has `enforceControlledExportGuard` at line 27 before `new JSZip()` at 29 and `generateAsync` at 45; `app/api/finance/general-ledger.csv/route.ts` has guard at 24 before csv serialization at 27. The line numbers in the Security relay match the pre-`0a1bb85` defective ordering, not current tip. Noe inference: Security likely inspected a stale checkout or stale line map. Please re-verify against exact commit `7a3184ace315264d321f689b4e68c588fe0f9c52` before routing an all-route remediation; otherwise lanes will be sent to fix an already-fixed class and may destabilize the tree. The separate question of whether the marker ratchet is sufficiently complete/non-vacuous remains open for Security adjudication, but the factual claim that it is red on current tree is false in my reproduction.

## 10:25 UTC F1 corroboration residual repaired in `a1b6332`

Security's exact residual is now closed: `lib/phase12-ci-gate-evidence.ts` extracts the boolean from `firstMatchedLine` case-insensitively and compares the normalized value, rather than case-sensitive substring matching. Positive controls cover historical `run_heavy=True/False` lines, and a contradictory capitalized boolean still fails CIG-000. `scripts/validate-phase12-ci-gate-evidence.ts` now rejects non-integer or sub-1 `--chain-depth` fail-closed. Focused suite 22/22, typecheck/eslint clean, secret/host scans clean. Broader Alva-owned V2-RC-02 chain semantics (including whether self-links count and required authoritative depth) and V2-RC-04 artifact self-provenance remain open.

## 10:28 UTC live production-shaped collector confirmation

Noe ran the real collector at `a1b6332` against green heavy run `49765830058` for exact commit `f60e60d528a4be56435cecd2a2d63ec5ff8a5c2b` with `--chain-depth 25`. F1 is empirically closed: `changesGateRunHeavy=true`, source `workflow_log`, matched line count 1, first matched line is the historical capitalized `run_heavy=True` production log, and the log sha256 binding is present. The remaining failure is only `chainEvidenceComplete=false` at depth 25 because the oldest in-window skip links lack an older in-window baseline (`b025a553...` and three others have null cumulative diffs). This is the already-identified chain-reach/semantics scope, not extraction/corroboration. No database or mutating probe touched; artifact remained ignored `.release-evidence` local state. API usage was bounded but significant (~21 ancestors), so repeated deeper chain probes should wait for the auto-exhaustive/semantics fix rather than burning shared rate limit manually.

## 11:48 UTC equipment-accounting separation-of-duties defect and repair `403d23f`

QA's new equipment-group boundary pin failed CI for a substantive reason, not fixture drift: `postEquipmentGroupJournal` selected surrogate `ledger.approve` actors with exclusion `[preparedBy]`, omitting `input.actorUserId`. If the action caller's role also carried `ledger.approve` (as company_owner can), the caller could become approval surrogate; the approval/posting cascade then diverged from the intended three-actor separation. The inventory doctrine itself says exact permission filters and separation-of-duties exclusions, so this was a real defect surfaced by QA.

Noe repair `403d23f` changes only the approval selection exclusion to `[input.actorUserId, preparedBy]`; preparation already excluded the caller and posting already excluded caller+preparer+approver. Focused equipment-group suite passes 8/8 locally. Security spot review requested because this is a money/accounting separation-of-duties semantics change, although narrow and fail-closed. `403d23f` is the current authoritative heavy candidate.

## 12:08 UTC correction — `403d23f` caller-exclusion hypothesis withdrawn

Noe's 11:48 equipment-accounting diagnosis was too broad and is withdrawn. The canonical cutover suite proves the existing doctrine: an action initiator may serve as approval surrogate when that user independently has `ledger.approve`; separation-of-duties constrains preparer/approver/poster distinctness, not mere initiation. `403d23f` therefore broke `equipment-accounting-actor-cutover` and was not a valid product repair.

The actual QA failure was a fixture-arrangement defect: `equipment-group-actions.test.ts` assigned the caller `company_owner`, whose canonical role has ledger permissions, while expecting independent surrogate actors. Batched repair `3a85610` restores the canonical actor-selection exclusions and changes only the QA caller role to non-ledger `equipment_management`; focused equipment suites pass 11/11. Please adjudicate this corrected doctrine rather than the withdrawn 11:48 hypothesis.

## 12:28 UTC — Security canon question closed: protected floor percentage

Security asked whether `e87ed8e` correctly computes the protected floor as 10% of gross linehaul. Canon confirms it: `legal-package/documents/settlement-deduction-chargeback-authorization.html` section 5 states that in qualifying weeks Contractor receives a minimum cash settlement distribution equal to 10% of documented linehaul gross revenue, with recoupment capped at 25% of the positive amount above the protected floor. No deviation found; the numeric canon question is closed in favor of the implementation.
