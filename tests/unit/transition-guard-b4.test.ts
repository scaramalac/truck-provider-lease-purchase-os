import '../load-env-helper';
import { describe, expect, it } from 'vitest';
import { systemDb, withDbContext, type ActorContext } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { arrangeSessionBindingForLiteralHash, firstOrganization, firstUser, suffix } from './helpers';

// Transition-guard rollout batch B4 atoms (migration 0317). Runtime-lane writes are
// direct SQL at injection depth with production actor context; fixture state is arranged
// only through the verified migration-owner fixture lane. Shadow-mode success atoms are
// measurement-proof for uncertain catalogs, never lifecycle ratification.

const actorTypes = ['anonymous', 'contractor', 'management', 'system'] as const;

type BatchFixture = {
  organizationId: string;
  activeContractorId: string;
  terminalContractorId: string;
  terminalApplicationId: string;
  assignedEquipmentUnitId: string;
  endedAssignmentId: string;
  closedDisputeId: string;
  purchaseScheduleId: string;
  scheduleContractorId: string;
  completedTitleEventId: string;
  managementUserId: string;
  managementSessionTokenHash: string;
};

async function arrangeBatchFixture(tag: string): Promise<BatchFixture> {
  const organizationId = await firstOrganization();
  const fixture = await migrationFixtureDb(async (db) => {
    const activeContractor = await db.query<{ id: string }>(
      `insert into contractors(organization_id,legal_name,status,synthetic)
       values($1,$2,'active',true) returning id`,
      [organizationId, `Synthetic B4 active ${tag}`]
    );
    const terminalContractor = await db.query<{ id: string }>(
      `insert into contractors(organization_id,legal_name,status,synthetic)
       values($1,$2,'post_title_retention',true) returning id`,
      [organizationId, `Synthetic B4 terminal ${tag}`]
    );
    const activeContractorId = activeContractor.rows[0]!.id;
    const terminalContractorId = terminalContractor.rows[0]!.id;
    const application = await db.query<{ id: string }>(
      `insert into contractor_applications(organization_id,contractor_id,application_number,status,synthetic)
       values($1,$2,$3,'onboarding',true) returning id`,
      [organizationId, terminalContractorId, `SYN-B4-APP-${tag}`]
    );
    const equipmentUnit = await db.query<{ id: string }>(
      `insert into equipment_units(organization_id,unit_type,unit_number,model_year,status,synthetic)
       values($1,'tractor',$2,2024,'assigned',true) returning id`,
      [organizationId, `B4-TR-${tag}`]
    );
    const assignment = await db.query<{ id: string }>(
      `insert into equipment_assignments(organization_id,equipment_unit_id,contractor_id,status,assignment_reason,synthetic)
       values($1,$2,$3,'ended','synthetic B4 terminal assignment arrangement',true) returning id`,
      [organizationId, equipmentUnit.rows[0]!.id, activeContractorId]
    );
    const dispute = await db.query<{ id: string }>(
      `insert into contractor_disputes(organization_id,contractor_id,category,subject,description,status,priority,confidential)
       values($1,$2,'equipment',$3,'synthetic B4 closed dispute arrangement','closed','normal',true) returning id`,
      [organizationId, activeContractorId, `Synthetic B4 dispute ${tag}`]
    );
    const schedule = await db.query<{ id: string; contractor_id: string | null }>(
      `select ps.id,ci.contractor_id
         from purchase_schedules ps
         join contract_instances ci on ci.id=ps.contract_instance_id and ci.organization_id=ps.organization_id
        where ps.organization_id=$1
        order by ps.created_at
        limit 1`,
      [organizationId]
    );
    if (!schedule.rows[0]?.contractor_id) throw new Error('seed contractor-owned purchase schedule missing');
    const titleEvent = await db.query<{ id: string }>(
      `insert into title_transfer_events(organization_id,purchase_schedule_id,event_type,status,notes,synthetic)
       values($1,$2,'title_transfer_completed','completed','synthetic B4 terminal title arrangement',true) returning id`,
      [organizationId, schedule.rows[0]!.id]
    );
    return {
      organizationId,
      activeContractorId,
      terminalContractorId,
      terminalApplicationId: application.rows[0]!.id,
      assignedEquipmentUnitId: equipmentUnit.rows[0]!.id,
      endedAssignmentId: assignment.rows[0]!.id,
      closedDisputeId: dispute.rows[0]!.id,
      purchaseScheduleId: schedule.rows[0]!.id,
      scheduleContractorId: schedule.rows[0]!.contractor_id,
      completedTitleEventId: titleEvent.rows[0]!.id
    };
  });
  // 0324 arrangement completion: direct-SQL management lanes carry the same
  // committed server-side session binding production login provides. The guard
  // measurement insert occurs inside the SECURITY INVOKER trigger in the invoking
  // lane, so the session is required even though the measured write is internal.
  const managementUserId = await firstUser();
  const managementSessionTokenHash = `tg-b4-management-session-${tag}`;
  await arrangeSessionBindingForLiteralHash(organizationId, managementUserId, managementSessionTokenHash);
  return { ...fixture, managementUserId, managementSessionTokenHash };
}

function laneContext(actorType: ActorContext['actorType'], fixture: Pick<BatchFixture, 'organizationId' | 'activeContractorId' | 'managementUserId' | 'managementSessionTokenHash'>): ActorContext {
  return {
    actorType,
    organizationId: fixture.organizationId,
    contractorId: actorType === 'contractor' ? fixture.activeContractorId : null,
    userId: actorType === 'management' ? fixture.managementUserId : null,
    sessionTokenHash: actorType === 'management' ? fixture.managementSessionTokenHash : null
  };
}

async function expectTransitionRefusal(
  actorType: ActorContext['actorType'],
  fixture: BatchFixture,
  table: string,
  id: string,
  fromStatus: string,
  toStatus: string,
  contractorId = fixture.activeContractorId
) {
  await expect(withDbContext({ ...laneContext(actorType, fixture), contractorId: actorType === 'contractor' ? contractorId : null }, async (db) => {
    if (table === 'contractors') {
      await db.query(`update contractors set status=$3 where organization_id=$1 and id=$2`, [fixture.organizationId, id, toStatus]);
    } else if (table === 'contractor_applications') {
      await db.query(`update contractor_applications set status=$3 where organization_id=$1 and id=$2`, [fixture.organizationId, id, toStatus]);
    } else if (table === 'equipment_units') {
      await db.query(`update equipment_units set status=$3 where organization_id=$1 and id=$2`, [fixture.organizationId, id, toStatus]);
    } else if (table === 'equipment_assignments') {
      await db.query(`update equipment_assignments set status=$3 where organization_id=$1 and id=$2`, [fixture.organizationId, id, toStatus]);
    } else if (table === 'title_transfer_events') {
      await db.query(`update title_transfer_events set status=$3 where organization_id=$1 and id=$2`, [fixture.organizationId, id, toStatus]);
    } else {
      throw new Error(`unapproved B4 probe table ${table}`);
    }
  })).rejects.toThrow(new RegExp(`status transition guard refusal: ${table}\\.status ${fromStatus} -> ${toStatus} is not registered for actor class ${actorType}`));
}

describe('transition guard batch B4 — positive lifecycle walks', () => {
  it('allows the legitimate management-lane contractor lifecycle prospect -> onboarding -> active -> suspended -> active -> completed -> post_title_retention', async () => {
    const organizationId = await firstOrganization();
    const tag = suffix();
    const result = await withDbContext({ actorType: 'management', organizationId }, async (db) => {
      const contractor = await db.query<{ id: string }>(
        `insert into contractors(organization_id,legal_name,status,synthetic)
         values($1,$2,'prospect',true) returning id`,
        [organizationId, `Synthetic B4 walk contractor ${tag}`]
      );
      const contractorId = contractor.rows[0]!.id;
      for (const status of ['onboarding', 'active', 'suspended', 'active', 'completed', 'post_title_retention']) {
        await db.query(`update contractors set status=$3 where organization_id=$1 and id=$2`, [organizationId, contractorId, status]);
      }
      const finalRow = await db.query<{ status: string }>(`select status from contractors where organization_id=$1 and id=$2`, [organizationId, contractorId]);
      return finalRow.rows[0]?.status;
    });
    expect(result).toBe('post_title_retention');
  });

  it('allows the legitimate management-lane application walk submitted -> qualified -> approved -> onboarding', async () => {
    const fixture = await arrangeBatchFixture(`appwalk${suffix()}`);
    const result = await withDbContext(laneContext('management', fixture), async (db) => {
      const application = await db.query<{ id: string }>(
        `insert into contractor_applications(organization_id,contractor_id,application_number,status,synthetic)
         values($1,$2,$3,'submitted',true) returning id`,
        [fixture.organizationId, fixture.activeContractorId, `SYN-B4-WALK-${suffix()}`]
      );
      const applicationId = application.rows[0]!.id;
      for (const status of ['qualified', 'approved', 'onboarding']) {
        await db.query(`update contractor_applications set status=$3 where organization_id=$1 and id=$2`, [fixture.organizationId, applicationId, status]);
      }
      const finalRow = await db.query<{ status: string }>(`select status from contractor_applications where organization_id=$1 and id=$2`, [fixture.organizationId, applicationId]);
      return finalRow.rows[0]?.status;
    });
    expect(result).toBe('onboarding');
  });

  it('allows the legitimate management-lane equipment assignment serialization available -> assigned -> available with active -> ended assignment', async () => {
    const fixture = await arrangeBatchFixture(`equipwalk${suffix()}`);
    const result = await withDbContext(laneContext('management', fixture), async (db) => {
      const equipment = await db.query<{ id: string }>(
        `insert into equipment_units(organization_id,unit_type,unit_number,model_year,status,synthetic)
         values($1,'tractor',$2,2024,'available',true) returning id`,
        [fixture.organizationId, `B4-WALK-${suffix()}`]
      );
      const equipmentId = equipment.rows[0]!.id;
      const assignment = await db.query<{ id: string }>(
        `insert into equipment_assignments(organization_id,equipment_unit_id,contractor_id,status,assignment_reason,synthetic)
         values($1,$2,$3,'active','synthetic B4 positive assignment walk',true) returning id`,
        [fixture.organizationId, equipmentId, fixture.activeContractorId]
      );
      await db.query(`update equipment_units set status='assigned' where organization_id=$1 and id=$2`, [fixture.organizationId, equipmentId]);
      await db.query(`update equipment_assignments set status='ended' where organization_id=$1 and id=$2`, [fixture.organizationId, assignment.rows[0]!.id]);
      await db.query(`update equipment_units set status='available' where organization_id=$1 and id=$2`, [fixture.organizationId, equipmentId]);
      const finalRow = await db.query<{ unit_status: string; assignment_status: string }>(
        `select (select status from equipment_units where organization_id=$1 and id=$2) unit_status,
                (select status from equipment_assignments where organization_id=$1 and id=$3) assignment_status`,
        [fixture.organizationId, equipmentId, assignment.rows[0]!.id]
      );
      return finalRow.rows[0];
    });
    expect(result).toEqual({ unit_status: 'available', assignment_status: 'ended' });
  });

  it('allows byte-verified management-lane title-transfer event births and no status mutation walk exists', async () => {
    const fixture = await arrangeBatchFixture(`titlewalk${suffix()}`);
    const statuses = await withDbContext(laneContext('management', fixture), async (db) => {
      const inserted: string[] = [];
      for (const [eventType, status] of [
        ['legal_review', 'open'],
        ['final_payment_confirmed', 'completed'],
        ['documentation_started', 'blocked'],
        ['lien_release', 'rejected']
      ] as const) {
        const event = await db.query<{ id: string }>(
          `insert into title_transfer_events(organization_id,purchase_schedule_id,event_type,status,notes,synthetic)
           values($1,$2,$3,$4,'synthetic B4 positive event birth',true) returning id`,
          [fixture.organizationId, fixture.purchaseScheduleId, eventType, status]
        );
        inserted.push(event.rows[0]!.id);
      }
      const rows = await db.query<{ status: string }>(
        `select status from title_transfer_events where organization_id=$1 and id=any($2::uuid[]) order by status`,
        [fixture.organizationId, inserted]
      );
      return rows.rows.map((row) => row.status).sort();
    });
    expect(statuses).toEqual(['blocked', 'completed', 'open', 'rejected']);
  });
});

describe('transition guard batch B4 — inversion and terminal probes', () => {
  it.each(actorTypes)('refuses contractor post_title_retention -> active rights inversion in the %s lane', async (actorType) => {
    const fixture = await arrangeBatchFixture(`cterm${suffix()}`);
    await expectTransitionRefusal(actorType, fixture, 'contractors', fixture.terminalContractorId, 'post_title_retention', 'active', fixture.terminalContractorId);
  });

  it.each(actorTypes)('refuses application onboarding -> submitted qualification inversion in the %s lane', async (actorType) => {
    const fixture = await arrangeBatchFixture(`appterm${suffix()}`);
    await expectTransitionRefusal(actorType, fixture, 'contractor_applications', fixture.terminalApplicationId, 'onboarding', 'submitted', fixture.terminalContractorId);
  });

  it.each(actorTypes)('refuses equipment assigned -> maintenance unlocated possession transition in the %s lane', async (actorType) => {
    const fixture = await arrangeBatchFixture(`eqterm${suffix()}`);
    await expectTransitionRefusal(actorType, fixture, 'equipment_units', fixture.assignedEquipmentUnitId, 'assigned', 'maintenance');
  });

  it.each(actorTypes)('refuses equipment assignment ended -> active terminal inversion in the %s lane', async (actorType) => {
    const fixture = await arrangeBatchFixture(`asterm${suffix()}`);
    await expectTransitionRefusal(actorType, fixture, 'equipment_assignments', fixture.endedAssignmentId, 'ended', 'active');
  });

  it.each(actorTypes)('refuses title evidence completed -> open terminal rewrite in the %s lane', async (actorType) => {
    const fixture = await arrangeBatchFixture(`titterm${suffix()}`);
    await expectTransitionRefusal(actorType, fixture, 'title_transfer_events', fixture.completedTitleEventId, 'completed', 'open', fixture.scheduleContractorId);
  });

  it('measures rather than refuses the adjudication-pending dispute closed -> open inversion while dispute guards remain shadow', async () => {
    const fixture = await arrangeBatchFixture(`disputeshadow${suffix()}`);
    const result = await withDbContext(laneContext('management', fixture), async (db) => {
      await db.query(`update contractor_disputes set status='open' where organization_id=$1 and id=$2`, [fixture.organizationId, fixture.closedDisputeId]);
      const row = await db.query<{ status: string }>(`select status from contractor_disputes where organization_id=$1 and id=$2`, [fixture.organizationId, fixture.closedDisputeId]);
      const shadow = await db.query<{ count: string }>(
        `select count(*)::text count from status_transition_shadow_events
          where organization_id=$1 and table_name='contractor_disputes' and row_key=$2 and from_status='closed' and to_status='open' and actor_class='management' and edge_enforcement_mode='shadow'`,
        [fixture.organizationId, fixture.closedDisputeId]
      );
      return { status: row.rows[0]?.status, shadowCount: shadow.rows[0]!.count };
    });
    expect(result).toEqual({ status: 'open', shadowCount: '1' });
  });
});

describe('transition guard batch B4 — catalog posture', () => {
  it('catalog-pins invoker posture, exact enforce/shadow table surfaces, attachments, derived exemption, and terminal shape', async () => {
    await systemDb(async (db) => {
      const posture = await db.query<{
        prosecdef: boolean;
        guarded_tables: string;
        enforce_tables: string;
        shadow_tables: string;
        validated_attachments: string;
        derived_guard_rows: string;
        derived_registry_rows: string;
        anonymous_or_any_edges: string;
        contractor_terminal_edges: string;
        application_terminal_edges: string;
        assignment_terminal_edges: string;
        title_update_edges: string;
        dispute_inversion_shadow_edges: string;
      }>(
        `select p.prosecdef,
                (select count(*)::text from status_transition_guard_tables where table_name in ('contractors','contractor_applications','equipment_units','equipment_assignments','title_transfer_events','contractor_onboarding_tasks','contractor_compliance_records','contractor_disputes','equipment_acquisition_records','equipment_financing_delinquency_events','equipment_repossession_recovery_events','purchase_schedules','maintenance_projected_obligations','maintenance_service_orders') and column_name='status') guarded_tables,
                (select count(*)::text from status_transition_guard_tables where enforcement_mode='enforce' and table_name in ('contractors','contractor_applications','equipment_units','equipment_assignments','title_transfer_events','contractor_onboarding_tasks','contractor_compliance_records','equipment_acquisition_records','equipment_financing_delinquency_events','equipment_repossession_recovery_events','purchase_schedules')) enforce_tables,
                (select count(*)::text from status_transition_guard_tables where enforcement_mode='shadow' and table_name in ('contractor_disputes','maintenance_projected_obligations','maintenance_service_orders')) shadow_tables,
                (select count(*)::text
                   from status_transition_guard_tables g
                   join pg_class c on c.relname=g.table_name
                   join pg_namespace tn on tn.oid=c.relnamespace and tn.nspname='public'
                   join pg_trigger t on t.tgrelid=c.oid and not t.tgisinternal
                   join pg_proc tp on tp.oid=t.tgfoid
                  where g.table_name in ('contractors','contractor_applications','equipment_units','equipment_assignments','title_transfer_events','contractor_onboarding_tasks','contractor_compliance_records','contractor_disputes','equipment_acquisition_records','equipment_financing_delinquency_events','equipment_repossession_recovery_events','purchase_schedules','maintenance_projected_obligations','maintenance_service_orders')
                    and g.attachment_validation_state='validated'
                    and tp.oid=p.oid
                    and position('UPDATE OF status' in pg_get_triggerdef(t.oid)) > 0) validated_attachments,
                (select count(*)::text from status_transition_guard_tables where table_name='contractor_maintenance_service_disclosures') derived_guard_rows,
                (select count(*)::text from status_transition_registry where table_name='contractor_maintenance_service_disclosures') derived_registry_rows,
                (select count(*)::text from status_transition_registry where migration_version='0317' and actor_class in ('anonymous','any')) anonymous_or_any_edges,
                (select count(*)::text from status_transition_registry where table_name='contractors' and from_status in ('terminated','post_title_retention')) contractor_terminal_edges,
                (select count(*)::text from status_transition_registry where table_name='contractor_applications' and from_status in ('onboarding','rejected','withdrawn')) application_terminal_edges,
                (select count(*)::text from status_transition_registry where table_name='equipment_assignments' and from_status in ('ended','cancelled')) assignment_terminal_edges,
                (select count(*)::text from status_transition_registry where table_name='title_transfer_events' and from_status is not null) title_update_edges,
                (select count(*)::text from status_transition_registry where migration_version='0317' and table_name='contractor_disputes' and from_status='closed' and to_status='open' and actor_class='management' and enforcement_mode='shadow') dispute_inversion_shadow_edges
           from pg_proc p
           join pg_namespace n on n.oid=p.pronamespace
          where n.nspname='public'
            and p.proname='enforce_status_transition'
            and oidvectortypes(p.proargtypes)=''`
      );
      expect(posture.rows[0]).toMatchObject({
        prosecdef: false,
        guarded_tables: '14',
        enforce_tables: '11',
        shadow_tables: '3',
        validated_attachments: '14',
        derived_guard_rows: '0',
        derived_registry_rows: '0',
        anonymous_or_any_edges: '0',
        contractor_terminal_edges: '0',
        application_terminal_edges: '0',
        assignment_terminal_edges: '0',
        title_update_edges: '0',
        dispute_inversion_shadow_edges: '1'
      });
    });
  });
});
