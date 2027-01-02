import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { PERMISSION_REFUSAL_COPY, PERMISSION_REFUSAL_KEY, PERMISSION_REFUSAL_PATH, permissionRefusalPath } from '@/lib/permission-refusal';

// Mutation-plane permission-refusal instrument (forbidden-copy repair). The estate's
// two-class doctrine applies at the occurrence surface: permission denial is
// refusal-definite because require*Context runs before any mutation write, so the
// keyed copy may truthfully assert that no record was written. Structural page
// admission remains on /forbidden with the same keyed occurrence explanation.
// This census is deliberately source-derived: when a new permission-gated server
// action appears on a portal surface, the surface must opt into the dedicated
// permission_error banner at introduction time or this instrument fails.

function walk(directory: string): string[] {
  return readdirSync(directory).flatMap((entry) => {
    const full = path.join(directory, entry);
    if (statSync(full).isDirectory()) return walk(full);
    return full.endsWith('page.tsx') ? [full] : [];
  });
}

function actionBodies(source: string): Array<{ name: string; body: string }> {
  const starts = [...source.matchAll(/export async function (\w+)\(/g)];
  return starts.map((match, index) => {
    const end = index + 1 < starts.length ? starts[index + 1]!.index! : source.length;
    return { name: match[1]!, body: source.slice(match.index!, end) };
  });
}

function isPermissionGated(body: string): boolean {
  return body.includes('requirePermission(') || /require(?:Management|Contractor)Context\(\s*[^)\s]/.test(body);
}

function protectedActionsByModule(): Map<string, Set<string>> {
  const modules = new Map<string, Set<string>>();
  for (const file of readdirSync('lib/actions').filter((name) => name.endsWith('.ts'))) {
    const source = readFileSync(path.join('lib/actions', file), 'utf8');
    const names = actionBodies(source).filter(({ body }) => isPermissionGated(body)).map(({ name }) => name);
    modules.set(file.replace(/\.ts$/, ''), new Set(names));
  }
  return modules;
}

function permissionMutationSurfaceInventory() {
  const modules = protectedActionsByModule();
  const inventory: Array<{ page: string; actions: string[] }> = [];
  for (const page of walk('app')) {
    const source = readFileSync(page, 'utf8');
    const actions = new Set<string>();
    for (const [moduleName, protectedNames] of modules) {
      if (!protectedNames.size) continue;
      const importPattern = new RegExp(`import\\s*\\{([^;]*?)\\}\\s*from ['"]@/lib/actions/${moduleName}['"]`, 'g');
      for (const match of source.matchAll(importPattern)) {
        for (const part of match[1]!.split(',')) {
          const imported = part.trim().replace(/^type\s+/, '').split(/\s+as\s+/)[0];
          if (imported && protectedNames.has(imported)) actions.add(imported);
        }
      }
    }
    if (actions.size) inventory.push({ page, actions: [...actions].sort() });
  }
  return inventory;
}

describe('PERMISSION-REFUSAL-COPY: mutation-plane occurrence honesty', () => {
  it('PERMISSION-RC-P1-KEYED-COPY-EXACT: the single emitted permission refusal key has refusal-definite operator copy', () => {
    const source = readFileSync('lib/permission-refusal.ts', 'utf8');
    expect(PERMISSION_REFUSAL_KEY).toBe('permission-denied');
    expect([...source.matchAll(/PERMISSION_REFUSAL_KEY\s*=\s*'([a-z0-9-]+)'/g)].map((match) => match[1])).toEqual(['permission-denied']);
    expect(PERMISSION_REFUSAL_COPY).toBe('Your role does not include the authority required for this action. No record was written.');
    expect(PERMISSION_REFUSAL_COPY).toContain('No record was written');
    expect(PERMISSION_REFUSAL_COPY).not.toMatch(/ancillary\.manage|permission code|forbidden/);
    expect(PERMISSION_REFUSAL_PATH).toBe('/forbidden?permission_error=permission-denied');
  });

  it('PERMISSION-RC-P2-MUTATION-REDIRECT-BEHAVIOR: server-action denials return to the exact occurrence surface with stale outcome bytes stripped', () => {
    expect(permissionRefusalPath({
      nextAction: 'action-id',
      contentType: null,
      referer: 'https://ops.example.invalid/ancillary-revenue?service=9f1d8f2e-0000-4000-8000-000000000000&error=duplicate-service-key'
    })).toBe('/ancillary-revenue?permission_error=permission-denied');
    expect(permissionRefusalPath({
      nextAction: null,
      contentType: 'multipart/form-data; boundary=progressive-enhancement',
      referer: 'https://ops.example.invalid/portal/settlements/9f1d8f2e-0000-4000-8000-000000000000?dispute=recorded'
    })).toBe('/portal/settlements/9f1d8f2e-0000-4000-8000-000000000000?permission_error=permission-denied');
  });

  it('PERMISSION-RC-P3-STRUCTURAL-FALLBACK: page admission and context-free posts retain keyed /forbidden honesty', () => {
    expect(permissionRefusalPath({ nextAction: null, contentType: null, referer: 'https://ops.example.invalid/settlements' })).toBe(PERMISSION_REFUSAL_PATH);
    expect(permissionRefusalPath({ nextAction: 'action-id', contentType: null, referer: null })).toBe(PERMISSION_REFUSAL_PATH);
    expect(permissionRefusalPath({ nextAction: 'action-id', contentType: null, referer: 'not a url' })).toBe(PERMISSION_REFUSAL_PATH);
    // Referer bytes are untrusted: a double-slash path would become a
    // protocol-relative external redirect if concatenated. Only single-slash
    // application-local paths may be reused; everything else is structural.
    expect(permissionRefusalPath({ nextAction: 'action-id', contentType: null, referer: 'https://evil.example//attacker-controlled' })).toBe(PERMISSION_REFUSAL_PATH);
  });

  it('PERMISSION-RC-P4-GUARD-WIRING: both management and contractor permission gates use the conversion without weakening denial', () => {
    const guard = readFileSync('lib/auth/guard.ts', 'utf8');
    expect(guard.match(/await redirectPermissionRefusal\(\)/g)).toHaveLength(2);
    expect(guard).toContain("requestHeaders?.get('next-action')");
    expect(guard).toContain("requestHeaders?.get('content-type')");
    expect(guard).toContain("requestHeaders?.get('referer')");
    expect(guard).not.toContain("redirect('/forbidden')");
    expect(guard).toContain('!hasPermission(context.managementPermissions, requiredPermission)');
    expect(guard).toContain('!hasPermission(context.permissions, requiredPermission)');
  });

  it('PERMISSION-RC-P5-RENDERING-COEXTENSIVITY: every permission-mutation surface genus has exactly one keyed rendering owner', () => {
    const inventory = permissionMutationSurfaceInventory();
    expect(inventory.length).toBeGreaterThanOrEqual(25);
    const authenticated = inventory.filter(({ page }) => page.startsWith('app/(authenticated)/'));
    const portal = inventory.filter(({ page }) => page.startsWith('app/portal/'));
    const other = inventory.filter(({ page }) => !page.startsWith('app/(authenticated)/') && !page.startsWith('app/portal/'));
    expect(authenticated.length, 'management mutation surfaces are covered by the authenticated shell banner').toBeGreaterThanOrEqual(20);
    expect(other, `permission-mutation surfaces outside the two shells need explicit genus judgment: ${other.map(({ page }) => page).join(', ')}`).toEqual([]);
    expect(portal.map(({ page }) => page).sort()).toEqual([
      'app/portal/agreements/page.tsx',
      'app/portal/agreements/sign/[sessionId]/page.tsx',
      'app/portal/page.tsx',
      'app/portal/performance/page.tsx',
      'app/portal/settlements/[id]/page.tsx'
    ]);
    for (const { page } of portal) {
      const source = readFileSync(page, 'utf8');
      expect(source, `${page} must render the dedicated permission refusal`).toContain('<PermissionRefusalBanner');
      expect(source, `${page} must read the dedicated permission_error channel`).toContain('permission_error');
    }
    const shell = readFileSync('components/shell/app-shell.tsx', 'utf8');
    expect(shell).toContain('<ShellPermissionRefusalBanner');
    expect(shell).toContain('<Suspense fallback={null}>');
    const shellBanner = readFileSync('components/shell/permission-refusal-banner-client.tsx', 'utf8');
    expect(shellBanner).toContain('<PermissionRefusalBanner');
    expect(shellBanner).toContain("searchParams.get('permission_error')");
  });

  it('PERMISSION-RC-P6-STRUCTURAL-PAGE-KEYED: /forbidden is occurrence-honest when context is structurally unavailable', () => {
    const page = readFileSync('app/forbidden/page.tsx', 'utf8');
    expect(page).toContain('params.permission_error === PERMISSION_REFUSAL_KEY');
    expect(page).toContain('The requested workspace or action was refused because your authenticated account does not have the required authority. No record was written.');
    expect(page).not.toContain('permission code');
  });

  it('PERMISSION-RC-P7-NO-SWALLOWED-DENIAL: permission gates cannot be swallowed by action-local error translation', () => {
    const offenders: string[] = [];
    for (const file of readdirSync('lib/actions').filter((name) => name.endsWith('.ts'))) {
      const source = readFileSync(path.join('lib/actions', file), 'utf8');
      for (const { name, body } of actionBodies(source)) {
        for (const gate of ['requirePermission(', 'requireManagementContext(', 'requireContractorContext(']) {
          const gateAt = body.indexOf(gate);
          if (gateAt === -1) continue;
          if (/\btry\s*\{/.test(body.slice(0, gateAt)) && /\bcatch\b/.test(body.slice(gateAt))) offenders.push(`${file}:${name}`);
        }
      }
    }
    expect(offenders).toEqual([]);
  });

  it('PERMISSION-RC-P8-NO-VALIDATION-CHANNEL-COLLISION: the dedicated channel is permission_error, never the surface validation error channel', () => {
    const source = readFileSync('lib/permission-refusal.ts', 'utf8');
    expect(source).toContain('?permission_error=${PERMISSION_REFUSAL_KEY}');
    expect(source).not.toContain('?error=${PERMISSION_REFUSAL_KEY}');
    const component = readFileSync('components/permission-refusal-banner.tsx', 'utf8');
    expect(component).toContain('PERMISSION_REFUSAL_COPY');
    expect(component).toContain('PERMISSION_REFUSAL_KEY');
  });
});
