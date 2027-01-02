import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// Live-silence remainder structural atoms from
// lane-evidence/cto/live-silence-remainder-census-2027-01-02.md.
// These pins cover only the sixteen census-selected silent-opaque redirects:
// exact-id/state echo emission in the actions, exact organization-scoped row/state
// verification at the destination, and refusal to reintroduce bare list redirects.

const lifecycle = readFileSync(join(process.cwd(), 'lib/actions/lifecycle.ts'), 'utf8');
const masterData = readFileSync(join(process.cwd(), 'lib/actions/master-data.ts'), 'utf8');
const contractorsPage = readFileSync(join(process.cwd(), 'app/(authenticated)/contractors/page.tsx'), 'utf8');
const equipmentPage = readFileSync(join(process.cwd(), 'app/(authenticated)/equipment/page.tsx'), 'utf8');
const ownershipPage = readFileSync(join(process.cwd(), 'app/(authenticated)/ownership-progress/page.tsx'), 'utf8');
const disputesPage = readFileSync(join(process.cwd(), 'app/(authenticated)/disputes/page.tsx'), 'utf8');

describe('live-silence remainder repairs', () => {
  it('master-data creation and assignment successes echo exact ids and never use bare list redirects', () => {
    expect(masterData).toContain('redirect(`/contractors?contractor=${encodeURIComponent(contractorId)}`)');
    expect(masterData).toContain('redirect(`/equipment?equipment=${encodeURIComponent(equipmentId)}`)');
    expect(masterData).toContain('redirect(`/equipment?assignment=${encodeURIComponent(outcome.assignmentId)}`)');
    expect(masterData).not.toContain("redirect('/contractors')");
    expect(masterData).not.toContain("redirect('/equipment')");
  });

  it('lifecycle contractor, equipment, ownership, and dispute successes echo exact ids or exact target state', () => {
    const echoes = [
      '`/contractors?application=${encodeURIComponent(outcome.applicationId)}`',
      'redirect(`/contractors?applicationReviewed=${encodeURIComponent(parsed.applicationId)}&decision=${encodeURIComponent(parsed.decision)}`)',
      'redirect(`/contractors?taskCompleted=${encodeURIComponent(parsed.taskId)}`)',
      'redirect(`/contractors?complianceRecord=${encodeURIComponent(result.rows[0]!.id)}`)',
      'redirect(`/contractors?complianceVerified=${encodeURIComponent(id)}`)',
      'redirect(`/contractors?contractorActivated=${encodeURIComponent(contractorId)}`)',
      'redirect(`/contractors?lifecycleEvent=${encodeURIComponent(lifecycleEventId)}`)',
      'redirect(`/equipment?assignmentEnded=${encodeURIComponent(assignmentId)}`)',
      'redirect(`/ownership-progress?schedule=${encodeURIComponent(result)}`)',
      'redirect(`/ownership-progress?payment=${encodeURIComponent(outcome.paymentId)}`)',
      '`/ownership-progress?titleEvent=${encodeURIComponent(outcome.titleEventId)}`',
      'redirect(`/disputes?dispute=${encodeURIComponent(parsed.disputeId)}&status=${encodeURIComponent(parsed.status)}`)'
    ];
    for (const echo of echoes) expect(lifecycle).toContain(echo);
    expect(lifecycle.match(/redirect\(`\/equipment\?event=\$\{encodeURIComponent\(equipmentEventId\)\}`\)/g)?.length ?? 0).toBe(2);
    expect(lifecycle).not.toContain("redirect('/contractors')");
    expect(lifecycle).not.toContain("redirect('/equipment')");
    expect(lifecycle).not.toContain("redirect('/ownership-progress')");
    expect(lifecycle).not.toContain("redirect('/disputes')");
  });

  it('contractors surface verifies exact organization-scoped echoed rows/states before success copy', () => {
    const verifications = [
      'from contractors where id=$1 and organization_id=$2 limit 1',
      'from contractor_applications where id=$1 and organization_id=$2 limit 1',
      "from contractor_applications where id=$1 and organization_id=$2 and status=$3 limit 1",
      "from contractor_onboarding_tasks where id=$1 and organization_id=$2 and status='completed' limit 1",
      'from contractor_compliance_records where id=$1 and organization_id=$2 limit 1',
      "from contractor_compliance_records where id=$1 and organization_id=$2 and status='verified' limit 1",
      "from contractors where id=$1 and organization_id=$2 and status='active' limit 1",
      'from contractor_lifecycle_events where id=$1 and organization_id=$2 limit 1'
    ];
    for (const verification of verifications) expect(contractorsPage).toContain(verification);
    expect(contractorsPage).toContain('Contractor record created.');
    expect(contractorsPage).toContain('Application review state is recorded on the exact application.');
    expect(contractorsPage).toContain('Contractor lifecycle transition event recorded.');
  });

  it('equipment surface verifies exact organization-scoped echoed rows/states before success copy', () => {
    expect(equipmentPage).toContain('from equipment_history_events where id=$1 and organization_id=$2 limit 1');
    expect(equipmentPage).toContain('from equipment_units where id=$1 and organization_id=$2 limit 1');
    expect(equipmentPage).toContain("from equipment_assignments where id=$1 and organization_id=$2 and status='active' limit 1");
    expect(equipmentPage).toContain("from equipment_assignments where id=$1 and organization_id=$2 and status='ended' limit 1");
    expect(equipmentPage).toContain('Equipment unit created.');
    expect(equipmentPage).toContain('Equipment assignment recorded.');
    expect(equipmentPage).toContain('Equipment assignment is ended.');
  });

  it('ownership and disputes surfaces verify exact organization-scoped echoed rows/states before success copy', () => {
    expect(ownershipPage).toContain('from purchase_schedules where id=$1 and organization_id=$2 limit 1');
    expect(ownershipPage).toContain('from purchase_payment_events where id=$1 and organization_id=$2 limit 1');
    expect(ownershipPage).toContain('from title_transfer_events where id=$1 and organization_id=$2 limit 1');
    expect(ownershipPage).toContain('Purchase schedule created with its installment stream.');
    expect(ownershipPage).toContain('Purchase payment recorded with exact installment allocation.');
    expect(ownershipPage).toContain('Title-transfer milestone recorded.');
    expect(disputesPage).toContain('from contractor_disputes where id=$1 and organization_id=$2 and status=$3 limit 1');
    expect(disputesPage).toContain('Dispute status state is recorded on the exact dispute.');
  });

  it('echo parameters are uuid-gated before any trust decision', () => {
    for (const page of [contractorsPage, equipmentPage, ownershipPage, disputesPage]) {
      expect(page).toContain('isUuidString');
    }
    expect(disputesPage).toContain("typeof params.dispute === 'string' && isUuidString(params.dispute)");
  });
});
