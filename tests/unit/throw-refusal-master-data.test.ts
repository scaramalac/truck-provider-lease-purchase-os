import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Static-analysis instrument for the throw-refusal tranche census of
 * lib/actions/master-data.ts. The file carries exactly one `throw new Error`
 * site — the concurrent-availability transition guard inside
 * assignEquipmentAction — and it is ALREADY correct texture:
 *
 *  - write-position: intra-write, but withDbContext is byte-verified
 *    transactional (begin / commit / rollback in lib/db.ts), so the guard
 *    cannot strand partial state — the rollback is structural;
 *  - reach: keyed — the enclosing catch converts it to
 *    redirect('/equipment?error=assignment-conflict'), never a redacted digest;
 *  - outcome-uncertain copy discipline: 'assignment-conflict' asserts nothing
 *    about write state in either direction — the operator is told there is a
 *    conflict, not that the assignment did or did not happen.
 *
 * This instrument pins that posture so no later edit regresses it:
 *  - the keyed conversion redirect remains present;
 *  - the concurrent-transition guard remains a loud internal throw (it is an
 *    invariant/machinery crash — concurrent state transition — and must never
 *    reach the operator as raw text, only as the keyed conflict redirect);
 *  - no raw internal error passthrough (error.message egress) exists anywhere
 *    in the file;
 *  - all error-key redirects on the /equipment and /contractors surfaces are
 *    kebab-case and specific.
 */

const source = readFileSync(join(process.cwd(), 'lib/actions/master-data.ts'), 'utf8');

const KEYED_ERROR_REDIRECTS = [
  '/contractors?error=organization-changed',
  '/equipment?error=missing-assignment',
  '/equipment?error=assignment-conflict',
  '/equipment?error=contractor-not-active',
  '/equipment?error=equipment-not-available'
] as const;

describe('throw-refusal posture — lib/actions/master-data.ts', () => {
  it('pins exactly one throw new Error site (the concurrent-transition guard)', () => {
    const sites = source.match(/throw new Error\(/g) ?? [];
    expect(sites.length).toBe(1);
    expect(source).toContain(
      "throw new Error('equipment unit availability transitioned concurrently with assignment')"
    );
  });

  it('pins the lone throw is intra-write inside the transactional withDbContext callback and caught into a keyed redirect', () => {
    const throwIdx = source.indexOf('equipment unit availability transitioned concurrently with assignment');
    const writeBlockIdx = source.indexOf('await withDbContext({ actorType: \'management\', organizationId: context.organizationId }, async (db) => {\n      const result = await db.query<{ id: string }>(\n        `insert into equipment_assignments');
    const catchIdx = source.indexOf('} catch {');
    const keyedIdx = source.indexOf("redirect('/equipment?error=assignment-conflict')");
    expect(writeBlockIdx).toBeGreaterThan(-1);
    expect(throwIdx).toBeGreaterThan(writeBlockIdx);
    expect(catchIdx).toBeGreaterThan(throwIdx);
    expect(keyedIdx).toBeGreaterThan(catchIdx);
  });

  it('pins every keyed error redirect is present with its registered key', () => {
    for (const target of KEYED_ERROR_REDIRECTS) {
      expect(source).toContain(`redirect('${target}')`);
    }
  });

  it('pins all error keys are kebab-case and specific (no bare/generic keys)', () => {
    const keyed = source.match(/error=([a-z0-9-]+)/g) ?? [];
    expect(keyed.length).toBeGreaterThanOrEqual(KEYED_ERROR_REDIRECTS.length);
    for (const entry of keyed) {
      const key = entry.replace('error=', '');
      expect(key).toMatch(/^[a-z0-9]+(-[a-z0-9]+)+$/);
      expect(key).not.toBe('error');
      expect(key).not.toBe('invalid');
      expect(key).not.toBe('failed');
    }
  });

  it('pins no raw internal error passthrough reaches the operator', () => {
    expect(source).not.toMatch(/error\.message/);
    expect(source).not.toMatch(/instanceof Error \?/);
  });

  it('pins the keyed conflict copy is outcome-uncertain-safe (asserts no write state in either direction)', () => {
    // 'assignment-conflict' narrates a conflict, never completion or non-completion —
    // pin that no write-state-asserting key species has been introduced.
    expect(source).not.toMatch(/error=assignment-(succeeded|completed|failed|not-saved|rolled-back)/);
    expect(source).toContain('error=assignment-conflict');
  });

  it('pins withDbContext transactionality in lib/db.ts (rollback on throw — the guard cannot strand partial state)', () => {
    const db = readFileSync(join(process.cwd(), 'lib/db.ts'), 'utf8');
    const fnStart = db.indexOf('export async function withDbContext');
    const fnSlice = db.slice(fnStart, fnStart + 3000);
    expect(fnSlice).toContain("await client.query('begin')");
    expect(fnSlice).toContain("await client.query('commit')");
    expect(fnSlice).toContain("await client.query('rollback')");
  });

  it('pins success-path echo texture and forbids silent bare redirects', () => {
    expect(source).toContain('redirect(`/contractors?contractor=${encodeURIComponent(contractorId)}`)');
    expect(source).toContain('redirect(`/equipment?equipment=${encodeURIComponent(equipmentId)}`)');
    expect(source).toContain('redirect(`/equipment?assignment=${encodeURIComponent(outcome.assignmentId)}`)');
    expect(source).not.toContain("redirect('/contractors')");
    expect(source).not.toContain("redirect('/equipment')");
  });
});
