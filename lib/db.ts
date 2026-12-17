import { Pool, PoolClient, QueryResult, QueryResultRow } from 'pg';
import { getEnv } from '@/lib/env';

declare global {
  var __lposPgPools: Map<string, Pool> | undefined;
}

export function getPool(connectionString = getEnv().DATABASE_URL): Pool {
  if (!global.__lposPgPools) global.__lposPgPools = new Map<string, Pool>();
  const existing = global.__lposPgPools.get(connectionString);
  if (existing) return existing;
  const pool = new Pool({
    connectionString,
    max: 8,
    idleTimeoutMillis: 10_000
  });
  global.__lposPgPools.set(connectionString, pool);
  return pool;
}

export type ActorContext = {
  organizationId?: string | null;
  contractorId?: string | null;
  actorType: 'system' | 'management' | 'contractor' | 'anonymous';
  userId?: string | null;
  requestId?: string | null;
};

export async function withDbContext<T>(context: ActorContext, fn: (client: PoolClient) => Promise<T>, connectionString?: string): Promise<T> {
  const client = await getPool(connectionString).connect();
  try {
    await client.query('begin');
    await client.query('select set_config($1,$2,true)', ['app.organization_id', context.organizationId ?? '']);
    await client.query('select set_config($1,$2,true)', ['app.contractor_id', context.contractorId ?? '']);
    await client.query('select set_config($1,$2,true)', ['app.actor_type', context.actorType]);
    await client.query('select set_config($1,$2,true)', ['app.user_id', context.userId ?? '']);
    const result = await fn(client);
    await client.query('commit');
    return result;
  } catch (error) {
    await client.query('rollback');
    throw error;
  } finally {
    client.release();
  }
}

export async function systemDb<T>(fn: (client: PoolClient) => Promise<T>, connectionString?: string): Promise<T> {
  return withDbContext({ actorType: 'system' }, fn, connectionString);
}

export async function query<T extends QueryResultRow = QueryResultRow>(text: string, params: unknown[] = []): Promise<QueryResult<T>> {
  return getPool().query<T>(text, params);
}
