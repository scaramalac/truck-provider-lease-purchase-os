import type { ArrangementHelperMatrixEntry } from './gate-c-parameter-matrix-scan';

// Machine-readable parameter/call-site matrix for registered Gate-C arrangement helpers.
//
// Doctrine: Pluto scan-318..336 and scan-349..359 adjudications record that exact SQL
// hashes bind SQL text but NOT runtime parameter values, environment-derived material,
// or future call-site expansion of shared arrangement helpers. This matrix closes that
// blind spot for the adjudicated arrangement-helper surface:
//   - bodySha256 pins the normalized helper body (semantic drift detection beyond SQL text)
//   - approvedCallSites pins the exact set of caller positions (line + enclosing fn)
//   - securityParameters pins the approved static literal sets flowing through parameters
//     (permission grants, role grants) plus reserved synthetic email domains
// Any deviation fails closed and requires renewed adjudication — it is registration
// drift by construction, never silently absorbed.
//
// Values below were mechanically extracted at integration tip c9f0c01 by
// lane-evidence/code-health/tools/emit-matrix-observations.ts (committed output in
// lane-evidence/code-health/parameter-matrix-ground-truth-2026-12-17.txt).

// Repinned 2026-12-27 under the 2026-12-22 CTO ratification pattern (inventory maintenance, not
// detection-machinery change): all six drifted entries are byte-explained by the fixture-coherence
// sweep's enumeration re-principaling — security-reviewer round-1/2 spot-verified CLEAN, alva
// byte-verified with coverage-complement atoms. Zero hand-computed pins: every replacement value is
// the scanner's own observeArrangementHelper extraction against the measured tree. Drift species:
// company_owner dead-vocabulary eviction (lifecycle, rr061, tractor — narrowing), ratified
// three-role corrective-delete split personas (correction-action), coherent batchPreparer/compliance
// actor call-surface additions (escrow suites), and the settlement-floor helper-body role
// parameterization (sha rebind disclosed in-entry). Full provenance:
// lane-evidence/product-engineer/gatec-matrix-repin-sweep-disclosure-2026-12-27.md
export const gateCArrangementParameterMatrix: ArrangementHelperMatrixEntry[] = [
  {
    helperId: 'admin-optimistic-concurrency.createSessionUser',
    file: 'tests/unit/admin-optimistic-concurrency.test.ts',
    functionName: 'createSessionUser',
    bodySha256: '2bdd7936867c590e2db12d6d17f67fb1bab17fb4605f7d047f7af01b4e9c33d2',
    approvedCallSites: [
      { line: 64, enclosingFunction: null },
      { line: 299, enclosingFunction: null },
      { line: 345, enclosingFunction: null }
    ],
    securityParameters: {
      permissionLiterals: [
        'finance.scenario.approve',
        'finance.scenario.archive',
        'finance.scenario.delete',
        'governance.manage',
        'operations.kpi.manage'
      ],
      emailDomains: ['example.invalid']
    },
    rationale:
      'Shared session-user arrangement helper for I-8 optimistic-concurrency probes (scan-329..336). ' +
      'Permissions flow through the parameterized input object and are NOT bound by the pinned SQL hashes; ' +
      'the matrix pins the exact adjudicated grant surface: governance corrective-action management, ' +
      'finance-scenario lifecycle permissions, and operations KPI management only. Emails are constructed ' +
      'inside the helper on the reserved example.invalid domain.'
  },
  {
    helperId: 'admin-optimistic-concurrency.createGovernanceSession',
    file: 'tests/unit/admin-optimistic-concurrency.test.ts',
    functionName: 'createGovernanceSession',
    bodySha256: '86cd0fdfc597bb4e3537fbcf86369676245221a6e6b9385da3a5ecb8026820cf',
    approvedCallSites: [
      { line: 71, enclosingFunction: null },
      { line: 139, enclosingFunction: null },
      { line: 193, enclosingFunction: null },
      { line: 251, enclosingFunction: null }
    ],
    securityParameters: {},
    rationale:
      'Wrapper fixing the governance.manage grant for governance-domain concurrency probes. ' +
      'Its own permission literal is pinned at the createSessionUser call-site matrix entry; ' +
      'this entry pins the wrapper call surface so indirect arrangement expansion is visible.'
  },
  {
    helperId: 'escrow-interest-concurrency.createSessionUser',
    file: 'tests/unit/escrow-interest-concurrency.test.ts',
    functionName: 'createSessionUser',
    bodySha256: '9ffffc4eadadfb386bc39d53f528555b6456d5d7b783e25ea8ea4644ba715db0',
    approvedCallSites: [
      { line: 104, enclosingFunction: null },
      { line: 108, enclosingFunction: null },
      { line: 109, enclosingFunction: null },
      { line: 110, enclosingFunction: null }
    ],
    securityParameters: {
      roleLiterals: ['accounting', 'financial_controller'],
      emailDomains: ['example.invalid']
    },
    rationale:
      'Shared session-user arrangement helper for escrow-interest concurrency probes (scan-327/328). ' +
      'This variant assigns PRE-EXISTING roles through the parameterized roleCode input — a distinct ' +
      'security semantic from bespoke-role creation because it grants standing production role definitions ' +
      'to synthetic actors. The matrix pins the exact adjudicated role set: accounting and ' +
      'financial_controller only. Emails are constructed inside the helper on example.invalid.'
  },
  // Repinned 2026-12-24 under P1-SEC adjudication: drift is the security wave's removal of the
  // forgeable record_privileged_step_up arrangement path (dropped in the P1-SEC-1 repair) plus the
  // SEC-3 fixture modernization restoring evidence arrangement through the owner-lane
  // recordStepUpFixture helper — arrangement strengthened, never weakened; enforcement unchanged.
  // Call-site lines repinned 2026-12-27 for pure line drift (+5 from the R12-PE-4 CAPORDER
  // assertion conversion comment block): arrangement identity, parameters, and helper body
  // hash unchanged — verified byte-identical except line positions before repinning.
  {
    helperId: 'settlement-floor-lifecycle-actions.createContractFreightFixture',
    file: 'tests/unit/settlement-floor-lifecycle-actions.test.ts',
    functionName: 'createContractFreightFixture',
    bodySha256: '5e38764044ed4360d102304eea46a802f073ed3d2a8ca102e4e052c6f51ab056',
    approvedCallSites: [
      { line: 256, enclosingFunction: null },
      { line: 283, enclosingFunction: null },
      { line: 325, enclosingFunction: null },
      { line: 376, enclosingFunction: null },
      { line: 437, enclosingFunction: null },
      { line: 449, enclosingFunction: null },
      { line: 471, enclosingFunction: null },
      { line: 535, enclosingFunction: null },
      { line: 629, enclosingFunction: null },
      { line: 652, enclosingFunction: null },
      { line: 1068, enclosingFunction: null },
      { line: 1118, enclosingFunction: null }
    ],
    securityParameters: {
      emailDomains: ['example.invalid']
    },
    rationale:
      'Repinned 2027-01-02 post-merge recomputation (0307-genus session-harness adaptation x canon-preservation-0301 union): the helper body hash was scanner-recomputed against the current merged helper bytes and carries the harness adaptation — the bespoke per-actor auth_sessions arrangement is replaced by lazy session activation through the shared session-harness helpers (registerActorSessionOrganization in-arrangement + arrangeRequestSessionToken/activateSessionHarnessToken at activation), the same server-side session binding production login provides, arranged through the hardened shared harness rather than hand-rolled inserts. Arrangement texture equivalent-or-strengthened, never weakened; no permission, role, or identity-domain surface change. ' +
      'The merged call surface carries both the canon live-silence legacy missing-control-artifact refusal atom and the PR206 protected-floor contractor dispute initiation atoms (portalDispute-optional arrangement strengthening, never weakened). Every createContractFreightFixture caller passes only positional tag/periodStart/freightAmountCents plus the adjudicated { portalDispute: true } option at the two dispute atoms; all twelve call-site lines were scanner-observed against the merged test file rather than blindly unioned. ' +
      'Repinned 2027-01-02 for the PR206 protected-floor contractor dispute initiation reconstruction: the helper optionally arranges the exact protected-population portal dispute facts (active contractor-user mapping, posted protected-floor statement/deferral, and foreign-contractor negative-control facts) needed by the positive and negative mediation atoms — arrangement strengthened for a new enforcement boundary, never weakened. ' +
      'Repinned 2027-01-01 for the wave-2B session-binding arrangement strengthening: the fixture now additionally arranges the server-side session binding production always carries (auth_sessions row + raw token served through the next/headers mock) — arrangement strengthened, never weakened; enforcement unchanged; call-site lines shifted +18 uniformly, verified against the scanner-observed surface. ' +
      'Shared settlement-lifecycle fixture arranging prepare/approve/correct actors (scan-350..354). ' +
      'Repinned 2026-12-27 for the fixture-coherence sweep: the masked-era hardcoded company_owner grant ' +
      'was replaced by enumeration-coherent per-plane role parameterization (preparer=accounting, ' +
      'approver=financial_controller per the ratified enumeration; corrector dual-roled AC+FC with ' +
      'disclosed arrangement-of-necessity comments) — security-reviewer round-2 CLEAN and alva ' +
      'byte-verified. The body-sha pin now binds the coherent arrangement exactly; the matrix ' +
      'additionally pins the call surface and the example.invalid identity domain.'
  },
  {
    helperId: 'general-ledger-export.createBaseFixture',
    file: 'tests/unit/general-ledger-export.test.ts',
    functionName: 'createBaseFixture',
    bodySha256: '02c38edf18bca109ce7e18547464a115a3d4688d620a76c716cfb90cb547e766',
    approvedCallSites: [
      { line: 154, enclosingFunction: 'createStandardLedgerFixture' },
      { line: 240, enclosingFunction: 'createCapFixture' },
      { line: 388, enclosingFunction: null },
      { line: 412, enclosingFunction: null },
      { line: 457, enclosingFunction: null }
    ],
    securityParameters: {
      emailDomains: ['example.invalid']
    },
    rationale:
      'Shared ledger arrangement fixture (scan-318..326). Permission and role-permission reference ' +
      'data are embedded in the SQL text and therefore hash-bound; the matrix pins the transitive ' +
      'call surface (including the createStandardLedgerFixture/createCapFixture wrappers through which ' +
      'most tests consume the arrangement) and the example.invalid identity domain.'
  },
  {
    helperId: 'ancillary-charge-permission-boundary.createSessionUser',
    file: 'tests/unit/ancillary-charge-permission-boundary.test.ts',
    functionName: 'createSessionUser',
    bodySha256: 'b2847066de96af9e0408f592299815ad370c9ae49ddb445199765dd36bdb2195',
    approvedCallSites: [
      { line: 140, enclosingFunction: null },
      { line: 141, enclosingFunction: null }
    ],
    securityParameters: {
      roleLiterals: ['accounting', 'executive_management'],
      emailDomains: ['example.invalid']
    },
    rationale: 'Ancillary charge permission-boundary probes. Assigns pre-existing roles (accounting, executive_management) to synthetic actors; identities on example.invalid.'
  },
  {
    helperId: 'correction-action-permission-boundary.createSessionUser',
    file: 'tests/unit/correction-action-permission-boundary.test.ts',
    functionName: 'createSessionUser',
    bodySha256: 'c93fd9e532d3de05568710efaadb422ecc6b83ff65ae22d5c64d932e711dd059',
    approvedCallSites: [
      { line: 151, enclosingFunction: 'createActors' },
      { line: 152, enclosingFunction: 'createActors' },
      { line: 153, enclosingFunction: 'createActors' },
      { line: 157, enclosingFunction: 'createActors' },
      { line: 158, enclosingFunction: 'createActors' },
      { line: 159, enclosingFunction: 'createActors' }
    ],
    securityParameters: {
      roleLiterals: ['accounting', 'dispatcher', 'executive_management', 'financial_controller'],
      emailDomains: ['example.invalid']
    },
    approvedDynamicArguments: [
      { line: 152, parameter: 'roleCode', expressionSha256: 'a15852d197514ec0b57f7cfa2b6adfbbc5ca73add8cf17824a51ff8dd2c47555', justification: 'Fixture-generated bespoke role from createStageRole; the role carries only the static permission literal financial.approval.prepare pinned at the createStageRole call site - narrow adjudicated dynamic exception.' }
    ],
    rationale: 'Correction-action permission-boundary probes. Assigns pre-existing roles including company_owner for lifecycle actors; line 139 passes a fixture-generated bespoke role from createStageRole whose single permission literal financial.approval.prepare is static at the createStageRole call site - the dynamic exception is narrow and pinned exactly.'
  },
  {
    helperId: 'escrow-disbursement-reversal.createSessionUser',
    file: 'tests/unit/escrow-disbursement-reversal.test.ts',
    functionName: 'createSessionUser',
    bodySha256: 'efc884705b1b28c44808b69d62ebf98db3550c900c6f42810c9d45b010478814',
    approvedCallSites: [
      { line: 122, enclosingFunction: null },
      { line: 123, enclosingFunction: null },
      { line: 124, enclosingFunction: null },
      { line: 125, enclosingFunction: null },
      { line: 126, enclosingFunction: null }
    ],
    securityParameters: {
      roleLiterals: ['accounting', 'executive_management', 'financial_controller'],
      emailDomains: ['example.invalid']
    },
    rationale: 'Escrow disbursement-reversal probes. Pre-existing role assignments only (accounting, financial_controller, executive_management).'
  },
  // Repinned 2026-12-24 under P1-SEC adjudication: drift is the security wave's removal of the
  // forgeable record_privileged_step_up arrangement path (dropped in the P1-SEC-1 repair) plus the
  // SEC-3 fixture modernization restoring evidence arrangement through the owner-lane
  // recordStepUpFixture helper — arrangement strengthened, never weakened; enforcement unchanged.
  // Repinned 2027-01-01 under the escrow closure-lifecycle repair batch: drift is the fixture-semantics
  // correction arranging the documented-termination closing state the ceremony produces — helper body,
  // role literals and arrangement shape unchanged; only call-site line positions shifted by the
  // multi-line closing-state insert.
  {
    helperId: 'escrow-permission-boundary.createSessionUser',
    file: 'tests/unit/escrow-permission-boundary.test.ts',
    functionName: 'createSessionUser',
    bodySha256: 'b806f35dddd24491d0005f77a13dfe8b677aa4e557d1316f907bacb11dff1d00',
    approvedCallSites: [
      { line: 131, enclosingFunction: null },
      { line: 132, enclosingFunction: null },
      { line: 133, enclosingFunction: null },
      { line: 134, enclosingFunction: null },
      { line: 135, enclosingFunction: null },
      { line: 136, enclosingFunction: null },
      { line: 194, enclosingFunction: null }
    ],
    securityParameters: {
      roleLiterals: ['accounting', 'executive_management', 'financial_controller'],
      emailDomains: ['example.invalid']
    },
    rationale: 'Escrow permission-boundary probes. Pre-existing role assignments only.'
  },
  {
    helperId: 'lifecycle-state-idempotency.createSessionUser',
    file: 'tests/unit/lifecycle-state-idempotency.test.ts',
    functionName: 'createSessionUser',
    bodySha256: '738f839c92f79a8a56717db34bda82ee1cc69b4e9951a241963d4624177ee4e6',
    approvedCallSites: [
      { line: 70, enclosingFunction: null },
      { line: 71, enclosingFunction: null },
      { line: 165, enclosingFunction: null },
      { line: 259, enclosingFunction: null }
    ],
    securityParameters: {
      permissionLiterals: [
        'contractor.onboarding.manage',
        'launch_gate.approve_business',
        'title.manage'
      ],
      emailDomains: ['example.invalid']
    },
    rationale: 'Lifecycle state-idempotency probes. Bespoke per-test roles with explicit permission arrays: launch_gate.approve_business, contractor.onboarding.manage, title.manage only.'
  },
  {
    helperId: 'lifecycle-transition.createSessionUser',
    file: 'tests/unit/lifecycle-transition.test.ts',
    functionName: 'createSessionUser',
    bodySha256: '771af898076b13b5e234c32e3d6f9696b9c81e467b965a2e8eee925c6a69f74c',
    approvedCallSites: [
      { line: 74, enclosingFunction: null },
      { line: 122, enclosingFunction: null },
      { line: 161, enclosingFunction: null },
      { line: 232, enclosingFunction: null },
      { line: 256, enclosingFunction: null },
      { line: 274, enclosingFunction: null }
    ],
    securityParameters: {
      roleLiterals: ['executive_management'],
      emailDomains: ['example.invalid']
    },
    rationale: 'Lifecycle-transition probes. Pre-existing company_owner grants only.'
  },
  // Repinned 2026-12-24 under P1-SEC adjudication: drift is the security wave's removal of the
  // forgeable record_privileged_step_up arrangement path (dropped in the P1-SEC-1 repair) plus the
  // SEC-3 fixture modernization restoring evidence arrangement through the owner-lane
  // recordStepUpFixture helper — arrangement strengthened, never weakened; enforcement unchanged.
  {
    helperId: 'purchase-credit-rr061.createSessionUser',
    file: 'tests/unit/purchase-credit-rr061.test.ts',
    functionName: 'createSessionUser',
    bodySha256: '5ddf2277b3f8f6d3f7ff5d340de412ac3d8d5e82a5128e499431196f86091f3d',
    approvedCallSites: [
      { line: 59, enclosingFunction: null },
      { line: 60, enclosingFunction: null },
      { line: 61, enclosingFunction: null },
      { line: 62, enclosingFunction: null },
      { line: 63, enclosingFunction: null }
    ],
    securityParameters: {
      roleLiterals: ['accounting', 'financial_controller'],
      emailDomains: ['example.invalid']
    },
    rationale: 'Purchase-credit RR061 probes. Pre-existing role assignments including company_owner. Repinned 2027-01-02 for the 0307-genus session-harness adaptation wave: pure call-site line drift (-3 uniformly) from the harness modernization comment/arrangement reshaping; byte-verified that all five call sites pass only roleCode literals accounting/financial_controller — no broadening, helper body hash unchanged.'
  },
  {
    helperId: 'rob-escrow-interest-reversal-netting.createSessionUser',
    file: 'tests/unit/rob-escrow-interest-reversal-netting.test.ts',
    functionName: 'createSessionUser',
    bodySha256: '6c100f129960677fd55cd424d51e0ae0b42f6485ebc7706ca9919e970ef86bc0',
    approvedCallSites: [
      { line: 90, enclosingFunction: null },
      { line: 94, enclosingFunction: null },
      { line: 95, enclosingFunction: null },
      { line: 96, enclosingFunction: null },
      { line: 97, enclosingFunction: null },
      { line: 100, enclosingFunction: null }
    ],
    securityParameters: {
      roleLiterals: ['accounting', 'financial_controller'],
      emailDomains: ['example.invalid']
    },
    rationale: 'Rob escrow-interest reversal-netting probes. Pre-existing role assignments only.'
  },
  {
    helperId: 'rob-validation-guards-2.createSessionUser',
    file: 'tests/unit/rob-validation-guards-2.test.ts',
    functionName: 'createSessionUser',
    bodySha256: '39a7f7c4f648487678ca70c4108566f3438566a9d612509f142f6e8901ce0b2f',
    approvedCallSites: [
      { line: 77, enclosingFunction: null }
    ],
    securityParameters: {
      permissionLiterals: [
        'ancillary.manage',
        'contractor.onboarding.manage',
        'documents.write',
        'escrow.approve_disbursement',
        'escrow.post_draft',
        'escrow.reconcile',
        'governance.manage',
        'launch_gate.approve_legal',
        'performance.coach',
        'performance.read_self',
        'settlement.draft',
        'settlement.import'
      ],
      emailDomains: ['example.invalid']
    },
    rationale: 'Validation-guards tier probes. Broad static permission list (12 grants) for worst-case action validation; arrangement-only, assertions execute outside the fixture lane.'
  },
  {
    helperId: 'rob-validation-guards-hardening.createSessionUser',
    file: 'tests/unit/rob-validation-guards-hardening.test.ts',
    functionName: 'createSessionUser',
    bodySha256: '1d4cef274f11e136a67ab6157280b5b3f3d8b2e0f1ff8247fadb6cc811351272',
    approvedCallSites: [
      { line: 99, enclosingFunction: null }
    ],
    securityParameters: {
      permissionLiterals: [
        'ancillary.manage',
        'escrow.approve_disbursement',
        'escrow.post_draft',
        'escrow.verify_interest',
        'financial.approval.prepare',
        'governance.manage',
        'launch_gate.approve_legal',
        'operations.kpi.manage'
      ],
      emailDomains: ['example.invalid']
    },
    rationale: 'Validation-guards hardening probes. 8-permission static grant list resolved through the module-level PERMISSIONS constant; broad-but-static arrangement for adversarial-input validation.'
  },
  {
    helperId: 'rob-validation-guards.createSessionUser',
    file: 'tests/unit/rob-validation-guards.test.ts',
    functionName: 'createSessionUser',
    bodySha256: 'c9c40563f8c355748d4e55eef9fe365830c8fa0c5dcc49e046ba3d9ba638e074',
    approvedCallSites: [
      { line: 76, enclosingFunction: null }
    ],
    securityParameters: {
      permissionLiterals: [
        'ancillary.manage',
        'escrow.post_draft',
        'escrow.verify_interest'
      ],
      emailDomains: ['example.invalid']
    },
    rationale: 'Validation-guards tier 1+2 probes. Static 3-permission grant list.'
  },
  // Repinned 2026-12-24 under P1-SEC adjudication: drift is the security wave's removal of the
  // forgeable record_privileged_step_up arrangement path (dropped in the P1-SEC-1 repair) plus the
  // SEC-3 fixture modernization restoring evidence arrangement through the owner-lane
  // recordStepUpFixture helper — arrangement strengthened, never weakened; enforcement unchanged.
  {
    helperId: 'settlement-permission-boundary.createSessionUser',
    file: 'tests/unit/settlement-permission-boundary.test.ts',
    functionName: 'createSessionUser',
    bodySha256: '6e8ba14a9f74211e7ae456ce1976d02885134291fc83b335536002f1e6c8e90f',
    approvedCallSites: [
      { line: 146, enclosingFunction: null },
      { line: 147, enclosingFunction: null },
      { line: 148, enclosingFunction: null },
      { line: 149, enclosingFunction: null },
      { line: 150, enclosingFunction: null }
    ],
    securityParameters: {
      roleLiterals: ['accounting', 'executive_management', 'financial_controller'],
      emailDomains: ['example.invalid']
    },
    rationale: 'Settlement permission-boundary probes. Pre-existing role assignments only.'
  },
  // Repinned 2026-12-24 under P1-SEC adjudication: drift is the security wave's removal of the
  // forgeable record_privileged_step_up arrangement path (dropped in the P1-SEC-1 repair) plus the
  // SEC-3 fixture modernization restoring evidence arrangement through the owner-lane
  // recordStepUpFixture helper — arrangement strengthened, never weakened; enforcement unchanged.
  {
    helperId: 'settlement-tractor-payment-linkage.createSessionUser',
    file: 'tests/unit/settlement-tractor-payment-linkage.test.ts',
    functionName: 'createSessionUser',
    bodySha256: 'bcd70be8eb72a16bad489952dfea397081a8725f378cb47eb8a73738deae7ae7',
    approvedCallSites: [
      { line: 61, enclosingFunction: null },
      { line: 62, enclosingFunction: null },
      { line: 63, enclosingFunction: null },
      { line: 64, enclosingFunction: null },
      { line: 65, enclosingFunction: null }
    ],
    securityParameters: {
      roleLiterals: ['accounting', 'financial_controller'],
      emailDomains: ['example.invalid']
    },
    rationale: 'Settlement tractor-payment linkage probes. Pre-existing role assignments including company_owner. Repinned 2027-01-02 for the 0307-genus session-harness adaptation wave: pure call-site line drift (-1 uniformly) from the harness modernization comment/arrangement reshaping; byte-verified that all five call sites pass only roleCode literals accounting/financial_controller — no broadening, helper body hash unchanged.'
  },
  {
    helperId: 'correction-action-permission-boundary.createStageRole',
    file: 'tests/unit/correction-action-permission-boundary.test.ts',
    functionName: 'createStageRole',
    bodySha256: '94cf0400255acd3bb0531726e409717cd7d14e282c1a4b1033758d627e5fef73',
    approvedCallSites: [
      { line: 150, enclosingFunction: 'createActors' }
    ],
    securityParameters: {
      permissionLiterals: [
        'financial.approval.prepare'
      ],
      emailDomains: []
    },
    rationale: 'Bespoke single-permission stage-role factory for correction-action boundary probes. The role it generates is consumed by the createSessionUser line-139 approved-dynamic exception; pinning its static permission input closes that chain exactly.'
  },
  {
    helperId: 'transition-guard-pilot.arrangeContractor',
    file: 'tests/unit/transition-guard-pilot.test.ts',
    functionName: 'arrangeContractor',
    bodySha256: '7923d960aec8f4b4adfc761c8e9305277a79f3eee6734e6acfae3146169a11de',
    approvedCallSites: [
      { line: 33, enclosingFunction: 'arrangeClosedAccount' },
      { line: 64, enclosingFunction: null },
      { line: 87, enclosingFunction: null },
      { line: 127, enclosingFunction: null }
    ],
    securityParameters: {},
    rationale: 'Transition-guard pilot migration-owner arrangement helper minting synthetic contractor fixtures only. It carries no permission, role, or email security parameters; the matrix pins the exact helper body and caller surface so lifecycle-fixture expansion cannot silently broaden the injection-depth atoms. Repinned 2027-01-02 for the 0324 evidence-plane adaptation: the fixture now arranges the committed server-side session binding (arrangeSessionBindingForLiteralHash central primitive) production login always provides, and management lane contexts carry sessionTokenHash — arrangement completion, not behavior broadening; no permission/role/email parameters added.'
  },
  {
    helperId: 'transition-guard-pilot.arrangeClosedAccount',
    file: 'tests/unit/transition-guard-pilot.test.ts',
    functionName: 'arrangeClosedAccount',
    bodySha256: '14b79f5c22ade4036c5020bf7f8285ddc50376bcd3540bc9a7f63fe5fd37df1c',
    approvedCallSites: [
      { line: 110, enclosingFunction: null }
    ],
    securityParameters: {},
    rationale: 'Transition-guard pilot migration-owner arrangement helper walking a synthetic escrow account through the documented open -> closing -> closed lifecycle before terminal-inversion probes. It carries no permission, role, or email security parameters; the exact body and sole caller surface are pinned against silent arrangement drift.'
  },
  {
    helperId: 'transition-guard-b3.arrangeB3Fixture',
    file: 'tests/unit/transition-guard-b3.test.ts',
    functionName: 'arrangeB3Fixture',
    bodySha256: 'b7ff0b84299a453bc3e37c157572346fdbb2bba429affb2eccbd4e4357173291',
    approvedCallSites: [
      { line: 126, enclosingFunction: 'arrangeTerminalB3Fixture' },
      { line: 154, enclosingFunction: null },
      { line: 228, enclosingFunction: null },
      { line: 259, enclosingFunction: null }
    ],
    securityParameters: {
      emailDomains: ['example.invalid']
    },
    rationale: 'Transition-guard batch-B3 migration-owner arrangement helper minting synthetic legal/signature lifecycle fixtures only. It carries no permission or role grants; the matrix pins the exact helper body, caller surface, and reserved example.invalid synthetic signer domain so lifecycle-fixture expansion cannot silently broaden the injection-depth atoms.'
  },
  {
    helperId: 'transition-guard-b3.arrangeTerminalB3Fixture',
    file: 'tests/unit/transition-guard-b3.test.ts',
    functionName: 'arrangeTerminalB3Fixture',
    bodySha256: 'fe4ebe4ee3c984aa718dbe9417502c2b68d113253b65dc6dea86a588bc58b672',
    approvedCallSites: [
      { line: 190, enclosingFunction: null },
      { line: 204, enclosingFunction: null },
      { line: 218, enclosingFunction: null }
    ],
    securityParameters: {},
    rationale: 'Transition-guard batch-B3 migration-owner arrangement helper walking only scan-546 synthetic fixtures through registered valid forward edges into terminal signature states before inversion probes. It carries no permission, role, or email security parameters; the exact body and caller surface are pinned against silent arrangement drift.'
  },
{
    helperId: 'transition-guard-b4.arrangeBatchFixture',
    file: 'tests/unit/transition-guard-b4.test.ts',
    functionName: 'arrangeBatchFixture',
    bodySha256: '75a2e38f571b5a73313de20e2666381c1a9cbecdcde7fe37de93663e3ef016b5',
    approvedCallSites: [
      { line: 159, enclosingFunction: null },
      { line: 177, enclosingFunction: null },
      { line: 204, enclosingFunction: null },
      { line: 232, enclosingFunction: null },
      { line: 237, enclosingFunction: null },
      { line: 242, enclosingFunction: null },
      { line: 247, enclosingFunction: null },
      { line: 252, enclosingFunction: null },
      { line: 257, enclosingFunction: null }
    ],
    securityParameters: {},
    rationale: 'Transition-guard rollout batch B4 migration-owner arrangement helper minting only synthetic contractor/application/equipment/assignment/dispute/title lifecycle fixtures and reading the seed purchase-schedule linkage as test-control input. It carries no permission, role, or email security parameters; the matrix pins the exact helper body and caller surface so lifecycle-fixture expansion cannot silently broaden the injection-depth atoms.'
  },

{
    helperId: 'transition-guard-b6.arrangePerformanceGuardFixture',
    file: 'tests/unit/transition-guard-b6.test.ts',
    functionName: 'arrangePerformanceGuardFixture',
    bodySha256: '52e0daf444470e4ca76ffc26b59dfd1bbe19a2f978fbfd349317dcb4dc0b8dd7',
    approvedCallSites: [
      { line: 129, enclosingFunction: null },
      { line: 143, enclosingFunction: null },
      { line: 153, enclosingFunction: null },
      { line: 165, enclosingFunction: null },
      { line: 184, enclosingFunction: null },
      { line: 194, enclosingFunction: null },
      { line: 206, enclosingFunction: null },
      { line: 236, enclosingFunction: null }
    ],
    securityParameters: {},
    rationale: 'Transition-guard batch-B6 migration-owner arrangement helper minting synthetic performance fixtures and walking policy versions only through catalog-valid lifecycle edges. It carries no permission, role, or email security parameters; the exact helper body and caller surface are pinned against silent arrangement drift.'
  },
];
