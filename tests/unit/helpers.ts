import '../load-env-helper';
import { randomBytes } from 'node:crypto';
import { systemDb } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';

export function suffix() {
  return randomBytes(4).toString('hex');
}

export async function firstOrganization() {
  return systemDb(async (db) => {
    const result = await db.query<{ id: string }>(`select id from organizations order by created_at limit 1`);
    if (!result.rows[0]) throw new Error('seed organization missing');
    return result.rows[0].id;
  });
}

export async function firstUser() {
  return migrationFixtureDb(async (db) => {
    const result = await db.query<{ id: string }>(`select id from users where email='info@truckprovider.com' limit 1`);
    if (!result.rows[0]) throw new Error('seed user missing');
    return result.rows[0].id;
  });
}

export async function firstContractor(organizationId: string) {
  return systemDb(async (db) => {
    const result = await db.query<{ id: string }>(`select id from contractors where organization_id=$1 and legal_name='Synthetic Contractor 1 LLC' limit 1`, [organizationId]);
    if (!result.rows[0]) throw new Error('seed contractor missing');
    return result.rows[0].id;
  });
}

export function hash64(value: string) {
  return value.padEnd(64, '0').slice(0, 64).replace(/[^0-9a-f]/gi, 'a').toLowerCase();
}
