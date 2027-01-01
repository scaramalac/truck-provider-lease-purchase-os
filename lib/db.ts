import { Pool, PoolClient, QueryResult, QueryResultRow } from 'pg';
import { getEnv } from '@/lib/env';
import { getSessionTokenHash } from '@/lib/auth/token-hash';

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
  sessionTokenHash?: string | null;
  organizationId?: string | null;
  contractorId?: string | null;
  actorType: 'system' | 'management' | 'contractor' | 'anonymous';
  userId?: string | null;
  requestId?: string | null;
};

function actorConnectionString(actorType: ActorContext['actorType'], explicitConnectionString?: string) {
  if (explicitConnectionString) return explicitConnectionString;
  const env = getEnv();
  if (actorType === 'management') {
    if (!env.DATABASE_URL_MANAGEMENT) throw new Error('DATABASE_URL_MANAGEMENT is required for management actor database access');
    return env.DATABASE_URL_MANAGEMENT;
  }
  if (actorType === 'contractor') {
    if (!env.DATABASE_URL_CONTRACTOR) throw new Error('DATABASE_URL_CONTRACTOR is required for contractor actor database access');
    return env.DATABASE_URL_CONTRACTOR;
  }
  if (actorType === 'system') {
    if (!env.DATABASE_URL_SYSTEM) throw new Error('DATABASE_URL_SYSTEM is required for controlled system-lane database access');
    return env.DATABASE_URL_SYSTEM;
  }
  return env.DATABASE_URL_ANONYMOUS ?? env.DATABASE_URL;
}

export async function withDbContext<T>(context: ActorContext, fn: (client: PoolClient) => Promise<T>, connectionString?: string): Promise<T> {
  const client = await getPool(actorConnectionString(context.actorType, connectionString)).connect();
  try {
    await client.query('begin');
    await client.query('select set_config($1,$2,true)', ['app.organization_id', context.organizationId ?? '']);
    await client.query('select set_config($1,$2,true)', ['app.contractor_id', context.contractorId ?? '']);
    await client.query('select set_config($1,$2,true)', ['app.user_id', context.userId ?? '']);
    let sessionTokenHash = context.sessionTokenHash ?? '';
    if (!sessionTokenHash && (context.actorType === 'management' || context.actorType === 'contractor')) {
      try {
        sessionTokenHash = (await getSessionTokenHash()) ?? '';
      } catch {
        sessionTokenHash = '';
      }
    }
    await client.query('select set_config($1,$2,true)', ['app.session_token_hash', sessionTokenHash]);
    const authenticatedActor = await client.query<{ actor_type: string }>('select public.app_actor_type() actor_type');
    if (authenticatedActor.rows[0]?.actor_type !== context.actorType) {
      throw new Error(`database actor class ${authenticatedActor.rows[0]?.actor_type ?? 'unknown'} does not match requested ${context.actorType} lane`);
    }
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
