import { NextResponse } from 'next/server';
import { withDbContext } from '@/lib/db';

// Unauthenticated liveness/readiness probe for load balancer health checks.
// Deliberately content-free: no version, no schema details, no tenant data —
// a public endpoint on a financial system discloses only up or down.
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await withDbContext({ actorType: 'anonymous' }, async (db) => db.query('SELECT 1'));
    return NextResponse.json({ status: 'ok' }, { status: 200, headers: { 'cache-control': 'no-store' } });
  } catch {
    return NextResponse.json({ status: 'unavailable' }, { status: 503, headers: { 'cache-control': 'no-store' } });
  }
}
