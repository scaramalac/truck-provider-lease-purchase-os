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
      { line: 105, enclosingFunction: null },
      { line: 106, enclosingFunction: null },
      { line: 107, enclosingFunction: null }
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
  {
    helperId: 'settlement-floor-lifecycle-actions.createContractFreightFixture',
    file: 'tests/unit/settlement-floor-lifecycle-actions.test.ts',
    functionName: 'createContractFreightFixture',
    bodySha256: '1db836d14d602cf74d4cdaa1ec8b4fac9bf4487579014bfea1d0838124afdeff',
    approvedCallSites: [
      { line: 141, enclosingFunction: null },
      { line: 183, enclosingFunction: null },
      { line: 234, enclosingFunction: null },
      { line: 295, enclosingFunction: null },
      { line: 307, enclosingFunction: null },
      { line: 329, enclosingFunction: null },
      { line: 393, enclosingFunction: null },
      { line: 476, enclosingFunction: null },
      { line: 499, enclosingFunction: null }
    ],
    securityParameters: {
      emailDomains: ['synthetic.test']
    },
    rationale:
      'Shared settlement-lifecycle fixture arranging prepare/approve/correct actors (scan-350..354). ' +
      'The company_owner role grant is hardcoded inside the SQL text and therefore hash-bound; ' +
      'the matrix additionally pins the call surface and the synthetic.test identity domain so ' +
      'arrangement expansion or realistic-identity drift fails closed.'
  },
  {
    helperId: 'general-ledger-export.createBaseFixture',
    file: 'tests/unit/general-ledger-export.test.ts',
    functionName: 'createBaseFixture',
    bodySha256: '02c38edf18bca109ce7e18547464a115a3d4688d620a76c716cfb90cb547e766',
    approvedCallSites: [
      { line: 128, enclosingFunction: 'createStandardLedgerFixture' },
      { line: 214, enclosingFunction: 'createCapFixture' },
      { line: 360, enclosingFunction: null },
      { line: 383, enclosingFunction: null },
      { line: 425, enclosingFunction: null }
    ],
    securityParameters: {
      emailDomains: ['example.invalid']
    },
    rationale:
      'Shared ledger arrangement fixture (scan-318..326). Permission and role-permission reference ' +
      'data are embedded in the SQL text and therefore hash-bound; the matrix pins the transitive ' +
      'call surface (including the createStandardLedgerFixture/createCapFixture wrappers through which ' +
      'most tests consume the arrangement) and the example.invalid identity domain.'
  }
];
