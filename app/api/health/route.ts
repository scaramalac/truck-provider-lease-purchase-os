import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

// Unauthenticated liveness/readiness probe for load balancer health checks.
// Deliberately content-free: no version, no schema details, no tenant data —
// a public endpoint on a financial system discloses only up or down.
// Uses the plain DATABASE_URL pool rather than an actor lane: the probe verifies
// connectivity, not lane machinery, and must not depend on which role the
// deployment wires as the primary connection.
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await query('SELECT 1');
    return NextResponse.json({ status: 'ok' }, { status: 200, headers: { 'cache-control': 'no-store' } });
  } catch {
    return NextResponse.json({ status: 'unavailable' }, { status: 503, headers: { 'cache-control': 'no-store' } });
  }
}
