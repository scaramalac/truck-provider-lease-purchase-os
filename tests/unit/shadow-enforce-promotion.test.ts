import '../load-env-helper';
import { describe, expect, it } from 'vitest';
import { systemDb, withDbContext, type ActorContext } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { arrangeSessionBindingForLiteralHash, createIsolatedContractor, firstOrganization, firstUser, hash64, suffix } from './helpers';

// Shadow-enforce promotion atoms (migration 0323). Runtime-lane writes are direct SQL at
// injection depth in the exact actor class named by the adjudicated edge. Fixture rows are
// arranged once through the verified migration-owner fixture lane; because the promoted
// tables are already enforce-mode when these atoms execute, those system arrangement
// births simultaneously prove that pre-registered shadow arrangement edges remain
// permitted-but-measured rather than becoming closed-world refusals.

type PromotionFixture = {
  organizationId: string;
  ownerId: string;
  contractorId: string;
  sessionTokenHash: string;
  configVersionId: string;
  marketValuationId: string;
  contractInstanceId: string;
  purchaseEquipmentUnitId: string;
  positiveEquipmentUnitId: string;
  purchaseScheduleId: string;
  packageAssemblyId: string;
  onboardingTaskId: string;
  complianceRecordId: string;
  acquisitionRecordId: string;
  delinquencyEventId: string;
  recoveryEventId: string;
  positiveLaunchGateId: string;
  inversionLaunchGateId: string;
  reconciliationRunId: string;
  iftaEnrollmentId: string;
  iftaEventId: string;
};

async function arrangePromotionFixture(tag: string): Promise<PromotionFixture> {
  const organizationId = await firstOrganization();
  const ownerId = await firstUser();
  const arranged = await migrationFixtureDb(async (db) => {
    const contractorId = await createIsolatedContractor(db, organizationId, tag, 'shadow promotion', ownerId);
    const config = await db.query<{ id: string }>(
      `select id from business_config_versions where organization_id=$1 order by created_at limit 1`,
      [organizationId]
    );
    if (!config.rows[0]) throw new Error('seed business config version missing');
    // The seed carries no equipment market valuation: seed.ts never inserts into
    // equipment_market_valuations (only simulate-lifecycle does), so depending on seed
    // state here was an arrangement defect measurable only on a residue-carrying template
    // clone. The fixture arranges its own synthetic valuation on the migration-owner
    // arrangement lane; the table carries no transition guard.
    const valuation = await db.query<{ id: string }>(
      `insert into equipment_market_valuations(organization_id,valuation_date,fair_market_value_cents,comparable_equipment_description,mileage,condition_summary,specifications_summary,valuation_source,synthetic)
       values($1,current_date,1000000,$2,100000,$3,$4,'synthetic shadow-promotion arrangement',true) returning id`,
      [organizationId, `shadow promotion comparable ${tag}`, `shadow promotion condition ${tag}`, `shadow promotion specifications ${tag}`]
    );
    const configVersionId = config.rows[0]!.id;
    const marketValuationId = valuation.rows[0]!.id;

    const contract = await db.query<{ id: string }>(
      `insert into contract_instances(organization_id,contractor_id,config_version_id,contract_package_version,transaction_type,status,executable,synthetic)
       values($1,$2,$3,$4,'counsel_unresolved','draft',false,true) returning id`,
      [organizationId, contractorId, configVersionId, `shadow-promotion-${tag}`]
    );
    const contractInstanceId = contract.rows[0]!.id;
    const purchaseEquipment = await db.query<{ id: string }>(
      `insert into equipment_units(organization_id,unit_type,unit_number,model_year,status,synthetic)
       values($1,'tractor',$2,2024,'available',true) returning id`,
      [organizationId, `SP-P-${tag}`]
    );
    const positiveEquipment = await db.query<{ id: string }>(
      `insert into equipment_units(organization_id,unit_type,unit_number,model_year,status,synthetic)
       values($1,'tractor',$2,2024,'available',true) returning id`,
      [organizationId, `SP-X-${tag}`]
    );
    const purchaseSchedule = await db.query<{ id: string }>(
      `insert into purchase_schedules(organization_id,contract_instance_id,equipment_unit_id,agreed_equipment_value_cents,initial_payment_cents,weekly_payment_cents,term_weeks,deferred_payment_weeks,financing_charge_cents,purchase_option_cents,residual_obligation_cents,prepayment_penalty_cents,status,transaction_structure,legal_characterization_status,contractual_maturity_date,projected_ownership_date,title_transfer_status,in_house_financing,synthetic)
       values($1,$2,$3,100000,0,1000,100,0,0,0,0,0,'active','counsel_unresolved','counsel_review_required',current_date,current_date,'not_in_process',false,true) returning id`,
      [organizationId, contractInstanceId, purchaseEquipment.rows[0]!.id]
    );
    const purchaseScheduleId = purchaseSchedule.rows[0]!.id;
    const packageAssembly = await db.query<{ id: string }>(
      `insert into contract_package_assemblies(organization_id,contractor_id,contract_instance_id,package_name,status,manifest,manifest_sha256,created_by)
       values($1,$2,$3,$4,'assembled','{}'::jsonb,$5,$6) returning id`,
      [organizationId, contractorId, contractInstanceId, `shadow promotion package ${tag}`, hash64(`sp-package-${tag}`), ownerId]
    );
    const onboardingTask = await db.query<{ id: string }>(
      `insert into contractor_onboarding_tasks(organization_id,contractor_id,task_type,title,status,notes)
       values($1,$2,'document_upload',$3,'completed','synthetic shadow-promotion arrangement') returning id`,
      [organizationId, contractorId, `Shadow promotion task ${tag}`]
    );
    const complianceRecord = await db.query<{ id: string }>(
      `insert into contractor_compliance_records(organization_id,contractor_id,record_type,status,identifier,notes,synthetic)
       values($1,$2,'insurance','verified',$3,'synthetic shadow-promotion arrangement',true) returning id`,
      [organizationId, contractorId, `SP-VER-${tag}`]
    );
    const acquisition = await db.query<{ id: string }>(
      `insert into equipment_acquisition_records(organization_id,market_valuation_id,acquisition_date,auction_source,fair_market_value_cents,auction_discount_percent,auction_purchase_price_cents,total_landed_cost_cents,status,synthetic)
       values($1,$2,current_date,'synthetic shadow promotion auction',1000000,20,800000,800000,'ready_for_placement',true) returning id`,
      [organizationId, marketValuationId]
    );
    const delinquency = await db.query<{ id: string }>(
      `insert into equipment_financing_delinquency_events(organization_id,purchase_schedule_id,event_type,event_date,amount_due_cents,days_past_due,status,notes,synthetic)
       values($1,$2,'default_notice',current_date,1000,10,'closed','synthetic shadow-promotion arrangement',true) returning id`,
      [organizationId, purchaseScheduleId]
    );
    const recovery = await db.query<{ id: string }>(
      `insert into equipment_repossession_recovery_events(organization_id,purchase_schedule_id,event_type,event_date,status,legal_review_status,notes,synthetic)
       values($1,$2,'closed',current_date,'completed','counsel_review_required','synthetic shadow-promotion arrangement',true) returning id`,
      [organizationId, purchaseScheduleId]
    );
    const positiveGate = await db.query<{ id: string }>(
      `insert into launch_gates(organization_id,code,name,status,evidence_requirements)
       values($1,$2,$3,'blocked_not_started','synthetic shadow-promotion evidence') returning id`,
      [organizationId, `sp-positive-${tag}`, `Shadow promotion positive ${tag}`]
    );
    const inversionGate = await db.query<{ id: string }>(
      `insert into launch_gates(organization_id,code,name,status,evidence_requirements)
       values($1,$2,$3,'blocked_not_started','synthetic shadow-promotion evidence') returning id`,
      [organizationId, `sp-inversion-${tag}`, `Shadow promotion inversion ${tag}`]
    );
    const reconciliation = await db.query<{ id: string }>(
      `insert into signature_reconciliation_runs(organization_id,run_type,status,provider_payload,created_by)
       values($1,'manual_review','running','{}'::jsonb,$2) returning id`,
      [organizationId, ownerId]
    );
    const iftaEnrollment = await db.query<{ id: string }>(
      `insert into ifta_service_enrollments(organization_id,contractor_id,status,effective_date,synthetic)
       values($1,$2,'approved_for_modeling',date '2026-01-01',true) returning id`,
      [organizationId, contractorId]
    );
    const iftaEvent = await db.query<{ id: string }>(
      `insert into ifta_compliance_events(organization_id,ifta_service_enrollment_id,contractor_id,event_type,event_subtype,status,synthetic)
       values($1,$2,$3,'annual_registration',$4,'not_started',true) returning id`,
      [organizationId, iftaEnrollment.rows[0]!.id, contractorId, `sp-arranged-${tag}`]
    );
    return {
      organizationId,
      ownerId,
      contractorId,
      configVersionId,
      marketValuationId,
      contractInstanceId,
      purchaseEquipmentUnitId: purchaseEquipment.rows[0]!.id,
      positiveEquipmentUnitId: positiveEquipment.rows[0]!.id,
      purchaseScheduleId,
      packageAssemblyId: packageAssembly.rows[0]!.id,
      onboardingTaskId: onboardingTask.rows[0]!.id,
      complianceRecordId: complianceRecord.rows[0]!.id,
      acquisitionRecordId: acquisition.rows[0]!.id,
      delinquencyEventId: delinquency.rows[0]!.id,
      recoveryEventId: recovery.rows[0]!.id,
      positiveLaunchGateId: positiveGate.rows[0]!.id,
      inversionLaunchGateId: inversionGate.rows[0]!.id,
      reconciliationRunId: reconciliation.rows[0]!.id,
      iftaEnrollmentId: iftaEnrollment.rows[0]!.id,
      iftaEventId: iftaEvent.rows[0]!.id
    };
  });
  const sessionTokenHash = hash64(`shadow-promotion-session-${tag}`);
  await arrangeSessionBindingForLiteralHash(organizationId, ownerId, sessionTokenHash);
  return { ...arranged, sessionTokenHash };
}

function managementContext(fixture: PromotionFixture): ActorContext {
  return {
    actorType: 'management',
    organizationId: fixture.organizationId,
    userId: fixture.ownerId,
    sessionTokenHash: fixture.sessionTokenHash
  };
}

function systemContext(fixture: PromotionFixture): ActorContext {
  return { actorType: 'system', organizationId: fixture.organizationId };
}

async function expectArrangementShadowMeasured(fixture: PromotionFixture, tableName: string, rowKey: string, toStatus: string) {
  const count = await systemDb(async (db) => {
    const result = await db.query<{ count: string }>(
      `select count(*)::text count
         from status_transition_shadow_events
        where organization_id=$1
          and table_name=$2
          and row_key=$3
          and operation='INSERT'
          and from_status is null
          and to_status=$4
          and actor_class='system'
          and edge_enforcement_mode='shadow'
          and table_enforcement_mode='enforce'`,
      [fixture.organizationId, tableName, rowKey, toStatus]
    );
    return result.rows[0]!.count;
  });
  expect(count).toBe('1');
}

async function expectManagementTransitionRefusal(
  fixture: PromotionFixture,
  tableName: string,
  rowId: string,
  fromStatus: string,
  toStatus: string
) {
  await expect(withDbContext(managementContext(fixture), async (db) => {
    if (tableName === 'contractor_onboarding_tasks') {
      await db.query(`update contractor_onboarding_tasks set status=$3 where organization_id=$1 and id=$2`, [fixture.organizationId, rowId, toStatus]);
    } else if (tableName === 'contractor_compliance_records') {
      await db.query(`update contractor_compliance_records set status=$3 where organization_id=$1 and id=$2`, [fixture.organizationId, rowId, toStatus]);
    } else if (tableName === 'purchase_schedules') {
      await db.query(`update purchase_schedules set status=$3 where organization_id=$1 and id=$2`, [fixture.organizationId, rowId, toStatus]);
    } else if (tableName === 'contract_instances') {
      await db.query(`update contract_instances set status=$3 where organization_id=$1 and id=$2`, [fixture.organizationId, rowId, toStatus]);
    } else if (tableName === 'contract_package_assemblies') {
      await db.query(`update contract_package_assemblies set status=$3 where organization_id=$1 and id=$2`, [fixture.organizationId, rowId, toStatus]);
    } else if (tableName === 'equipment_acquisition_records') {
      await db.query(`update equipment_acquisition_records set status=$3 where organization_id=$1 and id=$2`, [fixture.organizationId, rowId, toStatus]);
    } else if (tableName === 'equipment_financing_delinquency_events') {
      await db.query(`update equipment_financing_delinquency_events set status=$3 where organization_id=$1 and id=$2`, [fixture.organizationId, rowId, toStatus]);
    } else if (tableName === 'equipment_repossession_recovery_events') {
      await db.query(`update equipment_repossession_recovery_events set status=$3 where organization_id=$1 and id=$2`, [fixture.organizationId, rowId, toStatus]);
    } else if (tableName === 'ifta_compliance_events') {
      await db.query(`update ifta_compliance_events set status=$3 where organization_id=$1 and id=$2`, [fixture.organizationId, rowId, toStatus]);
    } else if (tableName === 'launch_gates') {
      await db.query(`update launch_gates set status=$3 where organization_id=$1 and id=$2`, [fixture.organizationId, rowId, toStatus]);
    } else {
      throw new Error(`unapproved shadow-promotion probe table ${tableName}`);
    }
  })).rejects.toThrow(`status transition guard refusal: ${tableName}.status ${fromStatus} -> ${toStatus} is not registered for actor class management`);
}

describe('shadow-enforce promotion — adjudicated closed worlds', () => {
  it('contractor_onboarding_tasks: management open birth/completion succeeds, inversion refuses, arrangement birth measures', async () => {
    const fixture = await arrangePromotionFixture(`onboard${suffix()}`);
    await expectArrangementShadowMeasured(fixture, 'contractor_onboarding_tasks', fixture.onboardingTaskId, 'completed');

    const finalStatus = await withDbContext(managementContext(fixture), async (db) => {
      const inserted = await db.query<{ id: string }>(
        `insert into contractor_onboarding_tasks(organization_id,contractor_id,task_type,title,status)
         values($1,$2,'document_upload',$3,'open') returning id`,
        [fixture.organizationId, fixture.contractorId, `Shadow promotion positive ${suffix()}`]
      );
      const id = inserted.rows[0]!.id;
      await db.query(
        `update contractor_onboarding_tasks set status='completed',completed_by=$3,completed_at=now() where organization_id=$1 and id=$2`,
        [fixture.organizationId, id, fixture.ownerId]
      );
      const row = await db.query<{ status: string }>(`select status from contractor_onboarding_tasks where organization_id=$1 and id=$2`, [fixture.organizationId, id]);
      return row.rows[0]?.status;
    });
    expect(finalStatus).toBe('completed');

    await expectManagementTransitionRefusal(fixture, 'contractor_onboarding_tasks', fixture.onboardingTaskId, 'completed', 'open');
  });

  it('contractor_compliance_records: management submitted birth/verification succeeds, inversion refuses, arrangement birth measures', async () => {
    const fixture = await arrangePromotionFixture(`comply${suffix()}`);
    await expectArrangementShadowMeasured(fixture, 'contractor_compliance_records', fixture.complianceRecordId, 'verified');

    const finalStatus = await withDbContext(managementContext(fixture), async (db) => {
      const inserted = await db.query<{ id: string }>(
        `insert into contractor_compliance_records(organization_id,contractor_id,record_type,status,identifier,synthetic)
         values($1,$2,'insurance','submitted',$3,true) returning id`,
        [fixture.organizationId, fixture.contractorId, `SP-POS-${suffix()}`]
      );
      const id = inserted.rows[0]!.id;
      await db.query(
        `update contractor_compliance_records set status='verified',verified_by=$3,verified_at=now(),updated_at=now() where organization_id=$1 and id=$2`,
        [fixture.organizationId, id, fixture.ownerId]
      );
      const row = await db.query<{ status: string }>(`select status from contractor_compliance_records where organization_id=$1 and id=$2`, [fixture.organizationId, id]);
      return row.rows[0]?.status;
    });
    expect(finalStatus).toBe('verified');

    await expectManagementTransitionRefusal(fixture, 'contractor_compliance_records', fixture.complianceRecordId, 'verified', 'submitted');
  });

  it('purchase_schedules: management draft birth succeeds, activation inversion refuses, arrangement active birth measures', async () => {
    const fixture = await arrangePromotionFixture(`purchase${suffix()}`);
    await expectArrangementShadowMeasured(fixture, 'purchase_schedules', fixture.purchaseScheduleId, 'active');

    const scheduleId = await withDbContext(managementContext(fixture), async (db) => {
      const inserted = await db.query<{ id: string }>(
        `insert into purchase_schedules(organization_id,contract_instance_id,equipment_unit_id,agreed_equipment_value_cents,initial_payment_cents,weekly_payment_cents,term_weeks,deferred_payment_weeks,financing_charge_cents,purchase_option_cents,residual_obligation_cents,prepayment_penalty_cents,status,transaction_structure,legal_characterization_status,contractual_maturity_date,projected_ownership_date,title_transfer_status,in_house_financing,synthetic)
         values($1,$2,$3,100000,0,1000,100,0,0,0,0,0,'draft','counsel_unresolved','counsel_review_required',current_date,current_date,'not_in_process',false,true) returning id`,
        [fixture.organizationId, fixture.contractInstanceId, fixture.positiveEquipmentUnitId]
      );
      return inserted.rows[0]!.id;
    });
    expect(scheduleId).toBeTruthy();

    await expectManagementTransitionRefusal(fixture, 'purchase_schedules', fixture.purchaseScheduleId, 'active', 'draft');
  });

  it('contract_instances: management draft birth succeeds, execution inversion refuses, arrangement draft birth measures', async () => {
    const fixture = await arrangePromotionFixture(`contract${suffix()}`);
    await expectArrangementShadowMeasured(fixture, 'contract_instances', fixture.contractInstanceId, 'draft');

    const contractId = await withDbContext(managementContext(fixture), async (db) => {
      const inserted = await db.query<{ id: string }>(
        `insert into contract_instances(organization_id,contractor_id,config_version_id,contract_package_version,transaction_type,status,executable,synthetic)
         values($1,$2,$3,$4,'counsel_unresolved','draft',false,true) returning id`,
        [fixture.organizationId, fixture.contractorId, fixture.configVersionId, `shadow-promotion-positive-${suffix()}`]
      );
      return inserted.rows[0]!.id;
    });
    expect(contractId).toBeTruthy();

    await expectManagementTransitionRefusal(fixture, 'contract_instances', fixture.contractInstanceId, 'draft', 'executed');
  });

  it('contract_package_assemblies: management assembled birth succeeds, inversion refuses, arrangement assembled birth measures', async () => {
    const fixture = await arrangePromotionFixture(`package${suffix()}`);
    await expectArrangementShadowMeasured(fixture, 'contract_package_assemblies', fixture.packageAssemblyId, 'assembled');

    const assemblyId = await withDbContext(managementContext(fixture), async (db) => {
      const inserted = await db.query<{ id: string }>(
        `insert into contract_package_assemblies(organization_id,contractor_id,contract_instance_id,package_name,status,manifest,manifest_sha256,created_by)
         values($1,$2,$3,$4,'assembled','{}'::jsonb,$5,$6) returning id`,
        [fixture.organizationId, fixture.contractorId, fixture.contractInstanceId, `shadow promotion positive ${suffix()}`, hash64(`sp-positive-package-${suffix()}`), fixture.ownerId]
      );
      return inserted.rows[0]!.id;
    });
    expect(assemblyId).toBeTruthy();

    await expectManagementTransitionRefusal(fixture, 'contract_package_assemblies', fixture.packageAssemblyId, 'assembled', 'void');
  });

  it('equipment_acquisition_records: management inventory birth succeeds, inversion refuses, arrangement placement birth measures', async () => {
    const fixture = await arrangePromotionFixture(`acquire${suffix()}`);
    await expectArrangementShadowMeasured(fixture, 'equipment_acquisition_records', fixture.acquisitionRecordId, 'ready_for_placement');

    const acquisitionId = await withDbContext(managementContext(fixture), async (db) => {
      const inserted = await db.query<{ id: string }>(
        `insert into equipment_acquisition_records(organization_id,market_valuation_id,acquisition_date,auction_source,fair_market_value_cents,auction_discount_percent,auction_purchase_price_cents,total_landed_cost_cents,status,synthetic)
         values($1,$2,current_date,'synthetic positive promotion auction',1000000,20,800000,800000,'inventory',true) returning id`,
        [fixture.organizationId, fixture.marketValuationId]
      );
      return inserted.rows[0]!.id;
    });
    expect(acquisitionId).toBeTruthy();

    await expectManagementTransitionRefusal(fixture, 'equipment_acquisition_records', fixture.acquisitionRecordId, 'ready_for_placement', 'inventory');
  });

  it('equipment_financing_delinquency_events: management event-type births succeed, inversion refuses, arrangement birth measures', async () => {
    const fixture = await arrangePromotionFixture(`delinq${suffix()}`);
    await expectArrangementShadowMeasured(fixture, 'equipment_financing_delinquency_events', fixture.delinquencyEventId, 'closed');

    const statuses = await withDbContext(managementContext(fixture), async (db) => {
      const out: string[] = [];
      for (const [eventType, status] of [['delinquent', 'open'], ['cured', 'cured'], ['default', 'defaulted']] as const) {
        const inserted = await db.query<{ id: string; status: string }>(
          `insert into equipment_financing_delinquency_events(organization_id,purchase_schedule_id,event_type,event_date,amount_due_cents,days_past_due,status,notes,synthetic)
           values($1,$2,$3,current_date,1000,10,$4,'synthetic positive promotion event',true) returning id,status`,
          [fixture.organizationId, fixture.purchaseScheduleId, eventType, status]
        );
        out.push(inserted.rows[0]!.status);
      }
      return out.sort();
    });
    expect(statuses).toEqual(['cured', 'defaulted', 'open']);

    await expectManagementTransitionRefusal(fixture, 'equipment_financing_delinquency_events', fixture.delinquencyEventId, 'closed', 'open');
  });

  it('equipment_repossession_recovery_events: management open birth succeeds, inversion refuses, arrangement birth measures', async () => {
    const fixture = await arrangePromotionFixture(`recover${suffix()}`);
    await expectArrangementShadowMeasured(fixture, 'equipment_repossession_recovery_events', fixture.recoveryEventId, 'completed');

    const recoveryId = await withDbContext(managementContext(fixture), async (db) => {
      const inserted = await db.query<{ id: string }>(
        `insert into equipment_repossession_recovery_events(organization_id,purchase_schedule_id,equipment_acquisition_record_id,event_type,event_date,status,legal_review_status,notes,synthetic)
         values($1,$2,$3,'repossession',current_date,'open','counsel_review_required','synthetic positive promotion recovery',true) returning id`,
        [fixture.organizationId, fixture.purchaseScheduleId, fixture.acquisitionRecordId]
      );
      return inserted.rows[0]!.id;
    });
    expect(recoveryId).toBeTruthy();

    await expectManagementTransitionRefusal(fixture, 'equipment_repossession_recovery_events', fixture.recoveryEventId, 'completed', 'open');
  });

  it('ifta_compliance_events: management not_started birth succeeds and unimplemented advancement refuses; bytes carry no system shadow edge', async () => {
    const fixture = await arrangePromotionFixture(`ifta${suffix()}`);

    const eventId = await withDbContext(managementContext(fixture), async (db) => {
      const inserted = await db.query<{ id: string }>(
        `insert into ifta_compliance_events(organization_id,ifta_service_enrollment_id,contractor_id,event_type,event_subtype,status,synthetic)
         values($1,$2,$3,'annual_registration',$4,'not_started',true) returning id`,
        [fixture.organizationId, fixture.iftaEnrollmentId, fixture.contractorId, `sp-positive-${suffix()}`]
      );
      return inserted.rows[0]!.id;
    });
    expect(eventId).toBeTruthy();

    await expectManagementTransitionRefusal(fixture, 'ifta_compliance_events', fixture.iftaEventId, 'not_started', 'completed');

    // Byte-level divergence from the generic arrangement-shadow pattern is deliberate and
    // catalog-pinned rather than improvised: 0315 ratified both system births as enforce
    // rows, so there is no remaining ifta_compliance_events system shadow edge to measure.
    await systemDb(async (db) => {
      const posture = await db.query<{ shadow_count: string; enforce_count: string }>(
        `select count(*) filter (where enforcement_mode='shadow')::text shadow_count,
                count(*) filter (where enforcement_mode='enforce')::text enforce_count
           from status_transition_registry
          where table_name='ifta_compliance_events' and actor_class='system'`
      );
      expect(posture.rows[0]).toEqual({ shadow_count: '0', enforce_count: '2' });
    });
  });

  it('launch_gates: byte-reachable management approval succeeds, inversion refuses, arrangement bootstrap birth measures', async () => {
    const fixture = await arrangePromotionFixture(`launch${suffix()}`);
    await expectArrangementShadowMeasured(fixture, 'launch_gates', fixture.positiveLaunchGateId, 'blocked_not_started');

    const positiveStatus = await withDbContext(managementContext(fixture), async (db) => {
      await db.query(`update launch_gates set status='approved_with_conditions' where organization_id=$1 and id=$2`, [fixture.organizationId, fixture.positiveLaunchGateId]);
      const row = await db.query<{ status: string }>(`select status from launch_gates where organization_id=$1 and id=$2`, [fixture.organizationId, fixture.positiveLaunchGateId]);
      return row.rows[0]?.status;
    });
    expect(positiveStatus).toBe('approved_with_conditions');

    await withDbContext(managementContext(fixture), async (db) => {
      await db.query(`update launch_gates set status='approved' where organization_id=$1 and id=$2`, [fixture.organizationId, fixture.inversionLaunchGateId]);
    });
    await expectManagementTransitionRefusal(fixture, 'launch_gates', fixture.inversionLaunchGateId, 'approved', 'blocked_not_started');
  });

  it('signature_reconciliation_runs: system completed webhook birth succeeds, inversion refuses, arrangement running birth measures', async () => {
    const fixture = await arrangePromotionFixture(`recon${suffix()}`);
    await expectArrangementShadowMeasured(fixture, 'signature_reconciliation_runs', fixture.reconciliationRunId, 'running');

    const runId = await withDbContext(systemContext(fixture), async (db) => {
      const inserted = await db.query<{ id: string }>(
        `insert into signature_reconciliation_runs(organization_id,run_type,status,provider_payload,completed_at,created_by)
         values($1,'webhook_confirmation','completed','{}'::jsonb,now(),$2) returning id`,
        [fixture.organizationId, fixture.ownerId]
      );
      return inserted.rows[0]!.id;
    });
    expect(runId).toBeTruthy();

    // Management has no direct privilege plane on this internal signature-control table;
    // probe the unregistered inversion in the system lane, which does reach trigger evaluation.
    await expect(withDbContext(systemContext(fixture), async (db) => {
      await db.query(`update signature_reconciliation_runs set status='quarantined' where organization_id=$1 and id=$2`, [fixture.organizationId, fixture.reconciliationRunId]);
    })).rejects.toThrow('status transition guard refusal: signature_reconciliation_runs.status running -> quarantined is not registered for actor class system');
  });

  it('catalog-pins all eleven promoted tables, exact flipped edge counts, and preserved arrangement shadow planes', async () => {
    await systemDb(async (db) => {
      const posture = await db.query<{
        promoted_tables: string;
        validated_tables: string;
        launch_enforce_edges: string;
        contract_enforce_edges: string;
        package_enforce_edges: string;
        signature_enforce_edges: string;
        arrangement_shadow_tables: string;
        anonymous_or_any_edges: string;
        prosecdef: boolean;
      }>(
        `with promoted(table_name) as (values
           ('contractor_onboarding_tasks'),('contractor_compliance_records'),('purchase_schedules'),('contract_instances'),
           ('contract_package_assemblies'),('equipment_acquisition_records'),('equipment_financing_delinquency_events'),
           ('equipment_repossession_recovery_events'),('ifta_compliance_events'),('launch_gates'),('signature_reconciliation_runs')
         )
         select (select count(*)::text from status_transition_guard_tables g join promoted p using(table_name) where g.column_name='status' and g.enforcement_mode='enforce') promoted_tables,
                (select count(*)::text from status_transition_guard_tables g join promoted p using(table_name) where g.column_name='status' and g.enforcement_mode='enforce' and g.attachment_validation_state='validated') validated_tables,
                (select count(*)::text from status_transition_registry where table_name='launch_gates' and actor_class='management' and enforcement_mode='enforce') launch_enforce_edges,
                (select count(*)::text from status_transition_registry where table_name='contract_instances' and actor_class='management' and enforcement_mode='enforce' and from_status is null and to_status='draft') contract_enforce_edges,
                (select count(*)::text from status_transition_registry where table_name='contract_package_assemblies' and actor_class='management' and enforcement_mode='enforce' and from_status is null and to_status='assembled') package_enforce_edges,
                (select count(*)::text from status_transition_registry where table_name='signature_reconciliation_runs' and actor_class='system' and enforcement_mode='enforce' and from_status is null and to_status='completed') signature_enforce_edges,
                (select count(distinct table_name)::text from status_transition_registry where table_name in (
                   'contractor_onboarding_tasks','contractor_compliance_records','purchase_schedules','contract_instances','contract_package_assemblies',
                   'equipment_acquisition_records','equipment_financing_delinquency_events','equipment_repossession_recovery_events','launch_gates','signature_reconciliation_runs'
                 ) and actor_class='system' and enforcement_mode='shadow') arrangement_shadow_tables,
                (select count(*)::text from status_transition_registry r join promoted p using(table_name) where r.actor_class in ('anonymous','any')) anonymous_or_any_edges,
                p.prosecdef
           from pg_proc p join pg_namespace n on n.oid=p.pronamespace
          where n.nspname='public' and p.proname='enforce_status_transition' and oidvectortypes(p.proargtypes)=''`
      );
      expect(posture.rows[0]).toMatchObject({
        promoted_tables: '11',
        validated_tables: '11',
        launch_enforce_edges: '15',
        contract_enforce_edges: '1',
        package_enforce_edges: '1',
        signature_enforce_edges: '1',
        arrangement_shadow_tables: '10',
        anonymous_or_any_edges: '0',
        prosecdef: false
      });
    });
  });
});
