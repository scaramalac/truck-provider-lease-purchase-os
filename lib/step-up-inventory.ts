// P1-SEC-3 repair: machine-enforced privileged-action inventory.
// The 0253 policy registry binds action classes; this module binds every privileged
// PERMISSION to its required action class, and the CI test
// tests/unit/privileged-step-up-coverage.test.ts fails when any action gated by a
// privileged permission lacks either the step-up oracle call or an adjudicated
// exemption below. Adding a new privileged-permission action without wiring breaks CI —
// conformance bypass by omission becomes impossible silently.

import type { PrivilegedActionClass } from '@/lib/step-up';

export const PRIVILEGED_PERMISSION_ACTION_CLASS: Readonly<Record<string, PrivilegedActionClass>> = {
  // financial approval: settlement approval, posting, disbursement-type approvals
  'settlement.approve': 'financial_approval',
  'settlement.post': 'financial_approval',
  'escrow.approve_disbursement': 'financial_approval',
  // administrative configuration: user administration, integration configuration
  'users.manage': 'administrative_configuration',
  'integrations.manage': 'administrative_configuration',
};

// Legal execution is wired per-callsite rather than per-permission: the manual execution
// verification and execution-critical certification paths share legal.signature.manage /
// legal.workflow.manage with non-privileged workflow operations, so the oracle binds at
// the execution-critical ceremony points only (adjudicated shape, exemplar-wired in
// legal-workflow.ts). The exemption registry below is the ONLY escape hatch; every entry
// requires an explicit adjudicated reason, and the CI test prints the full inventory
// whenever it fails so silent additions have nowhere to hide.
export const ADJUDICATED_STEP_UP_EXEMPTIONS: Readonly<Record<string, string>> = {
  // 'lib/actions/example.ts:exampleAction': 'adjudicated exemption reason — issuer, date',
};
