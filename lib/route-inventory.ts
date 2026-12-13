export type ApplicationRouteKind = 'page' | 'api';
export type ApplicationRouteAudience = 'management' | 'contractor-portal' | 'public' | 'authenticated' | 'api';

export type ApplicationRouteInventoryEntry = {
  file: string;
  path: string;
  kind: ApplicationRouteKind;
  audience: ApplicationRouteAudience;
  dynamic: boolean;
};

export type ApplicationRouteCoverage = ApplicationRouteInventoryEntry & {
  directE2eSpecs: string[];
  responsiveSpecs: string[];
  mobileSpecs: string[];
  accessibilitySpecs: string[];
  errorPathSpecs: string[];
  coverageGaps: string[];
};

const publicPaths = new Set(['/', '/login', '/accept-invite', '/reset-password', '/forbidden']);

export function routePathFromAppFile(file: string) {
  const normalized = file.replace(/\\/g, '/');
  const parts = normalized.split('/');
  const leaf = parts.at(-1);
  if (parts[0] !== 'app' || (leaf !== 'page.tsx' && leaf !== 'route.ts')) {
    throw new Error(`unsupported application route file: ${file}`);
  }
  const segments = parts.slice(1, -1).filter((segment) => !/^\(.+\)$/.test(segment) && !segment.startsWith('_'));
  return `/${segments.join('/')}`.replace(/\/$/, '') || '/';
}

export function inventoryApplicationRoutes(files: string[]): ApplicationRouteInventoryEntry[] {
  return files
    .filter((file) => file.endsWith('/page.tsx') || file.endsWith('/route.ts') || file === 'app/page.tsx')
    .sort()
    .map((file) => {
      const routePath = routePathFromAppFile(file);
      const kind: ApplicationRouteKind = file.endsWith('/route.ts') ? 'api' : 'page';
      const audience: ApplicationRouteAudience = kind === 'api'
        ? routePath.startsWith('/api/portal') ? 'contractor-portal' : 'api'
        : routePath.startsWith('/portal')
          ? 'contractor-portal'
          : publicPaths.has(routePath)
            ? 'public'
            : ['/mfa-setup', '/select-organization'].includes(routePath)
              ? 'authenticated'
              : 'management';
      return {
        file,
        path: routePath,
        kind,
        audience,
        dynamic: routePath.includes('[')
      };
    });
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function sourceReferencesStaticPath(source: string, routePath: string) {
  return new RegExp(`(^|[^A-Za-z0-9_/-])${escapeRegExp(routePath)}(?:[?'"\`\\s)]|$)`).test(source);
}

function dynamicRoutePattern(routePath: string) {
  const pattern = routePath.split('/').filter(Boolean).map((segment) => (
    segment.includes('[') ? '[^/\\s\'"`?]+' : escapeRegExp(segment)
  )).join('/');
  return new RegExp(`(^|[^A-Za-z0-9_/-])/${pattern}(?:[?'"\`\\s)]|$)`);
}

function hasNavigationalLinkClick(source: string) {
  return source.split('\n').some((line) => /getByRole\(\s*['"]link['"][^\n;]*\)\.click\(/.test(line));
}

function specReferencesRoute(source: string, route: ApplicationRouteInventoryEntry, inferParentNavigation = true) {
  if (route.path === '/') return /goto\(\s*['"`]\/['"`]/.test(source);
  const routePath = route.path.replace(/\/$/, '');
  if (!route.dynamic) return sourceReferencesStaticPath(source, routePath);
  const staticSegments = routePath.split('/').filter(Boolean);
  const firstDynamicIndex = staticSegments.findIndex((segment) => segment.includes('['));
  const staticPrefix = `/${staticSegments.slice(0, Math.max(firstDynamicIndex, 1)).join('/')}`;
  if (dynamicRoutePattern(routePath).test(source)) return true;
  return inferParentNavigation && sourceReferencesStaticPath(source, staticPrefix) && hasNavigationalLinkClick(source);
}

function isErrorEvidenceText(source: string) {
  return /invalid|forbidden|expectNotFoundPage|not-a-date|error|alert|denied|unauthori[sz]ed/i.test(source)
    || /\.status(?:\(\))?[^;\n]*\.toBe\(\s*[45]\d{2}\s*\)/.test(source);
}

function specHasRouteErrorPath(source: string, route: ApplicationRouteInventoryEntry) {
  const lines = source.split('\n');
  return lines.some((line, index) => {
    if (!specReferencesRoute(line, route)) return false;
    const context = lines.slice(Math.max(0, index - 3), Math.min(lines.length, index + 4)).join('\n');
    return isErrorEvidenceText(context);
  });
}

function isAccessibilityEvidenceText(source: string) {
  return /AxeBuilder|expectNoSerious(?:AccessibilityViolations|Axe)|accessibility\.violations/i.test(source);
}

function specHasRouteAccessibilityEvidence(source: string, route: ApplicationRouteInventoryEntry) {
  if (!isAccessibilityEvidenceText(source)) return false;
  const lines = source.split('\n');
  const blockByLine: number[] = [];
  let block = 0;
  lines.forEach((line, index) => {
    if (/^(?:async\s+function\s+\w+|test\()/.test(line)) block += 1;
    blockByLine[index] = block;
  });
  return lines.some((line, index) => {
    if (!specReferencesRoute(line, route, false)) return false;
    for (let cursor = index; cursor < Math.min(lines.length, index + 31); cursor += 1) {
      if (blockByLine[cursor] !== blockByLine[index]) break;
      if (isAccessibilityEvidenceText(lines[cursor]!)) return true;
      if (cursor === index) continue;
      if (/\bpage\.goto\(/.test(lines[cursor]!) || /getByRole\(\s*['"]link['"][^\n;]*\)\.click\(/.test(lines[cursor]!)) break;
    }
    return false;
  });
}

export function assessApplicationRouteCoverage(
  routes: ApplicationRouteInventoryEntry[],
  specSources: Record<string, string>
): ApplicationRouteCoverage[] {
  const specs = Object.entries(specSources).sort(([left], [right]) => left.localeCompare(right));
  return routes.map((route) => {
    const referencingSpecs = specs.filter(([, source]) => specReferencesRoute(source, route)).map(([name]) => name);
    const responsiveSpecs = specs.filter(([name, source]) => name.includes('responsive-matrix') && specReferencesRoute(source, route, false)).map(([name]) => name);
    const mobileSpecs = specs.filter(([name, source]) => name.includes('mobile-accessibility') && specReferencesRoute(source, route, false)).map(([name]) => name);
    const accessibilitySpecs = specs.filter(([name, source]) => specHasRouteAccessibilityEvidence(source, route)).map(([name]) => name);
    const errorPathSpecs = specs.filter(([name, source]) => specHasRouteErrorPath(source, route)).map(([name]) => name);
    const coverageGaps: string[] = [];
    if (!referencingSpecs.length) coverageGaps.push(route.kind === 'api' ? 'api-contract-e2e' : 'direct-e2e');
    if (route.kind === 'page' && ['management', 'contractor-portal'].includes(route.audience) && !responsiveSpecs.length) coverageGaps.push('responsive-viewport-matrix');
    if (route.kind === 'page' && ['management', 'contractor-portal'].includes(route.audience) && !mobileSpecs.length) coverageGaps.push('mobile-viewport');
    if (route.kind === 'page' && !accessibilitySpecs.length) coverageGaps.push('accessibility-scan');
    if (!errorPathSpecs.length) coverageGaps.push('error-path');
    return {
      ...route,
      directE2eSpecs: referencingSpecs,
      responsiveSpecs,
      mobileSpecs,
      accessibilitySpecs,
      errorPathSpecs,
      coverageGaps
    };
  });
}

export function summarizeApplicationRouteCoverage(coverage: ApplicationRouteCoverage[]) {
  return {
    totalRoutes: coverage.length,
    pageRoutes: coverage.filter((route) => route.kind === 'page').length,
    apiRoutes: coverage.filter((route) => route.kind === 'api').length,
    directE2eCovered: coverage.filter((route) => route.directE2eSpecs.length > 0).length,
    responsiveCoveredPages: coverage.filter((route) => route.kind === 'page' && route.responsiveSpecs.length > 0).length,
    mobileCoveredPages: coverage.filter((route) => route.kind === 'page' && route.mobileSpecs.length > 0).length,
    accessibilityCoveredPages: coverage.filter((route) => route.kind === 'page' && route.accessibilitySpecs.length > 0).length,
    errorPathCovered: coverage.filter((route) => route.errorPathSpecs.length > 0).length,
    routesWithAnyGap: coverage.filter((route) => route.coverageGaps.length > 0).length
  };
}
