import fs from 'node:fs';
import path from 'node:path';
import type { PoolClient } from 'pg';

export const SYNTHETIC_EMAIL_DOMAIN = '@example.invalid';
export const EMAIL_LIKE_PATTERN = /(?:[A-Za-z0-9._%+-]*(?:\$\{[^}\n]+\}[A-Za-z0-9._%+-]*)+|[A-Za-z0-9._%+-]+)@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/gi;
export const SYNTHETIC_EMAIL_NEGATIVE_CONTROL_MARKER = 'synthetic-email-negative-control';
export const SYNTHETIC_EMAIL_SCAN_SURFACES = ['app', 'lib', 'db', 'scripts', 'tests'] as const;

export type SyntheticEmailScanSurface = (typeof SYNTHETIC_EMAIL_SCAN_SURFACES)[number];

export type SyntheticEmailOccurrence = {
  path: string;
  surface: SyntheticEmailScanSurface;
  line: number;
  column: number;
  email: string;
  domain: string;
  detection: 'example-invalid' | 'production-shaped' | 'non-example-literal';
  classification: 'synthetic-identity' | 'negative-control' | 'postgresql-uri-userinfo' | 'scrub-negative-fixture' | 'unclassified';
  negativeControl: boolean;
  violation: boolean;
};

export type SyntheticEmailStaticScanReport = {
  scannedFiles: number;
  occurrenceCount: number;
  negativeControlCount: number;
  nonIdentityCount: number;
  violationCount: number;
  occurrences: SyntheticEmailOccurrence[];
  violations: SyntheticEmailOccurrence[];
  productionViolationCount: number;
  identityViolationCount: number;
};

export type SyntheticEmailDatabaseReport = {
  users: {
    total: number;
    nonExampleCount: number;
    nonExampleEmails: string[];
  };
  contractors: {
    total: number;
    withEmail: number;
    nullEmail: number;
    nonExampleCount: number;
    nonExampleEmails: string[];
  };
  companyOwner: {
    activeSubjectCount: number;
    activeExampleInvalidCount: number;
    nonExampleCount: number;
    nonExampleEmails: string[];
  };
};

export type SyntheticEmailEvaluation = {
  status: 'pass' | 'fail';
  failures: string[];
};

function isRecordDirectoryEntry(entry: fs.Dirent) {
  return entry.isFile() || entry.isDirectory();
}

function walkFiles(directory: string): string[] {
  if (!fs.existsSync(directory)) return [];
  const output: string[] = [];
  const pending = [directory];
  while (pending.length) {
    const current = pending.pop()!;
    const entries = fs.readdirSync(current, { withFileTypes: true })
      .filter((entry) => isRecordDirectoryEntry(entry) && !entry.isSymbolicLink())
      .sort((a, b) => a.name.localeCompare(b.name));
    for (const entry of entries) {
      const fullPath = path.join(current, entry.name);
      if (entry.isDirectory()) pending.push(fullPath);
      else output.push(fullPath);
    }
  }
  return output.sort();
}

function hasExactNegativeControlMarker(lines: string[], index: number) {
  const markerWindow = lines.slice(Math.max(0, index - 1), index + 1).join('\n');
  return markerWindow.includes(SYNTHETIC_EMAIL_NEGATIVE_CONTROL_MARKER);
}

function isPostgreSqlUriUserInfo(lineText: string, columnIndex: number) {
  const prefix = lineText.slice(0, columnIndex);
  return /postgres(?:ql)?:\/\/[^\s'"`/?#]*$/i.test(prefix);
}

function isExactScrubNegativeFixture(relativePath: string, lineText: string, email: string) {
  return relativePath === 'scripts/scrub-inventory-scan.ts'
    && lineText.includes('nc.example-domain')
    && email === ('a@' + 'example.com');
}

function classifyOccurrence(input: {
  surface: SyntheticEmailScanSurface;
  relativePath: string;
  lines: string[];
  index: number;
  lineText: string;
  columnIndex: number;
  email: string;
}): SyntheticEmailOccurrence['classification'] {
  if (input.surface === 'tests' && hasExactNegativeControlMarker(input.lines, input.index)) return 'negative-control';
  if (isPostgreSqlUriUserInfo(input.lineText, input.columnIndex)) return 'postgresql-uri-userinfo';
  if (isExactScrubNegativeFixture(input.relativePath, input.lineText, input.email)) return 'scrub-negative-fixture';
  return 'unclassified';
}

function scanText(surface: SyntheticEmailScanSurface, relativePath: string, text: string): SyntheticEmailOccurrence[] {
  const lines = text.split(/\r?\n/);
  const occurrences: SyntheticEmailOccurrence[] = [];
  lines.forEach((lineText, index) => {
    EMAIL_LIKE_PATTERN.lastIndex = 0;
    for (const match of lineText.matchAll(EMAIL_LIKE_PATTERN)) {
      const email = match[0].toLowerCase();
      const domain = email.slice(email.lastIndexOf('@') + 1);
      const detection = domain === 'example.invalid'
        ? 'example-invalid' as const
        : domain === 'truckprovider.com'
          ? 'production-shaped' as const
          : 'non-example-literal' as const;
      const columnIndex = match.index ?? 0;
      const classification = detection === 'example-invalid'
        ? 'synthetic-identity' as const
        : classifyOccurrence({
          surface,
          relativePath,
          lines,
          index,
          lineText,
          columnIndex,
          email
        });
      const negativeControl = classification === 'negative-control';
      const violation = detection !== 'example-invalid' && classification === 'unclassified';
      occurrences.push({
        path: relativePath,
        surface,
        line: index + 1,
        column: columnIndex + 1,
        email,
        domain,
        detection,
        classification,
        negativeControl,
        violation
      });
    }
  });
  return occurrences;
}

export function scanSyntheticEmailLiterals(root = process.cwd(), surfaces: readonly SyntheticEmailScanSurface[] = SYNTHETIC_EMAIL_SCAN_SURFACES): SyntheticEmailStaticScanReport {
  const occurrences: SyntheticEmailOccurrence[] = [];
  let scannedFiles = 0;
  for (const surface of surfaces) {
    const surfaceRoot = path.join(root, surface);
    for (const filePath of walkFiles(surfaceRoot)) {
      const bytes = fs.readFileSync(filePath);
      if (bytes.includes(0)) continue;
      scannedFiles += 1;
      const relativePath = path.relative(root, filePath).split(path.sep).join('/');
      occurrences.push(...scanText(surface, relativePath, bytes.toString('utf8')));
    }
  }
  const violations = occurrences.filter((occurrence) => occurrence.violation);
  return {
    scannedFiles,
    occurrenceCount: occurrences.length,
    negativeControlCount: occurrences.filter((occurrence) => occurrence.negativeControl).length,
    nonIdentityCount: occurrences.filter((occurrence) => occurrence.classification === 'postgresql-uri-userinfo' || occurrence.classification === 'scrub-negative-fixture').length,
    violationCount: violations.length,
    occurrences,
    violations,
    productionViolationCount: violations.filter((occurrence) => occurrence.detection === 'production-shaped').length,
    identityViolationCount: violations.filter((occurrence) => occurrence.detection === 'non-example-literal').length
  };
}

export function isSyntheticExampleInvalidEmail(email: string): boolean {
  const normalized = email.trim().toLowerCase();
  return /^[^@\s]+@example\.invalid$/.test(normalized);
}

export async function inspectSyntheticEmailDatabase(db: PoolClient): Promise<SyntheticEmailDatabaseReport> {
  const users = await db.query<{ email: string }>(`select email::text from users order by created_at,id`);
  const contractors = await db.query<{ email: string | null }>(`select email::text from contractors order by created_at,id`);
  const owners = await db.query<{ email: string }>(
    `select distinct user_row.email::text
       from users user_row
       join user_roles role_row on role_row.user_id=user_row.id and role_row.revoked_at is null
      where role_row.role_code='company_owner'
        and user_row.status='active'
      order by user_row.email::text`
  );
  const userOffenders = users.rows.map((row) => row.email).filter((email) => !isSyntheticExampleInvalidEmail(email));
  const contractorEmails = contractors.rows.map((row) => row.email).filter((email): email is string => typeof email === 'string' && email.length > 0);
  const contractorOffenders = contractorEmails.filter((email) => !isSyntheticExampleInvalidEmail(email));
  const ownerEmails = owners.rows.map((row) => row.email);
  const ownerOffenders = ownerEmails.filter((email) => !isSyntheticExampleInvalidEmail(email));
  return {
    users: {
      total: users.rows.length,
      nonExampleCount: userOffenders.length,
      nonExampleEmails: userOffenders
    },
    contractors: {
      total: contractors.rows.length,
      withEmail: contractorEmails.length,
      nullEmail: contractors.rows.length - contractorEmails.length,
      nonExampleCount: contractorOffenders.length,
      nonExampleEmails: contractorOffenders
    },
    companyOwner: {
      activeSubjectCount: ownerEmails.length,
      activeExampleInvalidCount: ownerEmails.length - ownerOffenders.length,
      nonExampleCount: ownerOffenders.length,
      nonExampleEmails: ownerOffenders
    }
  };
}

export function evaluateSyntheticEmailEstate(input: {
  staticScan: SyntheticEmailStaticScanReport;
  database?: SyntheticEmailDatabaseReport | undefined;
  databaseRequired?: boolean;
  negativeProbe?: { status: 'pass' | 'fail' | 'not-requested'; detail?: string } | undefined;
}): SyntheticEmailEvaluation {
  const failures: string[] = [];
  const productionViolations = input.staticScan.violations.filter((occurrence) => occurrence.detection === 'production-shaped').length;
  const identityViolations = input.staticScan.violations.filter((occurrence) => occurrence.detection === 'non-example-literal').length;
  if (productionViolations > 0) {
    failures.push(`unannotated production-shaped email literals remain: ${productionViolations}`);
  }
  if (identityViolations > 0) {
    failures.push(`unclassified non-example.invalid email-like literals remain: ${identityViolations}`);
  }
  if (!input.database && input.databaseRequired !== false) {
    failures.push('database estate inspection is required but was not executed');
  }
  if (input.database) {
    if (input.database.users.nonExampleCount > 0) failures.push(`users contain non-example.invalid emails: ${input.database.users.nonExampleCount}`);
    if (input.database.contractors.nonExampleCount > 0) failures.push(`contractors contain non-example.invalid emails: ${input.database.contractors.nonExampleCount}`);
    if (input.database.companyOwner.activeExampleInvalidCount < 1) failures.push('no active company_owner grant uses an example.invalid identity');
    if (input.database.companyOwner.nonExampleCount > 0) failures.push(`active company_owner grants contain non-example.invalid emails: ${input.database.companyOwner.nonExampleCount}`);
  }
  if (input.negativeProbe?.status === 'fail') failures.push(`negative canary sensitivity probe failed${input.negativeProbe.detail ? `: ${input.negativeProbe.detail}` : ''}`);
  return { status: failures.length ? 'fail' : 'pass', failures };
}
