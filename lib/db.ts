import { Pool, PoolClient, QueryResult, QueryResultRow } from 'pg';
import { getEnv } from '@/lib/env';

declare global {
  var __lposPgPool: Pool | undefined;
}

export function getPool(): Pool {
  if (!global.__lposPgPool) {
    global.__lposPgPool = new Pool({
      connectionString: getEnv().DATABASE_URL,
      max: 8,
      idleTimeoutMillis: 10_000
    });
  }
  return global.__lposPgPool;
}

export type ActorContext = {
  organizationId?: string | null;
  contractorId?: string | null;
  actorType: 'system' | 'management' | 'contractor' | 'anonymous';
  userId?: string | null;
  requestId?: string | null;
};

export async function withDbContext<T>(context: ActorContext, fn: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await getPool().connect();
  try {
    await client.query('begin');
    await client.query('select set_config($1,$2,true)', ['app.organization_id', context.organizationId ?? '']);
    await client.query('select set_config($1,$2,true)', ['app.contractor_id', context.contractorId ?? '']);
    await client.query('select set_config($1,$2,true)', ['app.actor_type', context.actorType]);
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

export async function systemDb<T>(fn: (client: PoolClient) => Promise<T>): Promise<T> {
  return withDbContext({ actorType: 'system' }, fn);
}

export async function query<T extends QueryResultRow = QueryResultRow>(text: string, params: unknown[] = []): Promise<QueryResult<T>> {
  return getPool().query<T>(text, params);
}
