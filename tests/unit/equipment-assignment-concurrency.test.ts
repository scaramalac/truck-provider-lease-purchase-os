import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { systemDb } from '@/lib/db';
import { firstContractor, firstOrganization, suffix } from './helpers';

// ROB I-3 regression coverage — duplicate active equipment assignment race.
// The database-enforced invariant already exists: migration 0003's partial
// exclusion constraint no_overlapping_equipment_assignments enforces at most
// one overlapping active/pending range per (organization, unit) atomically at
// the index level, which is the race-proof backstop when the BEFORE trigger's
// non-locking existence check is blind to concurrent uncommitted rows. The
// application residual fixed here: assignEquipmentAction's insert now carries
// the unit-availability precondition atomically, and the unit status flip is
// conditional on status='available' with rowCount verification — a concurrent
// availability transition rolls the whole assignment back instead of silently
// overwriting maintenance/inactive/disposed lifecycle state.

const actionSource = () => readFileSync('lib/actions/master-data.ts', 'utf8');

describe('assignEquipmentAction conditional insert/update wiring pins', () => {
  it('insert requires the unit to be available atomically inside the insert statement', () => {
    const source = actionSource();
    const insertStart = source.indexOf('insert into equipment_assignments');
    const insertEnd = source.indexOf('returning id`', insertStart);
    expect(insertStart).toBeGreaterThan(-1);
    const insertStatement = source.slice(insertStart, insertEnd);
    expect(insertStatement).toContain('equipment_units where organization_id=$1 and id=$2 and status=');
    expect(insertStatement).toContain('available');
  });

  it('unit status flip is conditional on available and rowCount-verified fail-closed', () => {
    const source = actionSource();
    expect(source).toContain('update equipment_units set status=');
    const flipStart = source.indexOf('update equipment_units set status=');
    const flipEnd = source.indexOf('`', flipStart);
    const flipStatement = source.slice(flipStart, flipEnd);
    expect(flipStatement).toContain("and status='available'");
    expect(source.slice(flipEnd, flipEnd + 220)).toContain('rowCount');
  });

  it('rejection paths distinguish contractor-eligibility from unit-availability', () => {
    const source = actionSource();
    expect(source).toContain('error=contractor-not-active');
    expect(source).toContain('error=equipment-not-available');
    expect(source).toContain('error=assignment-conflict');
  });
});

describe('equipment assignment concurrency regression (live database)', () => {
  it('admits exactly one winner for concurrent action-shaped guarded inserts', async () => {
    const organizationId = await firstOrganization();
    const contractorId = await firstContractor(organizationId);
    const tag = suffix();
    const equipmentId = await systemDb(async (db) => {
      const equipment = await db.query<{ id: string }>(`insert into equipment_units(organization_id,unit_type,unit_number,model_year,synthetic) values($1,'tractor',$2,2022,true) returning id`, [organizationId, `AC-${tag}`]);
      return equipment.rows[0]!.id;
    });

    // The exact insert shape the action executes, including both atomic
    // exists-preconditions, raced across independent connections.
    const attempts = await Promise.allSettled(Array.from({ length: 3 }, () => systemDb(async (db) => {
      const inserted = await db.query<{ id: string }>(
        `insert into equipment_assignments(organization_id,equipment_unit_id,contractor_id,status,assignment_reason)
         select $1,$2,$3,'active','manual synthetic assignment'
         where exists(select 1 from contractors where organization_id=$1 and id=$3 and status not in ('terminated','suspended','completed','post_title_retention'))
           and exists(select 1 from equipment_units where organization_id=$1 and id=$2 and status='available')
         returning id`,
        [organizationId, equipmentId, contractorId]
      );
      return inserted.rows.length;
    })));
    const winners = attempts.filter((attempt) => attempt.status === 'fulfilled' && attempt.value === 1);
    expect(winners.length).toBe(1);

    await systemDb(async (db) => {
      const activeRows = await db.query<{ count: string }>(
        `select count(*)::text count from equipment_assignments where organization_id=$1 and equipment_unit_id=$2 and status in ('pending','active')`,
        [organizationId, equipmentId]
      );
      expect(Number(activeRows.rows[0]!.count)).toBe(1);
    });
  });

  it('rejects assignment of a non-available unit through the precondition — zero rows, no error', async () => {
    const organizationId = await firstOrganization();
    const contractorId = await firstContractor(organizationId);
    const tag = suffix();
    await systemDb(async (db) => {
      const equipment = await db.query<{ id: string }>(`insert into equipment_units(organization_id,unit_type,unit_number,model_year,status,synthetic) values($1,'tractor',$2,2022,'maintenance',true) returning id`, [organizationId, `MX-${tag}`]);
      const inserted = await db.query<{ id: string }>(
        `insert into equipment_assignments(organization_id,equipment_unit_id,contractor_id,status,assignment_reason)
         select $1,$2,$3,'active','manual synthetic assignment'
         where exists(select 1 from contractors where organization_id=$1 and id=$3 and status not in ('terminated','suspended','completed','post_title_retention'))
           and exists(select 1 from equipment_units where organization_id=$1 and id=$2 and status='available')
         returning id`,
        [organizationId, equipment.rows[0]!.id, contractorId]
      );
      expect(inserted.rows.length).toBe(0);
    });
  });

  it('conditional flip refuses to overwrite a non-available unit status', async () => {
    const organizationId = await firstOrganization();
    const tag = suffix();
    await systemDb(async (db) => {
      const equipment = await db.query<{ id: string }>(`insert into equipment_units(organization_id,unit_type,unit_number,model_year,status,synthetic) values($1,'tractor',$2,2022,'maintenance',true) returning id`, [organizationId, `MF-${tag}`]);
      const flip = await db.query(`update equipment_units set status='assigned',updated_at=now() where id=$1 and organization_id=$2 and status='available'`, [equipment.rows[0]!.id, organizationId]);
      expect(flip.rowCount).toBe(0);
      const status = await db.query<{ status: string }>(`select status from equipment_units where id=$1`, [equipment.rows[0]!.id]);
      expect(status.rows[0]!.status).toBe('maintenance');
    });
  });
});
