'use server';

import { redirect } from 'next/navigation';
import { z } from 'zod';
import { requirePermission } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { auditLog, objectHash } from '@/lib/audit';

const contractorSchema = z.object({
  legalName: z.string().min(2).max(200),
  email: z.string().email().optional().or(z.literal('')),
  phone: z.string().max(50).optional().or(z.literal(''))
});

export async function createContractorAction(formData: FormData) {
  const context = await requirePermission('contractor.write');
  if (String(formData.get('organizationId') ?? '') !== context.organizationId) redirect('/contractors?error=organization-changed');
  const parsed = contractorSchema.parse({
    legalName: formData.get('legalName'),
    email: formData.get('email'),
    phone: formData.get('phone')
  });
  const contractorId = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const result = await db.query<{ id: string }>(
      `insert into contractors(organization_id,legal_name,email,phone,status,synthetic)
       values($1,$2,$3,$4,'prospect',true) returning id`,
      [context.organizationId, parsed.legalName, parsed.email || null, parsed.phone || null]
    );
    await auditLog({
      organizationId: context.organizationId,
      actorUserId: context.session.userId,
      actorType: 'management',
      action: 'contractor.created',
      entityType: 'contractor',
      entityId: result.rows[0]!.id,
      afterHash: objectHash({ legalName: parsed.legalName, synthetic: true })
    }, db);
    return result.rows[0]!.id;
  });
  redirect(`/contractors?contractor=${encodeURIComponent(contractorId)}`);
}

const equipmentSchema = z.object({
  unitType: z.enum(['tractor', 'trailer']),
  unitNumber: z.string().min(2).max(50),
  vin: z.string().max(32).optional().or(z.literal('')),
  modelYear: z.coerce.number().int().min(1980).max(2100),
  make: z.string().max(100).optional().or(z.literal('')),
  model: z.string().max(100).optional().or(z.literal(''))
});

export async function createEquipmentAction(formData: FormData) {
  const context = await requirePermission('equipment.write');
  const parsed = equipmentSchema.parse({
    unitType: formData.get('unitType'), unitNumber: formData.get('unitNumber'), vin: formData.get('vin'),
    modelYear: formData.get('modelYear'), make: formData.get('make'), model: formData.get('model') ?? ''
  });
  const equipmentId = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const owner = await db.query<{ id: string }>(`select id from legal_entities where organization_id=$1 and legal_name='Equipment Group LLC' limit 1`, [context.organizationId]);
    const result = await db.query<{ id: string }>(
      `insert into equipment_units(organization_id,owner_legal_entity_id,unit_type,unit_number,vin,model_year,make,model,status,synthetic)
       values($1,$8,$2,$3,$4,$5,$6,$7,'available',true) returning id`,
      [context.organizationId, parsed.unitType, parsed.unitNumber, parsed.vin || null, parsed.modelYear, parsed.make || null, parsed.model || null, owner.rows[0]?.id ?? null]
    );
    await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: 'equipment.created', entityType: 'equipment_unit', entityId: result.rows[0]!.id }, db);
    return result.rows[0]!.id;
  });
  redirect(`/equipment?equipment=${encodeURIComponent(equipmentId)}`);
}

export async function assignEquipmentAction(formData: FormData) {
  const context = await requirePermission('equipment.assign');
  const equipmentId = String(formData.get('equipmentId') ?? '');
  const contractorId = String(formData.get('contractorId') ?? '');
  if (!equipmentId || !contractorId) redirect('/equipment?error=missing-assignment');
  let outcome: { kind: 'assigned'; assignmentId: string } | { kind: 'rejected'; rejection: 'contractor' | 'equipment' } | undefined;
  try {
    outcome = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
      const result = await db.query<{ id: string }>(
        `insert into equipment_assignments(organization_id,equipment_unit_id,contractor_id,status,assignment_reason)
         select $1,$2,$3,'active','manual synthetic assignment'
         where exists(select 1 from contractors where organization_id=$1 and id=$3 and status not in ('terminated','suspended','completed','post_title_retention'))
           and exists(select 1 from equipment_units where organization_id=$1 and id=$2 and status='available')
         returning id`,
        [context.organizationId, equipmentId, contractorId]
      );
      if (!result.rows[0]) {
        const diagnosis = await db.query<{ contractor_active: boolean }>(
          `select exists(select 1 from contractors where organization_id=$1 and id=$3 and status not in ('terminated','suspended','completed','post_title_retention')) contractor_active`,
          [context.organizationId, equipmentId, contractorId]
        );
        return { kind: 'rejected' as const, rejection: diagnosis.rows[0] && !diagnosis.rows[0].contractor_active ? 'contractor' as const : 'equipment' as const };
      }
      const flip = await db.query(`update equipment_units set status='assigned',updated_at=now() where id=$1 and organization_id=$2 and status='available'`, [equipmentId, context.organizationId]);
      if (flip.rowCount !== 1) throw new Error('equipment unit availability transitioned concurrently with assignment');
      await auditLog({ organizationId: context.organizationId, contractorId, actorUserId: context.session.userId, actorType: 'management', action: 'equipment.assigned', entityType: 'equipment_assignment', entityId: result.rows[0]!.id }, db);
      return { kind: 'assigned' as const, assignmentId: result.rows[0]!.id };
    });
  } catch {
    redirect('/equipment?error=assignment-conflict');
  }
  if (!outcome) redirect('/equipment?error=assignment-conflict');
  if (outcome.kind === 'rejected' && outcome.rejection === 'contractor') redirect('/equipment?error=contractor-not-active');
  if (outcome.kind === 'rejected') redirect('/equipment?error=equipment-not-available');
  redirect(`/equipment?assignment=${encodeURIComponent(outcome.assignmentId)}`);
}
