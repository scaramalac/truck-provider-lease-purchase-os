'use server';

import { redirect } from 'next/navigation';
import { z } from 'zod';
import { requirePermission } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { auditLog, objectHash } from '@/lib/audit';
import { generateLifecycleTriggeredDocumentsForContractor } from '@/lib/contracts/generation';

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
  await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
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
  });
  redirect('/contractors');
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
  await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const owner = await db.query<{ id: string }>(`select id from legal_entities where organization_id=$1 and legal_name='Equipment Group LLC' limit 1`, [context.organizationId]);
    const result = await db.query<{ id: string }>(
      `insert into equipment_units(organization_id,owner_legal_entity_id,unit_type,unit_number,vin,model_year,make,model,status,synthetic)
       values($1,$8,$2,$3,$4,$5,$6,$7,'available',true) returning id`,
      [context.organizationId, parsed.unitType, parsed.unitNumber, parsed.vin || null, parsed.modelYear, parsed.make || null, parsed.model || null, owner.rows[0]?.id ?? null]
    );
    await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: 'equipment.created', entityType: 'equipment_unit', entityId: result.rows[0]!.id }, db);
  });
  redirect('/equipment');
}

export async function assignEquipmentAction(formData: FormData) {
  const context = await requirePermission('equipment.assign');
  const equipmentId = String(formData.get('equipmentId') ?? '');
  const contractorId = String(formData.get('contractorId') ?? '');
  if (!equipmentId || !contractorId) redirect('/equipment?error=missing-assignment');
  let rejection: 'contractor' | 'equipment' | null = null;
  try {
    await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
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
        rejection = diagnosis.rows[0] && !diagnosis.rows[0].contractor_active ? 'contractor' : 'equipment';
        return;
      }
      const flip = await db.query(`update equipment_units set status='assigned',updated_at=now() where id=$1 and organization_id=$2 and status='available'`, [equipmentId, context.organizationId]);
      if (flip.rowCount !== 1) throw new Error('equipment unit availability transitioned concurrently with assignment');
      await db.query(
        `insert into contractor_lifecycle_events(organization_id,contractor_id,actor_user_id,event_type,payload)
         values($1,$2,$3,'equipment_delivery',$4::jsonb)`,
        [context.organizationId, contractorId, context.session.userId, JSON.stringify({ assignmentId: result.rows[0]!.id, equipmentUnitId: equipmentId, operationalSource: 'equipment.assignment_activated' })]
      );
      const lifecycleDocumentGeneration = await generateLifecycleTriggeredDocumentsForContractor(db, { organizationId: context.organizationId, contractorId, userId: context.session.userId });
      await auditLog({ organizationId: context.organizationId, contractorId, actorUserId: context.session.userId, actorType: 'management', action: 'equipment.assigned', entityType: 'equipment_assignment', entityId: result.rows[0]!.id, afterHash: objectHash({ lifecycleDocumentGeneration }) }, db);
    });
  } catch {
    redirect('/equipment?error=assignment-conflict');
  }
  if (rejection === 'contractor') redirect('/equipment?error=contractor-not-active');
  if (rejection === 'equipment') redirect('/equipment?error=equipment-not-available');
  redirect('/equipment');
}
